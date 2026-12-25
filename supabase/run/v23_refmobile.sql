-- 1.53.0: no personal exchange any more. Vouchers of the Druzi bar for those who live in Mohyliv-Podilskyi (kind v), a mobile top-up for the rest (kind m), real things for everybody (kind t).
-- Everything here is a draft (live=false): the admin sets the prices and shows them
insert into public.ref_vouchers(title,place,cost,lv,qty,live,kind)
 select x.* from (values ('50 ₴ на мобільний','',1500,3,5,false,'m'),('100 ₴ на мобільний','',2800,3,3,false,'m')) x where not exists (select 1 from public.ref_vouchers where kind='m');
insert into public.ref_vouchers(title,place,cost,lv,qty,live,kind)
 select x.* from (values ('Ваучер на 100 ₴','Druzi Bar',2800,3,3,false,'v')) x where not exists (select 1 from public.ref_vouchers where kind='v' and place ilike '%druzi%');
select id,title,place,cost,lv,qty,live,kind,(select count(*) from ref_orders where kind='personal' and status='new') as personal_waiting from public.ref_vouchers where not gone;
