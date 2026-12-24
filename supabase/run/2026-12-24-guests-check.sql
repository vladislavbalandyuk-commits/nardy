-- read only: who the guests of the last 7 days are (totals, no names)
select to_char(u.created_at at time zone 'Europe/Kyiv','MM-DD') d, coalesce(p.ach->'src'->>'s','?') src, coalesce(p.ach->>'plat','?') plat,
 exists(select 1 from auth.sessions s where s.user_id=u.id and s.user_agent ilike '%headless%') robot,
 count(*) n, count(*) filter (where coalesce(p.played,0)>0 or jsonb_typeof(p.ach->'gd')='array') played
from auth.users u left join profiles p on p.id=u.id where u.is_anonymous and u.created_at>now()-interval '7 days' group by 1,2,3,4 order by 1,2;
