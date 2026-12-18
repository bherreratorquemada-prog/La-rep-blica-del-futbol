"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getActivity, getProfile } from "@/lib/activity";
import { getEstadoJuego } from "@/lib/puntos";
import { NIVELES, nivelDe } from "@/lib/juegos";

const KEY="lrf-racha";
type Racha={ultimo:string;racha:number};
const hoy=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Madrid"});
const ayer=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.toLocaleDateString("en-CA",{timeZone:"Europe/Madrid"})};

export default function RetencionDiaria(){
 const [racha,setRacha]=useState(1); const [puntos,setPuntos]=useState(0);
 const [mision,setMision]=useState({t:"Vota en el Parlamento",d:"Tu primera misión de hoy: deja tu voz en una votación real.",href:"/parlamento",c:"Votar ahora →"});
 useEffect(()=>{
  try{const raw=localStorage.getItem(KEY);const prev:Racha=raw?JSON.parse(raw):{ultimo:"",racha:0};
   const r=prev.ultimo===hoy()?Math.max(1,prev.racha):prev.ultimo===ayer()?prev.racha+1:1;
   localStorage.setItem(KEY,JSON.stringify({ultimo:hoy(),racha:r}));setRacha(r);}catch{}
  const a=getActivity(),e=getEstadoJuego(),p=getProfile();setPuntos(e.puntos);
  if(!p.alias||!p.equipo) setMision({t:"Hazte ciudadano",d:"Completa tu alias y tu equipo para que la República te reconozca.",href:"/cuenta",c:"Crear mi cuenta →"});
  else if(a.votos.length===0) setMision({t:"Vota en el Parlamento",d:"Tu misión de hoy: deja tu voz en una votación real y suma 5 puntos.",href:"/parlamento",c:"Votar ahora →"});
  else if(Object.keys(e.quinielas).length===0) setMision({t:"Haz la quiniela",d:"Tu misión de hoy: 1, X o 2 en partidos reales y a sumar puntos.",href:"/quiniela",c:"Jugar la quiniela →"});
  else if(a.articulos.length===0) setMision({t:"Lee un artículo",d:"Tu misión de hoy: cultura e historia del fútbol español en pocos minutos.",href:"/articulos",c:"Leer ahora →"});
  else setMision({t:"Defiende a tu afición",d:"Tu misión de hoy: vota por tu hinchada en la Guerra de Aficiones.",href:"/guerra-de-aficiones",c:"Ir a la Guerra →"});
 },[]);
 const idx=NIVELES.findIndex((n,i)=>puntos>=n.minimo&&(i===NIVELES.length-1||puntos<NIVELES[i+1].minimo));
 const actual=NIVELES[Math.max(0,idx)],siguiente=NIVELES[idx+1];
 const progreso=siguiente?Math.min(100,Math.round((puntos-actual.minimo)/(siguiente.minimo-actual.minimo)*100)):100;
 return <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" aria-labelledby="hoy-republica">
  <div className="card border-[#d4af37]/40 p-6">
   <div className="flex flex-wrap items-end justify-between gap-3">
    <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#f0d98c]">Tu día en la República</p>
    <h2 id="hoy-republica" className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">Vuelve cada día. Suma cada día.</h2></div>
    <p className="rounded-full border border-[#d4af37]/50 px-4 py-2 font-bold text-[#f0d98c]" aria-label={`Racha de ${racha} días`}>◆ Racha: {racha} {racha===1?"día":"días"}</p>
   </div>
   <div className="mt-6 grid gap-5 md:grid-cols-3">
    <div className="rounded-2xl border border-[#2a2a30] p-5"><h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Misión de hoy</h3>
     <p className="mt-2 font-semibold text-white">{mision.t}</p><p className="mt-1 text-stone-300">{mision.d}</p>
     <Link href={mision.href} className="mt-3 inline-flex min-h-11 items-center font-bold text-[#f0d98c]">{mision.c}</Link></div>
    <div className="rounded-2xl border border-[#2a2a30] p-5"><h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Tu nivel: {nivelDe(puntos)}</h3>
     <p className="mt-2 text-stone-300">{puntos.toLocaleString("es-ES")} puntos{siguiente?` · te faltan ${(siguiente.minimo-puntos).toLocaleString("es-ES")} para ${siguiente.nombre}`:" · nivel máximo"}</p>
     <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#2a2a30]" role="progressbar" aria-valuenow={progreso} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso al siguiente nivel"><div className="h-full bg-[#d4af37]" style={{width:`${progreso}%`}}/></div>
     <Link href="/ranking" className="mt-3 inline-flex min-h-11 items-center font-bold text-[#f0d98c]">Ver ranking →</Link></div>
    <div className="rounded-2xl border border-[#2a2a30] p-5"><h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Mañana, otra vez</h3>
     <p className="mt-2 text-stone-300">Nuevo parte del día, resultados reales y tu racha en juego. Dos minutos y sigues mandando.</p>
     <Link href="/calendario" className="mt-3 inline-flex min-h-11 items-center font-bold text-[#f0d98c]">Ver próximos partidos →</Link></div>
   </div>
   <p className="mt-4 text-sm text-stone-500">Tu racha y tus puntos locales se guardan en este navegador; con cuenta, tus puntos se sincronizan.</p>
  </div></section>;
}
