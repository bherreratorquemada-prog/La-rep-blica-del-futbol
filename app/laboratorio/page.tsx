import SectionHero from "@/components/SectionHero";
import Quiz from "@/components/Quiz";
import { PenaltyGame, GuessTeamGame, type GuessTeam } from "@/components/Games";
import AdSlot from "@/components/AdSlot";
import { getLeagues } from "@/lib/football";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Laboratorio: juegos y trivias de fútbol",
  "Trivia de fútbol español, duelo de penaltis y adivina el equipo con datos reales de Primera y Segunda. Tu récord alimenta tus insignias.",
  "/laboratorio"
);
export const revalidate = 3600;

export default async function Laboratorio() {
  const { primera, segunda } = await getLeagues();
  const pool: GuessTeam[] = [primera, segunda].flatMap((league) =>
    league
      ? league.table.map((r) => ({
          team: r.team, division: league.shortName, rank: r.rank, points: r.points,
          played: r.played, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst, form: r.form, badge: r.badge,
        }))
      : []
  );
  return (
    <>
      <SectionHero kicker="A jugar" title="Laboratorio" lead="Trivia, penaltis y un juego de adivinar equipos con datos reales de la clasificación. Tu récord y tus partidas alimentan las insignias de Mi República." />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Quiz />
        <div className="mt-6 grid gap-6">
          <GuessTeamGame pool={pool} />
          <PenaltyGame />
        </div>
      </section>
      <AdSlot />
    </>
  );
}
