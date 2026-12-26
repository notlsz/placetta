-- The one test event sent while checking the events function on 2026-12-21 (path /verify), removed at the founder's ask.
delete from public.site_events where session = 'verify-claude-0001' and path = '/verify';
