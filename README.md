# Bingo

Bingo for the phone, with a caller who reads the numbers out loud and computer players racing you to call it. Play money only: coins can't be bought or cashed out.

- **Classic 75**: 5×5 cards with a pattern each game: any line, four corners, postage stamp, X, plus, T, L, diamond, heart, small square, two lines, picture frame or blackout. Pick one or let it change every game.
- **90-Ball**: long tickets and three prizes per game: one line, two lines, full house. Six tickets use every number once.
- **Speedy 30**: small 3×3 cards, 30 balls, fast calls, first full card wins.
- **Power Party**: dabs charge a power meter for power-ups (Lucky Dab, Wild Dab, Peek, Coin Bag) and gift squares pay coins.
- **Blackout Jackpot**: cover the card; do it within the jackpot ball count to take a jackpot that grows every game it isn't won.
- **Daily game**: one free game a day, the same for everyone, with a day streak. Plus three daily goals for bonus coins.

Up to 4 cards (6 tickets in 90-Ball). Dab them yourself, with Glow help, or Auto dab; "Call BINGO for me" is optional. Other players share the prize when they call on the same ball. Four ball speeds, three hall sizes, and how fast the others shout. Learn-to-play lessons, trophies, results with Copy CSV and Import, six hall styles, dauber colours and dab shapes (daisy, heart, star, dot), sound effects, optional music, works offline.

Play: https://mtyoung99.github.io/bingo/ (works on iPhone and Android; use "Add to Home Screen" to install)

Android app: https://github.com/mtyoung99/bingo/releases/latest (download Bingo.apk on the phone and open it).

## How it's organised
```
index.html          page and styles
js/bingo.js         cards and tickets, patterns, ball order, computer players, caller words
js/coach.js         rules text and the Learn to play games
js/voice.js         the caller's voice (the phone's text-to-speech)
js/app.js           screens: home, daily goals, setup, the game, menu, results, style
js/settings.js      saved settings and small helpers
js/sound.js         sound effects and music (generated, no audio files)
sw.js               offline support (bump CACHE with every update)
android/            the Android app: shows the web app from inside the APK
test/               node test/bingo.test.js (rules); ui.js plays every game in a headless phone browser (needs Playwright, serve on :8767)
tools/icons.js      draws the icons
```
