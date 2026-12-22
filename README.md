# MorseQuest

An offline-capable Morse game and translator. Anyone can play immediately. Progress and preferences stay in the current browser on this device. Clearing site data resets them. If browser storage is blocked, play continues in memory.

## Run locally

From this directory with Python 3 installed, run `python -m http.server 8080 --bind 127.0.0.1 --directory public`. Open [MorseQuest](http://127.0.0.1:8080/) or the [translator](http://127.0.0.1:8080/#translator).

## Static deployment

Serve the contents of `public/` at the root of an HTTPS site. The entry point is index.html. There are no build steps, API keys, accounts, databases or server functions. Keep assets and font licenses together. The service worker caches the game after the first successful online load.

## Play

- Tap Space or the large key for a dot. Hold until gold for a dash. Backspace removes a signal. A pause commits the letter. The sliders in the header control timing, playback speed, pitch and vibration.
- Quest starts with E and T. Complete all targets to advance. Select the lesson name to jump to any level. Selecting another lesson replaces the current checkpoint. A gold ring marks three correct answers.
- Modes opens Listening, Time Attack, Survival, Word Challenge, Daily Challenge and practice for missed letters. The daily sequence changes at midnight UTC. In Listening, press Space to replay and type a letter or select it. Time Attack starts on the first tap.
- Free play decodes letters. Use Translator for numbers, punctuation, playback, copy and paste. Clipboard access may require permission.
- The bar chart opens the progress dashboard. Correct answers earn 10 XP plus up to 10 combo points. Each 200 XP adds a level. Streaks count UTC days with correct answers.

## Tests

Run `node tests/morse.cjs` for table conversions and spacing. For the browser suite, install playwright-core in a temporary directory and use Microsoft Edge.

```powershell
npm.cmd install --prefix "$env:TEMP\mq-browser-check" playwright-core
$env:NODE_PATH = "$env:TEMP\mq-browser-check\node_modules"
node tests/browser.cjs
```

The browser suite starts its own server on port 18943 using Python 3. It exercises navigation, input, lesson completion, local persistence, offline loading and responsive widths.

## Project structure

```text
MorseQuest/
├── public/                 Static website and deployment root
│   ├── assets/
│   │   ├── fonts/          Local fonts and their licenses
│   │   └── icons/          Browser and installation icons
│   ├── css/                Layout and game styles
│   ├── js/                 Game, audio, translation and progress
│   ├── index.html          Entry point
│   ├── manifest.webmanifest
│   └── sw.js               Offline cache
├── tests/                  Conversion and browser tests
├── README.md
└── vercel.json             Static deployment settings
```

Keep the Vercel project root at the repository root. The output directory is set to `public` in `vercel.json`.

## Files

- index.html, style.css, quest.css and sky.js define the interface and landscape.
- game.js handles the compass, key and sound. quest.js manages rounds, lessons and preferences.
- translator.js and morse-key.js handle conversion, clipboard controls, playback and manual entry.
- profile.js displays progress and achievements.
- sw.js, manifest.webmanifest and the icons support installation and offline play. Bump the cache version in sw.js when changing cached assets.
- Keep the DM Sans and Space Grotesk licenses with the bundled fonts.
