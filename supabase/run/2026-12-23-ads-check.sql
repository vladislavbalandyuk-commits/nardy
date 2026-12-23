-- read only: how many ads were shown and how many times there was none, by day and place (no names)
select e->>'d' as d, e->>'s' as s, sum(coalesce((e->>'r')::int,0)) as shown, sum(coalesce((e->>'i')::int,0)) as between_games, sum(coalesce((e->>'n')::int,0)) as none, count(*) as players
from profiles p, jsonb_array_elements(case when jsonb_typeof(p.ach->'adl')='array' then p.ach->'adl' else '[]'::jsonb end) e
group by 1,2 order by 1 desc,2 limit 14;
