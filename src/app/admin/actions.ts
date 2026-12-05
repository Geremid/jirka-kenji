"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { request, sessionName, token } from "./backend";

export async function entrar(form: FormData) {
  const response = await request("/auth/v1/token?grant_type=password", { email:form.get("email"), password:form.get("password") });
  if (!response?.ok) redirect("/admin?estado=acceso");
  const session = await response.json();
  const permiso = await request("/rest/v1/rpc/kenji_staff_menu", {}, session.access_token);
  if (!permiso?.ok) redirect("/admin?estado=acceso");
  (await cookies()).set(sessionName,session.access_token,{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",path:"/admin",maxAge:session.expires_in});
  redirect("/admin");
}
export async function salir() {
  const access = await token();
  if (access) await request("/auth/v1/logout?scope=local",{},access);
  (await cookies()).set(sessionName,"",{path:"/admin",maxAge:0});
  redirect("/admin");
}
export async function guardar(form: FormData) {
  const access = await token();
  if (!access) redirect("/admin?estado=sesion");
  const estado = form.get("disponibilidad");
  const published = form.get("publicado")==="on";
  const precio = String(form.get("precio") ?? "");
  if (!["pendiente","disponible","agotado"].includes(String(estado)) || (published && estado==="pendiente") ||
    !/^\d{1,8}(\.\d{1,2})?$/.test(precio) || Number(precio)<=0) redirect("/admin?estado=invalido");
  const response = await request("/rest/v1/rpc/kenji_staff_update", {
    dish_id:form.get("id"), expected_revision:Number(form.get("revision")), price:Number(precio),
    available:estado==="pendiente"?null:estado==="disponible", published,
  },access);
  if (!response?.ok) redirect("/admin?estado=error");
  redirect(await response.json() === true ? "/admin?estado=guardado" : "/admin?estado=conflicto");
}
