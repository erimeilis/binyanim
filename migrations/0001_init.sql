CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE roots (version INTEGER NOT NULL, key TEXT NOT NULL, root TEXT NOT NULL, plain TEXT NOT NULL, first_letter TEXT NOT NULL,
  radicals TEXT NOT NULL, notes TEXT NOT NULL, binyan_count INTEGER NOT NULL, PRIMARY KEY (version, key));
CREATE TABLE verbs (version INTEGER NOT NULL, id INTEGER NOT NULL, root_key TEXT NOT NULL, binyan TEXT NOT NULL, voice TEXT NOT NULL,
  slug TEXT NOT NULL, active_verb_id INTEGER, lemma TEXT NOT NULL, lemma_plain TEXT NOT NULL, translation TEXT,
  translation_words TEXT, source_url TEXT NOT NULL, PRIMARY KEY (version, id));
CREATE TABLE forms (version INTEGER NOT NULL, verb_id INTEGER NOT NULL, slot TEXT NOT NULL, form TEXT NOT NULL, plain TEXT NOT NULL,
  everyday TEXT NOT NULL, breakdown TEXT, PRIMARY KEY (version, verb_id, slot));
CREATE TABLE pealim_pages (slug TEXT PRIMARY KEY, binyan TEXT, root_notes TEXT NOT NULL, everyday TEXT NOT NULL, fetched_at INTEGER NOT NULL);
CREATE INDEX idx_roots_plain ON roots(version, plain);
CREATE INDEX idx_roots_letter ON roots(version, first_letter);
CREATE INDEX idx_verbs_root ON verbs(version, root_key);
CREATE INDEX idx_verbs_lemma ON verbs(version, lemma_plain);
CREATE INDEX idx_forms_plain ON forms(version, plain);
CREATE INDEX idx_forms_everyday ON forms(version, everyday);
