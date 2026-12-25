-- 1.47.0: referral coins. They come only from what invited friends do (games finished, coins spent in the shop, days played); never from watching ads.
-- They cannot be bought, staked or given away. The rank depends on everything earned; exchanging does not lower it.
create table if not exists public.ref_wallet (ref uuid primary key references public.profiles(id) on delete cascade, earned int not null default 0, bal int not null default 0 check (bal>=0));
create table if not exists public.ref_day (d date not null, friend uuid not null references public.profiles(id) on delete cascade, ref uuid not null references public.profiles(id) on delete cascade, g int not null default 0, sp int not null default 0, pts int not null default 0, primary key (d,friend));
create index if not exists ref_day_ref on public.ref_day(ref,d);
create table if not exists public.ref_vouchers (id serial primary key, title text not null, place text not null default '', cost int not null check (cost>0), lv int not null default 3 check (lv between 3 and 5), qty int not null default 0 check (qty>=0), live boolean not null default true, at timestamptz not null default now());
create table if not exists public.ref_orders (id bigserial primary key, ref uuid not null references public.profiles(id) on delete cascade, kind text not null, item text not null default '', title text not null default '', cost int not null, status text not null default 'new', code text not null default '', at timestamptz not null default now(), done_at timestamptz);
create index if not exists ref_orders_ref on public.ref_orders(ref,at desc);
create index if not exists ref_orders_new on public.ref_orders(at) where status='new';
do $$ declare t text; begin foreach t in array array['ref_wallet','ref_day','ref_vouchers','ref_orders'] loop
 execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from anon, authenticated',t); execute format('grant all on public.%I to service_role',t); end loop; end $$;
grant usage, select on all sequences in schema public to service_role;
-- a friend's day: 1 for a finished game (20 a day), 1 for every 100 coins spent (50 a day), 20 on the third day played in one week
create or replace function public.partner_add(_m text, _ref uuid, _fr uuid, _g int, _sp int) returns void language plpgsql security definer set search_path=public as $$
declare dd date := (now() at time zone 'Europe/Kiev')::date; o ref_day; n ref_day; p int; days int; begin
 insert into partner_log(m,ref,friend,g,sp) values (_m,_ref,_fr,_g,_sp) on conflict (m,friend) do update set g=partner_log.g+excluded.g, sp=partner_log.sp+excluded.sp;
 if _ref = _fr then return; end if;
 insert into ref_day(d,friend,ref) values (dd,_fr,_ref) on conflict do nothing;
 select * into o from ref_day where d=dd and friend=_fr for update;
 n := o; n.g := o.g + greatest(_g,0); n.sp := o.sp + greatest(_sp,0);
 p := least(n.g,20) - least(o.g,20) + least(n.sp/100,50) - least(o.sp/100,50);
 if o.g = 0 and n.g > 0 then select count(*) into days from ref_day where friend=_fr and g>0 and d>=date_trunc('week',dd)::date and d<dd; if days = 2 then p := p + 20; end if; end if;
 update ref_day set g=n.g, sp=n.sp, pts=pts+p where d=dd and friend=_fr;
 if p > 0 then insert into ref_wallet(ref,earned,bal) values (_ref,p,p) on conflict (ref) do update set earned=ref_wallet.earned+p, bal=ref_wallet.bal+p; end if;
end $$;
-- one exchange: rank, balance and stock are checked and changed together. Returns the order number, or -1 rank, -2 balance, -3 gone
create or replace function public.ref_buy(_ref uuid, _kind text, _item text, _title text, _cost int, _need int, _v int) returns bigint language plpgsql security definer set search_path=public as $$
declare w ref_wallet; r bigint; begin
 if _cost <= 0 then return -3; end if;
 select * into w from ref_wallet where ref=_ref for update; if not found or w.earned < _need then return -1; end if; if w.bal < _cost then return -2; end if;
 if _kind='voucher' then update ref_vouchers set qty=qty-1 where id=_v and live and qty>0 and cost=_cost; if not found then return -3; end if; end if;
 update ref_wallet set bal=bal-_cost where ref=_ref;
 insert into ref_orders(ref,kind,item,title,cost,status,done_at) values (_ref,_kind,case when _kind='voucher' then _v::text else _item end,_title,_cost,case when _kind='voucher' then 'new' else 'done' end,case when _kind='voucher' then null else now() end) returning id into r; return r; end $$;
create or replace function public.ref_back(_id bigint, _only_new boolean) returns boolean language plpgsql security definer set search_path=public as $$
declare o ref_orders; begin
 select * into o from ref_orders where id=_id for update; if not found or o.status='back' or (_only_new and o.status<>'new') then return false; end if;
 update ref_orders set status='back', done_at=now() where id=_id; update ref_wallet set bal=bal+o.cost where ref=o.ref;
 if o.kind='voucher' then update ref_vouchers set qty=qty+1 where id=o.item::int; end if; return true; end $$;
do $$ declare f text; begin foreach f in array array['partner_add(text,uuid,uuid,int,int)','ref_buy(uuid,text,text,text,int,int,int)','ref_back(bigint,boolean)'] loop
 execute format('revoke all on function public.%s from public, anon, authenticated',f); execute format('grant execute on function public.%s to service_role',f); end loop; end $$;
-- what friends have already done since 1.45.0 counts
insert into public.ref_wallet(ref,earned,bal) select ref, sum(g)+sum(sp)/100, sum(g)+sum(sp)/100 from public.partner_log group by ref having sum(g)+sum(sp)/100>0 on conflict (ref) do nothing;
notify pgrst, 'reload schema';
select (select count(*) from ref_wallet) as wallets, (select coalesce(max(earned),0) from ref_wallet) as top, has_table_privilege('authenticated','public.ref_wallet','select') as open_t, has_function_privilege('authenticated','public.ref_buy(uuid,text,text,text,int,int,int)','execute') as open_f;
