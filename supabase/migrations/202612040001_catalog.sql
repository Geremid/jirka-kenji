create schema if not exists kenji_private;
revoke all on schema kenji_private from public, anon, authenticated;

create table kenji_private.categories (
  id text primary key,
  display_name text not null,
  sort_order integer not null,
  seed jsonb not null
);

create table kenji_private.dishes (
  id text primary key,
  category_id text not null references kenji_private.categories,
  name text not null,
  description text not null,
  price_pen numeric(10,2) not null check (price_pen > 0),
  availability boolean,
  is_published boolean not null default false,
  seed jsonb not null,
  check (not is_published or availability is not null)
);

-- The view owner reads private tables. Consumers get only these columns and rows.
create view public.kenji_menu with (security_barrier=true) as
select d.id, c.display_name as category, c.sort_order, d.name, d.description,
       d.price_pen, d.availability
from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
where d.is_published and d.availability is not null;
revoke all on public.kenji_menu from public, anon, authenticated;
grant select on public.kenji_menu to anon, authenticated;
