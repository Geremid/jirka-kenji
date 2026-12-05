"use client";
import Link from "next/link";
import {useEffect,useState,useSyncExternalStore} from "react";

const clave="kenji.carta.favoritos.v1";
let memoria="[]";
let almacenamiento=true;
function leer() {
  try { return almacenamiento ? sessionStorage.getItem(clave) ?? memoria : memoria; }
  catch { return memoria; }
}
function suscribir(fn:()=>void) {
  window.addEventListener(clave,fn);
  return ()=>window.removeEventListener(clave,fn);
}
function seleccionar(texto:string):string[] {
  try { const valor=JSON.parse(texto); return Array.isArray(valor)?valor.filter(id=>typeof id==="string"):[]; }
  catch { return []; }
}
export function useFavoritos() {
  return seleccionar(useSyncExternalStore(suscribir,leer,()=>"[]"));
}
function alternar(id:string) {
  const ids=seleccionar(leer());
  const guardar=!ids.includes(id);
  memoria=JSON.stringify(guardar?[...ids,id]:ids.filter(item=>item!==id));
  try { sessionStorage.setItem(clave,memoria); } catch { almacenamiento=false; }
  window.dispatchEvent(new Event(clave));
  return guardar;
}
export function Favorito({id,nombre}:{id:string;nombre:string}) {
  const guardado=useFavoritos().includes(id);
  const [aviso,avisar]=useState(false);
  useEffect(()=>{
    if (!aviso) return;
    const t=setTimeout(()=>avisar(false),3000);
    return ()=>clearTimeout(t);
  },[aviso]);
  return <span className="inline-flex flex-wrap items-center gap-2">
    <button aria-label={`Favorito: ${nombre}`} aria-pressed={guardado} className="min-h-11 px-2 text-jirka-red" onClick={()=>avisar(alternar(id))}>{guardado?"♥ Guardado":"♡ Guardar"}</button>
    {aviso && guardado && <span role="status" className="text-sm">Añadido a favoritos · <Link className="underline" href="/?favoritos=1">Ver favoritos</Link></span>}
  </span>;
}
