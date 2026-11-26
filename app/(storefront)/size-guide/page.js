import PageShell, { Prose } from "@/components/storefront/PageShell";
import SizeChart from "@/components/storefront/SizeChart";

export const metadata = { title: "Size Guide" };

export default function SizeGuidePage() {
  return (
    <PageShell eyebrow="Client care" title="Size guide" intro="Measure your foot from heel to longest toe and match it to the chart." narrow={false}>
      <div className="mx-auto max-w-2xl">
        <SizeChart />
        <Prose>
          <h2>Between sizes?</h2>
          <p>We recommend sizing up for slides and open styles, and choosing your true size for closed and heeled styles.</p>
        </Prose>
      </div>
    </PageShell>
  );
}
