import PageShell, { Prose } from "@/components/storefront/PageShell";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <PageShell eyebrow="Legal" title="Terms of service">
      <Prose>
        <p>By placing an order you agree to these terms. Prices and availability are subject to change without notice until an order is confirmed.</p>
        <h2>Orders</h2>
        <p>An order is accepted once we confirm it. We may cancel orders affected by pricing or stock errors and will refund any payment made.</p>
        <h2>Returns</h2>
        <p>Returns are governed by our Returns & Exchanges policy.</p>
        <h2>Liability</h2>
        <p>To the extent permitted by law, our liability is limited to the value of the order concerned.</p>
        <p><em>This is a template — have it reviewed by legal counsel before launch.</em></p>
      </Prose>
    </PageShell>
  );
}
