# Кубик і Козир · Kubyk & Kozyr

Three table games in the browser: long nardy (backgammon), Kozel and Durak. Play against bots, with a friend by link, or online. No installation and no sign-up needed.

**Play:** https://kubyk-kozyr.com

## What is inside

- **Client:** plain JavaScript and CSS without a framework. One source file, `src/index.html`, is split and minified by `tools/build.js` into `index.html`, `app.js`, `cold.js` (loaded later) and the style sheets.
- **Server:** one Supabase Edge Function (Deno, TypeScript) in `supabase/functions/game`. It rolls the dice, checks every move, and is the only writer of ratings, coins and items.
- **Data:** Postgres with row level security. Browsers may change only their own nickname and avatar. SQL lives in `supabase/`.
- **Live games:** Supabase Realtime. Voice chat goes directly between players over WebRTC.
- **Hosting:** Cloudflare Pages, `tools/cf_build.sh`.
- **Languages:** Ukrainian and English, plus Russian; the rules pages are also in Georgian and Armenian.

## Folders

| Path | What it holds |
|---|---|
| `src/` | the source of the client |
| `supabase/functions/game/` | the game server |
| `supabase/run/` | database changes, applied by GitHub Actions |
| `tools/` | build, rules pages, portal builds, speed tests, film renders |
| `img/`, `snd/`, `fonts/` | assets; authors and licences are listed at [/licenses/](https://kubyk-kozyr.com/licenses/) |

## Working on it

```sh
node tools/build.js              # src/index.html -> index.html, app.js, cold.js, css
python3 -m http.server 8790      # http://localhost:8790
```

The Supabase key in the client is the publishable one: it is meant for browsers, and the data is protected on the server.

Made by Vladislav Balandiuk, UI/UX designer.
