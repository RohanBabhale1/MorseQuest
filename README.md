# MorseQuest

Learn Morse code by tapping out letters, tracing their paths across a constellation map, and recognizing them by ear. Play with a keyboard, mouse, or touchscreen. No sign-up required.

**[Play MorseQuest](https://playmorsequest.vercel.app/)** · [Free play](https://playmorsequest.vercel.app/#free-play) · [Morse translator](https://playmorsequest.vercel.app/#translator)

![MorseQuest in Explore mode, showing the highlighted path to L and its dot-dash-dot-dot pattern](docs/images/morsequest.png)

## Send your first message

Open **Quest** and try the first two letters.

1. **E** (`.`) — Tap Space or the on-screen key, then pause for one second.
2. **T** (`-`) — Hold the key until it turns gold, release, then pause again.

To practice a whole message, open **Free play** and send **SOS** (`... --- ...`). Tap three times for S, hold three times for O, then tap three times for S. Pause between letters. Use Backspace or the undo button to remove a signal.

Select any letter on the map to explore its path from the center. The speaker button plays the pattern. A gold ring marks a letter you've answered correctly three times.

## Choose a mode

| Mode | How to play |
| --- | --- |
| Quest | Work through eight lessons covering letters, numbers, punctuation, phrases, and listening. Select the lesson name to jump ahead or revisit a level. |
| Listening | Identify ten letters by ear. Press Space to replay, then type a letter or select it on screen. |
| Time Attack | Send as many letters as you can in 60 seconds. The first tap starts the clock. |
| Survival | Send letters from memory with three lives and no visual hints. |
| Word Challenge | Transmit a short message one letter at a time. |
| Daily Challenge | Try the same 12 signals as everyone else. A new sequence appears at midnight UTC. |
| Practice misses | Revisit letters you've missed, starting with your lowest accuracy. This option appears after a mistake. |
| Free play | Use the key to compose a message, then copy it or send it to the translator. |

### Translator

Type in either field to convert between text and Morse code. The translator supports A–Z, digits, and common punctuation. You can also key in signals, listen to the result, or copy either field.

In Morse input, spaces separate letters and `/` separates words. In plain text, a literal slash is encoded as `-..-.`.

```text
SOS HELP
... --- ... / .... . .-.. .--.
```

### Timing and progress

Open **Settings** using the sliders icon to adjust key timing, playback speed, tone, and vibration on supported devices.

| Timing preset | Hold for a dash | Pause between letters | Pause between words |
| --- | ---: | ---: | ---: |
| Beginner (default) | 230 ms | 1 s | 2.2 s |
| Intermediate | 180 ms | 0.7 s | 1.6 s |
| Expert | 140 ms | 0.45 s | 1.05 s |

Open the **bar chart** to see achievements, streaks, and accuracy by letter. Correct answers earn 10 XP plus up to 10 bonus XP for consecutive hits. Every 200 XP adds a player level. Streaks count consecutive UTC days with a correct answer.

Progress and preferences stay in the current browser on this device. Switching Quest lessons replaces the current checkpoint. Clearing site data resets progress. If storage is blocked, progress lasts until the page closes.

## Run locally

MorseQuest uses HTML, CSS, and vanilla JavaScript. There is no build step, database, or API key. With Git and Python 3 installed, run the following from a terminal.

```sh
git clone https://github.com/RohanBabhale1/MorseQuest.git
cd MorseQuest
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Open [localhost on port 8080](http://127.0.0.1:8080/). Use `python3` if that's the Python 3 command on your system. Stop the server with Ctrl+C.

## Project structure

```text
MorseQuest/
├── docs/images/             README screenshots
├── public/                  Static site root
│   ├── assets/
│   │   ├── fonts/           DM Sans and Space Grotesk with licenses
│   │   └── icons/           Browser and installation icons
│   ├── css/                 Responsive layout and game styles
│   ├── js/
│   │   ├── game.js          Signal map, key input, and audio
│   │   ├── quest.js         Lessons, challenges, scoring, and preferences
│   │   ├── profile.js       Progress dashboard and achievements
│   │   ├── sky.js           Night landscape
│   │   ├── translator.js    Conversion, playback, and navigation
│   │   └── morse-key.js     Manual translator input and spacing
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js                Offline cache
├── tests/                   Conversion and browser tests
└── vercel.json              Deployment settings
```

## Tests

Run the conversion and signal spacing checks with Node.js 18 or later.

```sh
node tests/morse.cjs
```

The browser suite uses Playwright Core, Microsoft Edge, and Python 3. These PowerShell commands install the test dependency in a temporary folder.

```powershell
npm.cmd install --prefix "$env:TEMP\mq-browser-check" playwright-core
$env:NODE_PATH = "$env:TEMP\mq-browser-check\node_modules"
node tests/browser.cjs
```

The suite starts a local server on port 18943 and checks gameplay, all eight lessons, translation, responsive layouts, saved progress, and offline loading.

## Deployment and offline play

Vercel tracks the `main` branch of this repository. Keep the project root at the repository root. [vercel.json](vercel.json) sets the output directory to `public`. For other static hosts, serve the contents of `public/` over HTTPS.

The service worker caches the game for offline play after the first successful online load. When changing cached assets, bump the cache version in [public/sw.js](public/sw.js). Update its file list whenever assets are added, moved, or removed.

## Fonts

The game bundles [DM Sans](public/assets/fonts/dm-sans-license.txt) and [Space Grotesk](public/assets/fonts/space-grotesk-license.txt). Keep both licenses with the font files when redistributing the site.
