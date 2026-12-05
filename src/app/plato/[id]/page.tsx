import {Favorito} from "../../favoritos";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function Detalle({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if (!/^[a-z0-9-]{1,150}$/.test(id)) notFound();
  const url=new URL("/rest/v1/kenji_menu",process.env.SUPABASE_URL);
  url.searchParams.set("id","eq."+id);
  const res=await fetch(url,{cache:"no-store",headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY ?? ""},signal:AbortSignal.timeout(5000)});
  if (!res.ok) throw new Error("No se pudo consultar el plato");
  const [plato]=await res.json();
  return <main className="page-shell"><article className="welcome-card">
    <Link href="/" className="underline">Volver a la carta</Link>
    {plato ? <><p className="eyebrow mt-6">{plato.category}</p><h1>{plato.name}</h1>
      <p className="intro">{plato.description}</p><p className="mt-4 font-semibold">S/ {plato.price_pen.toFixed(2)} · {plato.availability?"Disponible":"Agotado"}</p><Favorito id={plato.id} nombre={plato.name}/><Link className="block underline" href="/?favoritos=1">Ver favoritos</Link></>
      : <p className="intro">Este plato ya no está publicado.</p>}
  </article></main>;
}
