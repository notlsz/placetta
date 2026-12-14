-- 57 Arabic translations came back in Chinese (place names, grants; docs/LESSONS.md 2026-12-09). The function now
-- refuses an answer not in the language's own script; this clears the ones already kept, so they're asked again.
delete from public.ui_translations
where lang <> 'ja-JP' and text ~ '[一-鿿]' and src !~ '[一-鿿]';
