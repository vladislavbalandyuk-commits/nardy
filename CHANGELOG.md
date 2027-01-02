# Changelog — нарди (nardy-nine.vercel.app)

Versions: **patch** (0.13.1) — small fixes; **minor** (0.14.0) — new features; **1.0** — the big redesign.
The beta at `/beta` is not versioned until its features reach the main site.

## 1.76.0 (02.01.2027)
- Telegram sign-in through the bot with number matching (tg_in), survives a page reload; the phone number popup stays as the second way

## 1.75.0 (02.01.2027)
- 36 new avatars (img/av 75-110), old free faces map to new ones, earned ones stay; Y8 first press; ru captions

## 1.74.0 (02.01.2027)
- Nardy: way-home arrow shows for 2 s at the start of every game; puzzles of the day switched off (PZ_ON)

## 1.73.0 (02.01.2027)
- Reminders: new rules and texts, database clock instead of GitHub's, earlier turn message for players who left, guest-at-your-table message, switch in Settings, /samples for the admin

## 1.72.0 (02.01.2027)
- Portals: own first screen (three games, one tap), rules in one line, card games reported as gameplay, first ad at a calm moment after 75 s instead of a refused one at the start

## 1.71.1 (02.01.2027)
- Five and six seat rooms fit the screen, missing Russian strings

## 1.71.0 (02.01.2027)
- Movable checkers marked white and red, old Kozel setup screen no longer reachable from the room, text overlap fixes

## 1.70.0 (02.01.2027)
- Lesson films re-shot, articles and news pages, links on the home page, one page each for ru, ka, hy

## 1.69.0 (02.01.2027)
- nardy: full-screen board (fit() by width and height, --ndP/--ndS/--ndV), slanted panel, #ndWay way home for the first 3 games, new free board and checkers, high stacks overlap, dice centred, the lesson uses the free board

## 1.68.0 (02.01.2027)
- full-screen table for Kozel and Durak (.v2, window.__t2): desktop, phone, phone sideways; bought cloths and the New Year table fill the screen; the fan of the hand works again (build kept 0px in var fallbacks)

## 1.67.0 (02.01.2027)
- three opening films (img/cin/i1…i3, l and p) take turns (nardy_cinN), once a day as before; ?film=1…3 shows one of them; sources in tools/film (poster.html/js, rotate.py), rendered by the film workflow

## 1.66.1 (02.01.2027)
- rank-up moment on low screens; ru.json kept in its readable form

## 1.66.0 (02.01.2027)
- rank badges rkBadge(g,i): own flat SVG, used in the ranks window, profile, game pages and the Kozel / Durak result rows
- __rkUp(g,i): a full-screen moment for a new rank in all three games (was a toast in Kozel, nothing in Durak); off with «Анімації»
- phones: the big cards of the New Year table on every Kozel table, the same in Durak (190/720 in the hand, 116 on the table); one-line hints; «Бито» no longer under the hint; nardy points up to 9.6 cells; the rival's chance sits under the avatar so the name fits
- disabled card buttons are grey; section headings are capital everywhere; profile buttons in two columns on phones; 4 unused keyframes removed

## 1.65.0 (02.01.2027)
- ranks window (rkPop) from the profile and the Kozel / Durak pages instead of a jump to the rating: every tier, the threshold, your place, the reward and a claim button; a «Нагорода» mark on a rank card with something to take
- server action `rank` {g,i}: one reward for every tier ever reached (best of the current rating, ach.peak / kzR.pk and the rating history), kept in ach.rkc; an owned item gives 300 coins more

## 1.64.1 (02.01.2027)
- desktop: fitPg() after every render and resize takes air out step by step (classes f1…f6 on #yaApp) until home, profile, settings, events and the game pages fit the window; the home side column had grown to six cards and scrolled on a 13-inch MacBook
- puzzles card: the archive link moved to the header row; profile: three columns from 1240 px

## 1.64.0 (01.01.2027)
- home: «Шлях сезону» strip in the side column (pathHome): points / 120, a bar, the next reward and how many points are left, or that a reward is waiting; guests see that the path needs an account. Tap opens Events → path
- a badge with the number of rewards ready on «Події» in the top and bottom menus (pathMark)
- the path reloads at most every 90 s when home or Events is shown, so points from a finished game show up without a reload
- guest «Завдання дня» card in one row on desktop too
- friends: the list shows what a friend plays now (Nardy / Kozel / Durak, looking for an opponent, playing) from the lobby presence; a host's open Kozel or Durak table waiting for players goes into presence (tb), and friends see «Відкриті столи друзів» with «Підсісти» (kzJoin / drJoin)
- profile «Статистика»: per game the current win streak, the best streak and the favourite way to play (nardy online or with a bot, Kozel table size, Durak mode); counted on this device (ndSx from the nardy games list, kzSt/drSt cs, bs, sz, md)
- «Архів задач» (vPzArc, tab pzarc): the puzzles of the last 7 days in all three games, for practice with no coins (Y.pzArc for Kozel/Durak, startPuzzle(day) with tut.pz.arc for nardy; solved ones marked in pzArc on this device). Links from the home puzzles box and the puzzle page
- Kozel and Durak with bots only: leaving with «Back» keeps the game for 6 hours (tbKeepSolo), and the «Партія триває · Повернутися» bar brings it back; tables with people keep the old 30 minutes

## 1.63.1 (01.01.2027)
- home «Задачі дня» header and «0 / 3» stay on one line (EN «DAILY PUZZLES» wrapped on desktop)
- guest profile rating chart: «Графік рейтингу веде акаунт» with a sign-in button instead of a number and a promise
- guest «Завдання дня» card on phones in one row (title, level-4 note, lock)
- Collection on phones: the avatar stage is lower (about 210 px), so the avatars come up sooner

## 1.63.0 (01.01.2027)
- «Шлях сезону» (Events tab path, vPath): a free track for the Kyiv month; every finished game gives points (win 3, else 1: nardy any server game, Kozel from 2 min, Durak from 45 s); 15 steps up to 120 points: coins 100–600 and five items (kzd:kava, board:linen, dice:onyx, ck:stone, kzt:terra; an owned one gives 300 coins). Server: ach.sp {s,p,cl}, action `path` (get / claim i). Guests see the track and a sign-in card
- rating chart in the profile (rgChart): Nardy / Kozel / Durak tabs, line of the last 60 rating changes with now, change over the shown games and the best; nardy also uses the older last-20 list (ach.rh)
- Kozel «Розбір кону» (kzRvBox): every trick of the round with who led, beat, threw or passed, the cards, who took it and the points; Durak «Розбір партії» (drRvBox): every bout, attack → defence card, beaten off or taken. Recorded in K.rv / D.rv on this device (not in bot simulations), button on the round / game end screen
- preview only: ?autoplay=1 on *.pages.dev lets the bots play your seat in Kozel and Durak (window.__autoMe)
- server: every rating change is kept in ach.rg = {nd,kz,dr: [[unix s, rating]…]}, 60 per game (rhPush in the nardy result, Kozel kzRate, Durak result)

## 1.62.0 (31.12.2026)
- a nardy game with a bot on this device (guests: not on the server) is saved every 1.5 s (ndLocBot, 6 hours); after «Назад» or a closed page the home page shows «У тебе незавершена партія · Повернутися», × forgets it. Server games keep their old rule: leaving one in play counts as a loss, and a closed page still offers the way back
- the Kozel card on the home page is not cut any more: a plain rectangle on the computer; on the phone the goat, spade and heart sit top right like the art of the Nardy and Durak cards (style #mkz162)
- shop filters (shfRow/shApply): Усі · Можу купити · Мої, and a price sort (↑, ↓, off) on boards, checkers, dice, decks and tables; cards carry data-pr next to data-st; an empty filter says why

## 1.61.1 (31.12.2026)
- the opening film plays once a day (nardy_cinDay), not at every visit
- Friends page for guests: padding under the header (yh1) and a card «Зіграти з другом можна й без акаунта» with Nardy / Kozel / Durak buttons that open the game page on «З другом»
- Events calendar: on today's tile the amount moved up next to the day, so the coin keeps its size
- Nardy on a phone (portrait): the win-chance percentages are back on both player cards (gmpct) when «Шанси на перемогу» is on
- Kozel/Durak table for friends: no sideways scroll on a phone (kzroom overflow-x hidden)
- the New Year look already ends by itself on 14 January (winterNow), nothing to change

## 1.61.0 (31.12.2026)
- a puzzle of the day in Kozel and Durak (cpzMake): the same for everyone, made from the Kyiv date; the rival leads (Kozel: 2–3 cards of one suit) or attacks (Durak: 2–3 cards), you beat every card with a higher one of its suit or a trump; the cheapest cover (trumps count 20 + rank) is the best answer: 60 coins, any other cover 20, «Показати відповідь» 0; one try a day, streaks kept in ach.pzkz / ach.pzdr (server action `puzzle` takes `g`)
- «Задача дня» card on every game page next to «Твій стіл» (Nardy opens its old best-move puzzle), and «Задачі дня» on the home page with 0–3 solved today
- the licenses link left the settings page
- victory poster (posterDraw, 1080×1350 PNG drawn on a canvas): three looks per game in the gallery (Y.tab `poster`, profile button «Постер перемоги», `?poster`): Афіша, Квиток, Плакат; the win screens of Nardy («Поділитися перемогою», replacing the old dark gradient card), Kozel and Durak (new «Поділитися перемогою» button) share the Плакат look with the score (Nardy: score and mars; Kozel: «у парі»; Durak: «вийшов першим»), the player's face, name and code, and an invite link kubyk-kozyr.com/?src=share#r-<id>; in Telegram it opens the share sheet with the link, elsewhere the system share sheet or a download plus the copied link

## 1.60.0 (30.12.2026)
- the profile as a player card (vProfile): a cream hero with the face, name, role, level bar, totals of all three games (games, wins, win rate, coins) and the buttons Акаунт / Змінити аватар / Налаштування; «Ранги» with rkNd/rkKz/rkDr, each opening that game's rating, with games and win rate under it; «Останні партії» mixes myGames() with kzSt/drSt history (6 newest); the code, link, gifts and friends below
- «Вітрина»: three slots for boards, checkers, dice, decks and tables the player owns (store `show`, picked in a dialog); it rides in the `look` sync as `sh` and the server keeps only `c:k` keys of those kinds
- settings on a page of their own (Y.tab `set`, «Налаштування» in the profile): sections Звук · Вигляд · Ігри · Акаунт with a sticky jump bar; volume sliders for effects (vSfx), music at the table (vMus) and the radio (radVol); «Ефекти» became «Вигляд» and got «Великий текст» (bigFont) and «Чотири кольори мастей» (fourC: body.fourc, cardSVG paints diamonds blue and clubs green, picture decks stay as they are); language, account, sign-out and the links moved there
- settings preview panel (pvPanel/pvBody): on a computer (≥1000 px) a sticky panel on the right shows how the setting under the pointer looks in the game: dice with sound waves, a buzzing phone, volume bars, a sliding card, snow, the film frame, large text, four aces, the board with win chances, auto-roll, the flipped home, a hand that re-sorts by rank or suit (cards slide to their new places), the second tap; on a phone the same panel opens under the group you touched; toggles on this page update in place (setSync) instead of a full re-render; showcase items fill their cards

## 1.59.0 (29.12.2026)
- collection by game: a switch Профіль · Нарди · Козел · Дурень (Y.cg), then the game's own slots with what is on its table now (nardy: board, checkers, dice; Kozel/Durak: deck, table); the last slot of each game is remembered; the New Year card sits under the slots
- Durak's own deck and table: drDeck/drTable with «Як у Козлі» (drSame, on by default); deckGet/deckSet/tableGetRaw/tableSet read and write by the game that is meant (the open table, else the game picked in the collection, else Kozel); picking a deck or table in Durak's collection turns «Як у Козлі» off and copies Kozel's other item first
- «Твій стіл» card on the nardy, Kozel and Durak pages: thumbnails and names of what is in use, «Змінити» opens the collection of that game
- the look goes to the account: server action `look` keeps {board, ck, dice, kzd, kzt, drs, drd, drt, at} in profiles.ach.look; the client sends it 1.5 s after a change and, on another device, takes it when it is newer than the local one (items it does not own are skipped)

## 1.58.1 (29.12.2026)
- one face everywhere: a guest's own avatar is always a Personas face (guestAv becomes a `ps` key, older keys are mapped once); a signed-in player without a chosen avatar gets the same face the collection shows (`'ps'+psOf('',name)`); the new interface's avatar and the collection read `avKey()` (profile.av or selfAv0()); a nardy bot whose face matches yours gets another one
- one name: the collection says «Гравець» like the profile instead of «Гість»
- nardy in «ти»: you «Ти», «Твій хід», «Кидай кубик(и)…», the «(ти)» tag online, spectator, resign and reconnect lines, chances, calibration, the bot's turn-notification and friend invite texts
- the top bar says «Хто ходить першим?» while the lot is open instead of «Хід бота»/«Хід суперника»
- win rate «—» before the first game in the game menus (was 0%); the profile tile says «відсоток перемог»
- home: «Грати →» on the nardy and Durak cards on wide computers too; on phones all three cards carry the same small arrow button (Kozel's big button hidden there); the ad strip «Монети за рекламу» shows in the right column on computers; the level card no longer repeats «Завдання дня» while they are locked
- game menus on phones: the lesson button next to «З КИМ ГРАЄШ?» only (the big lesson card was shown again at the bottom); it says «Забери подарунок» when the gift is waiting
- the old interface layer is inert under the new one everywhere, Telegram included; the bell's label follows the language
- a guest's nickname and face from the first screen or the collection survive a reload (`store name` / `guestAv` are read at start; they lived only in memory)
- the home's ad strip: the first render ran before the ads block was set up and came out empty; the home is drawn once more when the block is ready

## 1.58.0 (29.12.2026)
- Kozel: «Зайти» and «Перебити» buttons next to «Скинути»/«Пас» (lead and beat were drag-only); Durak already had «Походити»/«Відбити»/«Підкинути»
- both card games: a second tap on a picked card plays it (lead, beat, throw in, or transfer in Durak) when the play is legal, otherwise it unpicks as before; setting «Хід подвійним дотиком», on by default on touch screens (pointer: coarse)
- settings section «Козел і Дурень»: «Карти за старшинством» (rank, then suit) or by suit as before; trumps always on the right
- hints say «торкнись … і тисни …» instead of «перетягни»; shorter lead hint on phones; Russian strings added to ru.json
- tools/perf/cards.js: phone screenshots of both games at 360/390/428 px with the button and hand boxes, run by the perf workflow

## 1.57.0 (29.12.2026)
- start: 13 functions came out of cold.json because the start called them, and each call loaded the whole cold.js with a synchronous request (≈170 ms of main thread on a 4x-slow phone, longer on a slow network): onl54 (every lobby presence sync, guests too), and for signed-in players b116Boot/b116Hook, seenPing, refOnSignIn/refCheck/refEnforce, shopMigrate/shopEnforce, frHome, ssLoad, arnHome, gameRef
- tools/perf/prof.js: a CPU profile of the phone start (own and total time per function) and every synchronous cold.js load with where it came from; the perf workflow runs it for prod, the branch and the branch in Russian
- Russian: the old header's «Learn» label is translated; the waiting banner drops its own «…» before the animated dots; About and Contact links open the Ukrainian pages in Russian

## 1.56.0 (28.12.2026)
- achievements: the last emoji (🤝 🗓 🛍 🃏 🍷 📈 🧭 and others) map to Phosphor duotone icons in LICO/EMO_ICO; the Kozel goat achievement uses a shield
- palette: no neon cyan #3ee6ff / #7fefff (now teal #36b5a0 / #7fd3c4) and no red-to-pink gradients (level badge and bar, club badge, season bar, challenge bar, notification count, arena node); shop rarity colours from the palette (rare teal, epic gold, legendary red, special salmon); rank tier colours and confetti in the palette
- game modes: online in Kozel and Durak shows cards instead of a die, «with a bot» shows a robot instead of a star, «one device» shows a phone
- nardy: the ⋯ menu sheet is flat #121212 with a red top line and skewed rows, teal icons, red for «resign»; the board's roll button is red and skewed without the black offset shadow; on desktop the leave button carries its label

## 1.55.3 (28.12.2026)
- Russian: back in the new settings (Українська / Русский / English); the new interface's L()/NT() and the Kozel texts look the Ukrainian line up in `ru.json` «_L» (1 080 lines, loaded only for Russian); the rules link opens /ru/ in Russian
- manifest description: no «Турніри»; the win-rate tile in the game hubs says «відсоток перемог» instead of a second «перемог»
- nardy coach button: cream, skewed, a drawn bulb instead of 💡; on phones it sits in the middle of the board's left half instead of over the borne-off counter; hint outlines teal/red instead of cyan/pink (texts follow)
- card games: the deck and «у колоді N» above the side players' hand fans (.kzdeck z-index 7)
- classList.add/remove that change nothing are skipped (the 1.3 guard covered setAttribute/className/textContent only)

## 1.55.2 (28.12.2026)
- ads for coins: a chain of networks, the next one is tried when one has no ad (site: Playgama, then Google H5 once H5ADS.pub is set; Telegram: Adsgram, then Playgama only when PGAD.tg is true)

## 1.55.1 (27.12.2026)
- About and Contact pages (uk /uk/pro-hru/ /uk/kontakty/, en /en/about/ /en/contact/) for the AdSense review; footer links on every text page, links in the game settings, sitemap

## 1.55.0 (24.12.2026)
- Playgama Ad on the website: rewarded video and an ad between games (at most one in 5 minutes), consent window, off in the EU and the UK until a certified consent window; ads.txt

## 1.54.1 (24.12.2026)
- Adsgram: our own window instead of the SDK alert when there is no ad

## 1.54.0 (24.12.2026)
- sign-out in the profile, on this device only; Telegram sign-in button inside the Mini App; admin: one window to choose the Telegram message (referral, just the game, New Year)

## 1.53.0 (24.12.2026)
- referral shop by town (Druzi vouchers / mobile top-up), personal exchange removed, coins given for ads do not count for the program (ach.adc); a second Telegram message in the admin panel: call friends

## 1.52.0 (24.12.2026)
- admin: a Referrals tab (who invited whom, games, coins spent, referral coins, the rates); accounts of our checks are left out of every figure and shown in brackets

## 1.51.0 (24.12.2026)
- admin: who invited whom with games and coins; Telegram linking through the bot; the Telegram gift is the deck (the frame is gone)

## 1.50.0 (24.12.2026)
- sign-in by e-mail code (mail_code, mail_in); Telegram link card on the account page; a Telegram-made account gives its link up to the nickname account

## 1.49.0 (24.12.2026)
- referral coins grow with the rank (partner_add), two secret bonuses for playing: a fifth game of the day, a return after a week

## 1.48.0 (24.12.2026)
- referral page instead of a window, referral shop, new referral coin icon
- Circle of friends set: board, dice, deck, card table next to the checkers
- things and personal exchange requests with a contact, drafts and editing in the admin
- live end-to-end test of the referral program (reftest)

## 1.47.0 (24.12.2026)
- referral coins: ref_wallet, ref_day, ref_vouchers, ref_orders; daily caps; atomic exchange with refund
- five ranks by coins earned, exchange tab, voucher orders with codes, admin box for vouchers
- monthly percent program ends with December 2026 (its last reward stays claimable)

## 1.46.3 (24.12.2026)
- guests are let in under their nickname when they open a nardy table or start a search; the button no longer leads to the sign-in page

## 1.46.2 (24.12.2026)
- fixed: opening an online nardy table was taken for the browser Back button and closed the table (since 1.46.0)

## 1.46.1 (24.12.2026)
- New Year snow moved under the board and card tables, one layer instead of two, slower

## 1.46.0 (24.12.2026)
- browser Back: windows, tables, tabs (history guard)
- profile_priv: Telegram number, push subscriptions and the admin log are no longer readable by other players
- own confirmation dialogs instead of the browser ones; no question after a finished Kozel match
- old layer under the new interface is inert, icon buttons named, html lang uk
- security headers, new 404, README

## 1.45.0 (24.12.2026)
- friend program: monthly levels by activity of invited friends (partner_log, partner_pay, action partner), payout after the month ends, admin box
- new gold-level checkers ck:kolo
- privacy page: what an inviter sees

## 1.44.0 (24.12.2026)
- «Call a friend» strip under a finished game (share sheet, Telegram share or copied link with the inviter id)
- server: the five-games friend bonus counts Kozel and Durak too (ref5)
- fixed: the ad button and the stake rematch label never showed after a Kozel match (wrong phase check)
- phones: bigger end window at card tables; long loss title no longer pushes names off the edge

## 1.43.1 (24.12.2026)
- Сторінки /uk/ і /en/ у дизайні сайту: головна, нарди, Козел, Дурень (tools/seo.py); ru, ka, hy без згадок турнірів; старі «Задачі дня» переспрямовано на правила
- Політика конфіденційності: реклама, пошта, лічильники; ads.txt і тег AdSense

## 1.43.0 (24.12.2026)
- Перший екран: один замість двох, випадковий нік, «Грати» (проти легкого бота), «Навчитися грати», «Спершу роздивлюся»
- Спливні повідомлення: #toast винесено з #stage, який на телефоні схований поза партією в нарди; за картковим столом вони зверху
- Адмінка, «Шлях новачка»: лічильники за день і площадку без ідентифікаторів (таблиця fun_log, дія fn); роботи й адмін не рахуються

## 1.42.1 (24.12.2026)
- Ролик нардів: кадри 40–42 перерендерено (постійний кеш Cycles псував світло на предметі, що зупинився), файли nd_l2/nd_p2; кнопку «Пропустити» прибрано, дотик та Esc лишились
- Заставка гри: відео вище на 92 px, смужка й фраза на власному темному полі під ним

## 1.42.0 (24.12.2026)
- Ролики перед навчанням (img/cin/{nd,kz,dr}_{l,p}1.mp4, tools/film/lessons.py, рендер у GitHub Actions на окремій гілці): 4,7 с, звук кубиків і карт із гри; пропуск дотиком, кнопкою чи Esc; якщо відео не пішло за 2 с, одразу навчання; не на порталах, не з вимкненими анімаціями, не на повільній мережі
- Молдавський дурень: перший відбій до 5 карт (так і було в коді), тепер явно в правилах

## 1.41.1 (24.12.2026)
- Кнопка «Увійти через Telegram» на сайті відкриває вхід нового бота (id 9066656046); старий бот відповідає «Ми переїхали»

## 1.41.0 (24.12.2026)
- Telegram: новий бот @kubyk_kozyr_bot (id 9066656046), усі посилання гри ведуть до нього; вхід приймається від обох ботів; коли в Supabase є TG_BOT_TOKEN_NEW, повідомлення шле новий, а старий відповідає «Ми переїхали»
- Adsgram: платформа 62789 нового бота, блоки 67505 і int-67506, на модерації

## 1.40.0 (24.12.2026)
- Adsgram: нова платформа 62787 під kubyk-kozyr.com, блоки 67503 (монети) і int-67504 (між партіями); на модерації з 24.12
- Адмінка: до записаного заробітку додається оцінка за нові покази (середня ціна показу мережі × покази після останнього запису); GameDistribution у мережах і кабінетах
- Бот: «Оновити бота» ставить ім'я «Кубик і Козир» усіма мовами
- Заставка не вантажиться, якщо сама сторінка йшла довше 1,5 с; іконка звуку повертається одразу після реклами

## 1.39.5 (24.12.2026)
- Card bots pause while an ad is on screen

## 1.39.4 (24.12.2026)
- Portals without our server (Playgama qualification): bots and one screen only, no online counters, friends, shop, rating or events

## 1.39.3 (24.12.2026)
- Playgama build: one ad before the first game with bots

## 1.39.2 (24.12.2026)
- GameMonetize build: the SDK gets its jQuery $ back, so the ad request is really sent

## 1.39.1 (24.12.2026)
- portals: the lesson gift stays closed for new guests; the GameMonetize ad call sits in index.html; no ad before a lesson

## 1.39.0 (24.12.2026)
- GameMonetize: portal build (tools/portal_zip.py gm ID), ads between games and one before the first game with bots, views in the admin panel

## 1.38.0 (24.12.2026)
- New home: kubyk-kozyr.com on Cloudflare Pages (project kubyk-kozyr, tools/cf_build.sh → _site); the vercel.app addresses and www hand the progress over (#kkmig) and move to it, except inside Telegram and portals
- Site links, SEO pages, sitemap, letters and the bot's buttons use the new address

## 1.37.0 (23.12.2026)
- Lessons: LS.kz (9 steps), LS.dr (10 steps), window.__lsOpen; nardy keeps its story lesson; server action «learn» gives 500 coins + LEARN[g] once (an owned thing becomes 200 coins); tut_reward no longer pays by itself
- New deck and table «blaz» (common, 300 / 200 coins); checkers and dice «wood» are in the lists
- Dice are visible again in the «new skin» window

## 1.36.0 (23.12.2026)
- Player codes: table pcodes (v13_codes.sql), crew ops code / who / call with limits (25 looks per 10 min, 20 calls an hour); push and Telegram notice when the player is not on the site
- Friends tab and profile show the code; rooms of Kozel, Durak and nardy have «Покликати за кодом»; free seats open it
- Durak room on low screens (720 px) fits again

## 1.35.2 (23.12.2026)
- Durak «mold»: lead is one card, «take» ends the bout at once (no throwing in after it); bots, hints and rules follow

## 1.35.1 (23.12.2026)
- Durak «mold»: addQ/addIdx last for the whole bout (reset in finishBout), so a player who passed or had nothing cannot throw in again

## 1.35.0 (23.12.2026)
- Durak «mold»: D.hid — open trump second from the bottom, hidden last card changes D.trump when drawn (not with 6 players); banner D.nt/D.ntOn is part of the state, so guests and a restored game see it; bots’ look-ahead handles it

## 1.34.0 (23.12.2026)
- Card tables survive a reload: the host page keeps the state in localStorage, guests keep the room; a bar offers to return (30 minutes)
- Guests wait for a lost host for 3 minutes, a leave is not trusted while the own connection is down
- Admin and tester marks are reset when the account changes on the device

## 1.33.3 (23.12.2026)
- Phone rooms of Kozel and Durak: one scrolling page, equal 56 px buttons fixed at the bottom, the page keeps its scroll

## 1.33.2 (23.12.2026)
- Kozel and Durak: loop() no longer cancels the deal; a watchdog finishes it
- Kozel rooms 2-4 players, Durak rooms 2-6 (friend seats for 5 and 6 were missing and crashed)
- Phone layout of both card games, level grid, tile names, headings, slanted chips

## 1.33.1 (23.12.2026)
- Level gates removed from play with a friend, private tables and tournaments

## 1.33.0 (23.12.2026)
- Friends: companies (crews, crew_m), messages (msgs, msg_read), supabase/functions/game/crew.ts, supabase/run/v12_crews.sql
- Jokes while loading and searching; the search page of nardy fits low screens; phrases removed from nardy

## 1.32.2 (23.12.2026)
- The opening film is rendered again with the new name

## 1.32.1 (23.12.2026)
- The opening film has a loading line instead of the Skip button (a tap still skips it)
- New logo on the loading screen and on the red welcome panel

## 1.32.0 (23.12.2026)
- Logo (LOGO), favicon, app icons, og.png; tab icons (TBI) in a fixed box, only colours change.
- No rank cards on the account page.

## 1.31.0 (23.12.2026)
- Avatars 51–74 (img/ps, img/av): 12 on Personas parts, 12 of our own.
- achWin: one window for claimed achievements; the old badge pop-ups are gone.
- psSex/PSX: a face without a chosen avatar fits the first name.

## 1.30.0 (23.12.2026)
- Own nardy room: the lobby rules (`LB_*`) live in the game settings sheet; new rule «a double skips the turn» (server: `dbl: skip`).
- Account settings: all switches (`setList`), reset; `body.nosnow`.
- No daily puzzle; the daily task `n_pz` is now two games of nardy. Set effects off (`FX_LIVE`).

## 1.29.2 (23.12.2026)
- The «no ad» card was wiped by render() right after it opened; now it opens after it. A separate text for a blocked ad script.
- The reason Adsgram gives is saved (`ach.adw`, last five).

## 1.29.1 (23.12.2026)
- Try-on of dice: no stack behind the dice, the dice lie on top.

## 1.29.0 (23.12.2026)
- Three new sets for coins (`sakura`, `osin`, `akva`): board, checkers, dice, deck, table; prices on the server too.
- Effects of the sets (`FXS`, `#tbFx`, img/fx): two pictures moved by the graphics card, only during a game, a switch for each (`fxOff`); off with the New Year table, calm mode and reduced motion.

## 1.28.0 (23.12.2026)
- The ads tab is the same try-on page (it no longer jumps on desktop): a strip of the day's ads, all fifteen rewards on the table.
- New ad-only sets «Vinyl» and «Arcade»: board, checkers, dice, deck and table each. Server: ADR_MAX 6, chances on the 3rd and 6th ad (`sk`).
- No snow over the opening film.

## 1.27.0 (23.12.2026)
- «Примірка»: the shop and the collection are a big live table (the chosen board, checkers, dice, deck or table in play) with a name plate and one action, and small tiles beside it; on a phone the table stays on top while the tiles scroll.
- The preview window (`itView`) is gone. A card selects itself; the plate buttons press the card's own button, so buying works as before.
- The basic deck is drawn everywhere the way it looks at the table (its paper was missing outside Kozel).
- 360 px phones: the header fits again.

## 1.26.0 (23.12.2026)
- Deck and table previews are painted a few milliseconds per frame (calendar page: 1986 → 560 nodes, 490 → 150 ms on a slow phone).
- Avatars as webp (img/av), loaded lazily; avatar page 700 → 107 ms.
- 1 585 unused texts moved to cold.js; six more timers gone or slower; the hidden settings preview is not built.

## 1.25.2 (23.12.2026)
- Seamless snow loops everywhere (whole-tile step, sway returns to zero, tiles wrap at the edges), snowflake shapes, snow over the opening film in December and January.

## 1.25.1 (23.12.2026)
- The opening film plays at every visit, except when an unfinished game is waiting.

## 1.25.0 (23.12.2026)
- Opening film (img/cin/l1.mp4, p1.mp4), made in Blender with tools/film/film.py; once a day, never delays the game, not on portals or direct links; a switch in the settings.
- One setup page for all three games (setupPage): who with, settings window, play.
- Looks are chosen only in the collection: decks, tables and the New Year table added there, taken out of the game menus and the settings.
- Two rows of cards per page in the shop and the collection on computers.

## 1.24.0 (23.12.2026)
- Speed: old avatar pictures (av.js, pt.js, 660 KB) are not loaded any more; code and styles that a visit never uses moved to cold.js / cold.css; the old home screen is not built and 25 of its timers are gone; pages.css is cached for good.
- Nardy: the panel beside the board (above and below on phones) in the style of the Kozel table, our own icons.
- Admin page made anew: overview, players, games, economy, ads, tools. The campaign, lessons, tournaments and packs are out of it.
- Server: finished Kozel and Durak games are counted by day; the admin statistics know modes, stakes, gifts, levels, items.
- Settings: campaign sounds, hookah bubbles and Pasha's tour removed.

## 1.23.0 — 2026-12-22
- Performance: snow and home flakes move by transform (no canvas, no repaint), lights switch by a timer, no animation inside filters; effects switch off by themselves on slow devices for the day.
- skins.css is published again: it had been left out of the releases since 1.3.0, so newer boards, checkers and dice had no look on the live site. Always commit skins.css.
- «Undo» no longer stays over the home screen after leaving a game.
- Home cards on small desktops: no description, a button instead.
- The bot greets with a New Year picture in the season; a better text of the Telegram message.

## 1.22.1 — 2026-12-22
- Phones and Telegram: a strip leading to the ads on the home screen and in the shop.

## 1.22.0 — 2026-12-22
- Home: a new level card (plate, ten steps, next reward or a waiting one).

## 1.21.1 — 2026-12-22
- No titles under nicknames at the nardy table; one coin icon everywhere. A preview window for things you do not own in the shop.

## 1.21.0 — 2026-12-22
- Winter home cards, a strip «Try the New Year mode» (pick a game or random), the New Year table in Durak. Off by itself when the season ends.
- Admin → Tools: one Telegram message about the mode (to yourself first; to everybody once).

## 1.20.0 — 2026-12-22
- Stakes are a mode of their own (regular / for coins). Fixed: a stake left open by leaving could be closed by the next free game; the stake and the end of a game were saved at once and could wipe each other; nardy could pair a stake with no stake; free games paid nothing for 3 h after a stake game; old stake lines on the result screen. Card tables ignore «live» from the browser.
- Gift window, coin messages. Letters with a picture.

## 1.19.0 — 2026-12-22
- Online per mode: popularity moves through the day (slow waves), each mode +3…15%.
- Bot nicknames from many countries; half of the rating list and 38 nardy ghosts renamed.
- Recovery e-mail switched on (Brevo).

## 1.18.0 — 2026-12-22
- Ads: 3 × 500–1000 coins, the 4th 25% for a «Cinema» thing (never sold), else 1000 coins; certain after 5 misses; 1500 with the whole set. Odds are shown before the ad.
- Shop → Ads, on the open site too (leads to Telegram until H5ADS.pub is set); result screens: a ten-second ad button.
- New set «Кіно»: board, checkers, dice, deck, table.

## 1.17.0 — 2026-12-22
- Calendar: days 1–5 coins, day 6 one deck of four, day 7 one table of four; taken things leave the four (ach.dpk), then the next four come; coins if nothing is left to give.
- Events: only Calendar and Achievements. Fair week and carols are gone; the chest of the day is on the home screen; what was earned this week is handed out by itself.
- Bigger daily card on the home screen.

## 1.16.0 — 2026-12-22
- Gifts page: one of five skins for an account (existing players too) + 500 coins after three games; Telegram → the Origami deck; a confirmed e-mail → the Postage stamp checkers + 300 coins (hidden until e-mail is on). Each once: ach.gf, and a hash per e-mail.
- The offer comes up on the home screen after the first game, never on the way in, at most three times; not inside portals.

## 1.15.0 — 2026-12-22
- Accounts (acc.ts): «Forgot password?» works again (its window had been lost; the bot's link led nowhere). Recovery e-mail with a 6-digit code, sign-in by e-mail, reset links by e-mail — on as soon as BREVO_API_KEY and MAIL_FROM are set in Supabase; hidden until then. The e-mail is kept in auth app_metadata and the private bucket, never in profiles.
- Personal links /u/nick (→ /?u=nick) with a public player card.
- Roles: ach.role ('a'/'t', written by the server on «seen»), badges by account id at the tables, in the rating, friends and player cards; an admin button in the header.
- Exclusive sets: «Корона» (admin) and «Креслення» (testers): board, checkers, dice, deck, table.
- Admin → Ads: a list of earnings, typed in by hand.

## 1.14.1 — 2026-12-22
- Admin: an «Ads» tab — views by day, type and place, fill, viewers, links to the networks' accounts. The game counts shown ads in ach.adl (action adev + adrw).
- Portals: ads also when an unfinished game is left after a minute and between Kozel rounds (before: only after a finished game, so short Playgama sessions saw none); at most one in 90 s.
- The reward video is offered on the result screens.
- Portals start on the three games: no name form, no «You play as a guest» window (70 launches had given 6 plays).
- The shop has no Packs tab; crafting from shards moved to the item cards.
- Shop: switching categories no longer flashes the whole list; decks and tables are drawn only for the visible cards.
- Language change no longer overwrites the menu buttons with page ids (portal players with another language saw «home / shop / col»).

## 1.13.0 — 2026-12-22
- Card tables: 19 tops redrawn as vector pictures (img/tb2), the photo textures are gone.
- Twelve New Year avatars (img/ps/39–50), open to everybody.
- Mythic rarity and the Malachite set (board, checkers, dice, deck, table), 10 000 – 25 000 coins; not in chests, cases or for shards.
- Stakes: the fee is 5 / 7 / 10% by size; a day's net win from bots is at most 10 000 (only the part of a stake that fits the limit is played, win or lose).
- Ads pay 1000 / 500 / 250.

## 1.12.0 — 2026-12-22
- Bots: adaptive level «Під тебе» (kz/dr/nd), fixed inside a game, not used at stake tables. Kozel and Durak: fair look-ahead over random deals of the unseen cards; the all-seeing online fill-in bot is gone. Durak bots remember beaten and picked-up cards. Characters and tempo.
- Nardy: bot noise re-measured by simulation (7 changed nothing), practice levels are now really different.
- Seventeen decks redrawn with their own layouts, court pictures and backs.
- One item card for the shop and the collection.
- Stakes: no hint button at a stake table; the server counts one loser in Durak.

## 1.11.0 — 22.12.2026
- Новорічний стіл (nyOn(): сезон winterNow() 1.12–14.01 + перемикач store 'ny', типово вимкнено; картка nyCard у меню нард і Козла). Сцена — власний рендер у Blender (img/ny/: table, tl/tr/bl/br, sprig, ckw/ckb; текстура дощок — Poly Haven CC0); #nyBg під грою, #nySnow (canvas, ~30 к/с) над нею; вогники мерехтять (CSS opacity). Сніг і мерехтіння вимикаються зі «спокійним» режимом, prefers-reduced-motion і налаштуванням снігу
- Козел: LAY.tcw і більша рука (164 замість 112 на десктопі, 190 замість 132 на телефоні), вишита скатертина; Дурень не зачеплено
- Нарди: data-b=ny / data-ck=ny поверх куплених скінів (вибір гравця не змінюється), пункти-ялинки SVG, кружальце з числом на стосі

## 1.10.0 — 22.12.2026
- Економіка: ставки STK_S 250/500/1000/2500/5000/10000/25000/50000, рівні 1/3/5/10/15/20/30/40; комісія банку 5% (STK_CUT 0.05 — 500+500 → 950); денна межа виграшу 150 000 лише для Козла/Дурня (результат від браузера), нарди без межі (результат сервера)
- Щоденна нагорода (сервер 'rewards' daily, 7-денна серія з одним прощеним пропуском на тиждень): DAILY 150/200/250/300/400/500/1000; на головній картка «Щоденна нагорода» замість банера Druzi bar (гостям — з кнопкою «Увійти»)
- Реклама за монети (Telegram/портали): ADR_COIN 500 → 1000, як і раніше до 3 на день
- Рядок ставок — сітка 5 колонок (дев'ять варіантів); на десктопі з висотою ≤860 сховано підказки під «Знайти гру», ≤760 — компактніші завдання дня. 1280×720 — без прокрутки

## 1.9.3 — 21.12.2026
- Telegram: when Adsgram has no ad (block in moderation, no fill) the reward button says so instead of hanging, in a small card in the game's look; Adsgram's developer error popup is kept from players (reward and between-games ads).

## 1.9.2 — 21.12.2026
- Telegram: Adsgram увімкнено (платформа 62415, Mini App t.me/dovgi_nardy_bot/play): reward-блок 66980 у картці «Монети за рекламу» (500 × 3 на день, як у 1.9.1), interstitial int-66981 між партіями не частіше ніж раз на 3 хв
- Портали: нарди теж показують рекламу між партіями (спостерігач gs.phase раніше пропускав портали); у порталах немає ставок (stkOff)
- og.png (прев'ю посилань): «Таверна» → «Дурень»
- tools/portal-assets/tg-miniapp-640x360.jpg — картинка Mini App для BotFather

## 1.9.1 — 21.12.2026
- Реклама за монети (сервер): action 'adrw' — state / claim, 500 монет за переглянутий ролик, до 3 на день (київська доба), не частіше ніж раз на 20 с; лічильник у ach.adr, усього ach.adrN, за джерелом ach.adrS
- Клієнт: картка «Монети за рекламу» в магазині Ярмарку (лише в збірці Playgama з Bridge rewarded або в Telegram з блоком Adsgram; на сайті не видно); монети лише після події rewarded / повного перегляду
- Реклама між партіями: після кінця Козла й Дурня на сервері (і нард через gs.phase — у Telegram і в порталах) — у порталах p114Ad, у Telegram Adsgram не частіше ніж раз на 3 хв (платформа 62415, блоки 66980 reward і int-66981; Mini App t.me/dovgi_nardy_bot/play); у Playgama частоту вирішує Bridge
- Портали: без ставок (рядок «Ставка» схований, stkSel завжди 0 — правила порталів щодо азартних механік); сховано картку бару Druzi й кнопку радіо (body.inportal); portal_zip кладе app2.css

## 1.9.0 — 21.12.2026
- Ставки («банк»), сервер: action 'stake' — open (списує ставку, рівні 100/0, 500/3, 1000/10, 5000/20; старий незакритий банк згорає), cancel (≤60 с і до 'go'), go, close (Козел ≥120 с, Дурень ≥45 с, інакше повернення; нічия — повернення), last. Виграш stakeWin = floor(n·s·0.96/переможців); денна межа чистого виграшу 30 000 (STK_DAY). Нарди — розрахунок у rate() за серверним результатом рейтингової гри (gc.stk), без монет за партію
- Клієнт: рядок «Ставка: Без · 100 · 500 · 1K · 5K» під «Знайти гру» в усіх трьох меню з підказкою «Банк · переможцю»; ставки — лише з акаунтом; «банк N» у шапці столу Козла/Дурня й у панелі гравця в нардах (CSS-змінна --stkbank); рядок банку в результатах; скасування пошуку повертає ставку. У ставковому Козлі боти-заповнювачі не підглядають карти (omni вимкнено)
- Ребаланс: скрині рівнів 50–150 / 100–250 / 200–500, кожна 5-та 250–500 (×2 на 25/50); нарди за партію 40–60 / 10–20; Козел 40/20, межа 300/день; Дурень 30+10·(n−2), нічия 10, межа 200/день; у ставкових іграх монет за партію немає
- Десктоп 1280×720: компактніше меню нард, щоб рядок ставок вмістився

## 1.8.0 — 21.12.2026
- 10 нових колод (процедурні, власний малюнок): petryk, snig, neon, karpaty, kava, gazeta, bordo, lavanda, myata, tsyrk — нові орнаменти (petal, snow, grid, mount, dots, lines, stripes) і сорочки (D.back: petal, snow, grid, mount, dots, lines, rays, check, chevron, stripes, cross); у магазині з рідкісностями c/r/e/l (клієнт і сервер SHOP_R.kzd)
- Сорочки для ynight, yteal, koza, vysh, train, mozaika, kozab (раніше спільна червона)
- Пейджер десктопа охоплює й магазин колод/столів (.mhshop); на телефоні .mhshop у дві колонки
- Головна й старий хаб: опис Дурня — чотири режими, 2–6 гравців

## 1.7.0 — 21.12.2026
- Дурень, режим «Молдавський» (mold): перевід як у перекидному (TRM()), підкидають усі; черга підкидання — спершу сусіди того, хто відбивається (prevAct/nextAct), далі решта за годинниковою; перший відбій до 5 карт, далі до 6 (cap6, як і раніше). SVG-картинка режиму, рядок у правилах
- Дурень на 5–6 гравців: KEYS 5/6 (tl5/top6/tr5) у трьох макетах (десктоп, телефон, телефон боком), FRIEND_SEATS 5/6, вибір 2–6 у меню й у кімнаті з друзями; сервер dur приймає n до 6; на телефоні при 5–6 гравцях картки суперників зменшені
- Ярмарок: завдання «перекидний» зараховує й молдавський
- Перевірка: по 120 партій mold 2–6, throw 5–6, transfer 6, simple 6 — без зависань, 36 карт завжди, стіл не більше 5/6

## 1.6.2 — 18.12.2026
- Рейтинг Дурня: картка рангу в меню Дурня й Козла — кнопка (rkgo) до відповідної вкладки рейтингу; гість/акаунт без серверного рахунку — локальний drRloc (ті самі правила +8/+4/−5, ≥45 с), рядок «Ти» в таблиці й плашка «рейтинг на цьому пристрої»; таблиці мають тайм-аут 8 с
- Меню Дурня: SVG-картинки режимів (drArt): одна карта / побита пара / дві однакові з стрілкою переведення
- Десктоп без прокрутки: пейджер (.ypgr) для .ygrid/.ylvls2/.ylbw/.yacg — скільки рядків вміщається у вікно; ← →, колесо миші, «Моє місце»; статистика Козла/Дурня — в ліву колонку, картка правил (.yrules) на десктопі прихована; компактні відступи при висоті ≤860/≤780; рядки рейтингу 44/38 px. Перевірено 1440×900, 1366×768, 1280×720 — жодна сторінка не прокручується
- Прибрано перемикач «Приховувати грубі ніки» (noRude) — фільтр 1.6.0 працює завжди

## 1.6.1 — 18.12.2026
- Завдання дня (головна): рядок — сітка «мітка гри · текст · статус»; мітка ДУРЕНЬ замість «undefined» (гра береться з ключа завдання, а не з позиції; 't' лишилось від Таверни); короткі прийменники й «3–4» не відриваються (nbsp); «Ярмарковий тиждень · 5 / 16» без розриву
- Рівень на головній: 1.6.0 випадково перебив клас .ylvl (рядок рівнів ботів) — блок рівня втратив повзунок і розсипався в рядок; клас ботів тепер .ybotlv. «до 24-го рівня» і «1000–2000» не розриваються
- Досягнення: «✓ Отримано» обрізалось clip-path кнопки — для отриманих clip-path прибрано, nowrap для малих кнопок
- Онлайн: множник 1.12 → 1.26 (+12.5%), стеля 225 → 255

## 1.6.0 — 18.12.2026
- Ніки: прибрано NICK_RUDE; nickGen() — генератор (імена, міста, прикметник+іменник, числа; тисячі комбінацій) для ботів Козла й Дурня і гравців-заповнювачів. __nickBad/nickSafe: нік із лайкою (кирилиця, латиниця, підміни літер) показується як «Гравець»/«Player» — у textContent-хуку (рядки ≤26 символів) і в esc() нового інтерфейсу; при збереженні профілю — підказка
- Козел: kzLaunch('bots') — гра з ботами одразу (startMatch); фінал без емодзі, «Слава без змін» замість «±0», монети в рядку слави
- Дурень: сервер — монети за партію (перемога 100 + 20 за кожного гравця понад двох, нічия 40, ≥45 с, ліміт 600/день); фінал — рядок «+монети · ±рейтинг» (__drRes); нічия: P.ob, «нічия» замість місць, без «ти вийшов першим»; виправлено: нічия рахувалась як перемога (loser −1); «Ти» замість «Гравець»; рука притемнена під вікном результату; кнопка «Підказка» (botMove для себе, виділяє карти)
- Рівень ботів kz_lvl/dr_lvl (easy 40% / norm 12% / hard 0% поганих ходів; лише для гри з ботами); статистика kzSt/drSt у меню
- Телефон боком (max-height 540): окремий макет столу Козла й Дурня (sh 560 — масштаб ~0.7 замість 0.54), вкладки нового інтерфейсу — бічна панель, дві колонки в меню, у нардах імена без відсотків
- Оптимізація: сніг (snow54) не малюється під новим інтерфейсом і в картах (був display:none, але 60 кадрів/с); прев'ю магазину не крутить rAF без кінця для невидимих елементів. Стилі в картах: 60 → ~12 перерахунків/с
- Колекція: замок «Рівень N» на аватарках (svg розтягувався)

## 1.5.0 — 18.12.2026
- Нарди, гра: останній хід суперника — бірюзове кільце на шашці, куди він пішов, і пунктир там, звідки; лишається видимим і після кидка, до першого ходу. Плаваюча кнопка #ndUndo по центру дошки, поки хід не завершено. Права панель чистіша: без графіка шансів і клавіш, більші імена, «Фрази» з іконкою
- Екран після партії: без playWinFx/лоті, червоний або темний заголовок, рахунок Dela, червона кнопка «Реванш», рядок «+N досвіду · Рівень L»
- Меню нард (vNardy): задача дня, картка «Ти в нардах» (ранг, рейтинг, партії, перемоги, відсоток, найкраща серія), останні 5 партій, складність бота (Марта/Остап/Тарас/Гриць → data-ya="ndbot")
- Чат: колесо тільки з фразами (CHAT_P + куплені), нові chWell/chDouble/chThink/chClose/chHurry; емодзі в меню гри замінено SVG
- Ярмарок: завдання дня n_pz (задача дня, FAIR.pz у дії 'puzzle') і n_bot3 (перемога над суперником 1100+, ev n_strong)
- Телефон: у шапці гри сховано відсоток, імена на всю ширину, кнопки 44px; vibrate на кидок і перемогу
- Онлайн: pageshow/resume/focus → повторне читання партії; рядок перепідключення в новому стилі
- Аудит іконок і тексту: замок на аватарках колекції, «Повтор» на екрані результату

## 1.4.0 — 17.12.2026 (preview)
- Нова гра «Дурень» (модуль /*DR140*/ після Козла): 36 карт, козир — нижня карта колоди, першим ходить найменший козир; до 5 карт у першому відбої, далі до 6 і не більше, ніж у руці того, хто відбивається; добір від того, хто ходив, до того, хто відбивався
- Режими: звичайний (підкидає лише той, хто ходив), підкидний (усі), перекидний (переведення картою того ж значення, поки нічого не побито); 2–4 гравці, боти
- Онлайн як у Козла: канал dr-<код>, посилання #dr-<код> і Telegram start_param, пошук 10–15 с з гравцями-ботами, запрошення друзів (kind 'dr'), повернення за стіл
- Стіл, карти, колоди й столи з магазину — від Козла (стилі #kzPg копіюються в #drPg під час відкриття); у Дурні на картах немає кружечків з очками
- Головна: картка «Дурень» на місці Таверни, сторінка вибору гри й кількості гравців; перший екран більше не згадує Таверну
- Головна: плитка «Дурень» з анімацією в стилі плиток Козла й Нард (трефа, бубна й джокер гойдаються, при наведенні карти перевертаються й летять)
- Дурень рахується в Ярмарку: завдання дня (d_game2, d_win, d_win2, d_tr, d_win3, d_fr), контракт «Чесний» (3 рази не дурнем), календар, досягнення y_dg10/y_dw1/y_dg50/y_dw25 замість таверних, y_all3 рахує Дурня, рейтинг «Дурень» (drR: не дурень +8 і +2 за кожного гравця понад двох, нічия +4, дурень −5). Сервер: дія 'dur' (start/end/top), FAIR.durak; без монет за партію
- Таверну прибрано повністю: ядро гри, CSS (~1400 рядків), рівень 3, досягнення, завдання, розділ магазину й налаштувань, вкладка рейтингу, назва сайту, manifest, тексти бота; файли tb/tavern.webp, портрети pt67–pt100 (pt.js −0.37 MB), звуки sfx/tav (4 потрібні звуки перенесено в sfx/card), шрифти UnbOld/OnestOld, скрипти tools/gen_pt_tavern*, tavern_sim*. Рівні: 1 = Нарди, Козел і Дурень. «Таверна» в англійських назвах Козла тепер «inn»
- Сервер потрібно задеплоїти разом із сайтом (дія 'dur', нові завдання й досягнення)
## 1.3.7 — 16.12.2026
- Nardy turn timer: in the new design the round conic ring (masked radial) drew red/teal blocks over the square avatar on phones. Now an SVG square outline (#F4EAD7) around the avatar, stroke-dashoffset driven by `--d` from timerTick, runs down with the turn time.

## 1.3.6 — 16.12.2026
- Нарди: новий екран пошуку суперника «Дошка» у стилі «Ярмарок» (оверлей mm119 переписано): пункти дошки загоряються вздовж шляху шашки, поки росте діапазон рейтингу; кубики котяться, а коли суперника знайдено, падають на 6-5 («Шеш-беш! Знайшли»); рядки «ви» і «суперник» зі скошеними краями, аватар у кружечку-шашці; кнопки «Скасувати» і «Поки з ботом». Логіка пошуку не змінена (той самий #vSearch під низом).
- Номер 1.3.6, бо 1.3.5 зайнятий гілкою preview-1.3.5 (таймер ходу).

## 1.3.4 — 15.12.2026
- Telegram: бот @dovgi_nardy_bot перейменовано на «Кубик і Козир», нове фото; Mini App і кнопка «Грати» ведуть на kubyk-kozyr.vercel.app (раніше nardy-nine)
- Бот: нове привітання на /start і описи (uk/ru/en) про три гри, без кнопки «Турнір вихідного дня»
- На новій адресі сховище порожнє, тож гравці з Telegram знову бачили «Як тебе звати?», а «Далі» перезаписувало нік і аватар; тепер увійдений гравець з партіями пропускає перший екран

## 1.3.3 — 15.12.2026
- Shop: decks and tables tabs were empty because the Goat's deck has rarity `x` with no label in `RN`; added `x: Особливий/Special`.
- Kozel room «Афіша»: right column gets 128px left padding so the heading and pair labels clear the red diagonal stripe.

## 1.3.2 — 15.12.2026
- Козел: вихід з presence більше не викидає гравця одразу — 20 с (хост) / 45 с (гість) на повернення; після перепідключення хост знову шле лобі й стан; на портреті/iPhone кімната падала з «Can't find variable: host» (коментар з’їв оголошення в paintRoomOld)
- Нарди: посилання #g-… від незалогіненого гостя ігнорувалось — тепер анонімний вхід і приєднання до гри
- hsOff знову перемикається (коментар з’їв виклик)
- Швидкість: усі великі <style> (не лише найбільший) виносяться в окремі файли з кешем (app2.css), index.html ~60 КБ замість ~480 КБ
- Шапка гри (нарди) у новому інтерфейсі: кремова кнопка «назад», заголовок Dela Gothic, один чип монет як на сторінках ygtop; дзвіночок, шестерня, аватар і «+50» сховані

## 1.3.1 — 15.12.2026
- Події й завдання дня не вантажились: блок Ярмарку викликав srvCall, якого в його області не було (ReferenceError → «Не вдалося завантажити»); тепер window.srvCall
- Колекція: розділ «Рамки й ефекти» сховано до готовності

## 1.3.0 — 14.12.2026
- Події: «Ярмарок» (fair.ts, action fair): 3 завдання дня з пулу на нарди/Козла/Таверну, заміна раз на день, скриня дня й серія; Ярмарковий тиждень — печатки (×2 у вихідні, +1 за кожні 3 гри, до ліміту), 8 сходинок нагород до 16; контракт тижня (легкий/чесний/ризикований); бонус за 5 ігор з другом; кубик дня (5 — ще −25% на пропозицію дня)
- Колядний календар 24.12–07.01: 15 віконець, наздоганяння за очки, за всі — аватар «Коза з зіркою»; режим «Гра з Козою» (бос, козир міняється кожні 2 взятки), 3 перемоги — колода «Колода Кози»
- Уламки: повтори зі скринь і нагород дають уламки, з них крафтяться речі; на головній замість старих завдань — завдання дня
- Паки скінів: «Коза» (дошка, шашки, кубики, колода, стіл, рамка «Вертеп», анімація «Водіння кози», фраза «Щедрий вечір!», аватар), «Вишиванка», «Нічний потяг», «Мозаїка» (по 5 скінів + фраза чи аватар); ціна −20%, лише за відсутнє; повний набір — рамка пака й 300 монет
- Колекція: розділ «Рамки й ефекти» (рамки, анімації перемоги, аватари паків, фрази для колеса)
- Козел: «Афіша» — новий екран столу з друзями й пошуку на десктопі; імена в списку друзів
- Швидкість: app.js вантажиться разом зі сторінкою (preload), аватари після нього; прихована стара головна не перемальовується; повільний 4G — головний екран ≈1 с раніше
- Тестова серверна функція game13 для прев'ю (*.vercel.app не-прод, localhost)

## 1.2.0 — 14.12.2026
- Досягнення: новий набір y_* (акаунт 12, нарди 14, козел +4, таверна +4), перевірка на сервері (ACH_Y); старі A2 приховано на клієнті
- Рівні: action lvl — будь-який рівень 2..50; звичайні — скриня 100–300 (55%), 200–500 (30%), 400–1000 (15%); кожен 5-й — 500–1000 (×2 на 25/50) + скін LV_SKIN
- Сторінка «Рівні»: 50 плиток, «Відкрити»/«Відкрити всі»

## 1.1.2 — 14.12.2026
- kzJoin: якщо канал не підписався за 8 с — перепідключення; ще 10 с — вікно «Немає з’єднання» з «Спробувати ще»
- Портретна розкладка Козла: місця 4 гравців рознесено, стіл нижче; рахунок без імен у 1-на-1/3 гравців
- Кімната з друзями на телефоні: вужчий стіл, менші місця

## 1.1.1 — 14.12.2026
- Козел: hintWait прибрано (хід показує центр столу)
- Події: без картки рівня; «Рівні»: кнопки «Забрати скриню» на 5, 10 … 50

## 1.1.0 — 14.12.2026
- Столи Козла з текстур Poly Haven (CC0): rtavern, rlomber, rrustic, rmarble, rleather, rwine — img/tb/*.webp, заокруглення 28px
- Колоди з бібліотек: classic (@letele/playing-cards, CC0), casino (Vectorized Playing Cards, LGPL-3.0), french (SVG-cards, LGPL-2.1) — img/cd/*/; рушій карт підтримує колоди-картинки
- Сервер: скрині рівнів 500–1000 (×2 на 25 і 50); нові ключі kzd/kzt
- Аватари 36–38 (пудель, хом’ячок, козак) за 20/30/40 рівні; рівні до 50 на сторінці «Рівні»
- Козел: виділена зона «Мій/Наш відбій»; замість «X бере N» у центрі — «Твій хід»/«Хід: X»; кімната з друзями — прокрутка списку, дві кнопки
- +220 згенерованих ніків для ботів; онлайн ×1.12
- Події: прибрано титули; отримані досягнення приглушені (без білого)

## 1.0.20 — 13.12.2026
- Козел: клас .in (kzIn) на групі ходу ставиться один раз (animOnce), а не на кожну перемальовку — особливо в грі з друзями, де стіл оновлюється знімками

## 1.0.19 — 13.12.2026
- Аватари 24–29 (Personas, нові люди) і 30–35 (Fluent Emoji 3D: песик, лис, панда, кролик, коала, вовк); PSN 36; хеш старих ключів лишився %24

## 1.0.18 — 13.12.2026
- Козел: «N +?» → «N+» у купці та вікні купки

## 1.0.17 — 13.12.2026
- Козел, стіл з друзями: «Почати вдвох/втрьох» (кількість місць = кількість людей), окремо «добрати гравців з пошуку»
- Повернення в партію: хост пам'ятає місце того, хто вийшов (NET.gone), і віддає його назад при повторному вході; кнопка «Повернутися за стіл» на сторінці Козла
- Сторінка «Друзі» (меню й профіль): список з онлайн-статусом, пошук за ніком, додати/прибрати, посилання, запросити в Нарди чи Козла

## 1.0.16 — 12.12.2026
- img/fx: PNG → WebP (211 → 33 КБ), decoding=async; preload dela.woff2; новий інтерфейс малюється одразу (без 300 мс очікування)
- Заставка #boot у стилі Ярмарку; кімната «з друзями» Козла: бірюзовий пласкований стіл, заголовок капсом
- Телефон: цап не налазить на текст, «Грати з другом» з замком переноситься; радіо: іконка, коли не грає
- Текст «заберіть нагороду в Подіях»; «20 / 100 до 2-го рівня»

## 1.0.15 — 12.12.2026
- Магазин: вкладки Колоди, Столи, Скіни Таверни (+ емоджі Таверни)
- Нові колоди ynight, yteal; столи terra, plum, cobalt (клієнт + сервер)
- Стіл Козла в стилі Ярмарку тепер бере колір обраного столу (раніше завжди бірюзовий)

## 1.0.14 — 12.12.2026
- Події: досягнення за вкладками (акаунт/нарди/козел/таверна), «Забрати все», картка рівня
- Сервер: досягнення акаунта boards3/boards6/cks5/dice5/lv5/lv10/lv20
- Ранг Козла на сторінці Козла; ранги трьох ігор у профілі (Таверна: власні ранги за очками)
- openHub('kz') веде на нові сторінки; екран #mhPg для Козла більше не відкривається

## 1.0.13 — 12.12.2026
- Хаб Козла (#mhPg): стилі Ярмарку, прибрано перемикач варіантів A/B/C (hubvShow скинуто)

## 1.0.12 — 12.12.2026
- Радіо (варіант B): чип у шапці, випадна панель зі станціями 2×N, пауза, наступний трек, гучність, вимкнути; старий плаваючий плеєр сховано
- Нарди на телефоні: кнопка кидка в центрі дошки (pt191 вимикає перенесення в панель гравця)
- Круглі привиди-підказки ходу (.gh)

## 1.0.11 — 12.12.2026
- Банер Druzi бар: Могилів-Подільський

## 1.0.10 — 12.12.2026
- Прибрано банери магазину й рейтингу; великий банер Druzi бар з чайником

## 1.0.9 — 12.12.2026
- Банер Druzi бар на головній (посилання на druzi-menu.vercel.app)

## 1.0.8 — 12.12.2026
- Онлайн на кожен режим (presence з полем g: nd/kz/tv)
- Анімації 3D-картинок на наведення й легкий рух банерів

## 1.0.7 — 12.12.2026
- Рейтинг: вкладки Нарди / Козел / Таверна, по 100 рядків, на всю ширину
- Сервер: рейтинг Таверни (tvR, op top), топ Козла до 100
- Головна: банери магазину й рейтингу; події на всю ширину; кнопка «Вибрано» в магазині

## 1.0.6 — 12.12.2026
- Досягнення: новий вигляд (кремова шапка, пласкі картки, стани «готово» і «отримано»)
- Козел: без кнопки емодзі, боти теж не надсилають емодзі й голосові

## 1.0.5 — 12.12.2026
- Прибрано турнір: плитка на головній, картка в подіях, рівень 10

## 1.0.4 — 12.12.2026
- Картинки режимів: Microsoft Fluent Emoji 3D (MIT)
- Головна перемальовується, коли завантажився профіль (монети, аватар, рівень)
- Рейтинг: до 100 рядків, доповнений ботами; фон аватара в рядку гравця

## 1.0.3 — 12.12.2026
- Скорочення монет К/М у профілі, шапці та екранах режимів
- Без проблиску старого інтерфейсу після виходу з Таверни
- Профіль не відкривається сам при старті

## 1.0.2 — 12.12.2026
- Нова сторінка акаунта в стилі «Ярмарку» (вхід, Telegram, гість, нік, вихід)
- Налаштування в грі відкривають нову сторінку профілю
- Магазин, події, рейтинг ведуть на нові вкладки; модальні вікна в новому стилі

## 1.0.1 — 12.12.2026

- Таверна повернута до вигляду до 1.0: її кольори, шрифти й заокруглення, портрети героїв.
- Нарди та решта сайту: пласкі кути тепер перемагають і правила з id (кнопка «Кинути», панелі); аватари гравців заповнюють свою рамку, старі кільця рангу сховано.

## 1.0.0 — 12.12.2026

- Новий інтерфейс «Ярмарок» — єдиний на сайті: перший запуск, головне меню, екрани запуску Козла й нард, магазин, колекція, рівні, події, рейтинг, профіль і налаштування. Старий головний екран, хаби й онбординг вимкнено.
- Шрифти Dela Gothic One і Rubik замість Unbounded/Onest/Jost; палітра Ярмарку на всіх екранах; пласкі кути.
- Аватари — набір Personas (Draftbit, CC BY 4.0): 6 одразу, решта за рівнями; старі аватари показуються обличчями з набору.
- Магазин і колекція: 12 дощок, 13 шашок, 13 кубиків; бази — «Класика», «Пласкі», «Слонова кістка».
- Козел у стилі Ярмарку для всіх.

## 0.189.0 — 12.12.2026

- Новий вигляд «Ярмарок» для Козла — поки лише за посиланням `?yar=1` (вимкнути: `?yar=0`): пласкі кольори, шрифти Dela Gothic One і Rubik, скошений бірюзовий стіл, колода з проду в наших кольорах і з гострішими кутами.
- Бета нового дизайну всього сайту — /new/.

## 0.188.1 — 2026-12-12
- gpFit (gen/sk188.js): меню ставиться між логотипом і першою кнопкою праворуч у hsTop; якщо не влазить — лише іконки (fitIc), далі ховаються другорядні пункти (fitMin). Перераховується при зміні розміру.
- Екран Козла A: сцена «момент гри» на дерев'яному столі (tb/fwood.webp) — колода з козирем, взятка, суперники з віялом карт і ніками (на 4 — партнер навпроти), твоя рука.

## 0.188.0 — 2026-12-12
- Десктоп: бічне меню #gpNav (228 px) стало пігулкою по центру верхньої смужки (gen/sk188.css); сторінки починаються з 68 px, ліворуч більше не зсуваються; логотип у hsTop знову видно. 1024–1359 px — лише іконки.
- Новий екран Козла (sk171.js nhPaint, стиль sk188.css): ліворуч сцена (стіл зі скіном колоди й аватарами, опис режиму) або панелі завдань/досягнень/магазину/рейтингу/правил; праворуч режими (Швидка гра, З другом, Рейтинг, Правила), завдання дня, 2/3/4 гравці, кнопка «Грати» → window.kzLaunch(mode,n). Телефон: одна колонка, «Грати» прилипає знизу.
- Три варіанти на вибір: ?hub=a (стіл), ?hub=b (афіша й режими-карти), ?hub=c (нумерована колона), ?hub=old — старий хаб; з параметром з'являється перемикач A/B/C. За замовчуванням — A.
- kz.js: window.__kzCardEl (сам додає SVG-градієнт паперу), window.kzLaunch.

## 0.187.0 — 2026-12-09
- Голосові емоції: замість синтезу WebAudio і speechSynthesis — записи ukrainian-tts (MIT), 8 фраз × 5 голосів (sfx/vo/<фраза>_<голос>.mp3, 360 КБ; workflow votts.yml). Голос гравця визначається хешем його імені — у кожного свій і той самий в обох гравців. Синтез лишився запасним, якщо файл не завантажився.
- Характер ботів з пошуку: P.chat (0.12 / 0.5 / 1 / 1.9) множить імовірність емоцій, P.vo — частку голосових; між емоціями одного бота щонайменше 4.5 с. Емоції після великої взятки, стоп-гри, кінця раунду, у відповідь на твою; якщо живий гравець думає понад 14 с, балакучий бот підганяє («Давай швидше!» / ⏰). Боти більше не відповідають від імені друга.
- Грубі ніки серед гравців з пошуку (~22% місць, NICK_RUDE), лише українською і не на ігрових порталах.

## 0.186.0 — 2026-12-09
- Емоджі між гравцями: хост кладе емоції в стан столу (K.emo, останні 6 з id), гість показує нові id зі знімків — загублене повідомлення 'emo' не губить емоцію; гість шле 'emote' двічі з однаковим n, хост відкидає дублікати. realtime eventsPerSecond 25 (було 10 за замовчуванням — частину повідомлень клієнт відкидав).
- Голосові емоції: набір tve 'voice' (легендарний, 1500): 8 фраз; звук синтезується WebAudio (коза, сміх, «оце так», годинник, козир, акорд, блиск, «бувай»), фраза озвучується speechSynthesis, якщо на пристрої є український голос; висота — своя для кожного місця. Боти з пошуку іноді теж кидають голосові.
- Бульбашка емоції не виходить за межі екрана.

## 0.185.0 — 2026-12-09
- Гравці з пошуку в Козлі (ghostAvs у kznet.js): ~55% — платні портрети (PT_ALL), ~30% — аватари з кейсів (caseAvs без сезонних), решта — безкоштовні; 60% мають рамку (silver/pearl/orn/aurora/crown, crown — рідко).
- emoBotPick: емоджі переважно з платних наборів (корчма, козацький, коти, gg).
- Рамки за столом Козла товщі (#kzPg .kzav[data-fr=…]), щоб їх було видно в малому розмірі.

## 0.184.0 — 2026-12-09
- Козел: прибрано вибір «З ботами». Екран налаштувань: «Знайти гру» (netHost(true) → одразу пошук 4.5–9.5 с, місця займають ghost-боти з людськими іменами) і «Грати з другом» (кімната з посиланням). У кімнаті «Грати з ботами» → «Назад».
- netHost працює і без Supabase (канал null) — пошук іде локально. Скасування пошуку в соло — назад до налаштувань.
- Сильна гра ghost-ботів (omni) — лише коли за столом є живий друг (K.pl.some(remote)); у соло-пошуку боти звичайні. ×1.5 слави — лише коли за столом друг.
- Повідомлення про вихід друга: «вийшов з-за столу — гра триває».

## 0.183.2 — 2026-12-09
- Кімната Козла: netCopy (clipboard → запасний execCommand, кнопка «Скопійовано ✓»), netShare (Telegram openTelegramLink t.me/share/url → navigator.share → копіювання). Кнопки «Копіювати» / «Надіслати» в один рядок.
- Друзі: увесь список (frLoad(true)), спершу ті, хто в мережі; онлайн — запрошення через lobby, офлайн — «Надіслати» посилання. Без акаунта — підказка увійти.

## 0.183.1 — 2026-12-09
- srvCall читає тіло помилки (FunctionsHttpError.context.json()); claim: відповідь {error:'done'} — нагорода вже на сервері, позначаємо отриманою без «Помилка сервера» (після переїзду на нову адресу локальний стан міг не знати про отримані нагороди).
- Edge function: кожна відповідь ≥400 пишеться в логи ('E400 {...}') — видно у fnlogs.

## 0.183.0 — 2026-12-09
- Рейтинг Козла «Слава корчми» (gen/sk183.js/.css, pt183.py): 8 рангів (0/100/250/450/700/1000/1400/1900), ранг не згорає (kzFloor). Очки: перемога +22 (на трьох +26), серія +5 за кожну попередню (до +15), сухий матч +10, стіл з друзями ×1.5, без програшу +6, козел −12 (на трьох −14).
- Сервер (game, action kz): op end рахує kzRate → ach.kzR (лише якщо матч ≥120 с); новий op top — таблиця (до 3000 профілів з ach.kzR, топ-50 + моє місце). Без акаунта слава рахується локально (store kzR).
- Клієнт: вкладка «Рейтинг» у хабі Козла, плашка рангу на екрані налаштувань, рядок «+N слави» у фіналі матчу.

## 0.182.0 — 2026-12-09
- Козел, стіл з друзями: боти з пошуку (ghost), на чиєму боці немає живого гравця, грають «з відкритими очима» (omni): знають усі руки й порядок колоди, роздача чесна. Хід обирається прогоном раунду до кінця для кожного варіанта (omniCands/omniScore/omniMove: копія K через ser/deser, бюджет ~0.3 с на хід); у прогонах їхній бік рахує перебиття точно (exBeat), решта — звичайні боти.
- Сим (__kzSim з параметром ghost-місць): проти звичайного бота такі боти виграють ~97–100% матчів на 2 і на 4; у грі «З ботами» нічого не змінилось.
- Підсумки раунду не надсилаються з прогонів (K.sim).

## 0.181.0 — 2026-12-09
- Козел UI: прибрано «· скоро» з «З друзями»; «З ким граємо» — дві картки (назва + підпис botsS/friendsS).
- Портрет: екран налаштувань малюється поза масштабованою сценою (#kzPg>.kzsetup.port, нативні px); HUD у грі збільшено через zoom (верхня панель ×1.6, гравці/відбій/кнопки ×1.45, бокові суперники ×1.15), підказка 23px; суперники опущені під панель, колода зсунута, щоб козир не обрізався.
- Кімната друзів (портрет): align-items:stretch — панель більше не ширша за екран; кнопка «Копіювати» flex:none; більший відступ під столом.
- Підказка hintBeat2 «{p} перебив», коли верхня карта взятки — перебиття.

## 0.180.0 — 2026-12-09
- Козел онлайн з друзями (gen/kznet.js, вставляється в kz.js на місце /*__NET__*/ через ptkz.py): кімната — broadcast-канал Supabase «kz-<id>», посилання #kz-<id> (у Telegram — startapp=kz-<id>), запрошення онлайн-друзям через lobby broadcast {kind:'kz',room} (обгортка frIncoming).
- Господар веде гру: рушій і боти в нього; після кожної зміни стіл серіалізується (Set → {__s}) і йде всім; у друга стіл повертається так, щоб він сидів унизу (rot: гравці, хід, взятка, by у картах, штрафи, підсумки раунду). Хід друга — {t:'act',kind,ids}, господар перевіряє чергу, карти й правила.
- Місця: на 4 друг навпроти (пара), на 3 — праворуч, на 2 — навпроти. Пошук 10–15 с: вільні місця по черзі займають боти зі звичайними іменами (ghost) — думають 1.1–3.5 с, іноді довше, кидають емоджі; емоджі ходять між гравцями.
- Друг вийшов — його місце бере бот; господар вийшов — у друга «Стіл закрито». Друг отримує завдання/досягнення/монети раунду (kzEv('round') на його боці).

## 0.179.0 — 2026-12-09
- Адреса: kubyk-kozyr.vercel.app (додано у Vercel як Production поруч зі старою). Усі посилання в коді, SEO-сторінках, sitemap/robots, сервері (SITE, посилання скидання пароля) і воркфлоу — на нову адресу.
- Переїзд гостей (script#kkmig на початку <head>, gen/mig.js): на старій адресі весь localStorage (крім значень >200 КБ, разом ≤1.5 МБ) пакується в #kkmig=… і location.replace на нову; на новій ключі імпортуються лише якщо їх ще немає, хеш відновлюється. Не спрацьовує в Telegram і в iframe (CrazyGames).
- Лого A: кремовий кубик, центральне очко — коралова бубна, два темні кутові очка (brand/markA.py): марка в інтерфейсі, favicon, іконки 180/192/512/maskable, og.png, аватар бота 640.

## 0.178.0 — 2026-12-07
- UI-полірування (SK178C, gen/sk178.css) за автоаудитом kzt/audit.js (21 екран × 2 в'юпорти: іконки не по центру, різні висоти в рядах кнопок, обрізаний текст, вихід за ширину, розбіжність абсолютних кнопок): .uicb/.mhb/.spback/.rpback/.shback — flex-центр; верх Таверни (.zback/.zhelp/.zsnd/.zemo) — одна лінія top:16, один стиль; фінал Таверни — кнопки однієї висоти 50px; емоджі-пікер — flex-центр; шапки сторінок — 40px.

## 0.177.0 — 2026-12-07
- Екран нардів (SK177, gen/sk177.*): hero на всю ширину з tb/gpnardy.webp, «Знайти гру» (проксі .hs-play), швидкі кнопки (проксі .hsQuick), онлайн-лічильник; нижче «Інші режими» — сітка Пригоди/Арена/Турнір; стара карусель, герб, заголовок і фото кімнати в цьому вигляді сховані.
- Перефарбування всього сайту (gen/recolor.py, recolor2.py — застосовано і до src, і до gen/*): м’ятно-зелений акцент (#4fb393, 79,179,147, #a9dcc9, #94d7be…) → мідь; зелена кнопка ходу (#3fd39a / 63,211,154) → крем; холодні темні поверхні (#0d0e11, #15161b, #12151c, rgba 13,14,17 …) → теплі; десятки відтінків «успіху» зведено до одного teal #5dcaa5 / #9fe1cb / #0f6e56.

## 0.176.0 — 2026-12-07
- Баг: проблиск старого інтерфейсу на старті матчу — під новою головною лишались #homeStage (найстаріша головна) і #h1Pg; обидва приховані назавжди (display:none). #gpNav непрозорий.
- Баг: монети в .hsCoins брали весь textContent #coinPill разом з бейджем винагород («12 727 90») — тепер лише <b>.
- Видалено старе: кутові кнопки .hsCorner (створення), старий мобільний таббар hsTabFix, старий перемикач .shmodes (sk171).
- Хаби: hero на всю ширину (до 52vh), контент вирівняний по 1100px, вкладки sticky, плитки досягнень/завдань як на achPg; заголовок у верхній панелі хабу прибрано (дубль).
- Рейтинг: подіум і «я в рейтингу» в мідній палітрі; вікно входу: «Вітаємо в «Кубик і Козир»».

## 0.175.0 — 2026-12-05
- Крамниця/колекція: власні вкладки .gpShopG (іконки GI: кубики, віяло карт, кухоль; підписи), старі .shmodes сховані; Козел/Таверна рендеряться всередині сторінки через __q171.shopIn (hubShop), без переходу в хаб. window.gpShopGame(k,v).
- Налаштування (SK175, gen/sk175.*): профіль-герой, швидкі плитки (togSound/togRadio/togDark/togVib), розділ «Гра» → «Нарди», нові розділи «Козел» і «Таверна», іконки в навігації та заголовках, порядок: Звук, Вигляд, Нарди, Козел, Таверна, Сповіщення, Допомога, Акаунт; мідні перемикачі й повзунки.

## 0.174.0 — 2026-12-05
- Редизайн, крок 2 (SK174, gen/sk174.*): токени --k-* (bg #110d0b, s1/s2, текст #f3efe7, акцент #e0896f, ok #5DCAA5) для achPg/shopPg/rankPg/evPg/learnPg/mhPg; кнопки карток ігор усі кремові. Навігація (gpNav) видима на сторінках achPg/evPg/shopPg/rankPg/mhPg (сторінки зсуваються на 228px / над таббаром); у меню «Завдання» → «Події». Досягнення: чіпи-фільтр з лічильниками, секції Козла/Таверни з AD (claim через __q171), плитки-медалі, кільце рівня. Події: блок «Завдання дня в іграх» (kz/tav, claim 150), турнір як hero-картка. Крамниця: .shmodes під шапкою з підписом «Товари для гри:». Хаби: кремова «Грати», нейтральні вкладки.

## 0.173.1 — 2026-12-05
- Козел: після скиду в поточній взятці гравець лише скидає (бити заборонено в act/human/UI, боти теж). Підказка hintDisc. Симуляція 4175 взяток: порушень 0, нерівних рук 0.

## 0.173.0 — 2026-12-05
- Глобальний редизайн, крок 1: головна — вибір гри (три картки: Нарди/Козел/Таверна, арт нардів — рендер власної дошки tb/gpnardy.webp). Нарди → колишня консоль (онлайн, пригоди, арена, турнір) з кнопкою «Усі ігри»; Козел/Таверна → їхні хаби. Desktop ≥1024: бокове меню (Грати, Завдання, Досягнення, Крамниця, Колекція, Рейтинг, Друзі, Налаштування), ≥1280 — права колонка із завданнями дня Козла й Таверни. Телефон: нижня панель на 5 пунктів замість кутових кнопок. Escape/Назад з консолі нардів веде до вибору гри. Блоки SK173C/J (gen/sk173.*, pt173.py).
- Козел: стоп-гра — поріг >40 лише десятками й тузами; на стіл кладуться тільки десятки й тузи (валети/дами/королі лишаються в руці).

## 0.172.1 — 2026-12-05
- Козел: взятка повними колами. Ніхто не «виходить з кола» після скиду: посеред кола кожен перебиває або скидає n карт; коли коло повертається до того, хто заходив, — він перебиває ще раз (нове коло) або «пас», і взятку бере останній, хто перебив. Раніше гравця, що скинув, пропускали в наступних колах — у нього лишалось більше карт. Симуляція 6000 взяток (2/3/4 гравці, зі стоп-грою і без): нерівних рук 0.

## 0.172.0 — 2026-12-05
- Ребрендинг: Nardy Masters → «Кубик і Козир» (en: Kubyk & Kozyr). Лого — кубик перед картою-козирем (бубна), сполучник «і» кораловий (#d9634c). Оновлено: заставка, шапка, бокове меню, головна, підсумок року, title/og/site_name, manifest, favicon, іконки 180/192/512/maskable, og.png, 404, ліцензії, сповіщення SW. Домен лишається nardy-nine.vercel.app.

## 0.171.0 — 2026-12-05
- Меню режимів (#mhPg) для Таверни й Козла: «Грати», Завдання (3 на день × 150), Досягнення (8 на режим, 300–1000), Магазин, Як грати, Мій прогрес; плитки головного меню відкривають меню режиму; вихід з гри повертає в нього. У головному магазині — перемикач «Нарди / Таверна / Козел».
- Магазин нових категорій (ціни на сервері): kzd — 6 колод Козла (власний малюнок у напрямах референсів: народна кахля, типографіка, нічне небо, моряки, середньовіччя, преміум), kzt — 5 столів, tvs — 8 скінів-легенд героїв Таверни, tve — 4 набори емоджі.
- Емоджі в Таверні й Козлі (кнопка 😊), боти відповідають і реагують на події.
- Сервер: tav reward q3/ach, медаль фракції «Чари»; нова дія kz (start/end — монети 150/75/0 за партію, ліміт 900 на день; reward q3/ach).
- Таверна: Псар, Коробейник, Цимбаліст, Пекарка; заклинання Вареники, Медовуха, Колядка; персонаж Лірник. Баланс за 10 000 лобі: топ-4 героїв 47,8–52,2%, фракцій 49–51%.
- Тихіший фон Таверни (вогонь тихше, гомін майже прибрано).

## 0.170.7 — 2026-12-04
- Козел: друге коло починається, коли хід повертається до того, хто заходив; з цього моменту перший, хто пасує або скидає, закінчує взятку — забирає останній, хто перебив (решта по колу вже не ходить).

## 0.170.6 — 2026-12-04
- Козел: стоп-гра (понад 40 очок на руці) — хід поза чергою в будь-який момент: викладені суперником карти повертаються йому, гравець кладе всі карти з очками (масті будь-які); відповідь — перебити всі або скинути стільки ж. Письмо (5 карт однієї масті) — так само, і його можна поставити поверх стоп-гри. Закриття колоди прибрано, гра йде далі.

## 0.170.5 — 2026-12-04
- Козел: під час раунду не показуємо очки суперників (лише кількість карт у відбої); у своєму відбої — тільки видимі очки, скинуті сорочкою вгору карти — «+?» і сорочками в перегляді. Повний рахунок — у таблиці кінця раунду.

## 0.170.4 — 2026-12-04
- Козел: «стоп» закриває колоду (більше ніхто не добирає), раунд доігрується з рук; рахунок за звичайною таблицею, без окремого нуля для того, хто зупинив.
- Добір після взятки — по одній карті по черзі, починаючи з того, хто забрав: на двох руки завжди рівні (перевірено на 80 партіях).
- Новий раунд починає той, хто забрав останню взятку попереднього.

## 0.170.3 — 2026-12-04
- Козел: «Пас» лише коли гравець уже поклав у взятку стільки ж наборів, скільки той, хто зверху; інакше — перебити або скинути. Взятки на двох тепер завжди парні (крім кінця колоди, коли в когось уже немає карт).

## 0.170.2 — 2026-12-04
- Козел: стоп-гра рахується за картами на руці (понад 40 очок або письмо), доступна на будь-якому своєму ході, і боти так само.
- Козир — передостання карта колоди (відкрита); нижня схована, хто її добирає — показує, її масть стає козирем (плашка з картою).
- Роздача: карти летять з колоди до кожного гравця. Перебиття кладеться зверху на карти, які б’є.

## 0.170.1 — 2026-12-04
- Радіо: стиль «радіола корчми» — дерев’яний корпус, платівка з обкладинкою крутиться під час гри, шкала станцій з червоною стрілкою, кремові кнопки-ручки.
- Загальна гучність ефектів і музики (майстер-гейн для всіх аудіоконтекстів, HTMLAudio масштабується); повзунки в налаштуваннях.
- Кнопка «Звук і радіо» в Таверні (поруч із «?») і в Козлі: звук увімк/вимк, ефекти, музика, радіо, станція, гучність радіо.

## 0.170.0 — 2026-12-04
- Таверна: нова фракція «Чари» (9 фракцій, у грі 5): Учень чарівника, Травниця, Рунописиця, Ворожка, Писар, Алхімік, Ворожбит, Чарівниця, Провидиця, Архімаг ★6, Оракулиця ★6. Бонус фракції: заклинання — випадковому чарівнику +1/+1.
- Нерф заклинальників: Писар — лише 3-тє заклинання за хід, раз за хід, його подарунки не рахуються (кінець нескінченному циклу); Чарівниця — подвоює лише перше заклинання за хід; Травниця — не дешевше 1; Учень +1 ⚔; Алхімік +1/+1.
- 13 нових нейтралів: Пастушок, Школяр, Мисливець, Поромник, Бондар, Дяк, Гончарка, Розвідник, Стрілець, Дзвонар, Борець, Кобзар-мандрівник, Кошовий.
- Таверна до ★6 (ціна апу 10), ★6 на вітрині; трійка на ★5–★6 — «Розкопки» ★6. Нові ★6: Луна (бойові клики двічі), Сотник-безсмертник (передсмертя двічі), Годинникар (кінець ходу двічі), золоті — тричі.
- Перероблені ★6 усіх фракцій (Отаман, Баба з лавки, Султан, Димар, Воєвода, Бастіон, Джокер, Шулер-картяр, Коваль, Архітектор, Купець, Лихвар, Діва, Троїсті, Борщ, Гриль).
- 10 нових заклинань: Хліб-сіль, Присяга, Кольчуга, Гроза, Позолота (робить героя золотим), Квас, Базарний день, Гопак, Оберіг, Корогва.
- 5 нових героїв: Характерник, Чумак, Гуцул, Пані Ганна, Мельник.
- Баланс за симуляцією 10 000 лобі: топ-4 кожного героя 48,1–52,3%, фракцій 48,9–51,7%. Шулер 1–3/4–5/6 → +1/+2/+3, Тамада — двом героям, броня героїв підкручена.
- Більше часу на хід (40 + 5 с за раунд, до 90 с), збір гравців за стіл ~2 с.

## 0.169.4 — 2026-12-04
- Козел: козир більше не змінюється після кожної взятки — це масть нижньої (останньої) карти колоди на весь раунд, новий раунд — новий козир. Правила в грі оновлено.

## 0.169.3 — 2026-12-04
- Козел: боти зупиняють гру лише з письмом або коли вже мають понад 60 (раніше — одразу з 41, і раунд обривався). Гравець, як і раніше, може зупинити з 41.
- Зміна козиря: плашка «Козир змінився» посеред столу, бейдж біля колоди з назвою масті пульсує.

## 0.169.2 — 2026-12-04
- Козел: гравець, який уже клав карти в цьому колі (зайшов або перебив), після того як його перебили, не скидає карти — перебиває ще раз або «Пас» (карти лишаються в руці). Скидають тільки ті, хто ще не ходив. Боти так само.

## 0.169.1 — 2026-12-04
- Козел: хід і биття — перетягуванням карти з руки на стіл (кілька карт однієї масті: позначити дотиком, потягнути одну). Кнопки «Зайти»/«Перебити» прибрано, «Скинути» і «Стоп-гра» лишились.
- Очки карти перенесено в кут під масть (видно в руці).

## 0.169.0 — 2026-12-04
- Новий режим «Козел» (плитка в головному меню): 36 карт, старшинство 6…9, В, Д, К, 10, Т; очки В 2, Д 3, К 4, 10 — 10, Т 11.
- 2/3 гравці — кожен сам за себе, 4 — пара на пару (відбій партнерів разом). Боти з підрахунком карт.
- Хід однією або кількома картами однієї масті, перебити все або скинути стільки ж; повторні кола перебиття, хто скинув — виходить з кола.
- Новий козир — масть останньої карти взятки. Стоп-гра: письмо або понад 40 у відбої (хто зупинив — 0 штрафу).
- Штрафні: >60 — 0, 31–60 — +2, до 30 — +4, без відбою — +6; до 12; 60:60 — «яйця».
- Колода «Корчма · Класик», роздача з анімацією, адаптивне поле для десктопу й телефону (вертикально і горизонтально).

## 0.168.2 — 2026-12-04
- Нові заклинання: Пиріг (2, ★1, +1/+3 на ціль), Ріг збору (3, ★3, Провокаторам +2/+2), Мішечок кісток (2, ★2, d6 ⚔ на ціль), Черпак борщу (2, ★2, двом лівим +1/+2), Гетьманська булава (5, ★5, найсильнішому +5/+5 і Щит).
- Ребаланс: Ярмарок — оновлення + ще одне безкоштовне (за 1 золото раніше давав лише те саме оновлення); Книга рецептів 2→3, Скарбничка 2→3, Дзеркало 3→4, Розвідка 6→5, Отруйна настоянка ★4→★3.

## 0.168.1 — 2026-12-04
- Таверна: `tvRoll` завжди кладе одне заклинання на вітрину (було 35%). Сім карт на вітрині (★5: 6 героїв + заклинання) — дрібніші, щоб не залазили під таблицю гравців.

## 0.168.0 — 2026-12-04
- Золоті (трійка) ефекти: Писар n=сума g заклинань, Чарівниця повторює каст g разів, Кравець — обидва сусіди, Гросмейстер і Паша (юніт) — g героїв, Шулер (юніт) шанс 2/3, Майстер диму/Щитоносець/Коваль-велетень — ще +2/+2, Шахрай з кубиками — g шулерів. Аудит `tgold.js` (g1 vs g2 для гри/кінця ходу/продажу/заклинань).
- 19 юнітів (pt142–pt160): Голуб’ятник, Смотрящий двору, Кальянниця, Хмарний бармен, Вартовий на вежі, Сурмач, Наперсточник, Мічена колода, Тесляр, Муляр, Кур’єр, Міняйло, Сопілкар, Церковний хор, Посудомийка, Коптильник, Монах, Ворона, Отаманша.
- Герої гравця: Знахарка (пасив: Друге дихання найлівішому на старті бою; `TVX_START(...,hk)`), Кум (пасив: +1 ⚔ герою найбільшої фракції в кінці ходу), Співачка Ярина (2: двом героям +1/+1). Портрети pt161–pt163.
- Боти: ніки (60) і аватари профілю, вибір кращого з 3 героїв за `TV_HSTAT`, виправлена оцінка пар (пара на столі рахувала сама себе → боти тримали сміття), пари/трійки лише актуального рівня, швидше підвищення таверни з умовою заповненого столу, більше оновлень, розстановка перебором 8 варіантів через `tvOdds` проти твого столу.
- Довідник `tvGuide` з вкладками без скролу + «Хто перемагає» (`TV_HSTAT` з 3000 симуляцій), рядок «перемагає N%» на виборі героя.
- Баланс ±1 і броня героїв за `tools/tavern_sim_bots.js`; Паша: знижка лише на парних ходах; Кишеньковий злодій — 2 золота.
- Прибрано згадку іншої гри з підказки про горизонтальний екран.

## 0.167.1 — 2026-11-29
- Баг: копії з Дзеркальника / «Дзеркала» / відкриття / крадіжки не складались у трійку (`tvTriple` викликався лише при купівлі). Тепер `tvTripleScan` після сили героя, заклинання, гри карти й перемальовки.
- Баг: нагороди золотом при 10/10 (кубики Удачі й Гравця, Шулер, продаж, Монетка, Перекупка, Злодюжка…) згорали. Тепер `tvGain`: надлишок іде в `TV.nextGold` з плашкою «+N наступного ходу».
- Звуки таверни ×0.45, коли грає радіо (`tvDuck`).

## 0.167.0 — 2026-11-29
- Нові герої: Шахрай з кубиками ★3 3/4 (Шулери, початок бою: Щит найлівішому шулеру), Лірник ★2 2/4 (нейтр., кінець ходу: герою ліворуч +1/+1), Варенична майстриня ★5 6/7 (Кухня, початок бою: усім кухарям +2/+2). Портрети pt139–pt141 (`tools/gen_pt_tavern6.py`).
- Нерф: Пекарка 2/2, Щитоносець 3/6, Шеф-кухар 5/5, Міксолог 3/4, Баронеса 6/6, Власник кальянної 5/6, Бабця Ліда 2/3.
- Бафф: П’яничка 3/2, Жебрак 3/3, Писар 4/5, Ворожка 4/6, Листоноша 4/4, Алхімік 5/6, Гайдамака 6/6, Азартник 6/7, Чарівниця 7/8, Травниця 3/5, Вантажник 3/5, Шулер 5/7.

## 0.166.0 — 2026-11-29
- Таверна: «Терези корчмаря» замінено на «Шанс на перемогу» (`.skodds`): Монте-Карло 300 боїв (`tvOdds`) на старті з ефектами початку бою й після кожного удару/смерті; відсотки гравця, нічиї й суперника, смуга та графік як у нардах.
- Золото: знаменник `10 + gb`, бейдж `+N наступного ходу` (`TV.nextGold`). Підказки `.sktip` на героя, здоров’я, броню, золото, кнопки таверни й силу героя (наведення / утримання пальця).

## 0.165.0 — 2026-11-29
- Перевірка всіх 110 героїв і 21 заклинання автотестом (`tcard.js`, `tcard2.js`): гра, кінець ходу, продаж, заклинання, бій.
- Баг: «Розвідка» не показувала відкриття (перемальовка після касту стирала вікно). Баг: будь-яка перемальовка (Алхімік, Учень чарівника, Писар) стирала відкрите вікно «Відкриття» — тепер воно зберігається.
- Нерф: Підмайстер 1/1, Сомельє 4/5, Власник кальянної — усім кальянним +1 ⚔ (було +1/+1); ефекти кінця ходу: Баронеса +1/+1 торговцям (було +2/+2), Олігарх — трьом друзям (було всім), Міксолог +1/+1 (було +2/+1), Бандуристка — двом музикантам (було всім).
- Шулери: подвійний удар на 4–6 (було 5–6).
- Бафф: Жебрак 2/3, П’яничка 2/2, Дворовий 2/3, Перекупка 3/3, Новобранець 1/3, Учень чарівника 2/3, Злодюжка 3/4, Травниця 3/4, Вантажник 3/4, Писар 3/5, Шулер 4/6, Листоноша 3/4, Ворожка 4/5, Азартник 5/6, Туз 7/6, Алхімік 4/6, Гайдамака 5/6, Король двору 6/7, Доміношник 5/5, Чарівниця 6/7, Круп’є 8/8, Гросмейстер 6/7, Шулер 5/6, Туз 7/7, Азартник 6/6, Барабанщик 2/3, Скрипалька 5/7.
- Заклинання: Точило 2 золота ★2, Весілля 5 золота, Кальянний дим — на ціль.

## 0.164.0 — 2026-11-29
- Таверна: по 2 легенди ★6 у кожної з 8 фракцій (пул 2 копії, лише з «Розкопок»); «Розкопки» завжди показують одну легенду твоєї найбільшої фракції.
- 16 нових героїв фракцій ★1–★4, 4 нейтральні, нові тригери «Після удару», «Отримав удар», «Гине друг»; хуки бою `TVX_START/TVX_DIE/TVX_HIT`.
- 6 заклинань: Бочка пива, Точило, Благословення, Отруйна настоянка, Чайові, Розвідка.
- Боти: справжній хід через ігрові функції (вітрина, пул, трійки, відкриття, заклинання, сили героїв, заморозка, порядок на столі).
- Події в корчмі вимкнено.
- Портрети pt103–pt138 (`tools/gen_pt_tavern5.py`).

## 0.163.1 — 2026-11-29
- Таверна: підказка `.zmid` на порожньому столі (раунд 1) — на паперовій табличці внизу дошки, не поверх слотів.

## 0.163.0 — 2026-11-29
- Таверна: рамка героя гравця й суперника в бою — картка героя (`.skhcard`) замість печатки.
- Рука піднята: на телефоні купленi карти не ховаються за край екрана.

## 0.162.1 — 2026-11-29
- Вітрина: стати всередині картки, більший відступ; на телефоні — менші значки.
- Печатка результату раунду: текст 19px, вміщається.

## 0.162.0 — 2026-11-29
- Таверна: пошук гостей — 8 місць-медальйонів навколо дубового столу, крейдяний лічильник, печатка «8/8 · Граємо».
- Щит (`.sh`) і світіння на картках бою прямокутні.

## 0.161.0 — 2026-11-29
- Таверна: екран вибору героя в стилі карток (подвійна коралова рамка, колір — стиль гри, ціна/∞, броня), роздача з анімацією, печатка «Обрано».

## 0.160.0 — 2026-11-29
- Таверна, бій: окрема сцена на червоному дереві, ряди карток, «Терези корчмаря» (сума атаки+здоров’я живих), крейдяна дошка «Хто кого».
- Картки: квадратний портрет на візерунку фракції (тло портрета прибирається), у вітрині, руці й бою.
- Герой гравця й суперника в бою — сургучна печатка.
- Результат раунду: рахунок + печатка; кінець гри: «Господар корчми» з короною / «Рахунок закрито».
- Найм: кнопка «Наступний» лише з портретом, підписи ефектів з обводкою.

## 0.159.0 — 2026-11-29
- Таверна: новий вигляд «За барною стійкою» (скін `skB`): вітрина-картки дугою на стійці, корчмар-медальйон з реплікою, дошка в перспективі, крейдяна дошка суперників, рука віялом, золото шестикутниками, печатка «Готово».
- Броня героїв `TV_ARM` (0–10, за симуляцією 8000 лобі): `tvDmg` знімає спершу броню; у ботів теж.
- Тамада: +1/+1 трьом випадковим замість усіх (гравець і боти).
- Портрети pt101/pt102 для Влада й Паші в Таверні.

## 0.158.0 — 2026-11-28
- Таверна: «Події в корчмі» (раунди 3, 6, 9…): вибір 1 з 2, кожна подія раз за гру (8 подій); таймер стоїть, поки обираєш.
- Кнопка «Готово ▶» над таймером.
- Ефекти кличу/підсилення світять портрет, а не прямокутник героя (box-shadow .zu вимкнено); на телефоні підказка ховається, коли в руці є карти.

## 0.157.0 — 2026-11-28
- Таверна: нагороди ×2.5 — за місце 300/225/175/125/75/50/25/0, ліміт 1500 на день; завдання дня 250; медаль 500 (сервер і клієнт).
- Чаклуни (нейтральні): Учень чарівника ★1 1/3, Травниця ★2 2/4 (аура: заклинання −1), Писар ★3 3/4 (кожне 2-ге заклинання за хід → випадкове в руку), Алхімік ★4 4/5 (заклинання → другу +2/+2), Чарівниця ★5 5/7 (заклинання двічі). Портрети pt96–pt100 (tools/gen_pt_tavern4.py).
- Боти обирають героя з TV_H (без повторів), портрет героя на лівій панелі, підпис «ім'я · герой»; сила героя з шансом 60% щоходу (спрощені ефекти).
- Заклинання: Весілля (4, ★4), Ярмарок (1), Дзеркало (3, ★3, з ціллю), Бійка в корчмі (2, ★2), Кальянний дим (2, ★3).

## 0.156.0 — 2026-11-28
- Таверна: перетягування з вітрини на ряд стола — купівля + постановка на клітинку під курсором.
- Нейтральні (neutral, завжди в пулі, не зачиняються): П'яничка ★1 2/1 (смерть: другу +2 ⚔), Вантажник ★2 2/4 провокатор (клич: сусідам +1 ♥), Кравчиня ★3 3/4 (клич: другу праворуч Щит), Листоноша ★3 3/3 (кінець ходу: праворуч +1/+1), Батюшка ★4 4/5 (початок бою: найлівішому Друге дихання), Олігарх ★5 7/7 (кінець ходу: усім +1/+1).
- Герої: Кишеньковий злодій (1), Дзеркальник (3), Тамада (пасив), Сваха (2).
- ★6 легенди (Гетьман 10/10 старт: друзям +3/+3; Відьма 8/12 старт: ворогам −2 ⚔; Кобзар 6/14 провокатор+щит, кінець ходу +2/+2 усім; Характерник 12/6 вітер+друге дихання): лише з «Розкопок» — нагорода за трійку ★5; пул по 2.
- Заклинання з ціллю (Чарка, Щит, Кухоль) — на героя під курсором при перетягуванні або тап заклинання → тап героя.
- Портрети pt82–pt95 (tools/gen_pt_tavern3.py): 6 нейтральних, 4 легенди, 4 герої.
- Герой гравця на ПК — зліва внизу (left 176px), не перекриває руку.

## 0.155.0 — 2026-11-28
- Технічний патч Таверни: 40 правил з `:has()` (меню/гра/радіо) видаляються з таблиць стилів, поки відкрита Таверна, і повертаються після (перерахунок стилів у бою 0.84 → ~0.5 с за 15 с бою); `:has` у Таверні замінено класом `.hint`; MutationObserver звуку ривка лише на #tavPg; цикл утримання столу 250 → 500 мс і пауза у фоні.

## 0.154.2 — 2026-11-28
- Таверна: значки ознак — стовпчик справа на рівні 26% (не під ціною); номер черговості зліва.
- Удари: анімація «стиску» тепер на портреті, а не на герої — раніше вона перебивала translate ривка, і атакуючий відскакував назад до удару. Цифри удару вище й більші (z 30), 0 при нульовому ударі, спалах портрета.

## 0.154.1 — 2026-11-28
- Таверна: виклики з «Смерті» (bro, mayor) отримували ефект `death` — портрет новачка розбивався і ховався; тепер окремий ефект `summon` (падає згори + кільце). Розбиття лише для справжніх смертей.
- Черга атак: після виклику чи «Другого дихання» лівіше від атакуючого вказівник зсувається, щоб ніхто не пропускав хід і не бив двічі.
- Автопрогін 3 ігор з перевіркою інваріантів (стіл ≤7, рука ≤10, золото ≥0, пул ≥0, слоти = стіл, DOM = стіл) — без порушень.

## 0.154.0 — 2026-11-28
- Таверна, етап 4: екран «Мої успіхи». Завдання дня (одне з 5, однакове для всіх у день): 4 перемоги в раундах / топ-4 / золотий герой / ★5 на столі / 4 герої однієї фракції; +100 монет (сервер `tav reward quest`, раз на день). Медалі фракцій: 1 місце з 4+ героями фракції, +200 за першу медаль кожної (`tav reward fac`). Історія останніх 20 ігор (локально).

## 0.153.0 — 2026-11-28
- Таверна: поле — дошка нард (SVG-пункти поверх mahog.webp, перегородка), замість килима і на ПК, і на телефоні.
- Значки: фракційна рамка (data-f на героях), ознаки — кружечки зверху праворуч, шестикутник фракції прибрано.

## 0.152.0 — 2026-11-28
- Таверна: звуки з Kenney Impact Sounds, RPG Audio, Digital Audio (CC0) у sfx/tav/*.mp3 (23 файли, 136 КБ), WebAudio з варіацією висоти; синтезатор лишається запасним. Ривок — свист ножа.
- Ефекти: смерть — портрет розбивається на 5 уламків, удар — кільце-спалах і 7 іскор, легкий стиск героя.

## 0.151.0 — 2026-11-28
- Таверна: ефекти-накладки поверх старих (k-slash, k-spark, k-smoke, k-ring, k-pop), Щит — скляна бульбашка.
- Оптимізація: музика бою вмикається через 0.7 с після старту (менше зависання на старті), на телефоні fcarpet_s.webp. Глобальні MutationObserver (монети, емодзі, іконки, неон) пропускають зміни всередині Таверни — головна причина лагу під час бою.

## 0.150.3 — 2026-11-28
- Таверна: 7 сталих клітинок (`TV.posById`, `tvSlots()`); постановка кліком на «+» чи перетягуванням на конкретну клітинку, перетягування героя на порожню клітинку переносить, на іншого — міняє місцями. Порядок у бою = порядок клітинок.

## 0.150.2 — 2026-11-28
- Таверна: продаж з руки (перетягнути на вітрину або кнопка в інфопанелі): герой +1 золото й назад у пул, заклинання за 0; бонус Базару спрацьовує.
- Бічні панелі: ліва — суперники, права — таймер, «Наступний», «Журнал»; прилавок і килим звужені між ними.

## 0.150.1 — 2026-11-28
- Таверна: клас `drag` на #tavPg збігався з глобальним `.drag` (тінь шашки: fixed + scale 1.12) — стіл відлітав при перетягуванні; тепер `tvdrg`.
- Оптимізація: кеш SVG-портретів (template + clone), меню під Таверною `visibility:hidden`/`content-visibility`, без шуму body::after, без drop-shadow на статах, без безкінечних пульсацій слотів, без backdrop-filter.
- Таймер між прилавком і килимом справа.

## 0.150.0 — 2026-11-28
- Вибір місця: усі порожні овали стола теж «+» і клікабельні (разом з проміжками між героями). Підказка анімується лише коли змінюється текст; × по центру.
- Таверна, етап 3 «Удача корчми» — як сила нового героя Гравець (1 золото, раз за хід), кидок 2d6 з анімацією (кнопка-кубики замість кнопки сили). 6+5: столу +1/+1; дубль: +1 золото і відкриття героя рівня таверни; сума 2–4: +1 золото; 5–7: випадковому герою +1/+1; 8–9: безкоштовне оновлення; 10–11: випадкове заклинання. Кожна 6 — випадковому шулеру +1/+1. Рядок у довіднику.
- Новий герой Ворожка: щоходу випадкова сила з 7 (+2 золота; +2/+2 герою; заклинання; Провокатор і Щит найлівішому; відкриття; столу +1 ♥; 2 безкоштовні оновлення), підпис поруч з героєм.

## 0.149.0 — 2026-11-28
- Таверна: 8 фракцій. «Музики» (music): бонус — початок бою +1/+1 герою праворуч від кожного музиканта; Сопілкар ★1 1/3, Цимбаліст ★2 2/4 (клич: музики +1 ♥), Баяніст ★3 3/6 провокатор (сусіди +2 ⚔), Скрипалька ★4 5/6 (після удару музики +1 ⚔), Весільний бенд ★5 7/8 (бонус удвічі). «Кухня» (cook): кухар гине — випадковий друг +1/+1; Кухарчук ★1 2/3, Пекарка ★2 2/3, Шашличник ★3 4/4, Шеф-кухар ★4 5/6, Господиня ★5 6/8. Портрети pt72–pt81 (tools/gen_pt_tavern2.py).
- Кожна гра: 5 активних фракцій, 3 зачинені (пул лише з активних); показ на пошуку і на виборі героя.
- Герої: Буфетник (2): випадкове заклинання в руку; Скарбник (пасив): кожен 3-й хід +1 золото назавжди.
- Заклинання: Скарбничка (2, ★2): +1 золото щоходу; Вербування (3, ★2): відкриття героя свого рівня; Кухоль (1): найлівішому +2 ⚔; Книга рецептів (2, ★3): 2 випадкові заклинання.
- Хід: min(65, 30+4·раунд) с.
- Симулятор (tools/tavern_sim.js) з 8 фракціями і 5 активними: середнє місце фракцій 4.1–5.5.

## 0.148.2 — 2026-11-28
- Таверна: html/body без прокрутки, скидання прокрутки вікна, блок Ctrl+коліщатка і жестів масштабу під час гри; при зсуві пише `[tav] drift` у консоль.

## 0.148.1 — 2026-11-28
- Таверна: `overflow:clip` + скидання прокрутки — сторінка більше не з'їжджає вбік/вгору після кліку (фокус прокручував прихований вміст).
- Атака/здоров'я: одна табличка з двох половинок (синя/червона) по центру під овалом.

## 0.148.0 — 2026-11-28
- Таверна, етап 1 «Зручність»: номери 1…7 (хто б'є першим) на героях столу; кнопки «Наступний: …» (останній стіл суперника) і «Журнал · N» (кожен раунд: результат, втрата серць, твій стіл і стіл суперника); контекстні підказки (купи, постав з руки, третя копія, повний стіл, підвищ таверну, порядок, заморозка) — вимикаються ×, на телефоні зникають через 5 с.

## 0.147.0 — 2026-11-28
- Таверна: фракція «Базар» (trade): Перекупка ★1 3/2 (продаж: +1 золото), Міняйло ★2 2/4 (кінець ходу: +1/+1 за кожні 2 незатрачені золоті, макс +2/+2), Коробейник ★3 3/4 (клич: 2 безкоштовні оновлення), Ювелір ★4 4/6 (продаєш будь-кого — торговець +2/+2), Баронеса базару ★5 7/7 щит (кінець ходу: усі торговці +2/+2). Бонус фракції: продав героя — усі торговці +1/+1. Нові портрети pt67–pt71 (tools/gen_pt_bazaar.py).
- Довідник: «Кінець ходу» — коли спливає таймер; новий тригер «Продаж».
- Балансний симулятор (8 гравців × N лобі, справжні вітрина/пул/розіграш/кінець ходу, копія бою): середнє місце фракцій було 2.36–5.57, стало 3.87–5.28.
- Зміни: Кальянник 3/3 і бафає двох; Сомельє — двох; Власник 5/7, +1/+1 усім; Варта: +1/+1 сусідам; Двір: +1/+1 при смерті; Шулери: ×2 на 5–6; Хитрун −3 ⚔, 3/3; Кубик 2/3; Шулер 4/5; Тінь 4/3; Туз 7/5; Круп'є 8/7; Дворовий 2/2; Двоюрідний 3/3; Король 6/6; Голова 8/8; Бабця Ліда 3/3; Гросмейстер 6/6.

## 0.146.3 — 2026-11-28
- Таверна: вибір місця — високі овали між героями (58×118, на телефоні 38×72) + перше порожнє місце підсвічене зеленим і клікабельне (ставить у кінець). На телефоні в режимі вибору інфокартка ховається, карта в руці майже не піднімається.

## 0.146.2 — 2026-11-28
- Таверна: SVG портрета `preserveAspectRatio=slice` — овал заповнений повністю.
- Карта в руці не тремтить при наведенні (невидима зона під піднятою картою).
- Атака в бою: ривок 380 мс, пауза на ударі 300 мс, повернення 260 мс з м'якою кривою (було 480/520/320).

## 0.146.1 — 2026-11-28
- Таверна: результат раунду — уцілілі герої по черзі летять у портрет суперника (іскра, удар), цифра втрати серць, банер «Перемога/Поразка/Нічия», конфеті на перемогу, червона віньєтка на поразку. Пауза після бою подовжується на час анімації.
- Атака й здоров'я — поруч по центру під овалом, не з'їжджають до сусіда.

## 0.146.0 — 2026-11-28
- Таверна: обрав героя в руці — між героями на столі з'являються «+», тиснеш, куди поставити (позиції 1…n+1).
- Таверна: екран пошуку гравців перед грою (8 місць заповнюються, звук пошуку, «Скасувати»).
- Без кнопки «До бою»: бій стартує, коли спливає таймер; таймер більший, останні 10 с червоний і пульсує.
- Спільний пул копій (★1 16, ★2 15, ★3 13, ★4 11, ★5 9) для гравця й ботів; продаж і скидання повертають у пул; «У пулі ще: N» в інфопанелі.
- Монети за місце 120/90/70/50/30/20/10/0, ліміт 600 на день; серверна дія `tav` (start/end, перевірка тривалості).
- Більші суперники зліва (до 64 px), ім'я при наведенні, тряска при втраті серць; політ купленого героя в руку; удар по твоєму герою з цифрою.
- Баланс: Шулер (1): +1/+2/+3 золота; Сомельє — кожен 2-й хід; Хан (1): +3 ♥. Стіна 1/4, Туз 5/4, Круп'є 7/5, Капітан 5/8, Тінь 3/3, Лавочник 4/4, Чайник 1/3. Чарка коштує 2, Удача шулера 1, заклинання 35%. Боти з 6-го раунду купують gold/3, ріст 25%.

## 0.145.1 — 2026-11-28
- Турнір тимчасово зачинено: картка сіра з «🔒 Зачинено», вхід, реєстрація й сповіщення вимкнені (openTour/tregOpen/tourFindMatch/ntfTourCheck), тост пояснює.
- Таверна: стіл-килим (текстури mahog/fcarpet/fwood), прилавок з махагону.
- Герої в овальних портретах; атака — сталевий синій щит, здоров'я — червона крапля; ім'я на стрічці (на телефоні приховане).
- Суперники зліва — круглі портрети з кільцем здоров'я, наступний світиться ⚔; на телефоні дві колонки.
- Бій: прилавок від'їжджає, обидва загони на одному килимі.
- Вільні місця з «+», при перетягуванні світяться зеленим.
- Зірки таверни — окрема табличка, по центру.

## 0.145.0
- Таверна: стіл «Сцена» на весь екран (прилавок + сукно), перерозкладка лобі, руки, героя, таймера для ПК / горизонталі / вертикалі.

## 0.144.3
- Таверна: портрети героїв з аватарів магазину (TV_AV), корчмар pt42, боти — серія n/m.

## 0.144.2
- Таверна: горизонтальна розкладка для телефона (landscape, висота ≤540), прохання повернути телефон у вертикальному положенні (fullscreen + orientation.lock, Telegram requestFullscreen), можна грати вертикально.

## 0.144.1
- Таверна: рівень ★5 (вітрина 6), 5 героїв рівня 5; SVG-іконки — медальйони (кнопки, сила) і самоцвіти (значки).

## 0.144.0
- Таверна v3: вибір героя з силою, drag&drop, інфо-панель з діями, заклинання, відкриття, боти з власними столами, наступний суперник/перегляд столу, анімації й звуки на кожен ефект, навчання й довідник, отрута/друге дихання, швидкість ×2.

## 0.143.0
- Таверна v2: розкладка Battlegrounds (вітрина зверху, рука знизу, лобі ліворуч, таймер праворуч), 19 героїв з власними ефектами, пасивки фракцій, велика картка-підказка біля героя.

## 0.142.1
- Таверна: анімації бою (випад, удар-меч, цифри), таймер найму 40–80 с, шухляда корчмаря (⟳ ❄ ★), картка героя, музика 120/121, нагорода за золотого, ліміт шкоди 5/10/15, баланс ботів. Картка в меню — фото Freepik (кредит у licenses).

## 0.142.0
- Режим «Таверна» (бета, клієнтський прототип проти 7 ботів): найм/продаж/оновлення/рівень таверни, 16 героїв з 8 здібностями, автобій з анімацією, злиття трьох у золотого, кінець гри з місцем. П’ята картка в головному меню.

## 0.141.3
- Відкат капсули радіо 0.141.2: повернуто старий плеєр з кнопкою ⇄ станцій.

## 0.141.2
- Радіо: #radPill — капсула з платівкою (крутиться під час відтворення), ⏯ ⏭ гучність ×.

## 0.141.1
- Частина II: випробування blitz замінено на «Прорив крізь варту» (c2Breach): позиція зі стіною ≥4 пунктів, правильні ходи — ті, що зменшують кількість шашок за стіною.

## 0.141.0
- Турнір: етапи sw/po/f зі своїми дошкою, шашками, столом (TR_ST) — застосовуються лише на час турнірної партії, вибір гравця не змінюється.
- Звук етапів (CP_AMB 120–122 + синтез trPad), прев'ю на сторінці.
- Сторінка турніру: фон етапу, «Три етапи — три столи».

## 0.140.5
- Виправлено: старі стилі .hsMode.main:hover робили картку онлайн білою.

## 0.140.4
- Телефон: нижня панель-капсула (tv6) без підписів, кругла «Грати» по центру.
- Логотип у меню: кубики 6+5.

## 0.140.3
- Головне меню «B · карти режимів»: фото-картки, сталий фон fcabin (з 15.12 по 14.01 — nysnow).
- Телефон: cover-flow карток зі свайпом, нижня панель-плитки замість кутових кнопок.
- Хрестик у «Що нового» по центру.

## 0.140.2
- Номери пунктів сховані за замовчуванням (body.pnums), перемикач «Номери пунктів» у налаштуваннях; у навчанні завжди видно.
- Кнопка радіо в головному меню (.hsRad) з еквалайзером, коли грає; бейдж «0» на дзвіночку прибрано.
- «Що нового» на телефоні без опису поверх картинки.

## 0.140.1
- Сторінка «Подарунки» (#giftPg, варіант A «Календар»): 7 днів, кнопка «Забрати», завдання дня, тижневі завдання; openRewards веде сюди; Escape/назад працює.
- Колекція за макетом «Твій набір»: зліва прев'ю, 8 слотів, образи, прогрес; справа сітка вибраного виду з фільтрами.
- rwStrip більше не показується на вітрині.

## 0.140.0
- Новий магазин: вкладки Вітрина і Кейси в одній оболонці однакової ширини; Колекція — окреме вікно з кнопкою «До магазину».
- Вітрина: набір тижня, панель кейсів, «Сьогодні на вітрині», список бажань, каталог з фільтрами і «Показати ще».
- Нова картка речі: примірка/зблизька/гра з ботом, звуки в грі, купівля, список бажань.
- Виправлено: кнопка «Кинути кубики» лишалась видимою після кидка (display:flex!important перебивав .hidden).
- Виправлено: після знайденого суперника на мить видно було екран під пошуком — картка тримається до старту партії.
- Пошук суперника: тихий фон (нічний шум, теплі акорди, м'який пульс), вимикається з налаштуванням фонових звуків.

## 0.139.7
- Нові іконки «назад» і «закрити» по всьому сайту: тонка стрілка й хрестик замість квадратика й червоної стрілки.

## 0.139.6 — 27.11.2026
- «What's new» as stories (variant B): the last eight x.y.0 releases are full cards (photo, title from NW_META or the first line, up to four lines, «Try it» to the feature when there is one), 8 s auto-advance with progress bars (paused on hover, off in calm mode), tap left/right to move; a side list of stories, small fixes folded, «All updates» shows every version as cards.

## 0.139.5 — 27.11.2026
- Home menu icons: a site-drawn set (HSI: shop, tasks, collection, friends, bell, gift, gear, exit, dice, book, swords, trophy, bot, link, phone) — filled, copper gradient (#hsg) with cream details.
- Top bar avatar: drawn with avatarInto(selfAv()) at 32 px with its frame (was a clone of another button, cropped); the nickname comes from the profile.

## 0.139.4 — 27.11.2026
- Part II map soundscape (ambient slot 101): wind, a quiet night and a distant train (CC0 recordings already in snd/) plus a slow synthesized chord pad (Am–F–C–G, 8 s per chord, low-passed, quiet bell notes). Starts when the Part II page opens, stops when it closes or a game starts; follows the «Campaign sounds» switch; a speaker button on the map toggles it.

## 0.139.3 — 27.11.2026
- Search: the new home layer stays (with its own photo background) while searching and is shown right on cancel; the search screen is opened at once — the legacy screen showed for a moment.
- «What's new»: a wide window (up to 1120 px) — the latest update as a big copper card, earlier ones as cards in a grid; full screen on phones.
- Adventures: the «New» chip and the chapter counter are gone from the books.
- Start screen (#boot, inline CSS in the head): covers the page until app.js has drawn the new home, then fades out (body.booted) and is removed; a 12 s CSS fallback hides it if the script fails. The static markup of the old interface was visible for 1–2 s while the 1.2 MB script loaded.

## 0.139.2 — 27.11.2026
- The old home, side menu and bottom bar are hidden by CSS from the first frame (no longer waiting for the 300 ms check); the new home layer shows by default on the home screen and is re-checked on every route() and on page open/close — the old interface flashed on load and after leaving a game.

## 0.139.1 — 27.11.2026
- New menu: pages are full width again (--sbw forced to 0 under body.hs) and the home layer shows only while home is open (body.hsOn) — the shop showed the menu's corner buttons on its left.
- Campaign steps (Part I and II) and the ending card use drawn icons (play, target, crown, fork, puzzle, swords, check) instead of ✦ ♚ ⑂ and emoji; the Part II chapter prize thumbnail is scaled to fit (dice side by side); the «Dawn» win effect has an SVG icon (fxIc/FX_SVG) everywhere effect icons are drawn.

## 0.139.0 — 27.11.2026
- Home in the Hearthstone manner (#hsHome, shown while home is open and no other page is): a console with the four modes (Play online → the old Play button; Adventures → new #hsAdvPg with both books; Arena → openArena; Tournament → openTour with a countdown tag), quick games (bot / friend / two players → the old buttons), corner buttons (Shop, Tasks → events page, Collection → shop «mine», Friends), and the account bar (coins, notifications, daily gift, settings, profile; exit only in Telegram). The old home stays underneath, hidden; the side/bottom menu is hidden.
- Pages that relied on the side menu (events, learning, rating, shop) get a back button in their top bar when they have none; the site-wide back knows the Adventures page.

## 0.138.0 — 27.11.2026
Speed pass (measured with Chrome traces, desktop 1440×900):
- Shop: `content-visibility:auto` on sections and cards — main-thread render work 2376 → 206 ms per 5 s (layerize was re-run for ~7.5k nodes every frame).
- Game: the board's `filter: drop-shadow` became a box-shadow — compositor time 1878 → 1046 ms per 2.5 s; dice and the last-move ring are on their own layers (ring animates transform/opacity) — board re-raster during play 2.8 s → ~0.25 s per 5 s; the «your move» ping animates transform/opacity.
- Campaign: chapter glow animates opacity on a pseudo-element; SVG star twinkle off; Part II candle without blur — raster 324 → 57, layerize 119 → 21 ms per 4 s.
- Search: the drifting photo is on its own layer; the home photo too.

## 0.137.2 — 27.11.2026
- Home hall tiles: the tile is a size container and the big number scales with it (clamp 16–30px, 9cqi), so long countdowns no longer run past the edge.

## 0.137.1 — 27.11.2026
- Game (computers): the board banner is just the roll button; the old dice hide while waiting for the roll; «Your move» + turn clock live in a chip in #gm2Top (gmTurnSync).
- Turn clock: the game function adds `_now` to every reply; the client keeps SRV_OFF (server minus device clock) and counts turn time with gNow(). A device clock behind the server froze the clock at 60 s.
- Player cards: name/details shrink and clamp to 2 lines; the score and odds chip keep their size.
- One back for the site (uiTop/uiBack): Telegram BackButton and Esc close Pasha's tour, case result, game menu, search, the top window, then pages (admin, achievements, arena, Part II, campaign, learning, events, shop, rating), then the game. News window got a close button; the campaign header is sticky.
- Home: the chosen table photo fills the screen behind the page (#h1Full), the hero card is transparent.
- Profile: the rank badge opens the rating page instead of the ranks info.
- QA sweep (34 screens × phone/desktop) and an Esc walk-through of 20 screens: every one returns home.

## 0.137.0 — 27.11.2026
- Icon style B «Duotone» (dark theme): the duotone layer of the Phosphor icons is stronger (.34) and icons are copper (#e0896f) in the nav and sidebar (inactive tabs; the green Play pill and the current tab keep their look), header icon buttons and pills (streak, gift unless lit/ready), the game bar, back buttons, ghost/secondary buttons. Disabled buttons keep their own colour.

## 0.136.6 — 27.11.2026
- Search screen: the chosen table (prefs.table, full-size TABLE_SW image) as a dimmed, slowly drifting backdrop with a vignette; the plain scene stays for «auto». Player cards get a frosted panel over the photo.

## 0.136.5 — 27.11.2026
- Search screen (mm119): opaque full-screen scene over the sidebar too (z 2600), copper/cream board points at the top and bottom, three pulse rings centred on the timer ring (--cx/--cy set in mmTick), nine checkers drifting up; still under calm / reduced motion.
- Case opening (u3Open): .u3obox is full width so the 1100px reel and the chest share one centre. On reveal the chest and reel are hidden (.rv) and the result card hops out in the chest's place with slow rarity-tinted rays behind it.

## 0.136.4 — 27.11.2026
- Phones: the roll button sits inside the player card (#plBot); redrawing the card (plCard → innerHTML='') destroyed it, so the game could not be continued. plCard now keeps #turnBanner, and renderBanner recreates it if it is ever missing.

## 0.136.3 — 25.11.2026
- Light buttons (h1play, s2main and the like): the cream glow under them is now a dark drop shadow.

## 0.136.2 — 25.11.2026
- Case reel: a full-width band (up to 1100px) with copper hairlines and faded edges, 120px tiles (88px on a phone) that show the whole item.

## 0.136.1 — 25.11.2026
- Icon audit (every button with a lone icon, 11 pages × 2 sizes): the dock logo and the game's back chevron were off-centre — fixed. Pasha's game tips are removed when the game ends. Mobile player cards: smaller percentage and score.

## 0.136.0 — 25.11.2026
- «Стіл у залі» is the default game look (`?gm2=0` brings back the old one).
- Win chances: a 9-input / 16-hidden tanh net replaces the 5-term logistic fit (same function on client and server). Trained on 1.83M on-roll positions from 50,000 bot-vs-bot games (5 noise levels, the game's own rules and bot); holdout (5,000 games, 182k positions): log-loss 0.547 → 0.503, Brier 0.189 → 0.173, accuracy 69.4% → 72.1%; last quarter of the game 81.8% → 89.4%; calibration within ±1 pt in every decile. Sim/fit scripts in tools/odds/.
- Odds UI: percentage chip on each player card, bigger bar and a chart of the chances through the game. Case phrase/voice tiles: a big emoji/quote mark and a waveform instead of a clipped bubble.

## 0.135.0 — 25.11.2026
- Amber removed for good: --hl/--hlSoft, last-move rings, legal-move glows, the old v7 CTA gradient and the voice-wait button are copper (#e0896f).
- Test look «Стіл у залі» for the game screen behind `?gm2` (off: `?gm2=0`): back chevron + mode in the header, the board lifted with a copper rim, player cards with a «Хід» tag, a one-line turn prompt, tile actions, 15-slot trays.

## 0.134.0 — 24.11.2026
- Case opening (ui2): a reel of the case's items spins under the shaking chest and lands on the prize, then the lid pops and the prize hops out.
- Part II rewards: the server grants the chapter's road item on the first boss win (`case` in the c2 response, shown with the same chest + reel), the endings' items (board:reborn, frm:mmask, dice:cheat, ck:oneway) and, for the secret epilogue, av:vdawn (animated SVG) and fx:dawn (win effect). New case «road» (400) with the nine road items. The map panel shows each chapter's item.

## 0.133.1 — 24.11.2026
- Removed every `text-transform:uppercase` (and the wide letter-spacing that went with it). Back buttons (part II, admin) and shop row arrows use a drawn chevron instead of a text glyph. Phone radio pill shows «next» again and hides the station-swap glyph (the cover/title open the station list).

## 0.133.0 — 24.11.2026
- Part II page: a map of Ukraine (Natural Earth outline via world-atlas, public domain; Crimea drawn as part of Ukraine) with the route between the nine chapters; a side panel on a computer, a sheet on a phone. The finale and the secret epilogue stay as cards below.

## 0.132.0 — 24.11.2026
- Part II rewritten around the new scenario and completed: chapter 1 is the Druzi hookah bar in Mohyliv-Podilskyi (boss: the Grey courier, he moves first), chapters 2–9 Vinnytsia → the Marble Hall auction, scenes in uk/en/ru with choice-dependent lines.
- New challenges: blitz race (timed quiz), call check, stake (all-in = ×2 coins, 10 s a move), interrogation (a clean one lifts the fog for the Shadow and the Baron). The mirror scene flips one scale; the Baron keeps the twists your choices did not remove.
- Four endings (final battles 10–13) with titles c2e1–c2e4, the secret epilogue (14) with c2all, achievements c2druzi / c2voice; `fork` replays any finished chapter, keeping collected endings. Server state v2 (old 4-chapter progress is migrated as already-paid rewards).

## 0.131.1 — 24.11.2026
- Home header: z-index above the ui2 cards, solid background once scrolled (`body.h1scl`). Phone radio pill moved up to clear the raised Play button.

## 0.131.0 — 24.11.2026
- Part II of the story, «Спадок Майстра», chapters 1–4: a scene player (portraits with moods, typed text with synthesized voices per speaker, effect sounds, chapter ambience, choices), challenges (cipher quiz, detective in a simulated record, rescue puzzle, tandem quiz) and boss games with arena twists on the chapter's table.
- Server: action `c2` (state / step / win / choice / reset for testers), bot `c2` games with `st.c2` and arena flags; the ch.3 talisman rerolls one bad player roll in later chapters. Unlocked after part one (A.camp ≥ 8), for testers and the admin. Entry card on the campaign page, `?c2` opens it.

## 0.130.0 — 24.11.2026
- Cases (new look): a shelf of CSS chests, the selected case with its contents by rarity beside it (no separate «inside» sheet); the opening is a shaking chest whose seam light climbs c→r→e→l up to the prize, then the lid flies off (tap skips). Old reel kept for `?ui2=0`.

## 0.129.1 — 24.11.2026
- `#arnPg`, `#campPg`, `#achPg` start at `--sbw` on wide screens (the side menu covered their left part, the arena title read «на»).

## 0.129.0 — 24.11.2026
- Materials for 13 plain boards (modern, midnight, sage, ocean, mint, slate, lavender, contrast, linen, pistachio, sultan, khan, carbon): textured fields, bevelled frames with an inner line, shaded points; midnight points silver instead of amber.

## 0.128.0 — 24.11.2026
- The new look is the default (`?ui2=0` keeps the old one); the test pill is gone.
- Performance: no backdrop blur, a static PNG noise instead of SVG turbulence, no fixed backgrounds or photo filters; shop scroll frame p50 76 → 29 ms at 4× CPU throttle.
- Shop showcase: each category one scrolling row of up to 10 with ‹ › and «All» by the title, an «All →» tile at the end.
- Rewards moved into a profile tab; the menu has five tabs, the counter is on «Profile».
- Radio pill and the dock radio button restyled as records; mode chips sit under the board.

## 0.127.1 — 24.11.2026
- `?ui2`: the «Collapse» button is hidden in the narrow dock.

## 0.127.0 — 24.11.2026
- `?ui2`: the shop showcase — the week set on its table photo, the exclusive table as one photo, a red offer stamp, sticky shelves (scroll-spy), display-case cards with a rarity edge and a pedestal.

## 0.126.0 — 24.11.2026
- A test look behind `?ui2` (remembered; `?ui2=0` turns it off): the table photo as the home stage with checker-chips for modes, four halls, a HUD (level ring, streak, rewards; gear and bell in the avatar menu), a dock (104 px strip / bottom dock with a raised Play), ring and path progress, Unbounded headings (OFL), felt and wood materials.

## 0.125.0 — 24.11.2026
- «Rewards» tab (`mnGo('rw')`, page in `#evPg[data-pg=rw]`): gift + quests strip, streak, achievements, «Take all»; a counter on the tab and on the coin pill; the shop showcase links there instead of the strip.

## 0.124.0 — 24.11.2026
- The final (`gf`/`f`) live: banner on home and in `#tourBox`; spectators get a viewer count (realtime presence on `watch-<gid>`) and reactions (broadcast), the bots' broadcast gets ambient reactions on doubles and bear-offs.

## 0.123.0 — 24.11.2026
- Review: move-by-move analysis with `pzOutcomes` (accuracy ring, up to 3 turns with a better play, yours/better on `rpBoardSvg`), computed in 24 ms slices.

## 0.122.0 — 24.11.2026
- Bot styles on the server (`BOTS.sty`): Ostap `run`, Taras `wall`, new Lida `safe`; new Professor plays `botPathPro` level 1. Each bot has its own lines (BV) for hello, doubles, no moves, ahead/behind, the end.

## 0.121.0 — 24.11.2026
- Day streak: a chip next to «Today» and a sheet with the last 7 days and rewards for 3/7/14/30/60 days (server action `streak`, paid once per streak).
- «The year in nardy»: a story of cards from 1 December to 15 January (or `?recap`), with a 1080×1350 picture to share.

## 0.120.0 — 24.11.2026
- Christmas in the shop: tables xm1 «Holiday shop window» (e), xm2 «Blue window» (e), xm3 «Gingerbread cabin» (c) from Freepik photos (credited); each table also unlocks the card background of the same photo (CARDS own:).
- Checkers xorn (e), xsnow (r), xholly (r); dice xfrost (r), xribbon (c), xpine (e) — CSS only.
- Avatar pack «xmas» pt62–pt66 (1500) and voice pack «xmas» (1000): xbells, xmbox (an original tune), xcrack, xfire, xgift — synthesised in syn120. Server SHOP_R, PT_PACKS, PH_PACKS updated.

## 0.119.0 — 24.11.2026
- Search as a duel screen (#mm119): full screen over a blurred home; your card vs an opponent card shuffling players of your level (160 ms), a ring timer with the online count, the widening rating range, one rotating tip, Cancel / Play a bot while I wait, Esc cancels. A found ghost is shown on the card for 1.2 s («Opponent found!») before the game. The old side panel stays underneath as the engine.

## 0.118.1 — 24.11.2026
- Server bot / matched-opponent games are remembered (activeBot) and offered back after a reload; with nothing remembered, the newest unfinished bot game of the player (≤ 6 h) is looked up in «games». Leaving on purpose forgets it; × hides it.

## 0.118.0 — 24.11.2026 (with 0.117)
- Build: the app script (~920 KB) and its main stylesheet (~320 KB) go to app.js / app.css with ?v=hash (cached for a year by Vercel and the service worker); index.html 1.29 MB → 56 KB; <meta name="nardy-version">; portal zips and livecheck include them.
- One clock: every setInterval ≥ 200 ms joins a single scheduler (4 Hz, 1 Hz when hidden); ~46 timers / ~50 wake-ups a second → 4.
- The «online» dot pulses by opacity (compositor) instead of box-shadow: phone idle style recalcs 60/s → 4/s.

## 0.116.0 — 24.11.2026
- Server: the handler is a named function; a new public wrapper action «boot» runs up to 6 whitelisted reads (season, arn/state, rewards/get, friends/list) one after another with the player's token and returns them in one response.
- Client: one «boot» call right after sign-in; for 8 s the old loaders read its answers (sb.functions.invoke hook), then the season, arena, rewards and friends are painted at once. Falls back to the old calls if boot fails.

## 0.115.1 — 24.11.2026
- Shown online: 10…200; hourly bands scaled by the day of the week (weekdays ~0.6–0.68, Friday evening 0.93, Saturday 1, Sunday 0.92 / 0.74 late) and a ±9% mood of the day.

## 0.115.0 — 23.11.2026
- Tournament hall (tov115): full screen; hero with one ticking clock (to draw / start / play-off) and a 5-stage stepper; prize pool and seats in the hero; the crowded stat strip removed; labelled share/calendar; prize podium; seats grid (16, free ones dashed); opens on Participants before the draw.

## 0.114.5 — 23.11.2026
- Neon masks: a MutationObserver gives every <mask id> on the page a unique id (neonAll), so no copied board ever points at a hidden board's mask.

## 0.114.4 — 23.11.2026
- Back (browser/Android) and Escape close Events and the profile (history states like shop/friends); mnCloseAll drops those states so switching tabs never bounces.
- The logo (.h1brand/.mn-brand) goes home from any page on phones.

## 0.114.3 — 23.11.2026
- Profile showcase: a board item is the real board preview (livePv) fitted by width and height (shwFit), point numbers hidden.
- «Interesting numbers»: tournaments count reads an array or {n}.

## 0.114.2 — 23.11.2026
- Fix: board copies (home, shop, showcase) lost their neon mask ids, so the «Druzi» sign pointed at the hidden board and did not render (neonIds).
- Floating radio: the title opens the stations; a station icon instead of «⇄».
- tools/portal_zip.py --lite: assets from jsDelivr pinned to the commit, ~1 MB zips.

## 0.114.1 — 23.11.2026
- The result window fills the screen; two columns at ≥1000px (w114Lay).
- Fix: the last chances point when the side to move has borne off was computed for white, so a black win ended at 0%.

## 0.114.0 — 23.11.2026
- The profile fills the screen (side menu to edge; above the bottom bar on phones).
- Portals: Playgama Bridge (game_ready, gameplay events, audio/pause, interstitials between games), GameDistribution SDK (pause/mute, interstitials), itch.io; guests sign in anonymously on every portal; portal-neutral texts.
- tools/portal_zip.py builds playgama / gd / itch / crazygames zips with all assets.

## 0.113.0 — 23.11.2026
- Light home (h1RenderNow replaced): banner + greeting, hero, onboarding steps for new players, and «Today» — four tiles (h1Tile: tournament status, daily puzzle, path with progress, quests with a «Claim» badge). The right rail, learn row, weekly set, last games, top players and old-home extras are no longer on the home (each lives in its section).

## 0.112.6 — 23.11.2026
- mnCloseAll also closes #arnPg (z 12, sat above the shop), #campPg, #achPg, #admPg; the coins pill goes through mnCloseAll('shop'). Fixes «logo does nothing» and «coins do nothing» from the Arena.

## 0.112.5 — 23.11.2026
- Vercel Deployment Storage was at 75% of 10 GB (~93 MB per deploy). .vercelignore drops dist/ (CrazyGames zip), src/, tools/, supabase/, shots/, snd/radio/, notes; radio tracks stream from jsDelivr (GitHub fallback) via RAD_CDN.

## 0.112.4 — 23.11.2026
- Admin: «Who is online» tab (admOnlineView) built from lobby.presenceState(): counts by status, rows sorted playing → searching → idle, click opens the player in «Players»; refreshes every 5 s while open.

## 0.112.3 — 23.11.2026
- History header shows only the player count (thPl; the ru string was Ukrainian, fixed).
- #radPill cover: the old .art rule made the icon absolute and pinned it top-left; c111 drops .art and the svg is static, 20px.

## 0.112.2 — 23.11.2026
- Tournament history podium: bot entries (tb<season>_<i>, empty name/av) are filled from tourBots(season) via thBot().

## 0.112.1 — 22.11.2026
- p110 also runs from a MutationObserver on #profBox: btnMe etc. were bound to the original openProfile at start-up, so the menu opened the old layout.

## 0.112.0 — 22.11.2026
- Home banner: .h1ban (card photo 1600px, gradient into the page) behind the header and the top cards; greeting .h1greet (time of day + nick, tier · rating · games; guests get a welcome line); hero and the first two rail cards become frosted glass; light theme variant.
- rad111: icon viewBox measured with getBBox and centred.

## 0.111.1 — 22.11.2026
- Nikow station: n7–n9 added (128 kbps, 48 kHz, tags stripped), with the artist's permission.

## 0.111.0 — 22.11.2026
- Radio: rad111(k) takes the Phosphor icon and tint out of RAD_ART; wheel tiles are dark glass with the tinted icon, ring track behind (.ring111), labels only on hover, centre shows the name + eq bars; blurred dim backdrop for the ring and the phone sheet; side-menu player rebuilt (icon = play/pause, eq bars); #radPill cover uses the same icon and moves right of the sidebar.
- Profile banner: the striped ::before overlay is hidden.

## 0.110.1 — 22.11.2026
- h1Tour: the tag was the first part of the status sentence (e.g. «Ви вибули. Подивіться, хто переможе») and covered the photo and title; now a short status key (h1Tag*), the full sentence goes into the subtitle.

## 0.110.0 — 22.11.2026
- Profile redesign (p110 after openProfile): the left card column becomes a full-width banner (card background + gradient), avatar/name/tier left, rating + bar right; .hstats is a strip of tiles + the last-10 form dots; overview tab is a 2-column grid (.p110m main / .p110s sticky side: path, daily gift, looks, name form, invites). Showcase items larger; #1 tournament badge mint. Phone: centred banner, 3 stat tiles, close button hidden (the bottom bar is there).

## 0.109.0 — 22.11.2026
- Tournament window: width min(100vw-32, max(640, 74vw), 1180); ≥1100px two columns (.t109L status/info, .t109R tabs+tbody, each scrolls); ≤560px full-screen sheet with sticky tabs; tabs fade when scrollable.
- tov109(): .trrow + .tpath + .tnext merged into one .tst109 line (chip with nick, compact stepper, message, share/calendar). Header shows «running» when the weekend has started but the bracket is not loaded.

## 0.108.1 — 22.11.2026
- SEO after a Search Console notice: robots.txt blocks app-state URLs (?go=, ?fr=, ?club=, ?portal=, ?lang=); landing-page play links are nofollow; sitemap has lastmod and /licenses/; settings link to all five landing pages in static HTML.

## 0.108.0 — 20.11.2026
- Case «fair» (500): 3 boards, 3 checkers, 2 dice, 3 avatars, frm:garland, med:xstar, fx:tree, ph:vo:sleigh/crunch/shchedryk (syn108), new item kind atm:snow (#atm108 canvas, store 'atm', shown under effects). Server CASES/CASE_R updated.

## 0.107.0 — 20.11.2026
- End-of-game window (ws42) reordered: hero → result → actions → coins/rating → foldable «Game details» (stats + chances chart) → links; neutral coins block.

## 0.106.0 — 20.11.2026
- Compact game: the turn banner with a button moves into #plBot (thumb zone, class tbin); auto first roll also in local mode; rollFirst shortened.

## 0.105.0 — 20.11.2026
- Compact game layout (pg41) extended to ≤860px portrait (tablets); points stretch up to 8.5 cells on tall screens; score right-aligned in player bars.

## 0.104.0 — 20.11.2026
- Perf: h1Render coalesced to one rAF, skipped while hidden/covered (dirty flag), hero board node reused; Onest preloaded instead of Jost.
- Light theme for the new home, Events and the sidebar via --ds-* tokens.
- UI gradients removed: progress bars solid mint, segments for small counts (quests, chapters); yellow CTA/rank bar gone; club badge, radio cover, arena ring flat.

## 0.103.1 — 20.11.2026
- Tournament card on the home: photo plate + mint date tag, no overlay gradient.

## 0.103.0 — 20.11.2026
- Design system start: --sans → Onest site-wide; --ds-* tokens (surfaces, ink, accent, radii, type scale).
- Shared top-bar actions (h1Acts) on Learn, Rating and Shop on computers; back buttons hidden there (the sidebar navigates); page titles 24/700.
- Radio never autostarts on load (station remembered, playback not).

## 0.102.4 — 20.11.2026
- Home/Events card icons: no stray bottom margin, one size; tournament card uses the tournament hero photo.

## 0.102.3 — 20.11.2026
- Fold toggle moved to the bottom of the sidebar as a labelled row.

## 0.102.2 — 20.11.2026
- Sidebar: logo is a home button, fold-to-icons toggle (remembered), settings gear moved to the top bar.

## 0.102.1 — 20.11.2026
- Overlays (profile, tournament, settings) are offset by the left menu width on computers.

## 0.102.0 — 20.11.2026
- New home page (#h1Pg) over the old one: hero with the live board, start-here steps, puzzle, course, learn, weekly set, recent games, top; right panel with rank, tournament, arena, quests, players online.
- Responsive menu: bottom bar on phones, 76 px icon rail up to 1199 px, 232 px labelled sidebar with radio above; pages offset by --sbw.
- New «Events» page (#evPg); nav tab «Learn» replaced by «Events» (learning stays on the home and in the sidebar).
- Shop tabs get room on computers.

## 0.101.1 — 20.11.2026
- Shop: tables preview on their own (full-size image, no board).

## 0.101.0 — 20.11.2026
- Effects: one preview stage (modal over your board) for every roll and win effect; canvas and DOM effects can render into a host.
- Turn banner hidden over pages and modals; tournament tabs scroll; rating label on the home rank card.

## 0.100.0 — 20.11.2026
- Shop: three big tabs (Shop · Cases · Mine), category rows with «All ›», back link from a category, bottom sheet on phones, one-line filters, buttons without wrapping.

## 0.99.0 — 20.11.2026
- Ефект і звук перемоги — один раз на кінець партії (ключ gameId+seq+рахунок).
- .lotpop: backdrop-filter blur.
- Без згадок Dota/CS у текстах і старих новинах; формат монет у банері входу.

## 0.98.1 — 17.11.2026
- /licenses/ — ліцензії та подяки; посилання у футері, у «Подіях» і в налаштуваннях; privacy доповнено (ім'я, країна, турніри); sitemap.

## 0.98.0 — 17.11.2026
- Сервер: action ident (A.idn {fn,ln} лише коли show, A.cc з білого списку 42 країн), pz у записах A.tp.
- Клієнт: nameLine98, pfTour98, idnForm98, прапори img/flags (flag-icons, MIT); openPlayer тягне idn/cc/tp.

## 0.97.0 — 17.11.2026
- ui(): записані звуки sfx/ui/* (Kenney Interface Sounds, UI Audio, Music Jingles — CC0): win/lose, levelup, claim, yourturn, epic, caseopen, toggle/tab, error.
- 12 столів з фото власника (fleather … fcarpet), fmarble перефарбований у срібло.

## 0.96.1 — 17.11.2026
- hs-top знову flex-колонка з gap; arnhome з відступами й іконкою Phosphor; nbhint рядком; tdt.course без градієнта.

## 0.96.0 — 17.11.2026
- Аудит: тексти без «30 цілей», формат монет, навчання (без pz, без плиток), tdt.camp прихований на ПК, gscard під rkcard на телефоні, nbhint як картка, toast унизу, s2Show/shTabShow → «Добірка», ширші налаштування.
- pfDaily96: щоденний подарунок у профілі.
- Кейси: csfan — колекційні картки з кольором рідкості.

## 0.95.0 — 17.11.2026
- ACH2/A2: wins250, games500, mars20, streak10, comeback5, giant10, tour5, friend5, days30, case10, col50, zodiac12; med:laurel/bolt/star ('x').
- ACH_IC: Phosphor іконки досягнень; a2D_arena12/120.
- hsCols95: дві колонки на головній; showItemEl/shwCap: вітрина профілю; radD оновлено.

## 0.94.2 — 17.11.2026
- Кнопка ⇄ відкриває колесо/список станцій; одноразова підказка radHint.

## 0.94.1 — 17.11.2026
- RAD_ART: обкладинки станцій (Phosphor + градієнт), rgen_* жанри; колесо лише на ПК, на телефоні список; Jazz24 → Kiss FM.

## 0.94.0 — 17.11.2026
- Кейс zodiac (500): av:zc1–12 (c) + av:ze1–12 (e), генератор tools/gen_zodiac.py; caseAvs() — усі аватари з кейсів у виборі аватара (також somm).
- Медальйон (категорія med, 8 шт.): у рядку аватара третім полем av~frame~med, малюється в центрі половин (medPaint), магазин medHero.
- Столи й фони картки: nykyiv, nymoon, nypodil, nysnow, nygreen.
- Радіо: 8 живих станцій (HTTPS), колесо станцій (openRadWheel), select у налаштуваннях; CI radiocheck.
- Профіль: pffacts — смуга з розділювачами, іконки Phosphor.

## 0.93.0 — 17.11.2026
- fix93: «Сьогодні» і «Події» з однаковою сіткою (16px, іконка 28px, текст з 56px), заголовки всередині карток, без плиток під іконками; радіо — кнопка ▶/❚❚; на десктопі смужка сезону прихована (є рядок у Подіях).
- Вітрина: s2rw align start, завдання рядками; іконка подарунка Phosphor.
- Колекція: портрет у текстовій колонці замість напису «Зараз на вас».

## 0.92.0 — 16.11.2026
- Нова форма пунктів leaf (пелюстка з заокругленим кінчиком, SVG-маска) для всіх колишніх tri/slim дошок і класичної.
- Повернуто lane (заокруглені смуги) на cup, druzi, friends2–4, holo, midnight, modern, synth.
- Текстура волокон для дерев'яних дошок, медальйон у центрі половин (walnut, usta, tavla, classic).
- Нові дошки beech, leather, resin (каталог на сервері й у клієнті).

## 0.91.0 — 16.11.2026
- Звуки кубиків і ходу — записи Kenney «Casino Audio» (CC0), синтез лишився запасним.
- Дошки без форми пунктів (classic, cup, druzi, friends2–4, holo, midnight, modern, synth) отримали трикутники; фактура сукна на стандартній дошці; неонові світіння прибрано.
- Кубики: втиснуті крапки, грані за матеріалом, без SVG-фільтрів (також безпечніше для iOS).
- Шашки neon/lava/friends/holo без світіння.
- Підказка про пробіл більше не показується на телефонах (uk/ru).

## 0.90.0 — 16.11.2026
- Усі іконки замінено на Phosphor Icons (duotone, MIT): LICO, спрайт, ICO, нижнє меню, ігрове меню, дзвіник, замки, пошук, календар, гучність.

## 0.89.1 — 2026-11-16
- Portrait moods: emoSvg makes glad/upset variants of the flat portraits on the fly ('pt48@w'/'@l'); bosses and campaign characters flash a mood for 3.5 s on game events and keep it after the game.

## 0.89.0 — 2026-11-16
- Campaign chapter characters redrawn in the flat style (pt55–pt61, tools/gen_pt_camp.py); chapter prizes pt15/pt26/pt31 → pt55/pt58/pt61 (client + server); owned portraits untouched.

## 0.88.2 — 2026-11-16
- Arena bosses unified in the flat portrait style (pt48–pt54, tools/gen_pt_bosses.py).
- ~80 UI strings rewritten without explanatory dashes (uk/en, ru where present).
- Leagues and clubs code archived to tools/archive/leagues_clubs.js (stubs remain, flags off).
- Build: later-page CSS (shop, arena, achievements, rating, admin, tournament, cases) split into pages.css loaded after first paint (index 1.19 MB → 1.04 MB); verified by pixel diff of 23 screens.

## 0.88.1 — 2026-11-16
- Progressive reveal (nbApply/nbLocked; body.nb1/nb3/nb5; admin exempt): puzzle/gift/quests after 1 game, events/top after 3, arena/cases after 5; unlock hint under Play.
- Arena guest preview with all bosses; friendlier campaign sign-in line.

## 0.88.0 — 2026-11-16
- Read-call dedupe/cache for the game function (season ×6→1, arena ×2→1 at start).
- Self-hosted: Jost (fonts/jo-*), supabase-js 2.118.0 and lottie-web 5.12.2 (lib/), 45 Unsplash photos (img/u, fetched by .github/workflows/photos.yml); Google Fonts and jsdelivr no longer used by the main site.
- Phones held upright: --prow lengthens points (5.2→up to 7 cells), .half height follows.
- Icon-only buttons get aria-labels.

## 0.87.4 — 2026-11-16
- Radio pill: volume button with a popover slider synced with settings; drag ignores inputs.

## 0.87.3 — 2026-11-16
- Hookah clip played from a fetched blob (canvas can read it, white keyed out); centred mobile search layout.

## 0.87.2 — 2026-11-16
- Search hookah video drawn on a canvas with the edge-connected white keyed out; tournament registered block left-aligned.

## 0.87.1 — 2026-11-16
- unzipLottie inlines images/ from .lottie (account icon); lotSilver recolours gold/amber to silver in trophy/badge/winner/rank (no-yellow rule).

## 0.87.0 — 2026-11-16
- LottieFiles animations (Lottie Simple License, loaded on demand via LOT/lotInto/lotPop): trophy (tournament final win), winner (match/arena win), rank badge (tier up), winner badge (achievement claim), coffee (morning daily gift, Trend 26 case sheet), account icon + Telegram logo (guest sign-in card), astronaut (offline line, new 404.html), hookah smoker MP4 (opponent search).

## 0.86.1 — 2026-11-16
- .s2kind vertically centred with the rarity chip; 16px page edge on phones (home, shop, learn, achievements, arena).

## 0.86.0 — 2026-11-16
- Typography: Onest (self-hosted, OFL) replaces Playfair for brand and h1–h3; settings group labels quiet; case odds 11.5px.
- Weekly tournament covers tb/tc1–tc4 (tools/gen_tour_covers.py), picked by tourCover(at).
- Fixes: shop tabs on phones wrap to their own row; arena guest layout.

## 0.85.2 — 2026-11-16
- «Trend 26» case grows to 22 items: fx beans (roll), petals, latte (win); av:somm; ck/dice latte; vo sip/spoon (synth); 6 text phrases ch26*. Generated tables get shop thumbnails (TABLE_SW).

## 0.85.1 — 2026-11-16
- «Burgundy» set: board/ck/dice/table burg (tb/burg.webp generated), bundle 'burg' (client + server).

## 0.85.0 — 2026-11-16
- «Trend 26» collection (2026 palette: cloud white, chocolate, teal, plum, mahogany): shop boards cloud/choco, checkers cloud/choco, dice cloud/choco, table linen; case «trend» (board tealx/plum, ck tealx/plum, dice plum/tealx, table mahog, vo:froth).
- Portrait pack «cafe» pt42–pt46 (tools/gen_pt_cafe.py); tables generated by tools/gen_trend26_tables.py.
- Sound pack «cafe» (espresso, saucer, pour, doorbell, grinder) synthesized on device (syn85).

## 0.84.0 — 2026-11-16
- UI de-templating: purple/pink UI accents → sage #4fb393 (skins untouched); no uppercase eyebrows; Playfair Display (self-hosted, OFL, fonts/) for brand and titles.
- Shorter copy (bot picker, format, settings, find, cases, guest banner).
- Tournament: icon share/calendar buttons, plain info list, inline flow, scrollable tabs.
- Home: no empty form card for new players, no guest friends card, 3 nearby opponents; quiet in-game rules line; settings search hidden; gift dot coral.

## 0.83.3 — 2026-11-15
- iOS: used die no longer uses CSS filter (WebKit could skip painting it); dimmed with an overlay instead.

## 0.83.2 — 2026-11-15
- Tournament games show the match score (Bo3/Bo5) in the player panel.
- Quick-phrase row under the board removed (QR_OFF).

## 0.83.1 — 2026-11-15
- Tournament games against bot opponents are saved locally and resumed on re-entry or reload instead of restarting.

## 0.83.0 — 2026-11-15
- Exclusive weekend-tournament set (board, onyx/pearl checkers, dice, hall table tb/cup.webp), applied only in tournament games, never in the shop.
- Tournament FX and synthesized sounds: silver dust on roll, start gong, dice clack, low-time clock tick, hall ambience, applause on win.
- Signature synthesized sounds for all 12 arena bosses (bubbles, taunts, fight start).

## 0.82.6
- CL_ON=false: the Club tab, club bell item, club background load and ?club= invites are off in the UI; the server and data stay.

## 0.82.5
- Bell (bell57Items): tournament (signed up and starting within 36 h / sign-up open, once per event / live), season (achievements to claim, ends in ≤3 days, once), arena (active run with the next boss / free run, once a day), club prize, new friend requests (fans not seen yet). A 3-minute background feed refreshes arena, club, season and friends while the tab is visible.

## 0.82.4
- tb53: the turn banner moves under the board only for wait/info states; whenever it carries a button (Roll dice etc.) it stays centred on the board. Bigger button on phones.

## 0.82.3
- Dice: the board no longer rebuilds the dice when they have not changed (key on phase/dice/remaining/turn/rollId), so repeated renders during a roll do not restart the animation; each animated die drops its .roll class after the animation time, so a stalled CSS animation (iOS/Telegram) cannot leave a die invisible or mid-spin.

## 0.82.2
- Arena art from Vlad's picks: arena/sky.webp (his B&W mosque photo tinted to night navy), arena/stone.webp (his dark slate wall made seamless), arch masks win1–4/winb and roof.png cut from his arch vector set (Freepik/Magnific, credited on the page). Windows: .ww wrapper with a stone frame and dark glass masked to the arch; the generated city layer removed.

## 0.82.1
- Arena art generated in code (no third-party licences): arena/sky.webp (night gradient, clouds, moon), arena/city.webp (two-layer skyline with domes, minarets, lit windows), arena/stone.webp (seamless cut-stone masonry). Generators in tools/gen_arena_stone.py and tools/gen_arena_city.py.

## 0.82.0
- Arena redrawn: .tw2 stone tower (roof dome, crenellations, 12 floors .fl with arched .win windows — lit for the current boss, bars when locked, check when beaten), night sky with moon and an SVG city skyline; right column on ≥980px: run card (hearts, wins, best, progress) and the «you VS boss» card with rules and reward.
- LICO/lico(): one line-icon set. iconify(): a MutationObserver turns interface emoji (🏆🎁⚔️🔒📅🛡🎯🧩💎🏁🔍💡⚠️👥📻🎓🏅🥇🎲⚡❄🖼🧪🪨💨💬👑⏱🔥⭐🚩🔁✅❌▶) into those icons, skipping chat, bubbles, phrases and inputs.
- 58 caps-label rules switched to sentence case (rarity/new badges keep caps); the season bar and club badge lost the purple-pink gradient.
- LG_ON=false: leagues hidden in the UI (server untouched).

## 0.81.1
- Arena page ≥980px: two columns — tower left, sticky .arn-side right (status, .arnstats with progress, .arnnext with rules and Fight, final rewards, hall of fame); on phones the same blocks flow in one column via display:contents + order.
- Talking bosses: every ~4 s a .arnbub pops by a boss in view (chA_<boss>_h/a), clamped to the page, with arnBabble — a short per-boss triangle-wave babble that respects sound and voice mute. In arena games botSay uses chA_<boss>_h/a/w/l (chatty bazar/storm/sharp talk more); 48 lines × uk/en/ru.
- Confetti palette without amber; phone header: the profile button shows only the avatar ≤760px, brand smaller ≤380px and hidden ≤340px.

## 0.81.0
- Arena moved from a modal to a full page (#arnPg, like #campPg): sticky top bar with back, sticky run status, the tower with icon chips per boss (ARN_CH) instead of sentences, reward line coins + 🎁. Tapping a boss opens #arnSh with the rules spelled out row by row, rewards and «Fight» for the current boss (arnFight now opens that card). Mobile nav hidden on the page.

## 0.80.6
- .die.used: opacity .62 + grayscale/brightness instead of opacity .3, which on dark boards (Druzi neon) looked like the second die was missing.

## 0.80.5
- The «offline» chip is shown only to a participant (mySlot) about a real user id; spectators of a broadcast and tournament-bot seats no longer get it.

## 0.80.4
- Bot picker: sticky «Play» button; descriptions hidden when the window is under 600px tall.

## 0.80.3
- Portal: t('login') reads «Sign in with CrazyGames» (cg73B) on CrazyGames.

## 0.80.2
- openProfile crashed in achRwEl for the arena achievements (arena12/arena120 have an empty reward): now shown as a title reward; achList calls are guarded. The client tournament reminder (ntfTourHB) had a hard-coded 18:00; it now formats the real start from nextSat().

## 0.80.1
- The turn banner showed «No moves» during the undo hold after every full move; it now stays hidden while _hold is set.

## 0.80.0
- CrazyGames resubmission pass. Brand «Nardy Masters» everywhere (brandName, titles, manifest). Game-first start: a new player (site and portal) goes straight into a game with bot Marta; ob40 asks nothing; a direction-neutral goal tip comes first. Portal: guideSeen no longer blocks the first game, no own «Log in» label (Guest → CrazyGames account), invite/referral/tournament/club/friend-link share hidden or turned into a hint (game invites use the CrazyGames invite link). Board point numbers, tray counts and seat lines are at least 11px. «N bots waiting» removed. Admin stats: a CrazyGames platform (plat 'cg').

## 0.79.1
- A MutationObserver turns every 🪙 text (the emoji is silver on most phones) into the gold coin icon everywhere; the boss tower for the arena.

## 0.79.0
- Arena: 12 bosses (server table ARN), 3 lives, 500 coins / free weekly run; obstacles in the engine (st.blk: points closed for the player's colour, wind), the bot's one re-roll, the player's double = a lost turn (rules.dbl 'skip'), no doubles (dbl 'none'), boss moves first, fog / mirror / no-undo on the client. Rewards in rate(): coins + a first-time item per boss, 12 wins and 12–0 sets, titles arena12 / arena120, hall of fame (srv/arena/hall.json). 15 arena-only items.

## 0.78.0
- Clubs: server action 'club' (mine/list/peek/create/join/leave/kick/say/claim), files srv/club/<id>.json + club/index.json, A.club. Weekly club tournament from rated games (clAdd next to lgAdd), prizes 300/200/100 collected by the members, chat (60 last, 2.5 s rate limit), invite link ?club=<id>. Ratings page: new «Club» tab.

## 0.77.0
- Friends 2.0: personal friend link (?fr=<id>; peek + mutual add via friends op link), «Want to be friends» (fans: profiles whose ach.friends contains you), live status of online friends from presence (playing / searching / free), the call button does not invite a friend who is mid-game.

## 0.76.3
- League table: the points cell used the class .pt, which is the board point class (width: var(--cs); height: 100%) — renamed to .lpt; the numbers no longer overflow the row on desktop.

## 0.76.2 (plan item 0.74 — rating seasons)
- Monthly rating seasons (Kyiv calendar month): A.ss tracks games, wins, streak, mars and the best calibrated rating; ≥10 rated games for a reward by the best rank (150…4000 coins) plus a season badge (A.sbad). Five season achievements with coins. Server action 'season' (state, top 50, op end/ach). Home card, events row, season page, end-of-season modal. No rating reset.

## 0.76.1
- UI audit fixes: bought frames listed in Collection → Frame (wear/remove), a bought frame hides the rank frame ring (no double ring); compact tournament tabs on phones; calendar button full row.

## 0.76.0
- Bots: format picker in the bot sheet — 1 game / to 3 / to 5 / to 7 (server bot games, signed-in) and Blitz (10 s a move, 3 timeouts = loss; also for guests on the device). Server: create accepts args.fmt for bots (rules + unrated), 'next' keeps bot settings, bot_step applies the player's timeout.

## 0.75.0
- Tournaments 2.0: History tab (server action tour_hist: last 10 finished events, top 3 and every real player's place, cached 10 min), «Your path» progress strip, «Add to calendar» (.ics with a 15-minute alarm for both days). 0.74 (seasons) comes next.

## 0.73.4
- Radio player is draggable on screens ≥700px (position saved as a fraction of the viewport; double-click resets).

## 0.73.3
- Tables Velvet, Teahouse, City lights, Rooftop now use photos Vlad sent (tb/*.webp, small swatches tb/*_s.webp).

## 0.73.2
- Radio: a second station, Nikow (6 tracks, used with the artist's permission, re-encoded to 128 kbps), switch with ⇄ in the player or in Settings.

## 0.73.1
- Avatar frames (new shop category): Silver, Pearl, Ornament, Aurora, Crown; shared with others as «avatar~frame» in the avatar key.
- Table backgrounds are back in the game; six new procedural tables (Kilim, Zellige, Velvet, Teahouse, City lights, Rooftop).
- Four shop boards: Linen, Pistachio, Cobalt, Sultan. East portrait pack (pt37–pt41). Sets Iznik and Sultan.

## 0.73.0
- Big content drop 3: the East case — Tavla and Workshop boards, Inlay/Pomegranate/Lapis checkers, Old bone and Izmir tile dice, Flying carpet and Mosaic win shows, Pomegranate seeds roll effect, saz and darbuka chat sounds (synthesized on the device).
- East phrase pack (6 phrases, 300 coins).
- Pasha's guide step g42 about the new case.

## 0.72.11
- Portal mode: the hookah phrase is hidden from the chat, quick replies and the phrase book.

## 0.72.10 — 13.11.2026
- Privacy policy page `/privacy/` (English + Ukrainian) and a link in Settings → Help.
- CrazyGames `disableChat`: the phrase wheel and the opponent's chat bubbles are off when the player disabled chat on CrazyGames.

## 0.72.9 — 13.11.2026
- Fix: 0.72.6 declared `b64u` twice in the game server, so the server failed to start for ~14 minutes (13:21–13:35); the JWT decoder is now `b64d`. Checked with a redeclaration scan before deploy from now on.
- Fair dice in the profile is compact: three stat chips (rolls, doubles vs 16.7%, pips per roll vs 8.17) and a small 1–6 bar strip in one row; “How are the dice rolled?” is a link in the header.
- `tools/check_server.js` catches syntax errors and double declarations in the game server.
- CrazyGames preview checked: load 2.2 s, instant multiplayer opens a friend table, `gameplayStart`, `inviteLink`, `updateRoom` detected.

## 0.72.8 — 13.11.2026
- Portal guests get an anonymous guest account automatically (name “Player1234”), so online play, friend tables and instant multiplayer work without any sign-in.

## 0.72.7 — 13.11.2026
- CrazyGames multiplayer on the current SDK API: `updateRoom` (joinable while a friend table waits, closed once both sit), `leftRoom`, `addJoinRoomListener`, `inviteParams` on start; the deprecated invite button calls are gone.

## 0.72.6 — 13.11.2026
- CrazyGames accounts: a player signed in on CrazyGames is signed in automatically. The SDK token is verified on the server (RS256 with CrazyGames' public key, expiry, optional `CG_GAME_ID`), one account per CrazyGames user (`cg-<id>@crazygames.invalid`, `ach.cg`). The auth listener switches a guest who signs in during play; the guest window has a secondary “Sign in with CrazyGames” button; no sign-out or Telegram link inside the portal.

## 0.72.5 — 13.11.2026
- CrazyGames multiplayer: friend links are CrazyGames invite links (`inviteLink`), the invite button shows while a friend table waits (`showInviteButton`/`hideInviteButton`), an invite opens the friend's table (`getInviteParam('roomId')`), instant multiplayer opens a new table; muting from the CrazyGames page (`settings.muteAudio`) turns the sound off.

## 0.72.4 — 13.11.2026
- Portal: players stay guests (no nickname/password or Telegram sign-in inside a portal, per CrazyGames rules for games without account integration); the profile shows a guest note, sign-in prompts are hidden.

## 0.72.3 — 13.11.2026
- Portal-safe mode (PEGI 12) inside game portals only: no alcohol / hookah items in the shop (`P75_HIDE`), the Hookah and Show cases and the hookah / bar / 3 kenta phrase packs are hidden, no radio, no voice chat; “Pop the bubbly!” becomes “Party popper!”, the course is called “Evenings with Vlad and Pasha”. The site itself is unchanged.

## 0.72.2 — 13.11.2026
- UI: quest rows on the home screen, in the shop and in rewards are separate cards with padding, wrapping names, the bar and count on one line and the reward as a pill.
- Home (desktop): “Online near you” renders up to 9 and shows as many as fit the height of its row (`near75Fit`, re-run after loading and on resize); phones keep 5.
- Google Search Console verification (meta tag + file).

## 0.72.1 — 13.11.2026
- Self-drawn SVG art for the Show case (stage, spotlights, bulbs) and the Winter case (night, moon, garland, pines, snow); the Winter card shows its item fan.
- Per-case sounds (`cs75*`): hover, opening, reel tick and reveal differ for Show / Winter / Phrases; new `syn66` kinds tick, tick2, bells.
- Inline SVG backgrounds are now base64 data URIs.

## 0.72.0 — 13.11.2026
- Portal mode (`PORTAL`): from `?portal=…`, a build-time `window.__PORTAL`, or the referrer (CrazyGames / Poki / GameDistribution). In a portal: no service worker, no install prompts, Pasha's tour skipped.
- CrazyGames SDK v3: `init`, `gameplayStart/Stop` follow the game phase, `happytime` on a win, the language from `systemInfo.countryCode` (only when the player never chose one), the portal username as a guest nickname.
- `tools/portal_zip.py` builds `dist/nardy-crazygames.zip` (the site files with `window.__PORTAL='crazygames'`) for upload — waits for Vlad's CrazyGames developer account.

## 0.71.0 — 13.11.2026
- Weekly leagues switched back on (site and server): groups of 30 (`LG_N`), 5 up / 5 down, prizes for places 1–5, the League tab and the home line.
- Pasha's tour: g41.

## 0.70.0 — 13.11.2026
- Block a player (the in-game “…” menu): stored on the device and on the profile (`ach.blk`); presence carries the list and matchmaking pairs greedily in the same order on every client, skipping blocked pairs; their chat phrases are ignored and voice chat is refused. The list with unblock is in Settings → Account.
- Report a player: reason + note (+ block), server action `report` → `srv/reports.json` (last 400, 10 a day per player); the admin panel has a Reports tab grouped by player.
- Offensive nicknames: a client check and a database trigger (`supabase/run/v10_nick.sql`).
- Pasha's tour: g40.

## 0.69.0 — 13.11.2026
- Replay: share a moment — a 1080×1350 picture of the current turn (board, players, the coach's verdict and the better move when analysed, a call to play) and a short video (the last 6 turns, MediaRecorder mp4/webm from a canvas).
- Web Share with files on phones, a download elsewhere; no video recorder → falls back to the picture.
- Pasha's tour: g39.

## 0.68.0 — 13.11.2026
- Game analysis in the replay viewer: every turn is re-searched with the strongest bot's evaluator (all distinct end positions of the turn), loss = best − played.
- Verdicts: ≤1.5 fine, ≤4 inaccuracy, ≤9 mistake, more — blunder; accuracy = mean of 100·e^(−loss/5) over non-forced turns (a random player ≈ 45–55%, the best bot 100%).
- Accuracy cards for both players, counts, jump chips to mistakes, the better move in the player's own point numbers. Runs in the browser in small slices.
- Pasha's tour: g38.

## 0.67.0 — 13.11.2026
- Fair dice: an explanation sheet (server rolls online, cryptographic generator, bots don't see rolls) from the profile and Settings → Help.
- Server keeps `ach.dst` per player: rolls, doubles, number frequencies, pips — from each finished game's history. Shown in the profile as a 1–6 bar chart against 1/6.
- The browser's own die (bot practice, local games) now uses `crypto.getRandomValues` with rejection sampling.
- Pasha's tour: g37.

## 0.66.0 — 13.11.2026 🎁
- Big content drop: the Winter case (350): boards Snowfall (e) and Garland (l, twinkling lights), checkers Snowballs (r), Baubles (e), Gingerbread (e), dice Ice (r) and Candy cane (e).
- Full-screen win shows: Gift rain (l) and Sled ride (e); roll effect Snow burst (r). Fluent Emoji 3D assets (MIT): `fx/gift|sled|snowman|flake.webp`, gift and sled hue-rotated (no yellow).
- Chat sounds made on the device (`syn66`): Jingle bells (e), Pop the bubbly! (r).
- Pasha's tour: g36.

## 0.65.0 — 13.11.2026
- Evening prime time 21:00–22:00 Kyiv (shown in local time): full games pay coins ×2 (`gc.hh`), and each counts for the arena (`ach.ar`: win 3, mars 4, loss 1).
- Server action `arena`: the evening table (top 20 + your place) and `claim` — top 3 get 500/300/200, 3+ games +100, once per evening (claimable until the next prime time).
- Home «Today» tile with countdown / live points / prize, the arena sheet, a bell item for an unclaimed prize; the 19:00 reminder mentions prime time and now has Russian text; push language can be `ru`.
- Pasha's tour: g35. Test flag: `nardy_primeTest`.

## 0.64.0 — 13.11.2026
- Static pages for search engines (`tools/seo.py`): “long nardy online”, rules (+ terms, FAQ with FAQPage JSON-LD) and the daily puzzle in uk / ru / en / ka / hy — 15 pages with hreflang, canonical, Open Graph; `sitemap.xml`, `robots.txt`.
- `?lang=uk|ru|en` sets the site language (used by the pages' buttons).
- Settings → Help → Rules page (follows the site language). Pasha's tour: g34.
- Georgian and Armenian UI translation moved later; for now those pages lead into the English/Russian site.

## 0.63.0 — 13.11.2026
- Russian language (2385 strings): `src/ru.json` → `ru.js`, loaded only for Russian; missing keys fall back to Ukrainian.
- Browser language ru/be/kk/ky opens Russian by default; new Telegram users with a Russian client get Russian.
- Locale helper `LOC()` for dates/times; the Telegram login widget follows the language; «What's new» shows `ru` entries (falls back to English).
- Pasha's tour: step g33.

## 0.62.0 — 13.11.2026
- App manifest for installing / Google Play: id, dark splash and theme (#0d0e11), categories, launch handler, shortcuts (Play a bot `?go=bot`, Daily puzzle `?go=pz`, Daily gift `?gift=1`), four screenshots (`/shots/*.webp`, narrow + wide).
- The browser/window colour follows the site background.
- Landscape phones: Pasha's tip moves to the side panel during a game.
- The Android (TWA) build itself waits for the Google Play account.

## 0.61.0 — 13.11.2026
- Evening reminder at 19:00 Kyiv, once a day, to players with a live streak (≥2) whose gift is not claimed: by the Telegram bot (button opens the gift) or web push. `push-tick` workflow runs at 17:03/17:33 UTC; the server keeps `rem_sent.json`.
- Off/on: the bot's /stop and /remind, or the «Evening reminder» switch in Settings (server action `rem`, `ach.noRem`).
- Telegram: haptics through `Telegram.WebApp.HapticFeedback`; an «Add to home screen» card after the 3rd visit (`addToHomeScreen`, skipped if already added); `#gift` / `?gift=1` opens the daily gift.
- The Telegram Mini App itself (bot, sign-in, invites) was already live from earlier versions.

## 0.60.0 — 13.11.2026
- Bring a friend: besides the sign-up rewards (300 / 200), when the invited friend finishes 5 games both get +300 (×2 in December) — paid by the server in `rate()` (`ach.ref5`, inviter `refAct`, `refGot`); a «Bring a friend» card on the Friends tab; the bell tells the inviter.
- Share a game: a 1080×1080 picture (result, score, avatars, mars, site link with the invite) from the summary — native share with the file, Telegram share, or download + copied text.

## 0.59.0 — 13.11.2026 — 🎁 big content drop 1
- New case «Show» (300): six chat sounds synthesised on the device (Zap, Boing, Drumroll, Wow, Siren, Ta-da!) and two big full-screen win shows.
- «Hookah master» (legendary): a giant hookah drawn in SVG rises over a dimmed screen, coals glow, smoke rings and the Fibonacci cloud drift up.
- «Nardy taxi» (epic): a taxi (Microsoft Fluent Emoji 3D, MIT, recoloured violet) drives in, honks, and dice and checkers fly out.
- Three new sets (−20%): «Mint morning», «Ruby evening», «Lavender dream».
- Phrase pack «Songs of 3 кента» (titles of Vlad's band's tracks).
- Pasha's tour: shop step. (Radio, planned for this drop, shipped early in 0.54.)

## 0.58.0 — 13.11.2026
- «With a bot» opens a picker: Marta (easy), Ostap (medium), Taras (strong), Hryts (master) with a line about each; the winter guest Snowman (December–14 January) plays on the «Іней» board.
- Practice (default on): no rating change (server `st.unrated` from `create` arg `pr`); the «Coach's hint» button highlights the best first move (blue — from, pink — to), computed with zero noise.
- Content: Snowman bot persona with its own SVG avatar and table.
- Onboarding still starts a game at once; Pasha's tour: picker step.

## 0.57.0 — 13.11.2026
- Player level 1–50 (XP: games ×10, wins ×15, achievements ×40, puzzles ×8, chapters ×30, course ×20, best daily streak ×10; step 100+20·(L−1)); level card on the achievements page; prizes every 5 levels (level × 20 coins) via server action `lvl`.
- Quests of the week: 3 per Kyiv week (distinct kinds), up to +500, one swap a day (`rewards` ops `wquest`, `wrr`); winter header in December.
- Titles: any collected achievement can be the title under the nickname (server action `title`, `ach.tt`); shown in game strips to opponents (`st.tts`, kept on rematch).
- The bell in the header: daily gift, finished daily/weekly quests, ready achievements, level prizes, new version; on phones the Learn icon leaves the header (it is in the bottom bar).
- Pasha's tour: bell step.

## 0.56.0 — 12.11.2026
- Challenge of the day: a 4th, harder daily task with a bigger prize (c_mars 200, c_human2 150, c_win3 150, c_game6 120), picked per Kyiv day on the server, never the same kind as the regular quests; highlighted in every quest list.
- Daily gift: day 7 is now 300 coins; «freeze» — one missed day a week keeps the streak (server `dfz`); the best streak is kept (`dmax`).
- Content: achievement «Hoarfrost week» (7 days in a row) gives the new winter board «Іней» (icy lanes with frost specks).
- Desktop: the footer is gone; «How to play», «Ranks» and the credit moved into «Events».
- Pasha's tour: challenge/streak step.

## 0.55.0 — 12.11.2026
- Home: «While you were away…» card (shown once a visit after 6+ hours): new puzzle, ready gift, new version, tournament, radio.
- Desktop right column: «Events» block — tournament, Nardy radio on/off, what's new.
- Rank card shows «N to <next rank>» on phones too.
- «With a friend» is active for guests and explains that signing in is needed.
- +200 coins once for every registered account (server flag `g200`); the guest summary says so.
- New Year countdown tile in «Today» from 1 December to 7 January (Kyiv); new «tree» line icon.
- Pasha's tour: New Year tile step.

## 0.54.0 — 12.11.2026
- Nardy radio: six tracks by «3 кента» (Кальян в друзях, Дві по п’ятдесят, Дим не йде, Густий туман, Торт, Вдих-Вдих), loudness-matched, 128 kbps, streamed only when turned on. Settings toggle + volume, a mini player (cover, next, pause, off), «…» menu items at the table; ducks under voice phrases; resumes on the first tap after a reload.
- After an online/ghost game: «New opponent» button starts a new search.
- Search screen: rotating nardy tips.
- Winter: light snow on the home screen from 1 December to 14 January (Kyiv), with a settings toggle.
- Admin: real online — now, today's peak and time, 7-day peak chart, by-hour chart (one lobby client reports every 5 minutes to the new `online_log` table); economy — cases opened, items owned, coins-in-hand buckets.
- Pasha's tour: radio step.

## 0.53.0 — 12.11.2026
- Phone table: the «your turn» panel and the dice button move under the board when there is room, so nothing covers the checkers; the button is full-width for the thumb.
- The opening roll happens by itself in games with a bot and online.
- After a game «+N coins» shows once (in the summary), not as an extra toast.
- Pages slide in softly; a light buzz on tab taps (respects «calm» and reduced motion).
- Content: two new self-made effects in the «Night city» case — «Starfall» (win, rare-epic) and «Lightning» (roll).
- Pasha's tour: step about the new table layout.

## 0.52.1 — 12.11.2026
- «Today» tiles: the icon and the arrow are centred vertically (they sat at the top of taller tiles such as the tournament).

## 0.52.0 — 12.11.2026
- Reconnect: when the live game channel fails, a quiet line «reconnecting…» shows and the channel is reopened with growing pauses (2 s → 30 s), each time re-reading the game; on success the line goes and «Back in the game» shows.
- The game is re-read at once when the network returns (`online`) or the page becomes visible again (phone back from the background), and every 15 s during an online game as a safety net against missed moves.
- Fix: the 0.51 tap-area rule replaced the toggles' knob (it is their ::after) and the switches in Settings looked broken — fixed; now a tap anywhere on a settings row switches its toggle. The other enlarged hit areas use ::before.
- Resume after closing: the online game you are in is kept on the device (cleared when it ends or you leave); opening the site again without a link shows «You have an unfinished game · Back to the game» (checked on the server: still running, you are a player, under 6 h old); × forgets it.

## 0.51.0 — 12.11.2026
- Readability: captions under 12 px raised (tab bar 11 → 12, chips and badges 11–11.5 → 12), small descriptions 12–12.5 → 13 (Today tiles, rank card, achievements, Learn cards, phone table strip, online line).
- Tap targets: toggles, the coin pill, footer links and the shop back button get an invisible 40 px+ hit area; settings buttons, shop tabs and the settings menu at least 40 px tall.
- Settings → «Large text»: built once from the site's own CSS (every px font-size × 1.15 under body.bigfont, media queries kept, the board and avatars untouched); in «Reset settings».
- Line icons (one stroke set; the puzzle piece from Lucide, ISC licence) instead of emoji in Today tiles, Learn cards and empty/error states.
- Content: «Contrast» board (200) and checkers (300) — black/white, high contrast. Pasha's tour: a step about large text.

## 0.50.0 — 12.11.2026
- Traffic sources: an early head script reads the source once per device (?src=, utm_source + utm_campaign, Telegram start_param `src_…`, friend/invite links, else the referring site mapped to google/telegram/facebook/instagram/threads/tiktok/reddit/x/youtube/crazygames, else «direct»), keeps it in localStorage and removes the marks from the address (so the newcomer steps are not skipped by a ?src link). Sent once to the server for any player with a profile, guests included (`src` action, never overwritten).
- Admin → Stats: «Where new players come from (30 days)» — per source: new players (with an account), played a game, back the next day, back within 7 days (with how many were old enough); «Links for posts» — ready ?src= links (Telegram chats, Threads, Facebook, TikTok, Instagram, QR) with Copy, plus a custom mark.

## 0.49.0 — 12.11.2026
- Speed: Google font no longer blocks the first paint (variable Jost 300–800, one file per alphabet, loaded non-blocking); preconnect to jsDelivr and Supabase.
- The page gets the network first: avatars (av.js) and item skins (skins.css) start after the page itself instead of competing with it (slow 4G, 4× slower CPU: home ready 2.2 s → 1.9 s).
- Tried moving rare screens' CSS to the late stylesheet — it changed the cascade (shop layout on phones), so it was rolled back.
- Portraits (pt.js) load 3.5 s after the page has loaded, or at once when a portrait is needed.
- Service worker cache: versioned files (?v=), sounds, effects, fonts and fixed-version libraries come from the cache; the page is network-first (cache only when offline or >4 s). Hashed files get a one-year immutable cache header.
- Content: phrase pack «Between friends» (6 phrases, 300 coins, client + server). Pasha's tour: a step about achievements.

## 0.48.0 — 12.11.2026
- Achievements 2.0 (plan item 0.63 brought forward): 30 goals in 6 groups — game (wins 1/10/50/100, games 50/200, mars 1/5, streaks 3/5, comeback, beat +300), ranks (Regular, rank 4), learning (lesson, whole course, daily puzzle, 7-day puzzle streak), campaign (1/4/8 chapters), contests & friends (a tournament, top 3, first friend, 7 visit days, a phrase online), collection (first item, a case, 20 items, a replay).
- Rewards: coins 50–500 or 9 achievement-only things (not sold, not in cases): boards Triumph, Yard; checkers Veteran, Champion; dice Laurel, Scholar; voice phrases Gong, Harp, Bell (synthesised on the device, in Collection → Phrases → «For achievements»).
- Server action `ach`: `claim` re-checks the goal against the profile (counters, peak, tut, stc, pz, camp, tp, friends, days, owned, cases) before paying, once per goal (`ach2`); `flag` stores the two goals only the site sees (chat, replay) — those pay coins only. Puzzle: the server now keeps the solved count and best streak.
- Guests: the same list with local progress and local coins/items.
- UI: profile tab «Achievements» and a page from «Learn» — progress ring, «Take all», cards with progress bar, reward chip, «Take» / ✓; one hint per newly done goal and a purple dot on the Profile tab.

## 0.47.1 — 12.11.2026
- Shop showcase: «New» shows at most 4 items (ones you do not own first, one per kind where possible); the link reads «All new (11) →» and opens the shop with the «New» filter.

## 0.47.0 — 12.11.2026
- One set of states: `skel(n)` shimmering placeholder rows (still with «fewer animations»), `emptyEl` (icon, title, text, one action), `errEl` («Something went wrong» + «Try again»).
- Loading: leaderboard, rank page (rating / tournaments), league — skeleton rows instead of «Loading…».
- Empty: leaderboard (Play), friends (Invite friends), my games in the profile (Play), shop filter (Show everything), move history.
- Error: leaderboard load failure with «Try again».
- Offline: a line at the bottom («No connection — games with the bot and on one device still work»), a toast when the connection is back.

## 0.46.0 — 12.11.2026
- Profile (signed-in) in three tabs under the player card, sticky while scrolling: Overview (showcase, campaign, fun numbers, looks, invite friends / nick for guests), Games (form, activity, recent games; count on the tab), Achievements (n / total on the tab). The last tab is remembered; switching keeps the tab bar in view. The player card on the left and the footer (sign out / close) stay as they were.

## 0.45.0 — 12.11.2026
- Settings search (sticky field at the top): filters rows by their label and description, a section title match shows the whole section, «nothing found» note, × and Esc clear; the section menu dims while searching.
- «Reset settings» (Help section) with a confirm window: odds on, auto-roll off, undo hold on, sound / campaign sounds / hookah bubbles / vibration on, dark theme on, fewer animations as the system asks, board not flipped. Items, coins, rating, language and notifications are not touched; the toast says how many switches went back.
- Descriptions added to «Dark theme» and «Language» — every switch now has one.

## 0.44.0 — 12.11.2026
- 11 new shop items (client + server prices by rarity): boards mint (c), slate (r), rosewood (r), lavender (e); checkers ruby (r), copper (r), obsidian (e), opal (e); dice sapphire (r), jade (r), pearl (e). All CSS, no outside images; no gold/amber.
- Shop: «New» filter (in categories that have new items), a purple dot in the category menu while something new is not yours, «New» badge on store cards; the hero follows the filter (first item of the filtered list).
- Test drive: «Play the bot with it» on items you do not own — the look goes on for one bot game and comes off when you leave the table (nothing saved or bought).
- Phones: smaller try-on board in the hero, filter row wraps.
- Already in place from earlier versions (0.44 audit items): one card template, owned/not-owned filter, try-on on a real board.

## 0.43.0 — 12.11.2026
- Resign visible: phones — a flag button in the top strip next to «…»; desktop — the flag button gets the «Resign» label (icon only on landscape phones). Too early (before move 10) → a toast with the reason and moves left instead of a dead button; the «…» menu item does the same.
- Turn clock: the next player's time starts 3 s after the turn passes (server and client), so the opponent's move animation is not eaten from your time; the ring never shows more than the full time.
- The seconds counter on the board banner shows only on your own turn.
- Draw offer: not added — long nardy has no draws by the rules, and a draw would change rating, matches and tournaments; left for a decision.

## 0.42.0 — 12.11.2026
- Game summary (win window rebuilt, its buttons keep their logic): hero with both avatars (winner ringed green), result and big score coloured by win/loss; the game in numbers (your turns, doubles, game time, borne off); a chart of your winning chances through the game (lowest/highest marked); coins for the game (caught from the coin reward, also when the server pays later) next to the rating change; Rematch / Next as the main buttons, Review · Replay · Close as a row below.
- Phones: the summary is a bottom sheet.

## 0.41.0 — 12.11.2026
- Phone table (portrait ≤600 px, body.pg41): no site header; the opponent's card moves into a strip above the board (#gTop) with a «…» button; your card and the dice controls stay below; the board takes the whole width (checker size up to (width−10)/12.95, ~+7%) and is centred in the free height; nothing scrolls.
- «…» menu (bottom sheet): link, voice chat, opponent sound, emoji (online only where they apply), move history and rules (in a sheet), Resign, Leave the table — each calls the existing button, so the logic is unchanged.
- Odds bar, history and rules blocks hidden on the phone table; the phrase wheel moves to the top right; the tab bar is hidden in a game.
- Desktop, tablets and landscape phones unchanged; rotating/resizing moves the card back.

## 0.40.0 — 12.11.2026
- First visit in 3 steps (store `ob40`: q · tut · game · done): 1) «Do you know the rules?» — Yes → a game with the bot, No → the interactive lesson; 2) after the lesson — «Now a real game» with the bot; 3) after the first game — «Keep your progress» (create an account / later → Pasha's tour).
- New guests no longer get the sign-in popup at load, and Pasha's tour waits until the onboarding is over; «Skip» ends both.
- Only for guests who have not played, finished the lesson or seen the tour; signed-in players and Telegram skip it; invite links are never interrupted.

## 0.39.1 — 12.11.2026
- Pasha's tour: the «other ways to play» step works on phones again (it looked at the hidden desktop chips).

## 0.39.0 — 12.11.2026
- Phone tab bar: Play · Learn · Shop · Friends · Profile (Tournament and Rating tabs replaced). The bar stays visible on the shop, the friends/rating page, the Learn page and the profile, marks the current tab, and switching closes the other page.
- New «Learn» page (#learnPg): the campaign as the big card (current chapter, progress, Play), the course with Vlad and Pasha, the daily puzzle, How to play, Rules and ranks, Pasha's tour. Desktop: a book button in the header; Esc closes.
- Friends tab opens the rank page on «Friends» (Rating / League / Tournaments tabs are there).
- Pasha's tour: new step for «Learn», tab-bar text updated.

## 0.38.0 — 12.11.2026
- New home page: one big «Play» (quick game vs an opponent of your level, falls back to a bot) with three chips under it — Vs bot / Friend (lobby) / Local; the separate bot, lobby and local cards are gone.
- «Today»: a heading and exactly three tiles — puzzle, gift and a third one: the tournament on its weekend (the big banner left the home page; it lives in the Tournament tab), otherwise the campaign / course / friends.
- Open lobbies show only when there are some; the top-3 card and the leaderboard button left the phone home (Rating tab).
- Desktop hero: the same big «Play» + chips.
- Phrases case: new epic voice phrase «Ho-ho-ho!» (Freesound CC0).

## 0.37.2 — 12.11.2026
- Collection → Phrases: the chat wheel (10 slots, tap to take off) and every phrase grouped by Basic / each pack / the case; tap to put on or take off, ▶ to listen; locked ones lead to the shop or the case.
- «What's inside» of the Phrases case: ▶ on every voice phrase, bubbles no longer cut off.

## 0.37.1 — 12.11.2026
- Cases open to everyone (client and server gates removed).
- Phrases: shop category with 3 text packs (Yard, Manners, Hookah lounge — 300/300/400) and 2 voice packs (Bar, Show — 1000 each; listen before buying); bought phrases go onto the chat wheel.
- New «Phrases» case (250): 7 text phrases and 6 voice phrases not sold in packs; legendary «Champion!» and fanfare.
- Fix: phrases in online games arrived as 👋 (the filter compared 4 characters to «ch»).

## 0.37.0 — 12.11.2026
- Avatar collection regrouped: filter chips (All / Mine / Story / From cases / Basic / Packs), a card per group with owned count, each portrait pack its own group with a «Pack · price» button.
- Phone pass: shop tabs scroll and keep the active one in view; deal-of-the-day board no longer collapses; neon sign fits narrow screens; avatars 5 per row.

## 0.36.3 — 12.11.2026
- Case cards: buttons aligned at the bottom; Night city hover is a soft blip instead of the neon buzz.

## 0.36.2 — 12.11.2026
- Fix: with a photo table the home page cards were painted under the table photo (positioned ::before over static cards) — home stage now sits above it, photo dimmed.
- Fix: card-background preview name used the campaign class .cpn (absolute, glass) and covered the rank — renamed .cdpn.
- Night city case: dice Skyscraper, Disco ball (legendary), Metro; avatar «DJ» (Notionists CC0 n9 + neon headphones, glasses, skyline); win effect «Neon sign» with buzz and hum; vinyl scratch when the DJ drops.
- Hookah case: dice «Hookah coals» and «Mint ice».
- Hookah bubbles while moving on the Fibonacci board (setting «Бульбашки кальяну»).
- Campaign page shows the current exclusive table and when the next one comes.

## 0.36.1 — 12.11.2026
- Hookah case rebuilt around the hookah: board «Fibonacci hookah» (golden-ratio spiral), checkers Fibonacci, Forest mix, Double apple, Glowing coals; Druzi menu nods — Aperol Spritz and Mojito lemonade checkers; avatar «Hookah master» (from Notionists CC0 n4: fez, hose, smoke); win effect «Fibonacci cloud».
- Night city case: win effect «Lanterns».
- New synthesized sounds: hookah bubbling, neon buzz, lantern chime. Cases still admin/testers only.

## 0.36.0 — 12.11.2026
- Campaign chapters are played at their own tables (Unsplash photos): bench in the snow, autumn park, café, «The Cloud», dining car, tavern candle, basement, black marble, red curtain.
- These tables are not won in the campaign: the showcase sells one of them as an exclusive for 3 days (900 coins), then the next (server checks the window).
- Cases: photo backgrounds instead of gradients; synthesized sounds (whoosh, swell, stop thud, shimmer, legendary fanfare, hover blip), the reel marker pulses on each tick.

## 0.35.2 — 12.11.2026
- Cases (admin & testers only): «What's inside» sheet rebuilt — header, odds bar, rarity sections with uniform tiles; sounds for opening, reel ticks, every rarity and refunds.
- Case-only prizes: boards Stained glass, Azulejo, Synthwave, Hologram; checkers Lava, Galaxy, Holo, Stained glass; win effects «Mega Aperol 3 L» (the original beta Lottie) and «Delivery» (scooter throwing food).

## 0.35.1 — 12.11.2026
- Cases hidden from players while they are being reworked: the tab shows only for the admin and testers, the server op refuses others.

## 0.35.0 — 12.11.2026
- Showcase: «Set of the week» hero first (from the beta's showcase): one of the sets in weekly rotation, the things it includes as chips (owned ones crossed out), «Buy the set · price», «Try on», «separately … · you save …», time left; the deal of the day follows, a bit smaller.
- Cases (a new shop tab): «Hookah bar» and «Night city», 350 coins. Server op `case`: rarity rolled (c 55 / r 30 / e 12 / l 3 %, normalised to the tiers present), then a thing of that rarity you do not own yet; if none — a fixed refund (60 / 120 / 300 / 700); every 10th case without an epic gives an epic or legendary (`ach.cpity`). The page shows the odds, «What's inside» by rarity with refunds, the pity progress and how much of the case you own. Opening: a reel that slows down on the prize, then the prize card (wear in collection / again / close); reduced motion skips the reel.

## 0.34.4 — 12.11.2026
- Hooded avatars (vladM, mask) redrawn in tools/avgen.js: a symmetric cowl centred on the face (the face of the base drawing sits right of the head's middle), the ear covered, no straight hanging rim.

## 0.34.3 — 12.11.2026
- The beta is closed: the footer link is gone and /beta/* redirects to the main site (vercel.json, temporary redirect; the files stay in the repo).

## 0.34.2 — 12.11.2026
- Take back the last move: when a move would end your turn, it is held for 2.6 s with a bar «Move done · Undo · Done» (and the board's undo button works); after that it is sent and the turn passes. For server games the held move is only sent on commit; undo sends `undo` only if earlier moves of the turn were sent. Not used in tournaments, the tutorial or with ≤20 s per move; setting «Take back your move».
- Phone shop: compact try-on (smaller board, price and button tighter), picking a card scrolls back to the try-on.

## 0.34.1 — 12.11.2026
- Home «Form» card: until there is a rating chart, a faint sample curve with the hint and «Play a rated game» fills the space. The phone play card title is «Play online» (the button stays «Find an opponent»).

## 0.34.0 — 12.11.2026
- Effects preview inside the tapped card (`runFx(..., host)` draws in an element; `previewFx(k, host)`), ▶ button on each effect card; the old preview always drew in the first card.
- Settings rebuilt as a full page: sticky header, section menu (side on desktop, chips on phones) following the scroll, cards per section (Game / Sound and vibration / Look / Notifications / Help / Account), the account form and admin/test buttons inside «Account»; light theme styles.
- Own profile as a full page (hero column + scrolling body); replay ▶ aligned in the recent-games rows.
- Film grain over the dark theme, tabular digits in stats, balanced headings. Phone home: the «Long nardy» heading block hidden.

## 0.33.2 — 12.11.2026
- Tester role: the admin toggles it in «Players» (`admin` op `tester`, logged); `seen` returns `tester`. Testers get «🧪 Test mode» in settings (no admin panel): all skins on the device, the campaign testing tool (`test` action, op `camp_set`, own profile), show Pasha's tips / tour / news again. A «Tester» chip on the profile (own and others') and a `badge:tester` showcase item. The campaign tool is shared by the admin and testers (`campTestTool`).

## 0.33.1 — 12.11.2026
- Admin «Campaign (testing)» tool: open the whole campaign, stand before the Master / the secret chapter, set any progress, start again, show the scenes again (server admin op `camp_set`, own profile only).
- Admin «all skins» now also opens campaign card backgrounds and the locked avatars (Vlad, Pasha, hooded Vlad, festive Pasha).
- Finished chapters list all three scenes to watch again.

## 0.33.0 — 12.11.2026
- Lobby setup redesigned: quick rule sets (Classic / Blitz / No doubles / Long evening), groups «Rules» (to, time, doubles; «More rules»: head, mars, hints, first move), «Table», «Who can join»; a sticky footer with the rules summary and «Create the lobby».
- «My table for both» (on by default): the host's board, checkers, dice and table go into `rules.sty` (server keeps only safe names); both players' screens use them during the lobby game (`hostLookSync`, own look restored after; shop enforcement paused meanwhile).
- New rule `first`: 'roll' | 'host' | 'alt' (host in odd games, guest in even) — applied by the server at join / next / rematch (`lobbyStart`).
- Settings: «Auto-roll the dice» (off by default). Puzzles (daily and campaign) put their dice on the board at once. Phone home: the subtitle under «Long nardy» is hidden.

## 0.32.0 — 12.11.2026
- Game replay: the server keeps a compact replay of your last 8 games in `ach.rp` (start position found by undoing the recorded moves from the final board; base-32 board + per-turn colour/dice/moves). Profile «Recent games» rows get a ▶ button; the game-over sheet has «Replay the game» (encoded from the game in memory). A small SVG board viewer with step/play/scrub.
- Head-to-head: `ach.h2h[opponentId] = {w,l,t,n}` for games against people (the 60 most recent); shown on a player's profile («Your score with …») and as a chip in the friends list.
- Profile showcase: `show` action stores up to 3 owned items (or the campaign badge) in `ach.show`; shown on your profile (with a picker) and on other players' profiles. The campaign progress card on the profile.
- Pasha's tips in the first 5 games (roll / move / head rule / no moves / bearing off), each once. Vibration on phones that support it (dice, your turn, win), with a setting.
- rh entries now keep the game id (`g`).

## 0.31.5 — 12.11.2026
- Pasha's tour (GUIDE) brought up to date: steps for open lobbies, the campaign, the «Form» card, the phone bottom menu; new texts for bot/lobby, coins (shop tabs), rating, friends, settings (campaign sounds, less motion); the course-friends step removed. Alternatives in a step highlight only the first visible element (`one`); fixed elements (the bottom menu) count as visible.

## 0.31.4 — 12.11.2026
- Campaign ambient sound (`CP_AMB`, `ambPlay`/`ambStop`/`ambSync`, WebAudio looped buffers, lazy-loaded from /snd, ~1.9 MB total, immutable cache): CC0/public-domain recordings from the Blanket library (yard, fountain, cafe, fire, wind, port) + sounds synthesized for the site (hookah bubbles, rails, basement, hall, midnight). Plays on the map (phone: follows the scrolled chapter; desktop: the selected one), in the chapter's scenes and games/puzzle. Setting «Campaign sounds» (also off with the main sound). snd/LICENSES.md.

## 0.31.3 — 12.11.2026
- Story rewritten: the Master (chapter 8) is the one who put obstacles in your way — to stop the man behind you; after his defeat Vlad walks in. Secret chapter 9 (Vlad, `vladM`, lvl 3; warm-up «Vlad's right hand», blockade, 20 s) is hidden from the map, counters and home cards (`campVis()`) until chapter 8 is won. Chapter 8 prizes no longer include avatars; chapter 9 gives fx:confetti, av:vladM, av:pasha2. vlad2 removed from the collection. New scene speakers: k (the Master unmasked, pt23), V (Vlad as the villain).

## 0.31.2 — 12.11.2026
- Campaign: removed «The Master's case» board, the clue chips and the suspect pick; the story stays in the scenes.

## 0.31.1 — 11.11.2026
- Campaign map redesign: the background is the chapter's own photo (blurred, cross-faded by an IntersectionObserver as you scroll), a glowing gradient road with flowing light on the walked part, twinkling stars, glass chapter cards (photo, place, opponent, 3 step bars, «Continue» on the current one), a progress ring in the header.
- Story rewritten with a mystery thread and cliffhangers; «The Master's case» board: one clue per chapter won (shown on the prize sheet too), a suspect pick before chapter 8 (`cpGuess` in local storage) and a different Pasha line at the reveal if you guessed Vlad. Scene progress bar.

## 0.31.0 — 11.11.2026
- Campaign rebuilt as a night-city map (SVG road, seeded skyline, fog past the next chapter; Vlad + Pasha ride along at the current chapter, only Pasha from chapter 5). Desktop: map + chapter panel; phone: map + bottom sheet.
- Every chapter = 3 steps: puzzle (pzMake('camp-n-31'), best or near-best passes, +30, server `campstep`), warm-up (server game from a set position — race / blitz / blockade / behind / no doubles — with lobby rules, +50, `camp` claim with `st.campStep=2`), boss (as before). `ach.cs` = steps done in the current chapter; the server refuses a step out of order (`camp_step`).
- Story scenes (`campScene`): arrival, before the boss, after the win; Vlad leaves a note after chapter 4; the chapter 8 boss is the hooded Master (`mask`) who turns out to be Vlad (`vladM`). New avatars vladM / vlad2 / pasha2 (remixes of the CC0 Notionists Vlad and Pasha, tools/avgen.js) given for chapter 8 and hidden as «???» until then.

## 0.30.6 — 11.11.2026
- Bug sweep (all pages × 1440/390 × uk/en): home hero spans both grid columns again on phones (`.sec:first-child` no longer matched after the tournament banner moved above it — now also `.sec:has(>h1)`); in-game header on ≤430px shows the gift as a dot instead of «+70» so the avatar isn't clipped; collection preview avatar scaled to 60% in the corner on ≤600px.

## 0.30.5 — 11.11.2026
- Desktop dashboard: cards in a row stretch to the same height; «Form» gets four numbers (games, win %, streak, best rating) and the chart grows to fill the card; the campaign card goes right under them with a «Play →» button; «Quests of the day» ends with the daily gift (claim right there).

## 0.30.4 — 11.11.2026
- Rating: a mars is ×2 (was ×1.2) — server `eloDelta`, calibration, the client preview, texts; ghost games the same (supabase/run/v8_mars.sql).
- Campaign page: prize chips are spans, so the gold coin inside them is drawn (the chip style hid it).

## 0.30.3 — 11.11.2026
- The daily gift streak (+50 … +150) and the quest rewards (claim buttons, pending and claimed amounts) show the gold coin icon, on the showcase strip and the home «Quests of the day» card.

## 0.30.2 — 11.11.2026
- Campaign: the 🪙 emoji (silver on some systems) is replaced with the site's gold coin (`coinify`) on the campaign page, chapter and prize windows and the home card.

## 0.30.1 — 11.11.2026
- Campaign: each chapter also unlocks a card background of its place (`CARDS` cp1–cp8, Unsplash photos, unlocked by `ach.camp`, «Prize of chapter N» while locked); prizes show it. Prize chips on the campaign page sit under the opponent's name in even rows.

## 0.30.0 — 11.11.2026
- Custom lobbies: «Create a lobby» opens a setup (points to win 1/3/5/7, time per move 10/20/30/60 s or none, doubles normal / none (re-rolled) / penalty (double N → this and N−1 more turns skipped, `st.skip`, `st.note`), head one/free (headLimit 15), no mars, no win-chance hints, open/by link). Server: `st.rules` (sanitized at create), `turnMs`, penalty in `roll`/`passTurn`, `finish` without mars, action `next` (match to N keeps the score), rematch of a match starts 0:0; custom games change no rating and count as practice for coins. Action `lobbies` (public): open lobbies waiting ≤30 min.
- Home: «Open lobbies» card (up to 4, «Join», refresh 20 s). Wait screen and game show the rules; the timer and claims follow the time setting; odds hidden when the lobby says so; «Next game» in a match, «Match won / lost».

## 0.29.0 — 11.11.2026
- Story campaign «The way of a nardy player» (`#campPg`): 8 chapters (yard bench → park → café → hookah bar → night train → port tavern → basement → Marble Hall), each a server bot game (`create` with `bot:'camp', camp:n`, noise / engine level per chapter, no rating change), intro + character line, prizes; a win is claimed with the new server action `camp` (checks the finished game, the order, gives coins + items once, `ach.camp`). Prize window, «Chapter N+1 →», the character's last word in the result window, «Back to the campaign». Entry: dashboard card, «Today» tile.
- Campaign-only skins (rarity x, «From the campaign»): boards Coupe, Shadow (slim, violet glow), Marble hall (emerald frame); checkers Sailor (rope ring), Crown (emblem); dice Park, Emerald.
- Effects from the beta: roll — hookah smoke, smoke rings, sparkles (next to your dice on your roll); win — fireworks, confetti. Collection → «Effects» (one per slot, preview on tap). Off with «Fewer animations». Images fx/smoke_07, snowflake, star_06, flare_01.

## 0.28.2 — 11.11.2026
- Friends tab redone: head card (friends count, online now, «Invite»), search with an icon and results in a box (✓ for those already friends), «Online» / «Offline» sections, rows with rank + rating, «mutual» chip, «Call» (primary when online); proper empty states. The rating page title follows the tab.
- Home side «Friends» card: online friends (up to 3) with a «Call» button, «all ›» link, «+ Invite»; loads the friends list if needed.

## 0.28.1 — 11.11.2026
- Home on a computer: the side panel hides what the dashboard already has (title, «Find opponent», «Play the bot», rank card, top card) and gets a «Friends» card (online count and avatars, «Friends», «Invite»). The dashboard gets a second row: «Top players» (top 5 + your place, points to the next; tap → leaderboard) and «Quests of the day» (progress, claim).

## 0.28.0 — 11.11.2026
- Home on a computer (≥861×560): `#homeStage` replaces the idle board — hero (avatar, tier, rating, bar and points to the next tier, Find / Bot), «Form» (rating line from `ach.rh` since the 0.27 rescale + last 5 games), «Online near you» (5 online ghosts closest to your rating; tap = play that ghost).
- One-time «A new rating» note (was → now from the last pre-rescale `rh` entry, the three rules, points to the next tier); store key `rr27`.
- After a game (`#winRate`): the delta, before → after, why (equal / stronger / weaker by N, practice bot 40%, mars ×1.2, calibration game N of 10) and an animated tier bar; re-renders when `ratingDelta` arrives.
- Search: the rating range we look in (±150 widening 20/s up to ±800) and 4 online ghosts near you.
- Connection errors in a game: «The connection dropped — the game was restored · code».
- Coin pill badge: «🎁 +90» / «+150» (gift + finished quests), with a title.
- Collection: «Put it on in the Collection» opens the item highlighted (pulse + scroll), portraits too; «Your sets» row puts on a whole owned set.
- Leaderboard: top 100 of everyone (players + ghosts, no Legend filter), your row pinned at the bottom with points to the next place (tap → scroll to it).
- Phones (≤860): bottom nav (Play, Tournament, Shop, Rating, Profile); landscape hint on the home screen.
- «Fewer animations» setting (default from prefers-reduced-motion): no animations/transitions, no confetti.
- Lighter first load: English texts → `en.js` (written in synchronously only for English; loaded on switching), old «What's new» → `news.js` (on opening). index.html gzip 205 → ~178 KB.

## 0.27.0 — 11.11.2026
- **Rating:** Elo on a wide scale — K 60, 1500 per «10×» (server `eloDelta`, the client preview the same): equal opponent ±30, an upset up to ±60, a mars ×1.2, never 0. Calibration uses the same scale (K 200). Practice bots still count 40%.
- **Soft reset** (supabase/run/v7_rating.sql): every rating → 1000 + (rating − 1000) / 2; the order stays.
- **Ghost players:** 100 (ids 0–99, the old 84 kept their names, avatars fixed to match names; 16 new top players, some with portraits). Strength 550 … 6400: 13 above 5000, 14 at 4000–5000. `ghost_round` (pg_cron every 5 min) plays 6–30 games a round with the new Elo and pulls each ghost back to its skill. Engine by skill: random noise below 2200, then `botPathPro` — level 1 (≥2700) scores both sides (≈59% vs the old best bot), level 2 (≥4000) and 3 (≥5000) add short Monte-Carlo rollouts over the top candidates (≤ ~220 ms a move).
- **Showcase:** «Free today» is a full-width strip under the deal (gift with a 7-dot streak, quests with progress bars and claim buttons). Fixed: after loading, the rewards stayed on «Loading…» (the re-render looked for the old tab name).
- **«Server did not accept the action»:** every function call made with an expired session is repeated once after `refreshSession()`; game calls also repeat «busy», network errors and 5xx once; a 409 rule error (the screen was a step behind) reloads the game silently; the toast now shows the error code. The season table and sign-up list are public (guests got 401 on every poll). The server logs why a call was unauthorized.

## 0.26.0 — 11.11.2026
- The shop has three tabs: **Showcase** (deal of the day, today's picks, free daily rewards, what's new, portrait packs, sets), **Shop** (a catalog like the beta personalizer: categories on the left with owned/total counts — Game: board, checkers, dice, table; Profile: portraits; the chosen thing on top with a live try-on, price and «Buy»; «All / Mine / Not mine» filter and sorting; tap a card to put it in the top panel) and **Collection**. Nothing is put on in the shop any more: after buying — «Put it on in the Collection».
- From the beta: boards Carrara (epic), Terrazzo (rare), Noir (epic) — new keys carrara/terrazzo/noir, the beta CSS and the «slim» point shape; checkers Frost (rare), Ghosts & pumpkins (epic), Royal (epic), Immortal (legendary). Same rarities on the server (the deal of the day pool changes with them).
- Portrait packs: 35 beta portraits (yellow backgrounds recoloured) in 7 packs of 5 — Sketchbook, Ink & quill (1000), Neighbours, Party (1200), Travellers, Collage (1500), 8-bit (1800). Owned portraits are taken off a pack's price. Server op «pack» (PT_PACKS). Portraits are in Collection → Avatar («Portraits» group; locked ones open their pack); bots never get portraits, the old avatar picker shows only owned ones.

## 0.25.0 — 11.11.2026
- The Shop and the Collection are separate pages (a switch in the top bar). Shop = buying only: the deal of the day (one epic/legendary thing −25%, same pick on the site and the server, a countdown to Kyiv midnight), today's picks, free rewards (daily gift and quests), sets (4 themed looks, −20% on what you don't own; server op «bundle»), the catalog with type / rarity filters, sorting and «hide mine».
- A product sheet for every item: a live try-on on a real board with checkers and dice on your table, rarity, kind, price (strike-through for the deal), «N coins short» with how to earn; after buying — «Wear it now / Later» (buying no longer auto-equips).
- The «Personalizer» is now the «Collection»: what you wear now (live board + your avatar), «N of M collected» progress, save as a look, categories (looks, avatar, frame, card background, board, checkers, dice, table); your things on top, one tap to wear; missing ones greyed with a lock and their price (tap → the product sheet).
- Phones: one-row top bar, horizontal swipe rows for picks and sets, bottom-sheet product card, sticky filters and categories.

## 0.24.5 — 11.11.2026
- Season table: no 5 s cut-off — the table re-renders when tour_table answers, and the last table is kept in localStorage and shown at once. tour_table only looks for unpaid bot points after the play-off day starts (faster call).
- Tournament window before the start (CS format): the Swiss / play-off tabs show the order of events (draw Fri 19:00, round 1 Sat 14:00, 3 wins → play-off, 3 losses → out; play-off start, upper / lower bracket, grand final Bo5) with a «More about the system» button; short dates (сб 14.11) in the info cards, 2×2 on phones.
- CI: probe.yml (calls the live function from CI) and safari.yml (live site in WebKit: page errors, course bear-off lessons by mouse and touch).

## 0.24.4 — 8.11.2026
- Course on a phone in landscape (also the Telegram mini app): Vlad’s and Pasha’s bubble sits in the side panel next to the board (compact), so the head checkers and highlighted points are never covered.

## 0.24.3 — 8.11.2026
- Phone in landscape during a game (body.ingame): no site header, the board fits the full height (iPhone 14: 343 → 406 px), a narrow side panel (27vw, 200–260 px) with compact player rows, no win-chance bar, no rules block, no share label; the chat button sits in the bottom-right corner. Portrait and desktop unchanged.

## 0.24.2 — 8.11.2026
- CS format: sign-up Monday 00:00 – Friday 18:00 (server: reg_closed outside); the draw is made at Friday 19:00 and shown before the start (round 1: people against each other first by seed, a person left over meets a bot, then bots); push «The draw is out».
- The tournament banner disappears an hour after the final and returns with the sign-up on Monday; «Sign-up closed · first pairs at 19:00» on Friday evening; live points only after the start.

## 0.24.1 — 8.11.2026
- Tournament window: an «Info» tab with everything (format, Swiss, play-off, time and no-shows, prizes, season points, a «Druzi International» teaser); the long notes on the other tabs are gone. Season table: «More about the system» opens the same rules.

## 0.24.0 — 8.11.2026
- Weekend tournament in the CS format from 14 Nov (draw.fmt = 'cs'; older events keep the old rules):
  - Saturday 14:00 — Swiss stage: rounds pair equal records; 3 wins → play-off, 3 losses → out; Bo1, matches to go through / go out Bo3; up to 5 rounds; 8 go through, seeded 3–0, 3–1, 3–2.
  - Sunday 14:00 — double elimination: upper bracket (QF, SF, final), lower bracket (round 1, round 2 crossed, semi-final, final), grand final Bo5; all other matches Bo3.
  - Results per game (key: match + 'n' + game number); series decided from them; bots simulated game by game; no-show per game; a match has a hard deadline (Bo1 35 min, Bo3 80, Bo5 130).
  - Prize pool 25 000: 9 500 / 5 600 / 3 350 / 2 400 / 900 (5–6) / 500 (7–8) / 300 (2–3) / 150 (1–3) / 0 (0–3).
  - Season points: 300 / 220 / 160 / 130 / 100 / 80 / 50 / 30 / 15 by place + 5 per match won.
- Site: Swiss tab (records, rounds with series scores), play-off tab (upper / lower brackets, grand final), series games («Play vs X · game 2»), live list and broadcasts per game, banner with live points, CS texts and push texts.

## 0.23.8 — 8.11.2026
- The season table on the rating page (Tournaments tab) had no table styles (container without .lb) — fixed.
- Tournament bots get season points too: at payout the server writes tour/botpts.json (place, points per event; the already paid event is filled in on the first tour_table call); tour_table returns them, the site names them like in the bracket.

## 0.23.7 — 8.11.2026
- Coins per game by mode: rated games 120–180 a win / 40–60 a loss (halved after 10 games a day, none after 20); practice bots 30–50 / 5–15; tournament games 50–150 whatever the result (online tournament games through rate(), games against tournament bots through tour_report), mars win ×1.5, lucky game ×2.

## 0.23.4 – 0.23.6 — 8.11.2026
- Tournament games are shown like games with an opponent (no «bot» labels; human-like pauses).
- Tournament bots leave two seats free before the draw (no «16/16» with an active «Sign up»).
- Fix: a duplicate myMatch() (the old practice-tournament one, declared later) won, so the server tournament waited for the whole round; now the server's m.av is used. The banner no longer says «you are out» between matches — it shows the next match; tournament points are counted live (10 + 5 per win) until the final.
- «Live now»: people's matches only when the game exists and is not over; tournament-bot matches can be watched as a broadcast that ends exactly as the server decides (seeded bot game, same timing).

## 0.23.3 — 8.11.2026
- Personalizer → Avatar is grouped: Special (Vlad and Pasha — course rewards, locked ones shown with the condition), Men (14), Women (10), No avatar.

## 0.23.2 — 8.11.2026
- Personalizer → Card background: a live preview of the player card on top (hover/tap shows any background, locked ones too) and big tiles with names and unlock conditions. The text no longer claims others see the card background (it is kept in this browser).
- Matchmaking: a matchmaking opponent comes at a random 5–25 s (was 6–15 s); if nobody came by 30 s, a labelled practice bot starts (does not count for calibration); the search screen says so.

## 0.23.1 — 8.11.2026
- Calibration like Dota/CS: 10 games with opponents (people, matchmaking opponents); practice bots no longer count (they used to: 10 wins over the weakest bot gave 1760). A hidden rating ach.cal.m (Elo, K = 160, mars ×1.2, 1000–2000) depends a lot on whom you beat; matchmaking uses it; after game 10 it becomes the rating. The result window shows wins, mars and the strongest player beaten.
- One online counter: only in the «Find an opponent» card (online · bots waiting); the header and the line under the title are hidden.

## 0.23.0 — 8.11.2026
- Profile rebuilt: hero (rank pill opens «Ranks»), Form (rating sparkline from the server history + last 10 results + current streak / best rating), Numbers (best streak, mars, comebacks, wins over stronger players, best rating, tournaments), Activity (8 weeks from ach.gd), Last games (server history, falls back to this device), Achievements, one «Looks» row → Personalizer, Invite friends.
- Server keeps the last 20 games in ach.rh (opponent, avatar, win, mars, rating change and new rating after calibration, bot flag).
- Settings: an «Account» block (nickname, Telegram, sign out). Guests keep the nickname in the profile.
- Personalizer: «Card background» category; «Ranks» window (8 frames with thresholds, how the rating works), also in the footer.
- Pasha's profile and settings lines updated.

## 0.22.0 — 8.11.2026
- Rank frames to choose: the server keeps the best rating reached (ach.peak, after calibration) and the chosen frame (ach.fr, action «frame», 0 = Auto); any rank up to the best one can be worn. A lower rank's frame shows the full die (6).
- Shown everywhere: the header button, the home rank card, the profile, the rating table, friends, the player card, the game chips (state.frs from create/join, kept on rematch).
- The profile's small rank strip is replaced by the frame picker (Auto + 8 ranks, locked ones greyed with the rating needed); the same picker is in Shop → Personalizer → Frame; «Frame» link in the looks bar.

## 0.21.0 — 8.11.2026
- Password recovery: «Forgot password?» under the login form → nickname → the Telegram bot sends a «Set a new password» button (link #pw-<token>, 20 min, one use, 90 s cooldown) → new password → signed in. Accounts without Telegram: a message to write to the admin; the admin panel has «Reset a password» (temporary password). The profile asks to link Telegram for recovery.
- Ghosts: 16 weaker ghosts (650–990, ids 68–83); ghost-vs-ghost games every 5 min, up to 14 per round (was every 10 min, up to 6), so the rating table moves; matchmaking ghosts play at their skill (noise by skill: <800 → 6 … ≥1900 → 0), on the server and offline.
- New workflow db-sql: SQL files in supabase/run/ run against the database through the Management API.
- The «Today» block is a single list card (icon, title, subtitle, ✓ or ›), no truncation, no extra bottom margin; subtitles: «Find the best move · +60», «Chapter N: …».

## 0.20.2 — 8.11.2026
- Weekly leagues switched off (LG_ON=false on the site and the server): no League tab, no home line, no points collected; the code stays for a possible return.
- Online counter: 10–120 by the time of day (Kyiv), drifting smoothly hour to hour with ±3 jitter; bots waiting are always 10–25% of the shown online.
- Pasha's tour: the league step and the League mention are removed.

## 0.20.1 — 8.11.2026
- Pasha's tour now covers the new features: the weekly league line, friends online with «Call», the Friends tile once the course is done, and live watching in the tournament step; the League tab is mentioned in the rating step.
- Guests get their own lines for the daily gift (needs an account) and for the sign-in button.

## 0.20.0 — 8 Nov 2026
- Weekly leagues (Rating → League; a line under the rank card on the home page): Bronze / Silver / Gold / Diamond, groups of 20 with league bots in free places, points for full games (1, win 3, mars 4), Sunday night: top 5 up, bottom 5 down, prizes 500/300/200/100/100; the result is shown on the first visit of the new week. Server: `lgAdd` in the rating step, action `league`, group files in storage `srv/league/<week>/`.
- Home: «Today» row (daily puzzle, daily gift, course — or Friends after the course); friends online above Find an opponent with «Call».
- Tournament: «Live now» list of player-vs-player matches with «Watch» (spectators do not join the game).
- Unique nicknames for new names (action `name_ok`; profile name change and new Telegram accounts get a free variant).
- Guests: a reminder after a game and a card on the home page (every 3 days) to sign in so coins and progress are kept.
- CI: the edge function is deployed through the Supabase Management API (GitHub release downloads returned 504).

## 0.19.3 — 8 Nov 2026
- The Telegram bot writes first: «your turn» (the waiting player's app asks after a minute; one message per game per 10 minutes — action `nudge`), tournament reminders to signed-up players with a Telegram account (with the push reminders), and the place and prize after the tournament.

## 0.19.2 — 8 Nov 2026
- The season banner said «weekend 2 of 4» during the first weekend: a weekend was counted as done 4 hours after Saturday 18:00. It now counts as done after the play-off (Sunday ~22:00 Kyiv).
- Settings: the «App on your screen» row stayed visible where installing is not possible.

## 0.19.1 — 7 Nov 2026
- Lessons on phones: the story bubble was placed on stale board coordinates and could cover the bear-off tray (e.g. the 6 and 2 lesson). It is now placed again as the board settles (scroll, layout), and goes below the tray if it fits, otherwise over the top half of the board.

## 0.19.0 — 7 Nov 2026
- Friends (Rating → Friends): find and add by nickname, online now / last seen, "Call" creates a game and invites the friend (in-app invite if online, push, Telegram message via the bot); add / remove / call from a player's card. Server action `friends` (find, add, remove, invite, list; one invite per friend per minute).
- The daily puzzle on prod (from the beta): a card on the home page; the server pays once per Kyiv day (best 60, good 20) and keeps the streak (action `puzzle`).
- Quick reactions under the board in online and bot games (👍, Nice move, Oops, Cold dice, Hookah's on me); new hookah phrases in the chat wheel. Same 15-second limit.
- After an online game: "Find a new opponent" (if yours does not want a rematch).
- Install as an app: the browser prompt on Android/desktop, a how-to on iPhone; a row in Settings and a card on the home page after the first game (phones). Not shown in Telegram or when already installed.

## 0.18.1 — 7 Nov 2026
- Home: the big «How to play» button is gone (it duplicated the footer link and the course card); «Play on one device» is full width.
- «What's new» in the game has entries again for 0.16.1–0.18.1; the build now fails if a release has no «What's new» entry.

## 0.18.0 — 7 Nov 2026
- «Вечори в кальянній»: the story course after the first lesson — 6 chapters with Vlad and Pasha (the head rule and the first-roll exception, the fence and why six in a row is not allowed, bearing off, mars, tactics, and a final game against Pasha). Moves are checked; a wrong one gets a line from Vlad and the lesson again.
- Course rewards, once each (the server pays accounts and keeps the order; guests keep them in the browser): the Apprentice badge on your avatar, Hookah dice, 300 coins, Coal checkers, and for beating Pasha 500 coins + the Hookah lounge table. The course items are not sold; the shop says where they come from.
- «Екскурсія з Пашею»: Pasha shows the platform with a spotlight on the real buttons and a joke at each; once by itself for brand-new players, any time from Settings; +100 coins at the end, once. Works in the Telegram Mini App too (Telegram's Back closes it).
- Home card «Вечори в кальянній · N з 6» (glows until chapter 2), the chapter list, "Hide from the home page".
- Phone: more room between the coins and the avatar; compact empty slots in "My looks".

## 0.17.0 — 7 Nov 2026
- The weekend tournament is now one shared bracket on the server: at the start the server draws 4 groups of 4 from the signed-up players (in sign-up order), free places go to tournament bots. Everyone sees the same groups, tables and play-off.
- Player vs player matches are real online games (the first to come creates the game, the other joins; no-show after 10 minutes = a win for the one who came). Player vs bot matches are played against the tournament bot and reported to the server. Bot vs bot matches are resolved by the server.
- One game per match; group rounds open every 35 minutes (earlier once both players are free), the play-off opens when the groups end. The server pays the prizes and tournament points once.
- This weekend's tournament is moved: groups on Sunday 14:00–16:00, play-off from 16:00 (Kyiv). Signed-up players keep their place; reminders say so.
- Phone header: more space between the coins and your avatar.

## 0.16.7 — 7 Nov 2026
- Fix: the weekend tournament did not start at 18:00 for signed-up players — the groups are now drawn automatically at the start, and the first match is ready to play.

## 0.16.6 — 7 Nov 2026
- Weekend tournament: the field always fills up to 16 players by the start.

## 0.16.5 — 7 Nov 2026
- Telegram bot: after Start it greets the player with buttons Play / Weekend tournament / Invite a friend; bot description, short description, /start command and the Play menu button. Set up from Admin → Tools → Telegram bot (needs TG_BOT_TOKEN in Supabase secrets).

## 0.16.4 — 7 Nov 2026
- Phone header order: rating, settings, coins, then your nickname.

## 0.16.3 — 7 Nov 2026
- Admin → Statistics → "Where people play": Telegram accounts (and nickname accounts that linked Telegram), players today and in 7 days in Telegram / the browser / the installed app, and a 30-day chart by platform. Players search shows each player's platform.
- Admin: the Refresh button sits next to the title; the stat cards are two per row on phones.

## 0.16.2 — 7 Nov 2026
- Telegram Mini App: the game opens inside Telegram (@dovgi_nardy_bot) — Telegram's colours, its Back button, vibration on dice and moves, sign-in with the Telegram account, invites that open straight in Telegram.
- "Log in with Telegram" on the website (the same account as in the bot) and "Link Telegram" in the profile for nickname accounts.
- Telegram bonus, once per account: +500 coins and the Telegram badge on your avatar.

## 0.16.1 — 7 Nov 2026
- Settings → «Сповіщення». While the site is open (even in a background tab): "your turn" in an online game, and the weekend tournament an hour and 5 minutes before the start if you are signed up.
- When the site is closed (signed-in players): web push — Saturday 12:00 "the tournament is today" (everyone), and 17:00 / 17:50 Saturday and 17:50 Sunday for the players who signed up. Tapping one opens the tournament. On iPhone it works after "Add to Home Screen".

## 0.16.0 — 7 Nov 2026
- Rating is a page of its own (the trophy button, the rating card on the home page): tabs Rating (top 100 by rating, everyone past calibration), Friends (you, the friends you invited and whoever invited you) and Tournament (the weekend tournament season table); a podium for the top 3, the list from #4 in pages of 20, and your own row pinned at the bottom with your place and how much rating is left to the place above (or to the top 100). The phone's back gesture closes it.
- Player card: tap anyone in the table — avatar with the rank frame, rank, rating and place, games, wins, win rate, and "Play by link" (makes a game link to send).
- Faster loading: the Supabase library loads without blocking the page; the site is now built from src/index.html by tools/build.js — CSS, JS and HTML are minified, avatars moved to av.js (loaded in parallel), item skins to skins.css (applied right after the first paint). index.html went from 672 KB to 427 KB (189 → 125 KB compressed).
- Source of the site: src/index.html (edit there, then `node tools/build.js src/index.html .`).

## 0.15.4 — 7 Nov 2026
- Weekend tournament field: when there are not enough sign-ups, the places are taken by computer players with a first name, a nickname and a last name (fixed for the season, the same on every device). They appear in "Participants" gradually during the week (up to 14, so there are always free places for real people) and are the opponents in your groups and play-off. They are not marked as bots.
- The tournament texts no longer mention bots.
- Coins in the tournament (prize pool, prizes, the home card) use the site's gold coin instead of the 🪙 emoji, which is silver on some systems.
- Tournament opponents play stronger: 6 candidate moves and 20 rollouts each (was 5 and 16), about 1 s per move.

## 0.15.3 — 7 Nov 2026
- The coin button opens the Shop with three tabs: **Showcase** (the daily gift and quests of the day, plus four picks of the day — one common, rare, epic and legendary thing, the same for everyone during a Kyiv day, preferring things you do not own), **Catalog** (everything for sale with the try-on, by board / checkers / dice / table) and **Personalizer** (outfits, avatar and your own things — tap to put on, “More in the catalog” to buy).
- The gift and bag icons are gone from the header; a green dot on the coin button (and on the Showcase tab) shows when a gift or a quest reward can be collected. The brand name is back on phones.
- Settings → “Change the look” and Profile → outfits open the Personalizer.

## 0.15.2 — 7 Nov 2026
- Rewards (gift button in the header, also the coin button): a daily gift with a 7-day streak (50, 70, 90, 110, 130, 150, 150 coins; missing a day starts the streak again) and three quests of the day (play 2 or 4 games, win 1 or 3, play an online game, win with a mars) for 40–100 coins each. Progress is counted and coins are paid by the server; a green dot on the gift shows when something can be collected. Guests see the rewards and are asked to sign in.
- The Collection has its own bag button in the header; the coin button no longer opens it.
- Settings are compact: one narrow window with the switches, the language and “Change the look — Collection”; the big skin grids are gone (looks are chosen in the Collection). On phones the board preview is hidden.
- Header fits on 360 px phones: the brand name hides below 480 px and the icon buttons are tighter.

## 0.15.1 — 7 Nov 2026
- The shop “Collection” (coin button in the header, or “More in the shop” in Settings): boards, checkers, dice and tables for coins, each with a try-on — the selected thing on your board with your checkers and dice — filters All / Mine / Not mine, and rarity (common, rare, epic, legendary). Buying and the prices are checked on the server; your things are kept with your profile.
- The base set (Felt board, Classic checkers, Ivory dice, “To match the board” table) is free for everyone; the Friends board and checkers stay earned by inviting friends; card backgrounds stay earned by rank. Everything else is now in the shop.
- Players whose accounts existed before the shop opened get 3000 coins once, with a welcome window. Anyone playing on an item that is now paid goes back to the base set and can buy it again.
- My outfits: up to 5 saved outfits (avatar, board, checkers, dice, table). They are in the profile instead of the big avatar grid and switch with one tap; not during a game. Avatars moved to the Collection (Profile → Avatar).
- Settings show only your things, plus “More in the shop”.
- Coins per game against matched bots: full for the first 10 games a day, half up to 20, then like practice games.

## 0.14.13 — 7 Nov 2026
- Admin panel, visible only to the admin account and checked by the server on every call: Settings → Admin panel. Statistics (online now, registered and guests, new and active players, games between people and with bots, return next day / within a week, funnel, coins in circulation) with 30-day charts; find a player by nickname and give or take coins with a reason (every action is logged); all skins for testing.
- The site tells the server once a day that the player was here, and finished games are counted per day, for the statistics.

## 0.14.12 — 6 Nov 2026
- Tournament window is compact: a lower photo header, sign-up (or “You are signed up”) and “Share” side by side, the four info cards in one slim row, and the tab content takes only the space it needs — no empty area under short tabs. The window stays pinned at the top, so the tabs do not jump.

## 0.14.11 — 6 Nov 2026
- Tournament window before the start: four cards (Groups — Saturday 18:00, Play-off — Sunday, Players signed up of 16, Prize pool) and a countdown instead of the long text. The Groups / Play-off / Players tabs now work before the start: how the draw works with empty group slots, the play-off stages, and who signed up plus the free places that bots will take.

## 0.14.10 — 6 Nov 2026
- Fix: “Sign up for the tournament” did nothing for guests and for visitors who were not signed in — the sign-in window opened under the tournament window and the hint was hidden too. Now guests can sign up as well; a visitor without a session gets the sign-in window on top, and after signing in the sign-up form opens by itself.

## 0.14.9 — 6 Nov 2026
- The weekend tournament is real only: the play-any-time tournament against bots is removed (and any one in progress is cleared). Groups start on Saturday at 18:00, the play-off is on Sunday; free places go to grandmaster bots.
- Sign up for the tournament (banner button or the tournament window): first name, nickname and last name with a live preview — Влад «Ka1p3r» Баландюк. Fixed until the season ends; only accounts can sign up. The banner and window show how many are signed up.
- “Share the tournament”: a link and QR code that open the tournament window; when you are signed in it also counts as your friend invite.

## 0.14.8 — 6 Nov 2026
- Tournaments table shows only real players who finished a weekend tournament this season (read by the server from their profiles), no simulated players. With nobody yet it says so.
- A tournament season is 4 weekends; the first one starts on Saturday, 7 November.
- The home banner shows “Tournament season · weekend 1 of 4” until you have points, then your place and points.

## 0.14.7 — 6 Nov 2026
- Weekend tournament: 16 players — you and 15 grandmaster bots (a stronger bot that plays the best moves out to the end before choosing). Groups of 4 with two games against each opponent, the top two go to the play-off; quarter- and semi-finals best of 3, the final best of 5. The window has a photo header, tabs Groups / Play-off / Prizes / Players and keeps one height when you switch tabs.
- Prizes: 1st 4000, 2nd 2500, 3rd 1500, 4th 1000, 5th–8th 250 coins. Tournament points: 10 for taking part, 5 for every game won and a bonus for the place (1st +100, 2nd +60, 3rd–4th +40, 5th–8th +20). The prize and points count once a week — for your first finished tournament; for accounts the server checks and keeps them, guests keep them in the browser.
- Home: a slim banner on top — “Weekend tournament · Saturday 18:00 · in 1 d 2 h” with Open / Play / Collect prize, and your tournament points and place.
- Leaderboard: tabs Rating / Tournaments. Tournaments shows the tournament season (7 weekends), points rules and the points table.
- Tournament games do not change the rating and do not pay coins per game.

## 0.14.6 — 6 Nov 2026
- Invite friends. The profile has an “Invite friends” line and button; the invite window shows what your friend gets (300 coins and the Druzi checkers), what you get (200 coins per friend, up to 50) and the Friends board in four levels — Friends (1 friend), Neon (3), Wave (5) and Legend (10) — with ✓ on the ones you have. Tap a board to see it up close on the table with the Druzi checkers and switch levels. Then the QR code and the link.
- A friend who opens the link sees “Vlad invites you to Nardy”; after signing up they get the reward and a welcome window. The server checks every invite: only a new registered account (up to 14 days old), not your own link, once per account and once per device. The inviter gets a note and the coins at the next profile refresh.
- The Friends boards and checkers are in Settings with a lock until earned; tapping a locked one shows it and how to get it.
- Game invites (“Invite” / link button) now open a window with a QR code, the link and Copy / Share / Save QR, as in the beta.
- Chat wheel: the ring radius and button size depend on how many items are on it, so buttons never overlap each other or the centre.
- Profile ranks: one tight row of frames; the name and rating of your rank (or the one you tap) is in the block title.

## 0.14.5 — 6 Nov 2026
- Fix: if the tutorial was finished on this device but the account never got its 200 coins (it was finished before signing in, or before the server update of 6 Nov), the account gets them on the next sign-in, together with the Vlad and Pasha avatars. The server pays this only once per account.

## 0.14.4 — 6 Nov 2026
- The EN / UA switch moved from the footer to Settings (“Мова · Language”, under Dark theme).

## 0.14.3 — 6 Nov 2026
- Footer at the bottom of the home page (desktop and phone): the version (tap it for “What’s new” — the last versions in short), the EN / UA switch, “How to play”, a link to the beta and “What’s new”.
- The version and language switch moved out of the header, so on phones the header fits again: coins, leaderboard, settings and the profile button are all on screen (in 0.14.1–0.14.2 they ran off the right edge and the profile could not be opened on a phone).

## 0.14.2 — 6 Nov 2026
- Chat wheel instead of the emoji strip: a round button on the right of the board (bottom right on a phone) opens a wheel of up to 10 emoji and phrases; on a phone it is a sheet with two rows of five. One message every 15 seconds, the button shows the wait. “Set up the wheel” lets you choose what is on it (kept in this browser).
- Rated games need a nickname: without one “Find opponent” opens the profile first.
- Profile: the rank ladder is one compact row — only your rank is labelled, tap another to see its name and rating.
- Profile: achievements as a row of 10 badges (earned in colour, the rest grey with progress) and your last 6 games on this device with the result, mars, rating change and when.

## 0.14.1 — 6 Nov 2026
- New tutorial “An evening at Druzi”: Vlad and Pasha teach you to play at the Druzi hookah bar. Their lines appear on the board in speech bubbles, the points they talk about light up or get crossed out, and each of your moves gets a reaction. During the tutorial the board is “Neon Druzi”.
- Coins: a counter next to the site name’s right-hand icons. Every game pays coins — a win against a person 120–180, a loss 40–60, against the practice bot 30–50 / 5–15; a mars win +50 %, and now and then a “Lucky game” pays double. New players start with 1000. There is nothing to spend them on yet — the shop opens soon.
- Registered players’ coins are kept on the server with the profile, the same on every device, and are paid by the server after each game. Guests’ coins stay in their browser.
- Finishing the tutorial gives 200 coins once and Vlad and Pasha as avatars in the profile.

## 0.13.1 — 6 Nov 2026
- Calibration: your first 10 rated games place you. Until then the rating is hidden and the home card shows “Calibration 3 of 10 · 2 won”; after the 10th game you get a rating by how many of them you won (0–5 wins Rookie, 6–7 Regular, 8–9 Expert, 10 Master) and a window shows your new rank. Players who already had a few rated games finish the calibration on the games left.
- The leaderboard shows only players who finished calibration.
- Needs the updated `game` function on the server.

## 0.13.0 — 5 Nov 2026
- Profile card backgrounds are real photos (pine forest, ocean, night dunes, neon city, mountains, tropics, smoke, nebula, lava, aurora, liquid gold, Milky Way, thunderstorm, hologram); the better ones unlock by rank, with a hint on hover or tap.
- Settings: rarity labels on boards, checkers and dice (base / common / rare); table backgrounds removed.
- The keyboard hint (Space / Backspace) is hidden on phones and tablets.
- Version number next to the site name.

## 0.12.0 — 4 Nov 2026
- Table backgrounds from photos; card backgrounds in different styles that unlock by rank.
- Voice chat fixes (early ICE candidates, audio unlock on iOS, retry).

## 0.11.0 — 4 Nov 2026
- Modern look: dark theme by default, bento home with live players, rank card; calmer monochrome buttons; mobile fixes.

## 0.10.0 — 4 Nov 2026
- Leaving a started game counts as a loss; claim the win when the opponent leaves; online players with nicknames; bots react with emoji.

## 0.9.0 — 4 Nov 2026
- New boards (arch, dots, inlay, spear, line), 5 checkers, 5 dice; real preview in settings.

## 0.8.0 — 3 Nov 2026
- Server-authoritative games and ratings, turn timer, voice chat, emoji, rematch, game review, achievements.

## 0.7.0 — 3 Nov 2026
- Rank system: 8 ranks × 5 stars, rank frames, rank-up jingles; Hall of Legends leaderboard.

## 0.6.0 — 3 Nov 2026
- Druzi board with the neon logo; new logo and favicon; bigger board on desktop and mobile.

## 0.5.0 — 3 Nov 2026
- Settings redesign with live preview; win-chance bar; resign after move 10; card backgrounds; Lorelei avatars.

## 0.4.0 — 3 Nov 2026
- Move history, undo on the board, turn banner, player-card profile.

## 0.3.0 — 3 Nov 2026
- Online counter and matchmaking, bot opponent, tutorial.

## 0.2.0 — 2 Nov 2026
- Avatars, new boards and checkers, Elo rating with rank frames, leaderboard; sign-up with a nickname and password.

## 0.1.0 — 2 Nov 2026
- Long backgammon for two: play by link, realtime sync, guest and email sign-in.
