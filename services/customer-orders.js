import "server-only";
import Order from "@/models/Order";

// Attach eligible guest checkouts to the account once its owner signs in.
export async function linkGuestOrdersToAccount(user) {
  if (!user || user.role !== "customer" || !user.id || !user.email) return;
  await Order.updateMany(
    { user: null, "customer.email": user.email.trim().toLowerCase() },
    { $set: { user: user.id } }
  );
}
