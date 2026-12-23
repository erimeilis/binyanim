-- Verb and word meanings in Ukrainian and Romanian (NULL: not translated, the site shows the English one), and the
-- words a search by meaning looks in, spelled by searchWords (src/shared/searchWords.ts).
ALTER TABLE verbs ADD COLUMN translation_uk TEXT;
ALTER TABLE verbs ADD COLUMN translation_ro TEXT;
ALTER TABLE verbs ADD COLUMN translation_words_uk TEXT;
ALTER TABLE verbs ADD COLUMN translation_words_ro TEXT;
ALTER TABLE words ADD COLUMN translation_uk TEXT;
ALTER TABLE words ADD COLUMN translation_ro TEXT;
