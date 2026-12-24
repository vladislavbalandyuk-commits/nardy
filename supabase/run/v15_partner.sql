-- 1.45.0: friend program: what the invited friends did in a month (games finished, coins spent in the shop) and the monthly payouts
create table if not exists public.partner_log (m text not null, ref uuid not null references public.profiles(id) on delete cascade, friend uuid not null references public.profiles(id) on delete cascade, g int not null default 0, sp int not null default 0, primary key (m,friend));
create index if not exists partner_log_ref on public.partner_log(ref,m);
create table if not exists public.partner_pay (m text not null, ref uuid not null references public.profiles(id) on delete cascade, lv int not null, a int not null, g int not null, sp int not null, pay int not null, item text not null default '', at timestamptz not null default now(), primary key (m,ref));
alter table public.partner_log enable row level security;
alter table public.partner_pay enable row level security;
create or replace function public.partner_add(_m text, _ref uuid, _fr uuid, _g int, _sp int) returns void language sql security definer set search_path=public as $$
 insert into partner_log(m,ref,friend,g,sp) values (_m,_ref,_fr,_g,_sp) on conflict (m,friend) do update set g=partner_log.g+excluded.g, sp=partner_log.sp+excluded.sp $$;
revoke all on function public.partner_add(text,uuid,uuid,int,int) from public, anon, authenticated;
grant execute on function public.partner_add(text,uuid,uuid,int,int) to service_role;
grant select,insert,update,delete on public.partner_log, public.partner_pay to service_role;
notify pgrst, 'reload schema';
-- a check with two real rows, removed right after
do $$ declare a uuid; b uuid; n int; begin
 select id into a from profiles order by id limit 1; select id into b from profiles order by id desc limit 1;
 perform public.partner_add('2000-01',a,b,1,700); perform public.partner_add('2000-01',a,b,1,0);
 select g*1000+sp into n from public.partner_log where m='2000-01' and friend=b; if n is distinct from 2700 then raise exception 'partner_add gave %', n; end if;
 delete from public.partner_log where m='2000-01'; end $$;
select (select count(*) from public.partner_log) as rows_now, has_function_privilege('anon','public.partner_add(text,uuid,uuid,int,int)','execute') as anon_can, (select relrowsecurity from pg_class where relname='partner_log') as rls;
