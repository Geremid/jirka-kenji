# Jirka Kenji

Plataforma web en desarrollo para la carta digital interactiva de Jirka Nikkei, Huaraz.

La experiencia y los límites del producto se definen en `PRD.md`. Las reglas de Kenji están en `KENJI_LOGIC.md`; el catálogo V1.1 es una semilla pendiente de revisión, no datos listos para publicar. El estado del contrato del catálogo está en `docs/catalog-contract.md`.

## Requisitos locales

- Node.js 20.9 o posterior.
- pnpm 11.25.0, fijado en `package.json`.

## Iniciar

```sh
pnpm install
pnpm dev
```

Abre `http://localhost:3000` para ver el entorno local.

## Validar la semilla

```sh
pnpm validate:catalog
```

La carta inicia sin publicar, con disponibilidad desconocida y sin medios reales. Mantén esas condiciones hasta que el equipo de Jirka revise y publique cada plato.

## Reglas de datos

- Mantén `menu.json` en el servidor. No lo copies a `public/` ni lo importes desde componentes cliente.
- Las respuestas públicas deben construirse con la lista positiva de campos de `toPublicDish` en `src/lib/catalog/contracts.ts`.
- No devuelvas `internal_note`, `attributes` completo ni etiquetas inferidas a la web pública.
- No guardes credenciales en el repositorio. Los archivos `.env*` están ignorados; `.env.example` sí puede versionarse sin secretos.

## Situación

La carta pública consulta Supabase. El personal gestiona precios y estados desde el panel local.

## Publicación local con Supabase Studio

Con Docker Desktop activo, genera la semilla desde la raíz en PowerShell 7 e inicia Supabase:

```powershell
node scripts/catalog-seed.mjs | Set-Content -Encoding utf8NoBOM supabase/seed.sql
pnpm dlx supabase start
```

La primera inicialización aplica la migración e importa 74 borradores en una transacción. En una base existente aplica la migración pendiente y ejecuta el SQL de la semilla mediante una conexión administrativa. Repetir la semilla conserva todos los registros existentes.

En `.env.local` configura `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` con la URL de la API local y la clave publicable que indica Supabase. Reinicia Next.js si cambias estas variables.

En Studio local, abre el editor de tablas, selecciona el esquema `kenji_private` y abre `dishes`. Tras revisar un plato, guarda `availability=true` e `is_published=true`. Abre la raíz de la web para verlo. Cambia `availability` a `false` y recarga la carta para ver «Agotado». Vuelve a desmarcar `is_published` para ocultarlo. Studio es una herramienta de desarrollo con acceso administrativo.
## Acceso al panel del personal

Abre `/admin` para editar precios, confirmar disponibilidad y publicar u ocultar platos. En Supabase Studio local, crea la cuenta desde Authentication → Users con el correo de la persona y confirma el correo. Copia su UUID y ejecuta en el editor SQL, sustituyendo el marcador:

```sql
insert into kenji_private.staff (user_id) values ('UUID_DE_LA_CUENTA') on conflict do nothing;
```

Para retirar el permiso, elimina esa fila de `kenji_private.staff`. Cada lectura y guardado comprueba la membresía. La sesión del panel dura hasta el vencimiento del token de acceso y después solicita iniciar sesión de nuevo. El historial de cambios de precio y estado se guarda en `kenji_private.catalog_changes`.

