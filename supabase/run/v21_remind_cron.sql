-- 1.73.0: reminders go by the database clock: GitHub's own schedule came up to five hours late, so the evening reminder was never sent.
-- Every 10 minutes; the server itself decides whether it is evening in Kyiv and sends once a day. The key is the public one from the site.
create extension if not exists pg_net with schema extensions;
select cron.unschedule(jobid) from cron.job where jobname = 'push-tick';
select cron.schedule('push-tick', '*/10 15-19 * * *', $$select net.http_post(url:='https://zndzvicklrkxkrpmkybg.supabase.co/functions/v1/game', body:='{"action":"push_tick"}'::jsonb, headers:='{"Content-Type":"application/json","apikey":"sb_publishable_RN7RCyueFTrdIUyOllJKWA_wxMp2Bpz"}'::jsonb, timeout_milliseconds:=20000)$$);
select (select count(*) from pg_extension where extname='pg_net') as net, (select schedule from cron.job where jobname='push-tick') as job;
