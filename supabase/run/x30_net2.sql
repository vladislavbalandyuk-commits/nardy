select id, status_code, left(content::text,200) c, error_msg from net._http_response order by id desc limit 3;
