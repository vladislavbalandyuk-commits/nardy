-- 1.49.0: the higher the rank, the more the same thing gives: a finished game (20 games a day count), every 100 coins spent in the shop (5 000 a day count), the third day played in one week
--   bronze 1/1/20, silver 1/2/25, gold 2/2/30, platinum 2/3/40, diamond 3/3/50
-- two secret bonuses of 5, both for playing and never for ads: a friend's fifth game of the day, and a friend who came back after a week away
create or replace function public.partner_add(_m text, _ref uuid, _fr uuid, _g int, _sp int) returns void language plpgsql security definer set search_path=public as $$
declare dd date := (now() at time zone 'Europe/Kiev')::date; o ref_day; n ref_day; p int; days int; e int; lv int; was date; begin
 insert into partner_log(m,ref,friend,g,sp) values (_m,_ref,_fr,_g,_sp) on conflict (m,friend) do update set g=partner_log.g+excluded.g, sp=partner_log.sp+excluded.sp;
 if _ref = _fr then return; end if;
 insert into ref_day(d,friend,ref) values (dd,_fr,_ref) on conflict do nothing;
 select * into o from ref_day where d=dd and friend=_fr for update;
 select earned into e from ref_wallet where ref=_ref; e := coalesce(e,0); lv := case when e>=15000 then 5 when e>=5000 then 4 when e>=1500 then 3 when e>=300 then 2 else 1 end;
 n := o; n.g := o.g + greatest(_g,0); n.sp := o.sp + greatest(_sp,0);
 p := (least(n.g,20) - least(o.g,20)) * (array[1,1,2,2,3])[lv] + (least(n.sp/100,50) - least(o.sp/100,50)) * (array[1,2,2,3,3])[lv];
 if o.g = 0 and n.g > 0 then select count(*) into days from ref_day where friend=_fr and g>0 and d>=date_trunc('week',dd)::date and d<dd; if days = 2 then p := p + (array[20,25,30,40,50])[lv]; end if;
  select max(d) into was from ref_day where friend=_fr and g>0 and d<dd; if was is not null and was < dd-7 then p := p + 5; end if; end if;
 if o.g < 5 and n.g >= 5 then p := p + 5; end if;
 update ref_day set g=n.g, sp=n.sp, pts=pts+p where d=dd and friend=_fr;
 if p > 0 then insert into ref_wallet(ref,earned,bal) values (_ref,p,p) on conflict (ref) do update set earned=ref_wallet.earned+p, bal=ref_wallet.bal+p; end if;
end $$;
select has_function_privilege('authenticated','public.partner_add(text,uuid,uuid,int,int)','execute') as open_f;
