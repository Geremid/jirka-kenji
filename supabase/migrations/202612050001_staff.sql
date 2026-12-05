create table kenji_private.staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table kenji_private.dishes add column revision integer not null default 0;
create table kenji_private.catalog_changes (
  changed_at timestamptz not null default now(),
  user_id uuid not null,
  dish_id text not null,
  revision integer not null,
  price_pen numeric not null,
  availability boolean,
  is_published boolean not null
);

create function public.kenji_staff_menu()
returns table(id text, category text, name text, price_pen numeric, availability boolean, is_published boolean, revision integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from kenji_private.staff s where s.user_id = auth.uid()) then
    raise insufficient_privilege;
  end if;
  return query select d.id,c.display_name,d.name,d.price_pen,d.availability,d.is_published,d.revision
    from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
    order by c.sort_order,d.name;
end $$;

create function public.kenji_staff_update(dish_id text, expected_revision integer, price numeric, available boolean, published boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from kenji_private.staff s where s.user_id=auth.uid()) then
    raise insufficient_privilege;
  end if;
  if price is null or not (price > 0 and price <= 99999999.99 and price = round(price,2))
    or published is null or (published and available is null) then
    raise invalid_parameter_value;
  end if;
  update kenji_private.dishes d set price_pen=price, availability=available,
    is_published=published, revision=d.revision+1 where d.id=dish_id and d.revision=expected_revision;
  if not found then return false; end if;
  insert into kenji_private.catalog_changes values(now(),auth.uid(),dish_id,expected_revision+1,price,available,published);
  return true;
end $$;
revoke all on function public.kenji_staff_menu(), public.kenji_staff_update(text,integer,numeric,boolean,boolean) from public, anon;
grant execute on function public.kenji_staff_menu(), public.kenji_staff_update(text,integer,numeric,boolean,boolean) to authenticated;
