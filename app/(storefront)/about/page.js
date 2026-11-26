import PageShell, { Prose } from "@/components/storefront/PageShell";
import { getSettings } from "@/services/settings";

export const metadata = { title: "About Us", description: "The story and craftsmanship behind our luxury women's footwear." };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <PageShell eyebrow="Our story" title="The art of comfort" intro={s.tagline}>
      <Prose>
        <p>{s.storeName} was founded on a simple belief: the shoes a woman reaches for every day deserve the same care as an evening-wear heel. We design slippers, slides, sandals and heels that move seamlessly from home to occasion.</p>
        <h2>Craft</h2>
        <p>Each pair is cut and finished by experienced artisans, using responsibly sourced leathers and suedes, soft linings and cushioned insoles. We produce in considered quantities, so every piece is made with attention rather than haste.</p>
        <h2>Design</h2>
        <p>Our silhouettes are quiet and enduring — refined shapes, neutral palettes and impeccable proportions that outlast the season.</p>
        <h2>Promise</h2>
        <p>If a pair does not feel right, we will make it right. Every order is covered by our easy returns and exchanges policy.</p>
      </Prose>
    </PageShell>
  );
}
