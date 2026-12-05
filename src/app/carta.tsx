"use client";
import {useState} from "react";
import {Favorito,useFavoritos} from "./favoritos";

export type Plato={id:string;name:string;category:string;description:string;price_pen:number;availability:boolean;ingredients:string[]};
const normalizar=(s:string)=>s.trim().normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
export default function Carta({platos,guardados}:{platos:Plato[];guardados:boolean}) {
  const ids=useFavoritos();
  const [categoria,elegir]=useState("");
  const [consulta,buscar]=useState("");
  const categorias=[...new Set(platos.map(p=>p.category))];
  const favoritos=platos.filter(p=>ids.includes(p.id));
  const lista=guardados?favoritos:platos.filter(p=>(!categoria||p.category===categoria)&&
    normalizar([p.name,...p.ingredients].join(" ")).includes(normalizar(consulta)));
  return <>
    <a className="my-4 inline-block underline" href={guardados?"/":"/?favoritos=1"}>{guardados?"Volver a la carta":`Mis favoritos (${favoritos.length})`}</a>
    {guardados?<p>Guarda los platos que te interesan. Realiza tu pedido con nuestro personal.</p>:platos.length>0 && <>
      <label className="block font-semibold">Buscar por plato o ingrediente<input type="search" value={consulta} onChange={e=>buscar(e.target.value)} className="mt-2 block w-full rounded-lg border bg-white p-3"/></label>
      <div role="group" aria-label="Categorías" className="sticky top-0 flex gap-2 overflow-auto bg-jirka-paper py-3">{["",...categorias].map(c=><button key={c} aria-pressed={c===categoria} className="shrink-0 rounded-full border px-3 py-2 aria-pressed:bg-black aria-pressed:text-white" onClick={()=>elegir(c)}>{c||"Todos"}</button>)}</div>
    </>}
    <ul className="grid gap-4 sm:grid-cols-2">{lista.map(p=><li className="border-t-2 border-jirka-terracotta bg-white p-4" key={p.id}>
      <small>{p.category}</small><h2 className="text-2xl font-semibold"><a href={"/plato/"+encodeURIComponent(p.id)}>{p.name}</a></h2>
      <p>{p.description}</p>{!guardados && <p className="mt-2">S/ {p.price_pen.toFixed(2)} {p.availability?"":"· Agotado"}</p>}
      <Favorito id={p.id} nombre={p.name}/>
    </li>)}</ul>
    {!lista.length && <p role="status" className="my-5">{guardados?"Todavía no tienes platos publicados en favoritos.":platos.length?"No encontramos platos con esos filtros.":"Estamos preparando la carta. Consulta los platos disponibles con nuestro personal."}</p>}
    {!guardados && !lista.length && platos.length>0 && <button className="underline" onClick={()=>{buscar("");elegir("");}}>Ver todos los platos</button>}
  </>;
}
