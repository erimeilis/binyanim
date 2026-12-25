<div align="center">

<img src="public/apple-touch-icon.png" alt="Binyanimator logo: a menorah lying on its side, with blue flames on top and orange flames below" width="96">

# Binyanimator

**One root, seven binyanim: see how every Hebrew verb form is built.**

English · Українська · Română

[**🌐 binyanimator.redshoes.pro**](https://binyanimator.redshoes.pro)

[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-6d28d9)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Cloudflare Workers and D1](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020?logo=cloudflare&logoColor=white)

</div>

## 👋 What is it?

Binyanimator is a website for people learning Hebrew. Pick a verb form and it shows you the parts:

| "I wrote" | Root | Pa'al past pattern | Ending |
| :---: | :---: | :---: | :---: |
| **כָּתַבְתִּי** | **כ־ת־ב** | **CaCaC** | **־תִּי** |

It explains forms rather than just listing them: the conjugation tables are worked examples of the explanation.

## 🌈 What you can do

- 🕎 **Explore a root on the menorah.** See which of the seven binyanim it uses, and what each verb means.
- 🧩 **Take a form apart.** See its root letters, pattern, prefix and ending, with the root letters in colour.
- 🎡 **Explore the [mishkalim](https://binyanimator.redshoes.pro/mishkalim).** A wheel of noun and adjective patterns, grouped by meaning.
- 📚 **Meet the whole word family.** Nouns, adjectives and other words with the same root, with unusual plurals pointed out.
- 🔍 **Search your way.** Type any form of a verb, another word, a root, or a meaning in English, Ukrainian or Romanian.

Forms are also shown in Hebrew handwriting ✍️, and there is a light ☀️ and a dark 🌙 theme.

### The seven binyanim

| | Binyan | Hebrew | What it does |
| :---: | --- | --- | --- |
| 🔵 | **Nif'al** | נִפְעַל | Passive or reflexive of Pa'al |
| 🔵 | **Pu'al** | פֻּעַל | Passive of Pi'el |
| 🔵 | **Huf'al** | הֻפְעַל | Passive of Hif'il |
| ⚪ | **Hitpa'el** | הִתְפַּעֵל | Reflexive or reciprocal: to oneself or to each other |
| 🟠 | **Hif'il** | הִפְעִיל | Causative: making something happen or making someone do it |
| 🟠 | **Pi'el** | פִּעֵל | Active, often intensive or causing a state |
| 🟠 | **Pa'al** | פָּעַל | Simple active: the basic action |

🔵 passive · ⚪ in the middle · 🟠 active, in the order of the menorah's arms.

---

## 🚀 Run it locally

You need Node.js, in a [version that `cf` supports](https://developers.cloudflare.com/cf/get-started/#requirements). `cf` is Cloudflare's
command-line tool; `npm install` brings it.

> [!IMPORTANT]
> The sync reads the `pealim` D1 database of the DikDuk project, read-only. It needs access to the Cloudflare account that
> holds that database: sign in with `npx cf auth login`, or set `CLOUDFLARE_API_TOKEN`. Without a sync, the site has no roots or words to show.

```bash
npm install
npm run db:migrate:local
npm run sync -- --target=local --limit=50
npm run dev
```

Check your changes:

```bash
npm test
npm run typecheck
```

`npm test` also checks the code itself:

- `oxlint.config.ts`: TypeScript and React rules (effects, rendering, types, accessibility). `npm run lint` runs only these.
- `test/architecture/rules.ts`: which folder may import which, how long, nested and branched a function may be, and how things are named.

### 🗺️ Where things live

| Folder | What is in it |
| --- | --- |
| `content/` | The teaching content: binyanim, endings, mishkalim, interface texts and meanings |
| `src/breakdown/` | The engine that takes a form apart |
| `src/client/` | The React site: `pages/`, and `components/` in folders by what they are for |
| `src/worker/` | The Cloudflare Worker: the API and the page shell |
| `src/shared/` | Code that the client, the Worker and the sync share |
| `scripts/sync/` | The sync that fills the database |
| `migrations/` | The D1 database schema |
| `test/` | The tests, in folders named after the code they check |
| `docs/` | `Mishkalim-Investigation.pdf`: the study behind the main patterns in `content/shapes.ts` |

Imports from another folder start with `@/`, the root of the repo: `@/src/shared/lang`.

---

## 🌍 Languages

The site is in 🇬🇧 English, 🇺🇦 Ukrainian (`/uk/…`) and 🇷🇴 Romanian (`/ro/…`). English addresses have no prefix. The
switcher in the header keeps the page and remembers the choice in the browser.

A search by meaning looks in the page's language and in English, and only then in the rest. If the page's language does not
have the word, the site switches to the language that does; the remembered choice stays. It does not switch when the words
found have no translation yet, because the page shows those in English anyway.

| What | Where |
| --- | --- |
| Interface texts and explanations | `content/text/en.ts`, `uk.ts`, `ro.ts`. The type in `types.ts` makes a missing text a type error. |
| Verb meanings | `content/meanings/verbs.ts`, by `<slug>:<active\|passive>` |
| Meanings of other words | `content/meanings/words.ts`, by slug |
| English meanings of passive verbs, which Pealim does not give | `content/passive-translations.ts`, by the active verb's slug |
| English meanings of active verbs that replace Pealim's | `content/active-translations.ts`, by slug |
| Comments on verbs of one root that share a meaning | `content/same-meaning.ts`, by the verbs' `<slug>:<active\|passive>` |

The Ukrainian and Romanian translations may not be accurate.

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

## 🔄 Sync

`npm run sync` fills the site's database from Pealim data:

1. Reads the verb entries from the `pealim` D1 with SELECT statements only.
2. Fetches each Pealim verb page once and caches it.
3. Reads the other entries with a root (nouns, adjectives, …), and fetches and caches the Pealim page of each one whose
   root is on the site, for its part of speech, gender, noun pattern and plural.
4. Builds a new data version and swaps it in.

| Flag | Meaning |
| --- | --- |
| `--target=local\|remote` | Which `binyanim` database to write. Required. |
| `--delay=ms` | Pause between Pealim page fetches. Default `3000`. |
| `--limit=n` | Use only the first `n` verb entries, and fetch only the word pages of their roots. Allowed only with `--target=local` or `--dry-run`. |
| `--dry-run` | Do everything except write. |

---

## ☁️ Deploy

Every push to `main` builds and deploys the site through Cloudflare Workers Builds. It does not run D1 migrations or the
sync. When the data or the schema changes, run them from your machine first:

```bash
npm run db:migrate:remote
npm run sync -- --target=remote
```

> [!WARNING]
> For a change to meanings, or one with a migration, keep this order: **migrate, sync, push**. The Worker deploys on push,
> so the tables it reads must already exist. New meanings show on the site only after a sync.

To deploy by hand instead:

```bash
npm run deploy
```

<details>
<summary><b>🔧 First-time Cloudflare setup</b></summary>

<br>

The D1 database id is already set in `cloudflare.config.ts`. The `domains` entry there attaches the Custom Domain
`binyanimator.redshoes.pro` on deploy; Cloudflare creates its DNS record and certificate.

Connect the repository once in the dashboard: **Workers & Pages** → **Create application** → **GitHub** →
`erimeilis/binyanim`. The settings are later under **Workers & Pages** → `binyanim` → **Settings** → **Builds**
([Cloudflare's guide](https://developers.cloudflare.com/workers/ci-cd/builds/)).

| Setting | Value |
| --- | --- |
| Worker name | `binyanim`. It must match `name` in `cloudflare.config.ts`. |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx cf deploy --prebuilt` |
| API token | The default build token. It has Workers Scripts Edit and Workers Routes Edit, which the Custom Domain needs. |

`npm run build` runs the Vite build, which writes the Worker and the client assets to `.cloudflare/output/`.
`cf deploy --prebuilt` then uploads that build.

</details>

---

## 🙏 Credits

[Pealim](https://www.pealim.com) is the main source of the verb forms, words and English meanings.

## 📄 License

[GNU AGPL-3.0-or-later](LICENSE). The handwriting font, Ktav Yad CLM by Maxim Iorsh ([Culmus project](https://culmus.sourceforge.io)), has its own licence, the [GNU GPL version 2](public/ktav-yad-license.txt); its [source](public/ktav-yad-source.sfd) is included.

---

<div align="center">

**Made with 💙💛 using React and Cloudflare Workers**

</div>
