"use server";

export type Sugerencia = { id:string; name:string; category:string; price_pen:number; description:string };
export async function explorar(modo:"m2"|"m4", eleccion:string,tipo:string,excluidos:string[]) {
  return consultar("kenji_explorar",{modo,eleccion,tipo,excluidos}) as Promise<{
    disponible:boolean;mas:boolean;opciones:string[];platos:(Sugerencia & {motivo:string})[]
  }>;
}
export type Preferencias = {modo:"m1"|"m3"; ingrediente:string; perfil:string; picante:string; curso:string};
export async function porGustos(p:Preferencias, excluidos:string[]) {
  return consultar("kenji_gustos",{modo:p.modo,ingrediente:p.ingrediente,perfil:p.perfil,picante:p.picante,curso:p.curso,excluidos});
}
export async function recomendar(opcion:string, excluidos:string[]):Promise<{disponible:boolean;mas:boolean;platos:Sugerencia[]}> {
  if (!["entrada","fondo","sushi","postre","any"].includes(opcion) || !Array.isArray(excluidos) ||
    excluidos.length>1000 || excluidos.some(id=>typeof id!=="string" || id.length>150)) throw new Error("Selección inválida");
  return consultar("kenji_rapido",{opcion,excluidos});
}
async function consultar(nombre:string,datos:object):Promise<{disponible:boolean;mas:boolean;platos:Sugerencia[]}> {
  const res = await fetch(new URL("/rest/v1/rpc/"+nombre,process.env.SUPABASE_URL), {
    method:"POST", cache:"no-store", signal:AbortSignal.timeout(5000),
    headers:{apikey:process.env.SUPABASE_PUBLISHABLE_KEY ?? "", "Content-Type":"application/json"},
    body:JSON.stringify(datos),
  });
  if (!res.ok) throw new Error("Kenji no está disponible");
  return res.json();
}
