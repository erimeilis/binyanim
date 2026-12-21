-- A word page that answered 404 or 410: the status is cached (a 404 for a while, a 410 for good) so later syncs do
-- not ask for it on every run, and the word keeps its card without a link to the missing page.
ALTER TABLE pealim_word_pages ADD COLUMN missing_status INTEGER;
ALTER TABLE words ADD COLUMN page_missing INTEGER NOT NULL DEFAULT 0;
