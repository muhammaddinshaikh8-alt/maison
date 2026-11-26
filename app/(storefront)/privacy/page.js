import PageShell, { Prose } from "@/components/storefront/PageShell";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <PageShell eyebrow="Legal" title="Privacy policy">
      <Prose>
        <p>We collect only the information needed to process your orders and improve your experience: your name, contact details, delivery address and order history.</p>
        <h2>How we use your data</h2>
        <p>Your information is used to fulfil orders, provide customer support and, if you opt in, send newsletters. We never sell personal data.</p>
        <h2>Security</h2>
        <p>Passwords are stored using strong one-way hashing. Payment card details are never stored on our servers.</p>
        <h2>Your rights</h2>
        <p>You may request access to, correction of, or deletion of your data at any time by contacting us.</p>
        <p><em>This is a template policy — have it reviewed by legal counsel before launch.</em></p>
      </Prose>
    </PageShell>
  );
}
