import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

execFileSync(process.execPath, ["scripts/validate-menu.mjs"], { stdio: ["ignore", "ignore", "inherit"] });
const catalog = JSON.parse(readFileSync("menu.json", "utf8"));
// Hex encoding keeps catalog text independent of SQL quoting conventions.
const json = value => "convert_from(decode('" + Buffer.from(JSON.stringify(value)).toString("hex") + "','hex'),'UTF8')::jsonb";
console.log([
  "begin;",
  "insert into kenji_private.categories (id,display_name,sort_order,seed)",
  "select v->>'id',v->>'display_name',(v->>'sort_order')::integer,v",
  "from jsonb_array_elements(" + json(catalog.categories) + ") v on conflict (id) do nothing;",
  "insert into kenji_private.dishes (id,category_id,name,description,price_pen,seed)",
  "select v->>'id',v->>'category_id',v->>'name',v->>'description',(v->>'price_pen')::numeric,v",
  "from jsonb_array_elements(" + json(catalog.dishes) + ") v on conflict (id) do nothing;",
  "commit;",
].join("\n"));
