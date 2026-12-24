# Binyanim Explorer

**Learn how Hebrew verb forms are built: root + binyan pattern + tense and person ending.**

Binyanim Explorer is a website for Hebrew learners. It shows a root on the seven arms of the binyanim
"menorah", says which binyanim the root uses, and explains how each conjugated form is made from the
root letters, the binyan's pattern and the ending. It is not a mirror of Pealim: the conjugation
tables are worked examples of the explanation. The site runs on a Cloudflare Worker with a React front end.

Verb data comes from [Pealim](https://www.pealim.com). The forms are read from the `pealim` D1 database
of the DikDuk project, read-only.

The site is in English, Ukrainian (`/uk/…`) and Romanian (`/ro/…`). English addresses have no prefix. The switcher in the
header keeps the page and remembers the choice in the browser.

---

## Develop

```bash
npm install
npm run db:migrate:local
npm run sync -- --target=local --limit=50
npm run dev
```

```bash
npm test
npm run typecheck
```

---

## Languages

| What | Where |
| --- | --- |
| Interface texts and explanations | `content/text/en.ts`, `uk.ts`, `ro.ts`. The type in `types.ts` makes a missing text a type error. |
| Verb meanings | `content/meanings/verbs.ts`, by `<slug>:<active\|passive>` |
| Meanings of other words | `content/meanings/words.ts`, by slug |
| Comments on verbs of one root that share a meaning | `content/same-meaning.ts`, by the verbs' `<slug>:<active\|passive>` |

Claude wrote the Ukrainian and Romanian texts and meanings, and the comments in all three languages. No native speaker
has checked them.

Each meaning also holds the English one it was written from. The sync puts the meanings in the database and lists every
one that is missing, or whose English has changed since. The site shows the English meaning where there is no other.

A comment says how two verbs of one root with the same translation differ, or that they do not, in each language where
their meanings overlap. Parentheses do not count: "to change (something)" and "to change (oneself)" get one. The Worker reads
the comments from the file, so a changed one needs a deploy, not a sync. The sync lists every pair that has none.

To see edited meanings on a local database that already has data, without a new sync:

```bash
npm run meanings:local
```

---

## Sync

`npm run sync` fills the site's database from Pealim data:

1. Reads the verb entries from the `pealim` D1 with SELECT statements only.
2. Fetches each Pealim verb page once and caches it.
3. Reads the other entries with a root (nouns, adjectives, …), and fetches and caches once the Pealim page of
   each one whose root is on the site, for its part of speech, gender and noun pattern.
4. Builds a new data version and swaps it in.

Flags:

| Flag | Meaning |
| --- | --- |
| `--target=local\|remote` | Which `binyanim` database to write. Required. |
| `--delay=ms` | Pause between Pealim page fetches. Default `3000`. |
| `--limit=n` | Use only the first `n` verb entries, and fetch only the word pages of their roots. Allowed only with `--target=local` or `--dry-run`. |
| `--dry-run` | Do everything except write. |

Reading the `pealim` D1 goes through wrangler, so it needs Cloudflare credentials for the account that
holds that database, e.g. `CLOUDFLARE_API_TOKEN`.

---

## Deploy

The D1 `database_id` is already set in `wrangler.jsonc`. Fill the remote database once, and again whenever
the data should change:

```bash
npm run db:migrate:remote
npm run sync -- --target=remote
```

For a change to meanings, or one with a migration, keep this order: migrate, sync, push. The new meanings show on the
site only after a sync.

The site lives at <https://binyanimator.redshoes.pro>. The `routes` entry in `wrangler.jsonc` attaches that
Custom Domain on deploy; Cloudflare creates its DNS record and certificate.

The Worker is deployed by Cloudflare Workers Builds from the Git repository: every push to `main` builds and
deploys. Connect the repository once in the dashboard (Workers & Pages → Create application → GitHub →
`erimeilis/binyanim`), with these settings (later under Workers & Pages → `binyanim` → Settings → Build):

| Setting | Value |
| --- | --- |
| Worker name | `binyanim`. It must match `name` in `wrangler.jsonc`. |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| API token | The default build token. It has Workers Scripts Edit and Workers Routes Edit, which the Custom Domain needs. |

Workers Builds does not run D1 migrations or the sync; run those from this machine as above. Apply a new
migration (`npm run db:migrate:remote`) before pushing code that reads its tables: the Worker deploys on push.

`npm run build` runs the Vite build, which writes the Worker's deploy config (`dist/binyanim/wrangler.json`,
pointed to by `.wrangler/deploy/config.json`). `wrangler deploy` then uploads that build: the Worker and the
client assets.

To deploy by hand from this machine instead:

```bash
npm run deploy
```

---

## License

[GNU AGPL-3.0-or-later](LICENSE). The handwriting font, Ktav Yad CLM by Maxim Iorsh ([Culmus project](https://culmus.sourceforge.io)), has its own licence, the [GNU GPL version 2](public/ktav-yad-license.txt); its [source](public/ktav-yad-source.sfd) is included.
