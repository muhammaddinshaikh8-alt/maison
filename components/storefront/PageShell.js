import { Reveal } from "@/components/ui/Motion";

export default function PageShell({ eyebrow, title, intro, children, narrow = true }) {
  return (
    <div className="container-luxe py-16 md:py-24">
      <Reveal className="mx-auto mb-14 max-w-3xl text-center">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="text-5xl md:text-7xl">{title}</h1>
        {intro && <p className="mx-auto mt-6 max-w-xl text-lg text-taupe">{intro}</p>}
      </Reveal>
      <div className={narrow ? "mx-auto max-w-3xl" : ""}>{children}</div>
    </div>
  );
}

export function Prose({ children }) {
  return <div className="space-y-5 leading-relaxed text-charcoal/85 [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:text-charcoal [&_li]:ml-5 [&_li]:list-disc">{children}</div>;
}
