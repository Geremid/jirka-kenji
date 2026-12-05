"use client";
import {Favorito} from "../favoritos";

import { useRef, useState } from "react";
import { recomendar, type Sugerencia } from "./acciones";
import Gustos from "./gustos";
import Explorar from "./explorar";
const modalidades = [["m1","Recomiéndame algo"],["m2","Quiero probar algo nuevo"],["m3","Según mis gustos"],["m4","Para compartir"],["rapido","Algo rápido"]] as const;

const opciones = [["entrada","Algo para empezar"],["fondo","Un plato de fondo"],["sushi","Makis o sushi"],["postre","Un postre"],["any","Sorpréndeme"]];
export default function PanelKenji() {
  const panel = useRef<HTMLDialogElement>(null);
  const [modo,modoActual]=useState<(typeof modalidades)[number][0]|null>(null);
  const [opcion,elegir]=useState("");
  const [vistos,recordar]=useState<string[]>([]);
  const [platos,mostrar]=useState<Sugerencia[]>([]);
  const [mensaje,avisar]=useState("");
  const [mas,paginar]=useState(false);
  const [cargando,cargar]=useState(false);
  async function buscar(valor:string, anteriores:string[]) {
    cargar(true); elegir(valor); avisar(""); mostrar([]); paginar(false);
    try {
      const resultado=await recomendar(valor,anteriores);
      mostrar(resultado.platos); paginar(resultado.mas);
      recordar([...anteriores,...resultado.platos.map(p=>p.id)]);
      if (!resultado.platos.length) avisar(resultado.disponible ? "No encontré platos para esa elección. Prueba otra opción." : "Todavía no hay platos disponibles para recomendar.");
    } catch { avisar("No pude consultar la carta. Vuelve a elegir una opción para reintentar."); }
    finally { cargar(false); }
  }
  return <>
    <button className="fixed right-4 bottom-4 rounded-full bg-jirka-red px-5 py-3 font-semibold text-white shadow-lg" onClick={()=>panel.current?.showModal()}>Consultar a Kenji</button>
    <dialog ref={panel} aria-labelledby="kenji-titulo" className="fixed inset-x-0 bottom-0 top-auto mx-auto max-h-[85svh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-jirka-paper p-6 backdrop:bg-black/50">
      <div className="flex justify-between gap-4"><h2 id="kenji-titulo" className="text-2xl font-bold">{modalidades.find(([id])=>id===modo)?.[1]??"Consultar a Kenji"}</h2><button className="underline" onClick={()=>panel.current?.close()}>Cerrar</button></div>
      {!modo && <div className="mt-5 grid gap-3">{modalidades.map(([id,label])=><button className="rounded-xl border p-3 text-left" key={id} onClick={()=>modoActual(id)}>{label}</button>)}</div>}
      {(modo==="m2"||modo==="m4") && <Explorar key={modo} modo={modo}/>}
      {modo && <button className="mt-3 underline" onClick={()=>modoActual(null)}>Cambiar modalidad</button>}
      {(modo==="m1"||modo==="m3") && <Gustos key={modo} modo={modo} />}
      {modo==="rapido" && <>
      <p className="my-4">¿Qué buscas?</p>
      <div className="flex flex-wrap gap-2">{opciones.map(([id,texto])=><button key={id} disabled={cargando} aria-pressed={opcion===id} className="rounded-full border px-3 py-2 aria-pressed:bg-black aria-pressed:text-white" onClick={()=>buscar(id,[])}>{texto}</button>)}</div>
      <p role="status" className="mt-4">{cargando?"Consultando la carta…":mensaje}</p>
      <ul>{platos.map(p=><li key={p.id} className="border-t py-3"><small>{p.category}</small><h3 className="font-bold">{p.name} · S/ {p.price_pen.toFixed(2)}</h3><p>{p.description}</p>
        <a className="underline" href={"/plato/"+encodeURIComponent(p.id)}>Ver plato</a><Favorito id={p.id} nombre={p.name}/></li>)}</ul>
      {mas && <button className="underline" onClick={()=>buscar(opcion,vistos)}>Ver otras opciones</button>}
      </>}
    </dialog>
  </>;
}
