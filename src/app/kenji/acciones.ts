"use server";

export type Sugerencia = { id:string; name:string; category:string; price_pen:number; description:string };
export async function recomendar(opcion:string, excluidos:string[]):Promise<{disponible:boolean;mas:boolean;platos:Sugerencia[]}> {
  if (!["entrada","fondo","sushi","postre","any"].includes(opcion) || !Array.isArray(excluidos) ||
    excluidos.length>1000 || excluidos.some(id=>typeof id!=="string" || id.length>150)) throw new Error("Selección inválida");
  const res = await fetch(new URL("/rest/v1/rpc/kenji_rapido",process.env.SUPABASE_URL), {
    method:"POST", cache:"no-store", signal:AbortSignal.timeout(5000),
    headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY ?? "", "Content-Type":"application/json"},
    body:JSON.stringify({opcion,excluidos}),
  });
  if (!res.ok) throw new Error("Kenji no está disponible");
  return res.json();
}
