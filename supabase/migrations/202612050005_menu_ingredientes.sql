create or replace view public.kenji_menu with (security_barrier=true) as
select d.id,c.display_name as category,c.sort_order,d.name,d.description,d.price_pen,d.availability,
       coalesce(d.seed->'ingredients','[]'::jsonb) as ingredients
from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
where d.is_published and d.availability is not null;
