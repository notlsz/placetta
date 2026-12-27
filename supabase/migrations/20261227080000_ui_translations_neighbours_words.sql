-- The first fill of the website's other languages (Dec 27, from 06:55 UTC) gave about one line in a hundred the words of the
-- line beside it: "Ready before the first sale." in French was the sentence under it (docs/LESSONS.md, 2026-12-27). Every line
-- that request made is asked for again by the new one, which marks what it makes +1 (once), +3 (read again beside the
-- English) or +4 (made once more by itself), so running this twice takes nothing of those. All the lines from before that hour stay.
delete from public.ui_translations
where model like '%+2'
   or (created_at >= '2026-12-27 06:55:00+00' and model not like '%+1' and model not like '%+3' and model not like '%+4');
