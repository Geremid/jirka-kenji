"use client";

import { useState } from "react";

const muestras = [
  { nombre: "Maki de palta", ingredientes: "arroz, palta, nori", categoria: "Makis", precio: 28 },
  { nombre: "Ramen de hongos", ingredientes: "fideos, shiitake, cebolla china", categoria: "Ramen", precio: 34 },
  { nombre: "Maki de trucha", ingredientes: "trucha, arroz, ajonjolí", categoria: "Makis", precio: 32 },
  { nombre: "Crema de maracuyá", ingredientes: "maracuyá, crema", categoria: "Postres", precio: 18 },
];
const categorias = ["Todos", ...new Set(muestras.map(plato => plato.categoria))];
const normalizar = (texto: string) => texto.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Carta() {
  const [categoria, elegir] = useState("Todos");
  const [consulta, buscar] = useState("");
  const platos = muestras.filter(plato =>
    (categoria === "Todos" || plato.categoria === categoria) &&
    normalizar(plato.nombre + " " + plato.ingredientes).includes(normalizar(consulta))
  );
  return <main className="mx-auto max-w-4xl px-5 py-10 sm:p-12">
    <header className="border-t-4 border-jirka-red pt-5">
      <p className="eyebrow">JIRKA NIKKEI · HUARAZ</p>
      <h1 className="text-5xl font-bold tracking-tight">La carta</h1>
      <p className="mt-3">Vista previa con platos y precios de muestra.</p>
    </header>
    <label className="mt-8 block font-semibold" htmlFor="buscar">Buscar por plato o ingrediente</label>
    <input id="buscar" type="search" className="mt-2 w-full rounded-lg border bg-white p-3" placeholder="Por ejemplo, trucha" value={consulta} onChange={e => buscar(e.target.value)} />
    <div role="group" aria-label="Categorías" className="sticky top-0 flex gap-2 overflow-x-auto bg-jirka-paper py-4">
      {categorias.map(item => <button key={item} aria-pressed={item === categoria} onClick={() => elegir(item)} className="rounded-full border px-4 py-2 aria-pressed:bg-black aria-pressed:text-white">{item}</button>)}
    </div>
    <p role="status" className="mb-3 text-sm">{platos.length} {platos.length === 1 ? "plato" : "platos"}</p>
    <ul className="grid gap-4 sm:grid-cols-2">
      {platos.map(plato => <li key={plato.nombre} className="border-t-2 border-jirka-terracotta bg-white p-5">
        <p className="text-sm text-jirka-terracotta">{plato.categoria}</p>
        <h2 className="mt-4 text-2xl font-semibold">{plato.nombre}</h2>
        <p className="mt-2">S/ {plato.precio.toFixed(2)}</p>
      </li>)}
    </ul>
    {platos.length === 0 && <div><p>No encontramos platos con esos filtros.</p><button className="mt-3 underline" onClick={() => { elegir("Todos"); buscar(""); }}>Ver todos los platos</button></div>}
  </main>;
}
