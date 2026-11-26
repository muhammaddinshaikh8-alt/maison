import PageShell from "@/components/storefront/PageShell";
import ContactForm from "@/components/storefront/ContactForm";
import { getSettings } from "@/services/settings";

export const metadata = { title: "Contact", description: "Get in touch with our client care team." };

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <PageShell eyebrow="Client care" title="Get in touch" intro="Questions about sizing, orders or styling? We’re happy to help." narrow={false}>
      <div className="mx-auto grid max-w-5xl gap-14 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <div>
            <p className="eyebrow mb-1">Email</p>
            <a href={`mailto:${s.contact.email}`} className="link-underline">{s.contact.email}</a>
          </div>
          <div>
            <p className="eyebrow mb-1">Phone</p>
            <p>{s.contact.phone}</p>
          </div>
          <div>
            <p className="eyebrow mb-1">Studio</p>
            <p>{s.contact.address}</p>
          </div>
        </div>
        <ContactForm />
      </div>
    </PageShell>
  );
}
