export default function SectionHero({ kicker, title, lead }: { kicker: string; title: string; lead: string }) {
  return (
    <section className="border-b border-[#2a2a30] bg-[radial-gradient(ellipse_at_top,#d4af3722,transparent_60%)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f0d98c]">{kicker}</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-stone-300">{lead}</p>
        <div className="gold-line mt-8 max-w-md" aria-hidden="true" />
      </div>
    </section>
  );
}
