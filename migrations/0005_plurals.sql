-- A noun's absolute plural, as its Pealim word page shows it (NULL: the page shows none, or it has not been read).
ALTER TABLE words ADD COLUMN plural TEXT;
ALTER TABLE pealim_word_pages ADD COLUMN plural TEXT;
-- 1 once the plural was looked for on the page. A noun page cached before this migration has 0 and is fetched once
-- more; a noun whose page shows no plural then has plural NULL and plural_read 1, and is not fetched again.
ALTER TABLE pealim_word_pages ADD COLUMN plural_read INTEGER NOT NULL DEFAULT 0;
