import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import { market, DEMO } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Bolsa del Fútbol: mercado ficticio de jugadores", "Cotizaciones virtuales de jugadores de Primera y Segunda División. Juego sin dinero real.", "/bolsa-del-futbol");

export default function Bolsa() {
  return (
    <>
      <SectionHero kicker="Mercado virtual" title="Bolsa del Fútbol" lead="Compra y vende jugadores con moneda virtual según su rendimiento. Es un juego: no hay dinero real ni apuestas. Cotizaciones ficticias de demostración." />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="card overflow-x-auto p-2 sm:p-4">
          <table className="w-full min-w-[520px] text-left">
            <caption className="px-3 py-2 text-left text-xs uppercase tracking-widest text-stone-500">{DEMO} · Precios en «repúblicas» (moneda virtual)</caption>
            <thead>
              <tr className="border-b border-[#2a2a30] text-sm uppercase tracking-wider text-stone-400">
                <th scope="col" className="px-3 py-3">Jugador</th><th scope="col" className="px-3 py-3">Equipo</th>
                <th scope="col" className="px-3 py-3 text-right">Precio</th><th scope="col" className="px-3 py-3 text-right">24 h</th>
              </tr>
            </thead>
            <tbody>
              {market.map((m) => (
                <tr key={m.player} className="border-b border-[#2a2a30]/60 last:border-0">
                  <th scope="row" className="px-3 py-4 font-semibold">{m.player}</th>
                  <td className="px-3 py-4 text-stone-300">{m.club}</td>
                  <td className="px-3 py-4 text-right font-bold text-[#f0d98c]">{m.price.toFixed(1)}</td>
                  <td className={`px-3 py-4 text-right font-semibold ${m.change >= 0 ? "text-green-400" : "text-red-400"}`}>
                    {m.change >= 0 ? "▲" : "▼"} {Math.abs(m.change)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-stone-400">Tu cartera virtual empezará con 1.000 repúblicas cuando abramos las cuentas. Sin dinero real, sin apuestas.</p>
      </section>
      <AdSlot />
    </>
  );
}
