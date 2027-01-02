-- read-only: the week in sums (active, new, kept the next day, ads, where new people came from), no player data
with pr as (select p.id, p.ach, p.name, u.created_at, coalesce(u.is_anonymous,false) an from profiles p join auth.users u on u.id=p.id where coalesce(p.name,'') !~ '^Probe[AF]?[0-9]+$' and coalesce(u.email,'') !~ '^uprobe'),
dd as (select pr.id, d from pr, jsonb_array_elements_text(case when jsonb_typeof(pr.ach->'days')='array' then pr.ach->'days' else '[]'::jsonb end) d)
select json_build_object(
 'act',(select json_agg(t) from (select d, count(distinct id) n from dd group by 1 order by 1 desc limit 14) t),
 'new',(select json_agg(t) from (select to_char(created_at at time zone 'Europe/Kiev','YYYY-MM-DD') d, count(*) n, count(*) filter (where not an) reg from pr group by 1 order by 1 desc limit 14) t),
 'kept',(select json_build_object('new',count(*),'next_day',count(*) filter (where exists(select 1 from dd where dd.id=pr.id and right(dd.d,5)=to_char((pr.created_at at time zone 'Europe/Kiev')+interval '1 day','MM-DD')))) from pr where created_at>now()-interval '9 days' and created_at<now()-interval '2 days'),
 'src',(select json_agg(t) from (select left(coalesce(ach->'src'->>'s',ach->>'src','?'),24) s, count(*) n from pr where created_at>now()-interval '10 days' group by 1 order by 2 desc limit 15) t),
 'ads',(select json_agg(t) from (select x->>'d' d, x->>'s' s, sum(coalesce((x->>'r')::int,0)) r, sum(coalesce((x->>'i')::int,0)) i, sum(coalesce((x->>'n')::int,0)) n from pr, jsonb_array_elements(case when jsonb_typeof(ach->'adl')='array' then ach->'adl' else '[]'::jsonb end) x group by 1,2 order by 1 desc limit 14) t)) r;
