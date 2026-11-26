import "server-only";
import Order from "@/models/Order";
import Coupon from "@/models/Coupon";
import { releaseStock, logTransaction } from "@/services/inventory";
import { ApiError } from "@/lib/api";

// Allowed forward/backward transitions; terminal states can't be reopened (keeps stock accounting correct).
const FLOW = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "returned", "cancelled"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

async function restock(order, type, adminId) {
  for (const it of order.items) {
    const after = await releaseStock(it.product, it.variantId, it.quantity);
    if (after != null) {
      await logTransaction({ product: it.product, variantId: it.variantId, size: it.size, color: it.color, type, change: it.quantity, stockAfter: after, reason: `Order ${order.orderNumber} ${type === "cancellation" ? "cancelled" : "returned"}`, order: order._id, by: adminId });
    }
  }
}

export async function updateOrder(id, patch, admin) {
  // Atomic guard: stock is restored at most once even if two admins click at the same time.
  const order = await Order.findById(id);
  if (!order) throw new ApiError("Order not found.", 404);

  if (patch.status && patch.status !== order.status) {
    if (!FLOW[order.status].includes(patch.status)) throw new ApiError(`An order that is ${order.status} cannot be changed to ${patch.status}.`, 409);
    const restocks = patch.status === "cancelled" || patch.status === "returned";
    if (restocks) {
      const claimed = await Order.updateOne({ _id: id, status: order.status }, { $set: { status: patch.status } });
      if (claimed.modifiedCount === 0) throw new ApiError("This order was just updated by someone else. Refresh and try again.", 409);
      await restock(order, patch.status === "cancelled" ? "cancellation" : "return", admin.id);
      if (patch.status === "cancelled" && order.couponCode) await Coupon.updateOne({ code: order.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
      if (order.paymentStatus === "paid") order.paymentStatus = "refunded";
    }
    order.status = patch.status;
    order.statusHistory.push({ status: patch.status, note: patch.note || "", by: admin.id });
    // COD orders are settled on delivery.
    if (patch.status === "delivered" && order.paymentMethod === "cod" && order.paymentStatus === "unpaid" && !patch.paymentStatus) order.paymentStatus = "paid";
  }
  if (patch.paymentStatus) order.paymentStatus = patch.paymentStatus;
  if (patch.trackingNumber !== undefined) order.trackingNumber = patch.trackingNumber;
  if (patch.carrier !== undefined) order.carrier = patch.carrier;
  await order.save();
  return order;
}
