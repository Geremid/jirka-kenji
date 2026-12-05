"use client";
import {Favorito} from "../favoritos";

import { useState } from "react";
import { porGustos, type Preferencias, type Sugerencia } from "./acciones";

const etiquetas:Record<string,string> = {
  any:"Me da igual", ligero:"Fresco o ligero", crocante:"Crocante", intenso:"Intenso", dulce:"Dulce",
  pescado:"Pescado", mariscos:"Mariscos", pollo:"Pollo", carne:"Res o cerdo", vegetariano:"Opciones vegetarianas",
  vegano:"Opciones veganas", salado:"Salado", postre:"Postre", agridulce:"Agridulce", acido:"Ácido o cítrico",
  ahumado:"Ahumado", umami:"Umami", ninguno:"Sin picante", suave:"Suave", medio:"Medio",
};
const ingredientes=["pescado","mariscos","pollo","carne","vegetariano"];
type Paso={campo:keyof Omit<Preferencias,"modo">; pregunta:string; opciones:string[]};
export default function Gustos({modo}:{modo:Preferencias["modo"]}) {
  const [p,cambiar]=useState<Preferencias>({modo,ingrediente:"any",perfil:"any",curso:"any",picante:"any"});
  const [paso,avanzar]=useState(0);
  const [platos,mostrar]=useState<Sugerencia[]>([]);
  const [vistos,recordar]=useState<string[]>([]);
  const [mas,paginar]=useState(false);
  const [mensaje,avisar]=useState("");
  const [ocupado,esperar]=useState(false);
  const ingrediente:Paso={campo:"ingrediente",pregunta:"¿Qué ingrediente prefieres?",opciones:modo==="m1"?ingredientes:[...ingredientes,"vegano"]};
  const pasos:Paso[]=modo==="m1"?[
    {campo:"perfil",pregunta:"¿Qué te provoca hoy?",opciones:["ligero","crocante","intenso","dulce"]},
    p.perfil==="dulce"?{campo:"curso",pregunta:"¿Un postre o un plato salado con toque dulce?",opciones:["postre","salado"]}:ingrediente,
  ]:[ingrediente,{campo:"perfil",pregunta:"¿Qué sabor o textura disfrutas?",opciones:["salado","dulce","agridulce","acido","ahumado","umami","crocante","ligero"]},
    {campo:"picante",pregunta:"¿Cómo prefieres el picante?",opciones:["ninguno","suave","medio","intenso"]}];
  async function consultar(respuestas:Preferencias,excluir:string[]) {
    esperar(true); avisar("");
    try {
      const r=await porGustos(respuestas,excluir);
      mostrar(r.platos); paginar(r.mas); recordar([...excluir,...r.platos.map(d=>d.id)]);
      if (!r.platos.length) avisar(r.disponible?"No encontré platos con esas preferencias. Puedes cambiar tu elección.":"Todavía no hay platos disponibles para recomendar.");
    } catch { avisar("No pude consultar la carta. Vuelve a intentarlo."); }
    finally {esperar(false);}
  }
  function responder(valor:string) {
    const respuestas={...p,[pasos[paso].campo]:valor};
    if (modo==="m1" && paso===0) { respuestas.ingrediente="any"; respuestas.curso="any"; }
    cambiar(respuestas); avanzar(paso+1);
    if (paso+1===pasos.length) { mostrar([]); paginar(false); recordar([]); void consultar(respuestas,[]); }
  }
  const actual=pasos[paso];
  return <section className="mt-5">
    {actual ? <><small>Pregunta {paso+1} de {pasos.length}</small><h3 className="my-3 text-xl font-semibold">{actual.pregunta}</h3>
      <div className="flex flex-wrap gap-2">{[...actual.opciones,"any"].map(id=><button key={id} className="rounded-full border px-4 py-2" onClick={()=>responder(id)}>{etiquetas[id]}</button>)}</div>
      {paso>0 && <button className="mt-4 underline" onClick={()=>avanzar(paso-1)}>Volver</button>}</> :
      <><p role="status">{ocupado?"Consultando la carta…":mensaje}</p>
        {["vegetariano","vegano"].includes(p.ingrediente) && <p className="my-3 text-sm">Opciones según su preparación base. Confirma las salsas y cualquier restricción con nuestro personal.</p>}
        <ul>{platos.map(d=><li key={d.id} className="border-t py-3"><small>{d.category}</small><h3 className="font-bold">{d.name} · S/ {d.price_pen.toFixed(2)}</h3><p>{d.description}</p><a className="underline" href={"/plato/"+encodeURIComponent(d.id)}>Ver plato</a><Favorito id={d.id} nombre={d.name}/></li>)}</ul>
        {mas && <button disabled={ocupado} className="mr-4 underline" onClick={()=>consultar(p,vistos)}>Ver otras opciones</button>}
        <button disabled={ocupado} className="underline" onClick={()=>avanzar(0)}>Cambiar mis preferencias</button>
      </>}
  </section>;
}
