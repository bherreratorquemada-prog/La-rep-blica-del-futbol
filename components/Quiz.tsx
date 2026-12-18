"use client";
import { useEffect, useState } from "react";
import { quiz } from "@/lib/data";
import { getActivity, recordQuiz } from "@/lib/activity";

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => {
    const a = getActivity();
    if (a.quiz.partidas > 0) setBest(a.quiz.mejor);
  }, []);
  const done = step >= quiz.length;
  const current = quiz[Math.min(step, quiz.length - 1)];

  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === current.answer) setScore(score + 1);
  }
  function next() {
    setPicked(null);
    if (step + 1 >= quiz.length) { recordQuiz(score, quiz.length); setBest(Math.max(best ?? 0, score)); }
    setStep(step + 1);
  }
  function restart() { setStep(0); setScore(0); setPicked(null); }

  if (done) return (
    <div className="card p-6 text-center">
      <p className="font-[family-name:var(--font-display)] text-3xl">Resultado: <span className="gold-text">{score}/{quiz.length}</span></p>
      <p className="mt-2 text-stone-300">{score === quiz.length ? "Pleno. Has desbloqueado la insignia de Sabio del Fútbol en Mi República." : "Buen intento, ciudadano. La revancha te espera."}</p>
      <p className="mt-2 text-sm text-stone-400">Tu récord en este dispositivo: {best ?? score}/{quiz.length}. Tu puntuación alimenta tus insignias de Mi República.</p>
      <button type="button" onClick={restart} className="btn-gold mt-5 min-h-12 rounded-full px-6">Jugar otra vez</button>
    </div>
  );

  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Trivia de la República · Pregunta {step + 1} de {quiz.length} · Aciertos: {score}</p>
      <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold">{current.q}</h3>
      <div className="mt-5 grid gap-3">
        {current.options.map((opt, i) => {
          const state = picked === null ? "" : i === current.answer ? "border-green-500 bg-green-500/10" : i === picked ? "border-[#b91c1c] bg-[#8b1e1e]/25" : "opacity-60";
          return (
            <button key={opt} type="button" onClick={() => pick(i)} disabled={picked !== null}
              className={`min-h-12 rounded-xl border border-[#2a2a30] px-4 py-3 text-left font-medium transition enabled:hover:border-[#d4af37] ${state}`}>
              {opt}{picked !== null && i === current.answer ? " ✓" : picked === i ? " ✗" : ""}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button type="button" onClick={next} className="btn-gold mt-5 min-h-12 rounded-full px-6">
          {step + 1 === quiz.length ? "Ver resultado" : "Siguiente pregunta"}
        </button>
      )}
    </div>
  );
}
