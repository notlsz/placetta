-- Hotel bookings (20261231230000_travel_bookings.sql): only the server reads or writes them; a booked one has the
-- supplier's number; the timer does nothing while nobody is waiting. Ends by raising TEST_RESULTS.
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; h text := repeat('ab', 32);
begin
  execute 'set local role service_role';
  insert into public.travel_bookings (code, token_hash, hotel, stay, people, price, email, prebook, tx) values ('ABCDEFGH', h, '{}', '{}', '{}', '{}', 'mei@example.com', 'p', 't');
  res := res || jsonb_build_object('the server writes a hold down', (select state = 'held' and not live from public.travel_bookings where code = 'ABCDEFGH'));
  update public.travel_bookings set state = 'booked', booking_id = 'b1' where code = 'ABCDEFGH' and state in ('held');
  res := res || jsonb_build_object('and books it', (select state = 'booked' from public.travel_bookings where code = 'ABCDEFGH'));
  execute 'reset role';
  begin update public.travel_bookings set booking_id = null where code = 'ABCDEFGH'; ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('nothing is booked without the supplier''s number', ok);
  begin insert into public.travel_bookings (code, token_hash, hotel, stay, people, price, email, prebook, tx) values ('abc', h, '{}', '{}', '{}', '{}', 'a@b.co', 'p', 't'); ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('a code is eight letters and numbers', ok);
  begin insert into public.travel_bookings (code, token_hash, hotel, stay, people, price, email, prebook, tx) values ('ABCDEFGJ', 'the token itself', '{}', '{}', '{}', '{}', 'a@b.co', 'p', 't'); ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('a token is never kept as it is', ok);
  begin perform public.travel_tick(); ok := true; exception when others then ok := false; end;
  res := res || jsonb_build_object('the timer runs with nobody waiting', ok);
  execute 'set local role anon';
  begin perform 1 from public.travel_bookings limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t read them', ok);
  execute 'reset role'; execute 'set local role authenticated';
  begin perform 1 from public.travel_bookings limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a signed-in person can''t read them', ok);
  begin perform public.travel_tick(); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('or run the timer', ok);
  execute 'reset role';
  raise exception 'TEST_RESULTS %', res;
end $test$;
