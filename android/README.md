# Bingo for Android

Bingo as a real Android app. It runs fully offline, and settings, saved games and results stay on the phone.

## Install or update
GitHub builds the app every time the game or this folder changes.

1. On your phone, open **https://github.com/mtyoung99/bingo/releases/latest**.
2. Tap **Bingo.apk** to download it, then open it.
3. The first time, Android asks you to allow installs from your browser. Allow it, then tap **Install**.

Later builds install over the old one and keep your progress.

## How it works
The game is the web app at the top of the repo. The build copies `index.html`, `js/` and `fonts/` into the app (`build/generated/web/www`), and `MainActivity.kt` shows it in a WebView with the back button and long-press shortcuts for the daily game and three of the games.

The signing key (`app/bingo.keystore`) is kept in the repo so that every build can update the installed app. That's fine for a personal app. It would need to move to a private GitHub secret before publishing on the Play Store.

The caller's voice uses the phone's own text-to-speech engine (Android web views have none of their own), through a small bridge in `MainActivity.kt` that also handles vibration and keeps the screen on during a game. If the caller is silent, check that a text-to-speech engine is installed and turned on (Settings > General management > Text-to-speech on Samsung phones).
