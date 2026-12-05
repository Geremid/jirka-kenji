"use client";
import {Favorito} from "../favoritos";

import {useState} from "react";
import {explorar} from "./acciones";

const descubrimientos = {autor:"Creaciones de Jirka", regional:"Sabores con identidad regional", fusion:"Fusión peruano-japonesa", japones:"Estilo japonés", any:"Sorpréndeme"};
const grupos = {dos:"2 personas", grupo:"3 o más", any:"Me da igual"};
const experiencias:Record<string,string> = {salado:"Algo salado", postre:"Un postre", picar:"Algo para picar", diferente:"Una experiencia diferente", any:"Me da igual"};

export default function Explorar({modo}:{modo:"m2"|"m4"}) {
  const [paso,ir]=useState(1);
  const [primera,elegir]=useState("");
  const [segunda,preferir]=useState("any");
  const [resultado,mostrar]=useState<Awaited<ReturnType<typeof explorar>>>();
  const [vistos,recordar]=useState<string[]>([]);
  const [ocupado,esperar]=useState(false);
  const [error,avisar]=useState("");
  async function consultar(valor:string,tipo:string,excluidos:string[],inicial=false) {
    esperar(true); avisar("");
    try {
      const r=await explorar(modo,valor,tipo,excluidos);
      elegir(valor); preferir(tipo); mostrar(r); recordar([...excluidos,...r.platos.map(p=>p.id)]);
      ir(inicial && r.opciones.length>1 ? 2 : 3);
    } catch {avisar("No pude consultar la carta. Inténtalo de nuevo.");}
    finally {esperar(false);}
  }
  return <section className="mt-5">
    {paso<3 && <small>Pregunta {paso} de 2</small>}
    <h3 className="my-3 text-xl font-semibold">{paso===3?"Sugerencias de Kenji":paso===1
      ? modo==="m2"?"¿Qué te gustaría descubrir?":"¿Con cuántas personas compartirás?"
      : modo==="m2"?"¿Qué tipo de experiencia prefieres?":"¿Qué les gustaría compartir?"}</h3>
    <div className="flex flex-wrap gap-2">
      {paso===1 && Object.entries(modo==="m2"?descubrimientos:grupos).map(([id,label])=><button key={id} className="rounded-full border px-3 py-2" disabled={ocupado} onClick={()=>consultar(id,"any",[],true)}>{label}</button>)}
      {paso===2 && [...(resultado?.opciones??[]),"any"].map(id=><button key={id} className="rounded-full border px-3 py-2" disabled={ocupado} onClick={()=>consultar(primera,id,[])}>{experiencias[id]}</button>)}
    </div>
    <p role="status">{ocupado?"Consultando la carta…":error}</p>
    {paso===3 && resultado && <>
      {!resultado.platos.length && <p>{resultado.disponible?"No encontré platos para esa elección. Puedes cambiar tus preferencias.":"Todavía no hay platos disponibles para recomendar."}</p>}
      <ul>{resultado.platos.map(p=><li key={p.id} className="border-t py-3"><small>{p.category}</small><h4 className="font-bold">{p.name} · S/ {p.price_pen.toFixed(2)}</h4><p>{p.motivo}</p>
        <a className="underline" href={"/plato/"+encodeURIComponent(p.id)}>Ver plato</a><Favorito id={p.id} nombre={p.name}/></li>)}</ul>
      {resultado.mas && <button disabled={ocupado} className="mr-4 underline" onClick={()=>consultar(primera,segunda,vistos)}>Ver otras opciones</button>}
    </>}
    {paso>1 && <button disabled={ocupado} className="my-3 underline" onClick={()=>{ir(1);avisar("");}}>{paso===2?"Volver":"Cambiar mis preferencias"}</button>}
  </section>;
}
