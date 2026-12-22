const version = 'morsequest-v2-2';
const files =
  './ index.html style.css quest.css game.js sky.js translator.js morse-key.js quest.js profile.js manifest.webmanifest icon.svg icon192.png icon512.png DMSans_400Regular.ttf DMSans_700Bold.ttf SpaceGrotesk_700Bold.ttf'.split(
    ' ',
  );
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
