import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const catalogPath = resolve(process.cwd(), "menu.json");
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNullable(value, predicate) {
  return value === null || predicate(value);
}

if (!isObject(catalog)) {
  console.error("La raíz del catálogo debe ser un objeto.");
  process.exit(1);
}

check(typeof catalog.schema_version === "string", "Falta schema_version.");
check(typeof catalog.catalog_version === "string", "Falta catalog_version.");
check(catalog.currency === "PEN", "currency debe ser PEN.");
check(catalog.locale === "es-PE", "locale debe ser es-PE.");
check(typeof catalog.source === "string", "source debe ser texto.");
check(typeof catalog.status === "string", "status debe ser texto.");
check(isObject(catalog.policies), "policies debe ser un objeto.");
check(Array.isArray(catalog.categories), "categories debe ser una lista.");
check(Array.isArray(catalog.dishes), "dishes debe ser una lista.");

if (!Array.isArray(catalog.categories) || !Array.isArray(catalog.dishes)) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const categoryIds = new Set();
for (const [index, category] of catalog.categories.entries()) {
  const at = `categories[${index}]`;
  check(isObject(category), `${at} debe ser un objeto.`);
  if (!isObject(category)) continue;
  check(typeof category.id === "string" && category.id.length > 0, `${at}.id es obligatorio.`);
  check(typeof category.name === "string" && category.name.length > 0, `${at}.name es obligatorio.`);
  check(typeof category.display_name === "string" && category.display_name.length > 0, `${at}.display_name es obligatorio.`);
  check(Number.isInteger(category.sort_order) && category.sort_order > 0, `${at}.sort_order debe ser un entero positivo.`);
  check(isObject(category.common), `${at}.common debe ser un objeto.`);
  if (categoryIds.has(category.id)) errors.push(`ID de categoría duplicado: ${category.id}`);
  categoryIds.add(category.id);
}

const dishIds = new Set();
let unavailableCount = 0;
let internalNoteCount = 0;
let mediaReadyCount = 0;
const knownSpice = new Set(["ninguno", "suave", "medio", "intenso"]);
const knownDiet = new Set(["vegano_base", "vegetariano_base", "no_vegetariano"]);
const knownCourse = new Set(["salado", "entrada", "postre"]);
const knownServing = new Set(["dos", "individual"]);
const knownRawState = new Set(["contains_raw", "surface_seared", "cooked_confirmed"]);

for (const [index, dish] of catalog.dishes.entries()) {
  const at = `dishes[${index}]`;
  check(isObject(dish), `${at} debe ser un objeto.`);
  if (!isObject(dish)) continue;

  for (const field of ["id", "category_id", "name", "description"]) {
    check(typeof dish[field] === "string" && dish[field].length > 0, `${at}.${field} es obligatorio.`);
  }
  check(Number.isFinite(dish.price_pen) && dish.price_pen > 0, `${at}.price_pen debe ser positivo.`);
  check(Array.isArray(dish.ingredients) && dish.ingredients.every((item) => typeof item === "string"), `${at}.ingredients debe ser una lista de textos.`);
  check(isObject(dish.attributes), `${at}.attributes debe ser un objeto.`);
  check(isNullable(dish.availability, (value) => typeof value === "boolean"), `${at}.availability debe ser booleano o null.`);
  check(typeof dish.is_published === "boolean", `${at}.is_published debe ser booleano.`);
  check(isNullable(dish.is_new, (value) => typeof value === "boolean"), `${at}.is_new debe ser booleano o null.`);
  check(isNullable(dish.is_featured, (value) => typeof value === "boolean"), `${at}.is_featured debe ser booleano o null.`);
  check(isObject(dish.media), `${at}.media debe ser un objeto.`);
  check(isNullable(dish.internal_note, (value) => typeof value === "string"), `${at}.internal_note debe ser texto o null.`);

  if (dishIds.has(dish.id)) errors.push(`ID de plato duplicado: ${dish.id}`);
  dishIds.add(dish.id);
  check(categoryIds.has(dish.category_id), `${at} referencia una categoría desconocida: ${dish.category_id}.`);
  if (dish.availability !== true) unavailableCount++;
  if (typeof dish.internal_note === "string" && dish.internal_note.trim().length > 0) internalNoteCount++;

  if (isObject(dish.media)) {
    check(isNullable(dish.media.cover_image, (value) => typeof value === "string"), `${at}.media.cover_image debe ser texto o null.`);
    check(isNullable(dish.media.cover_video, (value) => typeof value === "string"), `${at}.media.cover_video debe ser texto o null.`);
    check(Array.isArray(dish.media.photos) && dish.media.photos.every((item) => typeof item === "string"), `${at}.media.photos debe ser una lista de textos.`);
    if (dish.media.cover_image || dish.media.cover_video || dish.media.photos?.length > 0) mediaReadyCount++;
  }

  if (!isObject(dish.attributes)) continue;
  const attributes = dish.attributes;
  for (const field of ["proteins", "flavors", "textures", "methods", "discovery_tags", "inferred_flavors", "inferred_textures"]) {
    check(Array.isArray(attributes[field]) && attributes[field].every((item) => typeof item === "string"), `${at}.attributes.${field} debe ser una lista de textos.`);
  }
  check(isNullable(attributes.spice_level, (value) => knownSpice.has(value)), `${at}.attributes.spice_level no es válido.`);
  check(isNullable(attributes.diet, (value) => knownDiet.has(value)), `${at}.attributes.diet no es válido.`);
  check(isNullable(attributes.serving, (value) => knownServing.has(value)), `${at}.attributes.serving no es válido.`);
  check(isNullable(attributes.raw_or_seared_protein, (value) => knownRawState.has(value)), `${at}.attributes.raw_or_seared_protein no es válido.`);
  check(knownCourse.has(attributes.course), `${at}.attributes.course no es válido.`);
  check(isNullable(attributes.temperature, (value) => typeof value === "string"), `${at}.attributes.temperature debe ser texto o null.`);
  check(typeof attributes.style === "string", `${at}.attributes.style debe ser texto.`);
  check(isNullable(attributes.pieces, (value) => Number.isInteger(value) && value > 0), `${at}.attributes.pieces debe ser un entero positivo o null.`);
  check(isNullable(attributes.shareable, (value) => typeof value === "boolean"), `${at}.attributes.shareable debe ser booleano o null.`);
  check(typeof attributes.pieces_approximate === "boolean", `${at}.attributes.pieces_approximate debe ser booleano.`);
  check(isNullable(attributes.has_wasabi, (value) => typeof value === "boolean"), `${at}.attributes.has_wasabi debe ser booleano o null.`);

  if (dish.is_published && dish.availability === null) {
    errors.push(`${at} no puede estar publicado con disponibilidad desconocida.`);
  }
}

if (categoryIds.size !== catalog.categories.length) errors.push("Hay IDs de categoría duplicados.");
if (dishIds.size !== catalog.dishes.length) errors.push("Hay IDs de plato duplicados.");

if (errors.length > 0) {
  console.error(`Validación fallida (${errors.length} errores):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Catálogo válido: ${catalog.dishes.length} platos, ${catalog.categories.length} categorías, IDs únicos y referencias completas.`);
console.log(`Estado actual: ${unavailableCount} platos no recomendables; ${internalNoteCount} notas internas; ${mediaReadyCount} platos con algún medio cargado.`);
