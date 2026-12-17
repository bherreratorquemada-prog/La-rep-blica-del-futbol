import SectionHero from "@/components/SectionHero";
import VoteCard from "@/components/VoteCard";
import AdSlot from "@/components/AdSlot";
import { polls } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Parlamento: votaciones del fútbol español", "Vota las grandes decisiones del fútbol español: VAR, ascensos, formato de liga y más. Votaciones de demostración.", "/parlamento");

export default function Parlamento() {
  return (
    <>
      <SectionHero kicker="Democracia futbolística" title="Parlamento" lead="Aquí la afición legisla. Cada voto cuenta y cada debate importa. Votaciones de demostración: pronto, con cuentas reales y resultados en vivo." />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        {polls.map((p) => <VoteCard key={p.id} poll={p} />)}
        <article className="card flex flex-col justify-center p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase">Próxima moción</h2>
          <p className="mt-3 leading-relaxed text-stone-300">Cada semana, una nueva votación propuesta por la comunidad. La moción ganadora se convierte en titular de portada.</p>
        </article>
      </section>
      <AdSlot />
    </>
  );
}
