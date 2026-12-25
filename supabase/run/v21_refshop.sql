-- 1.48.0: things (a hoodie and so on) next to vouchers in the referral shop: a kind, a draft state (live=false) and how to reach the player
alter table public.ref_vouchers add column if not exists kind text not null default 'v';
alter table public.ref_vouchers add column if not exists gone boolean not null default false;
alter table public.ref_orders add column if not exists contact text not null default '';
insert into public.ref_vouchers(title,place,cost,lv,qty,live,kind) select 'Худі','',6000,4,1,false,'t' where not exists (select 1 from public.ref_vouchers where kind='t');
-- a personal exchange waits for the admin just like a voucher
create or replace function public.ref_buy(_ref uuid, _kind text, _item text, _title text, _cost int, _need int, _v int) returns bigint language plpgsql security definer set search_path=public as $$
declare w ref_wallet; r bigint; begin
 if _cost <= 0 then return -3; end if;
 select * into w from ref_wallet where ref=_ref for update; if not found or w.earned < _need then return -1; end if; if w.bal < _cost then return -2; end if;
 if _kind='voucher' then update ref_vouchers set qty=qty-1 where id=_v and live and qty>0 and cost=_cost; if not found then return -3; end if; end if;
 update ref_wallet set bal=bal-_cost where ref=_ref;
 insert into ref_orders(ref,kind,item,title,cost,status,done_at) values (_ref,_kind,case when _kind='voucher' then _v::text else _item end,_title,_cost,case when _kind in ('voucher','personal') then 'new' else 'done' end,case when _kind in ('voucher','personal') then null else now() end) returning id into r; return r; end $$;
notify pgrst, 'reload schema';
select id,title,cost,lv,qty,live,kind from public.ref_vouchers;
