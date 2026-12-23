const SHELL_CACHE = 'lulush-shell-9c1279734c';
const SOUND_CACHE = 'lulush-sounds-21d6f3547c';
const SHELL = ["_expo/static/js/web/entry-ffff6f714d08b0b8ac1c5c19d1d249cb.js","assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","assets/node_modules/@react-navigation/elements/lib/module/assets/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","assets/node_modules/@react-navigation/elements/lib/module/assets/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","assets/node_modules/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","assets/node_modules/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","assets/node_modules/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png","assets/node_modules/@react-navigation/elements/lib/module/assets/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","favicon.ico","icons/apple-touch-icon.png","icons/favicon-48.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","manifest.webmanifest"];
const SOUNDS = ["sounds/airplane-cabin.mp3","sounds/brown-noise.mp3","sounds/car-ride.mp3","sounds/fan.mp3","sounds/fireplace.mp3","sounds/forest.mp3","sounds/hair-dryer.mp3","sounds/heartbeat.mp3","sounds/ocean-waves.mp3","sounds/pink-noise.mp3","sounds/rain-on-window.mp3","sounds/rain.mp3","sounds/river.mp3","sounds/shushing.mp3","sounds/thunderstorm.mp3","sounds/train.mp3","sounds/vacuum-cleaner.mp3","sounds/white-noise.mp3","sounds/wind.mp3"];
const at = (file) => new URL(file, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL.map((f) => new Request(at(f), { cache: 'reload' })))).then(() => self.skipWaiting()),
  );
});

async function saveSounds() {
  const cache = await caches.open(SOUND_CACHE);
  for (const file of SOUNDS) {
    if (!(await cache.match(at(file)))) await cache.add(at(file)).catch(() => {});
  }
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Only this app's caches: other apps share the same github.io origin.
      for (const key of await caches.keys()) {
        if (key.startsWith('lulush-') && key !== SHELL_CACHE && key !== SOUND_CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      // no-cache: GitHub Pages lets browsers keep the page 10 minutes, which would delay updates.
      fetch(request.url, { cache: 'no-cache' })
        .then((r) => (r.ok ? r : Promise.reject()))
        .catch(async () => (await caches.match(at('index.html'))) || Response.error()),
    );
    // Each launch tops up any sound not saved yet, so all of them end up working offline.
    event.waitUntil(saveSounds());
    return;
  }
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok && request.url.includes('/sounds/')) {
            const copy = response.clone();
            event.waitUntil(caches.open(SOUND_CACHE).then((c) => c.put(request, copy)));
          }
          return response;
        }),
    ),
  );
});
