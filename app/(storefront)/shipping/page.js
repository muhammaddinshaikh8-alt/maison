import PageShell, { Prose } from "@/components/storefront/PageShell";
import { getSettings } from "@/services/settings";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Shipping & Delivery" };

export default async function ShippingPage() {
  const s = await getSettings();
  const sym = s.currency.symbol;
  return (
    <PageShell eyebrow="Client care" title="Shipping & delivery">
      <Prose>
        <h2>Delivery charges</h2>
        <p>Standard delivery is {formatPrice(s.shipping.flatRate, sym)}. Orders over {formatPrice(s.shipping.freeThreshold, sym)} ship free.</p>
        <h2>Delivery times</h2>
        <p>Orders are prepared within 1–2 business days and typically arrive within 3–7 business days, depending on your city.</p>
        <h2>Payment</h2>
        <p>{s.payments.codEnabled ? "Cash on delivery is available on all orders." : "Please see checkout for available payment methods."}</p>
        <h2>Tracking</h2>
        <p>Once your order ships, a tracking number is added to your order. Signed-in customers can follow progress from their account.</p>
      </Prose>
    </PageShell>
  );
}
