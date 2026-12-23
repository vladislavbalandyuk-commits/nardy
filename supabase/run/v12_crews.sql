-- v12 (1.33): friends' companies (up to 20 people) and messages. Only the server function reads and writes these tables.
create table if not exists public.crews (id text primary key, name text not null, em int not null default 0, owner uuid not null, at timestamptz not null default now());
create table if not exists public.crew_m (crew text not null references public.crews(id) on delete cascade, u uuid not null, at timestamptz not null default now(), wk int not null default 0, wp int not null default 0, primary key (crew, u));
create index if not exists crew_m_u on public.crew_m (u);
create table if not exists public.msgs (id bigint generated always as identity primary key, room text not null, u uuid, n text not null default '', t timestamptz not null default now(), k text not null default 't', x text not null default '', d jsonb);
create index if not exists msgs_room on public.msgs (room, id desc);
create index if not exists msgs_u on public.msgs (u, id desc);
create table if not exists public.msg_read (u uuid not null, room text not null, last bigint not null default 0, mu boolean not null default false, nt timestamptz, primary key (u, room));
create index if not exists msg_read_room on public.msg_read (room);
alter table public.crews enable row level security; alter table public.crew_m enable row level security;
alter table public.msgs enable row level security; alter table public.msg_read enable row level security;
revoke all on public.crews, public.crew_m, public.msgs, public.msg_read from anon, authenticated;
-- the rooms of a player with the number of unread messages and the last message
create or replace function public.msg_state(me uuid) returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('r', r.room, 'mu', r.mu,
    'un', (select count(*) from (select 1 from msgs m where m.room = r.room and m.id > r.last and m.u is distinct from me and m.k in ('t','g','i') limit 99) q),
    'lm', (select jsonb_build_object('id', m.id, 'u', m.u, 'n', m.n, 't', (extract(epoch from m.t) * 1000)::bigint, 'k', m.k, 'x', left(m.x, 80), 'd', m.d) from msgs m where m.room = r.room order by m.id desc limit 1))), '[]'::jsonb)
  from msg_read r where r.u = me $$;
-- a win counts for every company of the player this week
create or replace function public.crew_win(me uuid, w int) returns void language sql set search_path = public as $$
  update crew_m set wp = case when wk = w then wp + 1 else 1 end, wk = w where u = me $$;
revoke execute on function public.msg_state(uuid) from public, anon, authenticated; revoke execute on function public.crew_win(uuid, int) from public, anon, authenticated;
grant execute on function public.msg_state(uuid) to service_role; grant execute on function public.crew_win(uuid, int) to service_role;
grant all on public.crews, public.crew_m, public.msgs, public.msg_read to service_role;
notify pgrst, 'reload schema';
