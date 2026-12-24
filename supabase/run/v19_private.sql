-- 1.46.0: private parts of a profile. Every signed-in player may read profiles, so the Telegram number, push subscriptions and
-- the admin log move to a table only the server reads. In ach stays a mark (1), so «is Telegram linked» still works.
create table if not exists public.profile_priv (id uuid primary key references auth.users(id) on delete cascade, tg text, push jsonb, alog jsonb);
create index if not exists profile_priv_tg on public.profile_priv(tg);
alter table public.profile_priv enable row level security;
revoke all on public.profile_priv from anon, authenticated;
grant all on public.profile_priv to service_role;
create or replace function public.profile_split() returns trigger language plpgsql security definer set search_path=public as $$
declare k text; v jsonb; one jsonb := '1'::jsonb;
begin
  if new.ach is null or jsonb_typeof(new.ach) <> 'object' then return new; end if;
  foreach k in array array['tg','push','alog'] loop
    v := new.ach->k;
    if v = one then continue; end if;                                   -- the mark: nothing changed
    if v is null or v in ('null'::jsonb,'""'::jsonb,'[]'::jsonb) then      -- removed
      new.ach := new.ach - k; if tg_op = 'UPDATE' and old.ach ? k then execute format('update public.profile_priv set %I = null where id = $1', k) using new.id; end if; continue; end if;
    if k = 'tg' then insert into public.profile_priv(id,tg) values (new.id, new.ach->>'tg') on conflict (id) do update set tg = excluded.tg;
    elsif k = 'push' then insert into public.profile_priv(id,push) values (new.id, v) on conflict (id) do update set push = excluded.push;
    else insert into public.profile_priv(id,alog) values (new.id, v) on conflict (id) do update set alog = excluded.alog; end if;
    new.ach := jsonb_set(new.ach, array[k], one);
  end loop;
  return new;
end $$;
revoke all on function public.profile_split() from public, anon, authenticated;
drop trigger if exists profiles_split on public.profiles;
create trigger profiles_split before insert or update of ach on public.profiles for each row execute function public.profile_split();
update public.profiles set ach = ach where ach ?| array['tg','push','alog'];
-- names and avatars: no markup, a sane length
create or replace function public.nick_clean() returns trigger language plpgsql as $$
begin
  if new.name is not null and (tg_op = 'INSERT' or new.name is distinct from old.name) and new.name ~ '[<>]' then raise exception 'bad_nick' using errcode = '22023'; end if;
  if new.av is not null and (tg_op = 'INSERT' or new.av is distinct from old.av) and (length(new.av) > 60 or new.av ~ '[<>"&]') then raise exception 'bad_av' using errcode = '22023'; end if;
  return new;
end $$;
drop trigger if exists profiles_nick_clean on public.profiles;
create trigger profiles_nick_clean before insert or update of name, av on public.profiles for each row execute function public.nick_clean();
-- counters written only by the server
revoke all on public.fun_log, public.online_log, public.partner_log, public.partner_pay from anon, authenticated;
notify pgrst, 'reload schema';
select (select count(*) from profile_priv) as moved, (select count(*) from profiles where jsonb_typeof(ach->'tg')='string' or jsonb_typeof(ach->'push')='array' or jsonb_typeof(ach->'alog')='array') as still_open, has_table_privilege('authenticated','public.profile_priv','select') as readable;
