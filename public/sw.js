const version = 'morsequest-v2-3';
const files = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/fonts/DMSans_400Regular.ttf',
  'assets/fonts/DMSans_700Bold.ttf',
  'assets/fonts/SpaceGrotesk_700Bold.ttf',
  'assets/icons/icon.svg',
  'assets/icons/icon192.png',
  'assets/icons/icon512.png',
  'css/quest.css',
  'css/style.css',
  'js/game.js',
  'js/morse-key.js',
  'js/profile.js',
  'js/quest.js',
  'js/sky.js',
  'js/translator.js'
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(version).then((c) => c.addAll(files))));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('morsequest-') && k !== version).map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
