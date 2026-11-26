const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];
const LABEL = { pending: "Placed", confirmed: "Confirmed", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", returned: "Returned" };

export function StatusBadge({ status }) {
  const tone = status === "delivered" ? "text-success border-success/40" : status === "cancelled" || status === "returned" ? "text-danger border-danger/40" : "text-espresso border-champagne";
  return <span className={`inline-block border px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.16em] ${tone}`}>{LABEL[status] || status}</span>;
}

export default function OrderTracker({ status }) {
  if (status === "cancelled" || status === "returned") return <p className="text-sm text-danger">This order was {status}.</p>;
  const current = Math.max(0, STEPS.indexOf(status));
  return (
    <ol className="grid grid-cols-5 gap-2" aria-label="Order progress">
      {STEPS.map((s, i) => (
        <li key={s} className="text-center">
          <div className={`mx-auto mb-2 h-px w-full ${i <= current ? "bg-espresso" : "bg-beige"}`} />
          <span className={`text-[0.62rem] uppercase tracking-[0.12em] sm:text-xs ${i <= current ? "text-espresso" : "text-taupe/60"}`}>{LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
