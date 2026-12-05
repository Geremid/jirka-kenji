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

La base técnica de Next.js está preparada. La interfaz actual es una pantalla de arranque; no representa todavía la carta terminada ni una implementación de Kenji.
