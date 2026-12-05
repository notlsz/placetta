-- Documents keeps videos: a screen recording or a tutorial video that shows Odelia how a job is done (the founder,
-- 2026-12-05: "make it super easy for the user to record their screen or send a tutorial and odelia learns on the
-- spot"). Playbooks, "Teach Odelia": the person records their screen once, the recording is stored here like any other
-- document, and Odelia watches it (watch_video, supabase/functions/_shared/video.ts) and writes the playbook.
--
-- The list is the one 20261016114500_security_hardening.sql set, plus WebM, MP4 and QuickTime. Video can't carry script
-- the way SVG or HTML can, so the reason those stay out doesn't apply. The size limit stays 50 MB: the recorder stops
-- itself before that (src/Playbooks.tsx). src/upload.ts KINDS is the same list; `npm run test:documents` fails when the
-- two differ.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types') then
    update storage.buckets set file_size_limit = 52428800, allowed_mime_types = array[
      'application/pdf',
      'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/tiff',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.oasis.opendocument.text', 'application/vnd.oasis.opendocument.spreadsheet',
      'text/plain', 'text/csv',
      'video/webm', 'video/mp4', 'video/quicktime'
    ] where id = 'documents';
  end if;
end $$;
