-- check: the database can reach the game function (dry run: nothing is sent)
select net.http_post(url:='https://zndzvicklrkxkrpmkybg.supabase.co/functions/v1/game', body:='{"action":"push_tick","args":{"dry":1}}'::jsonb, headers:='{"Content-Type":"application/json","apikey":"sb_publishable_RN7RCyueFTrdIUyOllJKWA_wxMp2Bpz"}'::jsonb, timeout_milliseconds:=20000) as id;
