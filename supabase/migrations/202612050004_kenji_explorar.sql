create function public.kenji_explorar(modo text, eleccion text, tipo text, excluidos text[])
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare respuesta jsonb;
begin
  if num_nulls(modo,eleccion,tipo,excluidos)>0 or cardinality(excluidos)>1000
    or modo not in ('m2','m4')
    or (modo='m2' and (eleccion not in ('autor','regional','fusion','japones','any') or tipo not in ('salado','postre','any')))
    or (modo='m4' and (eleccion not in ('dos','grupo','any') or tipo not in ('picar','diferente','postre','any')))
    then raise invalid_parameter_value; end if;
  with disponibles as (
    select d.id,d.name,d.description,d.price_pen,d.category_id,c.display_name,c.sort_order,
      d.seed->'attributes' a, coalesce(d.seed->>'is_featured'='true',false) destacado
    from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
    where d.is_published and d.availability is true
  ), atributos as (
    select *, category_id='makis' and a->>'pieces'='10' degustacion,
      a->>'shareable'='true' compartible, category_id='autor' autor,
      a->'discovery_tags' ? 'regional' regional,
      (a->'discovery_tags' ? 'fusion' or a->>'style'='fusion') fusion,
      a->>'style'='japones' japones from disponibles
  ), elegibles as (
    select *,case when autor then 1 when regional or fusion then 2 when japones then 3 else 4 end grupo,
      case when modo='m2' then array[case when a->>'course'='postre' then 'postre' else 'salado' end]
      else array_remove(array[
        case when category_id in ('age-mono','sashimi','teba') or degustacion or id='piqueo-de-fronteras' then 'picar' end,
        case when autor or (a->>'course'<>'postre' and jsonb_array_length(a->'discovery_tags')>0) then 'diferente' end,
        case when a->>'course'='postre' then 'postre' end],null) end tipos
    from atributos where case when modo='m4' then compartible or degustacion else
      case eleccion when 'autor' then autor when 'regional' then regional when 'fusion' then fusion when 'japones' then japones else true end end
  ), candidatos as (
    select *, case when modo='m4' and eleccion='dos' and a->>'serving'='dos' then 20 else 0 end +
      case when modo='m4' and compartible then 10 else 0 end puntos
    from elegibles where not(id=any(excluidos)) and (tipo='any' or tipo=any(tipos))
  ), categorias as (
    select *,row_number() over(partition by category_id order by puntos desc,destacado desc,id) puesto_cat from candidatos
  ), grupos as (
    select *,row_number() over(partition by grupo order by puesto_cat,destacado desc,sort_order,id) puesto_grupo from categorias
  ), primeros as (
    select *,row_number() over(order by
      case when modo='m2' and eleccion='any' and grupo<=3 and puesto_grupo=1 then grupo else 4 end,
      puntos desc,puesto_cat,destacado desc,sort_order,id) orden from grupos order by orden limit 3
  )
  select jsonb_build_object('disponible',exists(select from disponibles),'mas',(select count(*)>3 from candidatos),
    'opciones',coalesce((select jsonb_agg(distinct t) from elegibles cross join lateral unnest(tipos) t),'[]'::jsonb),
    'platos',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'description',description,'category',display_name,
      'price_pen',price_pen,'motivo',case when modo='m2' then description
      when a->>'serving'='dos' then 'Porción para dos personas.'
      when degustacion then 'Diez piezas para degustar.'
      when a->>'pieces' is not null and a->>'pieces_approximate'='false' then concat('Para compartir: ',a->>'pieces',' piezas.')
      else 'Una opción para compartir.' end) order by orden) from primeros),'[]'::jsonb)) into respuesta;
  return respuesta;
end $$;
revoke all on function public.kenji_explorar(text,text,text,text[]) from public;
grant execute on function public.kenji_explorar(text,text,text,text[]) to anon,authenticated;
