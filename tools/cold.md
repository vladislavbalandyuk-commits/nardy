# cold.js
`tools/cold.json` is the list of top-level functions that no part of a full tour of the site calls (all pages, a game in each mode, the admin page,
guest and signed in, phone, computer, Telegram, CrazyGames, Playgama), plus the admin page. `tools/build.js` moves their bodies to `cold.js` and leaves
stubs with the same names in `app.js`, so removing a name from the list (or adding one) never changes what the game does, only when the code is loaded.
