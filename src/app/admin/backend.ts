import { cookies } from "next/headers";

export const sessionName = "kenji_staff";
export async function token() {
  return (await cookies()).get(sessionName)?.value;
}
export async function request(path: string, body: object, access?: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    return await fetch(new URL(path,url), {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { apikey:key, "Content-Type":"application/json", ...(access && {Authorization:`Bearer ${access}`}) },
      body: JSON.stringify(body),
    });
  } catch { return null; }
}
