import { entrar, guardar, salir } from "./actions";
import { request, token } from "./backend";

type Plato = {id:string; category:string; name:string; revision:number; price_pen:number; availability:boolean|null; is_published:boolean};
const mensajes: Record<string,string> = {
  acceso:"Comprueba tus credenciales y que tengas acceso de personal.", sesion:"Vuelve a iniciar sesión.",
  invalido:"Revisa el precio y confirma la disponibilidad antes de publicar.", error:"No se pudo guardar el cambio.",
  conflicto:"Otra persona actualizó este plato. Revisa los datos e inténtalo de nuevo.", guardado:"Cambio guardado.",
};
const control = "block rounded border bg-white p-2 w-full";
const boton = "rounded bg-black px-4 py-2 text-white";
export default async function Admin({searchParams}:{searchParams:Promise<{estado?:string}>}) {
  const access = await token();
  const res = access ? await request("/rest/v1/rpc/kenji_staff_menu",{},access) : null;
  const platos: Plato[] | null = res?.ok ? await res.json() : null;
  const estado = (await searchParams).estado ?? "";
  return <main className="mx-auto max-w-5xl px-5 py-10">
    <p className="eyebrow">JIRKA NIKKEI · PERSONAL</p>
    <h1 className="mb-5 text-4xl font-bold">Administrar la carta</h1>
    {Object.hasOwn(mensajes,estado) && <p role="status" className="my-4">{mensajes[estado]}</p>}
    {platos === null ? <form action={entrar} className="grid max-w-sm gap-4">
      {access && <p role="alert">No se pudo acceder al catálogo. Vuelve a iniciar sesión.</p>}
      <label>Correo del personal<input required className={control} type="email" name="email" autoComplete="username"/></label>
      <label>Contraseña<input required className={control} type="password" name="password" autoComplete="current-password"/></label>
      <button className={boton}>Entrar</button>
    </form> : <>
      <form action={salir}><button className="underline">Cerrar sesión</button></form>
      {platos.map(p=><form key={p.id+"-"+p.revision} action={guardar} className="my-5 grid gap-3 border-t pt-4 sm:grid-cols-4">
        <div className="sm:col-span-4"><small>{p.category}</small><h2 className="text-xl font-semibold">{p.name}</h2></div>
        <input type="hidden" name="id" value={p.id}/><input type="hidden" name="revision" value={p.revision}/>
        <label>Precio (S/)<input className={control} required type="number" name="precio" step=".01" min=".01" max="99999999.99" defaultValue={p.price_pen}/></label>
        <label>Disponibilidad<select className={control} name="disponibilidad" defaultValue={p.availability===null?"pendiente":p.availability?"disponible":"agotado"}>
          <option value="pendiente">Por confirmar</option><option value="disponible">Disponible</option><option value="agotado">Agotado</option>
        </select></label>
        <label className="self-end p-2"><input type="checkbox" name="publicado" defaultChecked={p.is_published}/> Publicado</label>
        <button className={boton+" self-end"}>Guardar</button>
      </form>)}
    </>}
  </main>;
}
