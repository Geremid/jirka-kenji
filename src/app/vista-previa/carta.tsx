"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const muestras = [
  { nombre: "Maki de palta", ingredientes: "arroz, palta, nori", categoria: "Makis", precio: 28 },
  { nombre: "Ramen de hongos", ingredientes: "fideos, shiitake, cebolla china", categoria: "Ramen", precio: 34 },
  { nombre: "Maki de trucha", ingredientes: "trucha, arroz, ajonjolí", categoria: "Makis", precio: 32 },
  { nombre: "Crema de maracuyá", ingredientes: "maracuyá, crema", categoria: "Postres", precio: 18 },
];
const categorias = ["Todos", ...new Set(muestras.map(plato => plato.categoria))];
const clave = "kenji.preview.favoritos.v1";
let memoria = "[]";
let soloMemoria = false;
function escribir(lista: string[]) {
  memoria = JSON.stringify(lista);
  try { sessionStorage.setItem(clave, memoria); } catch { soloMemoria = true; }
  window.dispatchEvent(new Event(clave));
}
function leer() {
  if (soloMemoria) return memoria;
  try { return sessionStorage.getItem(clave) ?? memoria; } catch { return memoria; }
}
function suscribir(actualizar: () => void) {
  window.addEventListener(clave, actualizar);
  return () => window.removeEventListener(clave, actualizar);
}
function favoritosValidos(texto: string): string[] {
  try {
    const lista: unknown = JSON.parse(texto);
    return Array.isArray(lista) ? muestras.map(p => p.nombre).filter(n => lista.includes(n)) : [];
  } catch { return []; }
}
const normalizar = (texto: string) => texto.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Carta() {
  const [categoria, elegir] = useState("Todos");
  const [consulta, buscar] = useState("");
  const favoritos = favoritosValidos(useSyncExternalStore(suscribir, leer, () => "[]"));
  const [seleccion, seleccionar] = useState<(typeof muestras)[number] | null>(null);
  const [aviso, avisar] = useState("");
  const panel = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => avisar(""), 3000);
    return () => clearTimeout(timer);
  }, [aviso]);
  function alternar(nombre: string) {
    const quitar = favoritos.includes(nombre);
    const lista = quitar ? favoritos.filter(n => n !== nombre) : [...favoritos, nombre];
    escribir(lista);
    avisar(quitar ? "" : nombre);
  }
  function abrir(plato: typeof seleccion) {
    seleccionar(plato);
    if (!panel.current?.open) panel.current?.showModal();
  }
  function botonFavorito(nombre: string) {
    return <button className="min-h-11 text-jirka-red" aria-label={`Favorito: ${nombre}`} aria-pressed={favoritos.includes(nombre)} onClick={() => alternar(nombre)}>
      {favoritos.includes(nombre) ? "♥ Guardado" : "♡ Guardar"}
    </button>;
  }
  function confirmacion() {
    return aviso && <div role="status" className="my-2 text-sm">Añadido a favoritos · <button className="underline" onClick={() => { avisar(""); abrir(null); }}>Ver favoritos</button></div>;
  }
  const platos = muestras.filter(plato =>
    (categoria === "Todos" || plato.categoria === categoria) &&
    normalizar(plato.nombre + " " + plato.ingredientes).includes(normalizar(consulta))
  );
  return <main className="mx-auto max-w-4xl px-5 py-10 sm:p-12">
    <header className="border-t-4 border-jirka-red pt-5">
      <p className="eyebrow">JIRKA NIKKEI · HUARAZ</p>
      <h1 className="text-5xl font-bold tracking-tight">La carta</h1>
      <p className="mt-3">Vista previa con platos y precios de muestra.</p>
      <button className="mt-4 underline" onClick={() => abrir(null)}>Mis favoritos ({favoritos.length})</button>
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
        <h2 className="mt-4 text-2xl font-semibold"><button className="text-left hover:underline" onClick={() => abrir(plato)}>{plato.nombre}</button></h2>
        <p className="mt-2">S/ {plato.precio.toFixed(2)}</p>
        {botonFavorito(plato.nombre)}
      </li>)}
    </ul>
    {platos.length === 0 && <div><p>No encontramos platos con esos filtros.</p><button className="mt-3 underline" onClick={() => { elegir("Todos"); buscar(""); }}>Ver todos los platos</button></div>}
    {confirmacion()}
    <dialog ref={panel} aria-labelledby="panel-titulo" className="fixed inset-0 m-auto max-h-[85svh] w-[min(92vw,30rem)] rounded-xl bg-jirka-paper p-6 backdrop:bg-black/50">
      <button autoFocus className="mb-6 underline" onClick={() => panel.current?.close()}>Volver a la carta</button>
      <h2 id="panel-titulo" className="text-3xl font-semibold">{seleccion?.nombre ?? "Mis favoritos"}</h2>
      {seleccion ? <>
        <p className="my-3">{seleccion.categoria} · S/ {seleccion.precio.toFixed(2)}</p>
        <h3 className="font-semibold">Ingredientes</h3><p>{seleccion.ingredientes}</p>
        {botonFavorito(seleccion.nombre)}
        {confirmacion()}
      </> : <>
        <p className="my-4">Guarda los platos que te interesan. Realiza tu pedido con nuestro personal.</p>
        {favoritos.length === 0 && <p>Todavía no has guardado platos.</p>}
        <ul>{muestras.filter(p => favoritos.includes(p.nombre)).map(p => <li key={p.nombre} className="border-t py-3">
          <strong>{p.nombre}</strong><p>{p.ingredientes}</p>
          <button className="min-h-11 underline" aria-label={`Quitar ${p.nombre} de favoritos`} onClick={() => alternar(p.nombre)}>Quitar</button>
        </li>)}</ul>
      </>}
    </dialog>
  </main>;
}
