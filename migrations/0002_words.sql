-- Words (nouns, adjectives, adverbs, …) that share a root with the site's verbs, per data version like verbs.
CREATE TABLE words (version INTEGER NOT NULL, slug TEXT NOT NULL, root_key TEXT NOT NULL, lemma TEXT NOT NULL,
  translation TEXT, pos TEXT, gender TEXT, pattern TEXT, pattern_key TEXT, source_url TEXT NOT NULL,
  PRIMARY KEY (version, slug));
CREATE INDEX idx_words_root ON words(version, root_key);

-- What each Pealim word page says about its word (part of speech, gender, noun pattern); fetched once, reused.
CREATE TABLE pealim_word_pages (slug TEXT PRIMARY KEY, pos TEXT, gender TEXT, pattern TEXT, pattern_key TEXT,
  fetched_at INTEGER NOT NULL);
