import PageShell, { Prose } from "@/components/storefront/PageShell";
import { getSettings } from "@/services/settings";

export const metadata = { title: "Returns & Exchanges" };

export default async function ReturnsPage() {
  const s = await getSettings();
  return (
    <PageShell eyebrow="Client care" title="Returns & exchanges">
      <Prose>
        <p>{s.returnPolicy}</p>
        <h2>How to start a return</h2>
        <ul>
          <li>Contact us with your order number and the item you wish to return.</li>
          <li>Pack the unworn item in its original box and packaging.</li>
          <li>Once received and inspected, we will issue an exchange or refund.</li>
        </ul>
      </Prose>
    </PageShell>
  );
}
