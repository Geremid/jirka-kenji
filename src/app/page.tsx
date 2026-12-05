import { connection } from "next/server";
import PanelKenji from "./kenji/panel";

type Plato = { id: string; category: string; name: string; description: string; price_pen: number; availability: boolean };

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

export default async function Home() {
  await connection();
  const platos = await obtenerCarta();
  return (
    <main className="page-shell">
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">JIRKA NIKKEI · HUARAZ</p>
        <h1 id="welcome-title">La carta</h1>
        {platos === null ? <p role="alert">No pudimos cargar la carta. Vuelve a intentarlo en un momento.</p>
          : platos.length === 0 ? <p className="intro">Estamos preparando la carta. Consulta los platos disponibles con nuestro personal.</p>
          : <ul>{platos.map(plato => <li id={"plato-"+plato.id} className="mt-6 border-t pt-3" key={plato.id}>
            <small>{plato.category}</small><h2 className="text-2xl font-semibold"><a href={"/plato/"+encodeURIComponent(plato.id)}>{plato.name}</a></h2>
            <p>{plato.description}</p><p>S/ {plato.price_pen.toFixed(2)} {plato.availability ? "" : "· Agotado"}</p>
          </li>)}</ul>}
        {process.env.NODE_ENV === "development" && (
          <a href="/vista-previa" className="mt-5 block underline">Explorar la carta de muestra</a>
        )}
      </section>
      <PanelKenji />
    </main>
  );
}
