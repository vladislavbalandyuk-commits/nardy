-- 1.43.0: how far newcomers get: counters per day, step and platform, no player ids
create table if not exists public.fun_log (d date not null, k text not null, p text not null, n int not null default 0, primary key (d,k,p));
alter table public.fun_log enable row level security;
create or replace function public.fun_add(_k text, _p text) returns void language sql security definer set search_path=public as $$
 insert into fun_log(d,k,p,n) values ((now() at time zone 'Europe/Kyiv')::date,_k,_p,1) on conflict (d,k,p) do update set n=fun_log.n+1 $$;
revoke all on function public.fun_add(text,text) from public, anon, authenticated;
grant execute on function public.fun_add(text,text) to service_role;
notify pgrst, 'reload schema';
