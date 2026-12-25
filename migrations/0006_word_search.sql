-- What a search looks in for a word that is not a verb, like the same columns of verbs: its plain spelling, and the words
-- of its meanings, spelled by searchWords (src/shared/searchWords.ts). NULL until the next sync: the search does not find it yet.
ALTER TABLE words ADD COLUMN lemma_plain TEXT;
ALTER TABLE words ADD COLUMN translation_words TEXT;
ALTER TABLE words ADD COLUMN translation_words_uk TEXT;
ALTER TABLE words ADD COLUMN translation_words_ro TEXT;
CREATE INDEX idx_words_lemma ON words(version, lemma_plain);
