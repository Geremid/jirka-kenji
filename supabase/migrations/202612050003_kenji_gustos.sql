create function public.kenji_gustos(modo text, ingrediente text, perfil text, picante text, curso text, excluidos text[])
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  resultado jsonb;
  sabores text[] := case perfil when 'ligero' then array['ligero','refrescante']
    when 'acido' then array['acido','citrico'] when 'intenso' then array['ahumado','umami'] else array[perfil] end;
  textura text := case perfil when 'intenso' then 'consistente' when 'crocante' then 'crocante' end;
begin
  if num_nulls(modo,ingrediente,perfil,picante,curso,excluidos)>0 or cardinality(excluidos)>1000
    or ingrediente not in ('any','pescado','mariscos','pollo','carne','vegetariano','vegano')
    or (modo='m1' and (perfil not in ('any','ligero','crocante','intenso','dulce') or picante<>'any'
      or ingrediente='vegano' or (perfil='dulce' and ingrediente<>'any') or (perfil<>'dulce' and curso<>'any')))
    or (modo='m3' and (perfil not in ('any','ligero','crocante','salado','dulce','agridulce','acido','ahumado','umami') or curso<>'any'))
    or modo not in ('m1','m3') or curso not in ('any','salado','postre')
    or picante not in ('any','ninguno','suave','medio','intenso') then raise invalid_parameter_value; end if;
  with elegibles as (
    select d.*,c.display_name,c.sort_order,d.seed->'attributes' a
    from kenji_private.dishes d join kenji_private.categories c on c.id=d.category_id
    where d.is_published and d.availability is true
  ), filtrados as (
    select *,case
      when a->'flavors' ?| sabores then 40 else 0 end +
      case when a->'textures' ? textura then 20 else 0 end +
      case when perfil='dulce' and a->'flavors' ? 'dulce_sutil' and not (a->'flavors' ? 'dulce') then 15 else 0 end +
      case when (a->'inferred_flavors' ?| sabores and not (a->'flavors' ?| sabores))
        or (a->'inferred_textures' ? textura and not (a->'textures' ? textura)) then 8 else 0 end puntos
    from elegibles where not(id=any(excluidos))
      and (modo<>'m1' or perfil in ('dulce','any') or a->>'course'<>'postre')
      and (curso='any' or (curso='salado' and a->>'course' in ('entrada','salado')) or a->>'course'=curso)
      and (picante='any' or (a->>'spice_level'=picante and (picante<>'ninguno' or a->>'has_wasabi' is distinct from 'true')))
      and case ingrediente when 'any' then true when 'vegetariano' then a->>'diet' in ('vegano_base','vegetariano_base')
        when 'vegano' then a->>'diet'='vegano_base'
        when 'pescado' then a->'proteins' ?| array['salmon','atun','corvina','trucha','pejerrey','pescado_no_especificado']
        when 'mariscos' then a->'proteins' ?| array['langostino','pulpo','cangrejo','calamar','conchas']
        when 'carne' then a->'proteins' ?| array['res','cerdo'] else a->'proteins' ? 'pollo' end
  ), ordenados as (
    select *,row_number() over(partition by category_id,puntos order by (seed->>'is_featured')::boolean desc nulls last,id) posicion
    from filtrados
  ), primeros as (
    select *,row_number() over(order by puntos desc,posicion,(seed->>'is_featured')::boolean desc nulls last,sort_order,id) orden
    from ordenados order by orden limit 3
  )
  select jsonb_build_object('disponible',exists(select from elegibles),'mas',(select count(*)>3 from filtrados),
    'platos',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'category',display_name,'price_pen',price_pen,'description',description)
      order by orden) from primeros),'[]'::jsonb)) into resultado;
  return resultado;
end $$;
revoke all on function public.kenji_gustos(text,text,text,text,text,text[]) from public;
grant execute on function public.kenji_gustos(text,text,text,text,text,text[]) to anon,authenticated;
