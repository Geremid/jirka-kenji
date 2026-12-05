create function public.kenji_rapido(opcion text, excluidos text[] default '{}')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare resultado jsonb;
begin
  if opcion is null or opcion not in ('entrada','fondo','sushi','postre','any')
     or excluidos is null or cardinality(excluidos)>1000 then
    raise invalid_parameter_value;
  end if;
  with elegibles as (
    select d.id,d.name,d.price_pen,d.description,d.category_id,c.display_name,c.sort_order,
      coalesce(d.seed->'is_featured'='true'::jsonb,false) as destacado
    from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
    where d.is_published and d.availability is true
  ), candidatos as (
    select *,row_number() over(partition by category_id order by destacado desc,id) as posicion
    from elegibles where not(id=any(excluidos)) and case opcion
      when 'entrada' then category_id in ('age-mono','sashimi','nigiris')
      when 'fondo' then category_id in ('oshokuji','ramen','yakimeshi','poke','peru-ryori')
      when 'sushi' then category_id in ('makis','nigiris')
      when 'postre' then category_id='postres' else true end
  ), primeros as (
    select * from candidatos order by posicion,destacado desc,sort_order,id limit 3
  )
  select jsonb_build_object('disponible',exists(select from elegibles),
    'mas',(select count(*)>3 from candidatos),
    'platos',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'price_pen',price_pen,
      'category',display_name,'description',description) order by posicion,destacado desc,sort_order,id) from primeros),'[]'::jsonb))
  into resultado;
  return resultado;
end $$;
revoke all on function public.kenji_rapido(text,text[]) from public;
grant execute on function public.kenji_rapido(text,text[]) to anon, authenticated;
