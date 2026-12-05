# Contrato del catálogo Kenji

## Fuente y estados

`menu.json` es la semilla versionada del catálogo. La base de datos será la fuente vigente una vez que exista administración. La importación deberá ser idempotente por `id` y no sobrescribir cambios administrativos en cada despliegue.

- `availability: null` significa que el restaurante todavía no confirmó disponibilidad.
- `is_published: false` mantiene el plato fuera de la web pública.
- Solo `is_published: true` y disponibilidad confirmada (`true` o `false`) pueden formar una respuesta pública.
- Kenji solo recomienda `is_published: true && availability: true`.
- Un plato publicado con `availability: false` se puede mostrar agotado en la carta, pero nunca recomendar.
- Las listas vacías y los valores `null` significan dato desconocido, no una característica negativa.

## Separación interna y pública

El catálogo completo vive en el servidor. No copiar `menu.json` a `public/`, no importar el catálogo completo desde componentes cliente y no devolver `CatalogDish` directamente desde una API.

`src/lib/catalog/contracts.ts` define la forma interna `CatalogDish` y la lista positiva de campos en `PublicDish`. La proyección pública incluye datos editoriales que el administrador aprobó al publicar: identidad del plato, precio, descripción, ingredientes, perfil confirmado, porción, disponibilidad, distintivos aprobados y medios publicados.

La proyección omite `internal_note`, proteínas normalizadas, métodos, estado de cocción, etiquetas de descubrimiento, valores inferidos y el objeto `attributes` completo. Estos campos permanecen disponibles solo en el servidor para reglas y revisión.

## Validación

Ejecutar desde la raíz del repositorio:

```sh
node scripts/validate-menu.mjs
```

La validación comprueba campos esenciales, tipos y valores permitidos, precios, IDs duplicados, referencias de categoría y el invariante de que un plato publicado no tenga disponibilidad desconocida. No publica ni modifica el catálogo.

El catálogo V1.1 contiene 12 categorías y 74 platos. Todos comienzan sin publicar, con disponibilidad desconocida y sin medios reales. No convertir este estado inicial en datos de producción.
