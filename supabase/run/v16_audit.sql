-- read only: which rights the browser roles have (names only, no player data)
select json_build_object(
 'norls',(select json_agg(relname) from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity),
 'pol',(select json_agg(tablename||'|'||cmd||'|'||array_to_string(roles,',')||'|'||left(coalesce(qual,''),50)||'|'||left(coalesce(with_check,''),50)) from pg_policies where schemaname='public'),
 'trg',(select json_agg(event_object_table||':'||trigger_name||':'||event_manipulation) from information_schema.triggers where trigger_schema='public'),
 'upd',(select json_agg(distinct table_name||'.'||column_name) from information_schema.column_privileges where table_schema='public' and grantee in ('authenticated','anon') and privilege_type='UPDATE'));
