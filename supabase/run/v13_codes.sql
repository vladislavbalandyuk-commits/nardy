-- v13 (1.36): a personal number of a player (6 digits). Only the server function reads and writes this table.
create table if not exists public.pcodes (u uuid primary key, code int not null unique, lk jsonb not null default '{}'::jsonb, at timestamptz not null default now());
alter table public.pcodes enable row level security;
revoke all on public.pcodes from anon, authenticated;
grant all on public.pcodes to service_role;
notify pgrst, 'reload schema';
