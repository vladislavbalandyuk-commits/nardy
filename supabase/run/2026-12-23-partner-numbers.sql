-- read only: totals for the partner idea (no names)
select (select count(*) from profiles p join auth.users u on u.id=p.id where not u.is_anonymous) registered,
 (select count(*) from profiles where jsonb_typeof(ach->'days')='array' and ach->'days'->>-1 >= to_char(now()-interval '7 days','YYYY-MM-DD')) active7,
 (select count(*) from profiles where ach->>'refBy' is not null) came_by_invite,
 (select count(distinct ach->>'refBy') from profiles where ach->>'refBy' is not null) inviters,
 (select sum(coalesce((e->>'r')::int,0)) from profiles p, jsonb_array_elements(case when jsonb_typeof(p.ach->'adl')='array' then p.ach->'adl' else '[]'::jsonb end) e) rewarded_30d,
 (select sum(coalesce((e->>'i')::int,0)) from profiles p, jsonb_array_elements(case when jsonb_typeof(p.ach->'adl')='array' then p.ach->'adl' else '[]'::jsonb end) e) between_30d;
