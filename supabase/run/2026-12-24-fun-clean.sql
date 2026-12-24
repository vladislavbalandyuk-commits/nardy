-- the test row of the release check
delete from public.fun_log where p='x' and d='2026-12-24' returning *;
