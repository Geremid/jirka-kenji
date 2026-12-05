import { connection } from "next/server";
import PanelKenji from "./kenji/panel";

import Carta, {type Plato} from "./carta";

async function obtenerCarta(): Promise<Plato[] | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const endpoint = new URL("/rest/v1/kenji_menu", url);
    endpoint.searchParams.set("order", "sort_order.asc,name.asc,id.asc");
    const response = await fetch(endpoint, { headers: { apikey: key }, cache: "no-store", signal: AbortSignal.timeout(5000) });
    return response.ok ? await response.json() : null;
  } catch { return null; }
}

export default async function Home({searchParams}:{searchParams:Promise<{favoritos?:string}>}) {
  await connection();
  const platos = await obtenerCarta();
  const guardados=(await searchParams).favoritos==="1";
  return (
    <main className="mx-auto max-w-5xl px-5 pt-8 pb-24">
      <section className="min-w-0" aria-labelledby="welcome-title">
        <p className="eyebrow">JIRKA NIKKEI · HUARAZ</p>
        <h1 id="welcome-title" className="text-5xl font-bold">{guardados?"Mis favoritos":"La carta"}</h1>
        {platos === null ? <p role="alert">No pudimos cargar la carta. Vuelve a intentarlo en un momento.</p>
          : <Carta platos={platos} guardados={guardados}/>}
        {process.env.NODE_ENV === "development" && (
          <a href="/vista-previa" className="mt-5 block underline">Explorar la carta de muestra</a>
        )}
      </section>
      <PanelKenji />
    </main>
  );
}
