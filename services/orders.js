import "server-only";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Coupon from "@/models/Coupon";
import Address from "@/models/Address";
import { quoteCart } from "@/services/pricing";
import { getSettings } from "@/services/settings";
import { reserveStock, releaseStock, logTransaction } from "@/services/inventory";
import { generateOrderNumber } from "@/lib/utils";
import { cleanText, cleanMultiline } from "@/lib/sanitize";
import { ApiError } from "@/lib/api";

export async function createOrder(input, user) {
  await connectDB();

  // Duplicate submission guard: same key → return the order already created.
  const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
  if (existing) return { order: existing, duplicate: true };

  const settings = await getSettings();
  if (input.paymentMethod === "cod" && !settings.payments.codEnabled) throw new ApiError("Cash on delivery is currently unavailable.", 400);
  if (input.paymentMethod === "online" && !settings.payments.onlineEnabled) throw new ApiError("Online payment is not available yet.", 400);

  // Re-price everything on the server.
  const quote = await quoteCart({ items: input.items, couponCode: input.couponCode });
  if (!quote.lines.length) throw new ApiError("Your bag is empty or its items are no longer available.", 409, { issues: quote.issues });
  if (quote.issues.length) throw new ApiError("Some items in your bag changed. Please review your bag and try again.", 409, { issues: quote.issues });
  if (input.couponCode && quote.couponError) throw new ApiError(quote.couponError, 400);

  // 1) Reserve stock atomically per line; compensate on any failure.
  const reserved = [];
  let couponConsumed = false;
  try {
    for (const line of quote.lines) {
      const after = await reserveStock(line.productId, line.variantId, line.quantity);
      if (after == null) throw new ApiError(`${line.name} (${line.size}) just sold out. Please update your bag.`, 409);
      reserved.push({ line, after });
    }

    // 2) Consume the coupon atomically (respects usage limit under concurrency).
    if (quote.couponId) {
      const res = await Coupon.updateOne(
        { _id: quote.couponId, isActive: true, ...(quote.couponUsageLimit != null && { usedCount: { $lt: quote.couponUsageLimit } }) },
        { $inc: { usedCount: 1 } }
      );
      if (res.modifiedCount === 0) throw new ApiError("This coupon is no longer available.", 409);
      couponConsumed = true;
    }

    // 3) Create the order.
    const a = input.shippingAddress;
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: user?.id || null,
      customer: { name: cleanText(input.customer.name, 100), email: input.customer.email.toLowerCase(), phone: cleanText(input.customer.phone, 20) },
      shippingAddress: {
        fullName: cleanText(a.fullName, 100),
        phone: cleanText(a.phone, 20),
        line1: cleanText(a.line1, 200),
        line2: cleanText(a.line2, 200),
        city: cleanText(a.city, 80),
        state: cleanText(a.state, 80),
        postalCode: cleanText(a.postalCode, 20),
        country: cleanText(a.country, 80),
      },
      items: quote.lines.map((l) => ({
        product: l.productId,
        variantId: l.variantId,
        name: l.name,
        slug: l.slug,
        sku: l.sku,
        image: l.image,
        size: l.size,
        color: l.color,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
        lineTotal: l.lineTotal,
      })),
      subtotal: quote.subtotal,
      discount: quote.discount,
      shipping: quote.shipping,
      tax: quote.tax,
      total: quote.total,
      couponCode: quote.couponCode,
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      status: "pending",
      notes: cleanMultiline(input.notes, 1000),
      idempotencyKey: input.idempotencyKey,
      statusHistory: [{ status: "pending", note: "Order placed" }],
    });

    // 4) Audit trail (non-critical – never fail the order over logging).
    await Promise.allSettled(
      reserved.map(({ line, after }) =>
        logTransaction({ product: line.productId, variantId: line.variantId, size: line.size, color: line.color, type: "sale", change: -line.quantity, stockAfter: after, reason: `Order ${order.orderNumber}`, order: order._id })
      )
    );

    // Optionally remember the address for signed-in customers.
    if (user && input.saveAddress) {
      const count = await Address.countDocuments({ user: user.id });
      if (count < 10) await Address.create({ user: user.id, label: "Home", ...order.shippingAddress.toObject(), isDefault: count === 0 });
    }

    return { order: order.toObject(), duplicate: false };
  } catch (err) {
    // Compensate: put back anything we reserved (and the coupon use if it was consumed before a later failure).
    await Promise.allSettled(reserved.map(({ line }) => releaseStock(line.productId, line.variantId, line.quantity)));
    if (couponConsumed) await Coupon.updateOne({ _id: quote.couponId }, { $inc: { usedCount: -1 } }).catch(() => {});
    if (err?.code === 11000) {
      // Lost a race with an identical submission – return the winner.
      const winner = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
      if (winner) return { order: winner, duplicate: true };
    }
    throw err;
  }
}
