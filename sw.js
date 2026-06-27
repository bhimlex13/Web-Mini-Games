const CACHE_NAME = 'minigames-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './css/reset.css',
  './css/style.css',
  './css/games.css',
  './js/app.js',
  './js/eventBus.js',
  './js/router.js',
  './js/storage.js',
  './js/navBar.js',
  './js/sound.js',
  './js/games/snake.js',
  './js/games/memory.js',
  './js/games/pong.js',
  './js/games/tictactoe.js',
  './js/games/runner.js',
  './js/games/breakout.js',
  './js/games/flappybird.js',
  './js/games/spaceshooter.js',
  './js/games/whackamole.js',
  './js/games/towerstack.js',
  './js/games/game2048.js',
  './js/games/minesweeper.js',
  './js/games/sudoku.js',
  './js/games/simonsays.js',
  './js/games/connectfour.js',
  './js/games/typingracer.js',
  './js/games/reactiontap.js',
  './js/games/match3.js',
  './js/games/aimtrainer.js',
  './js/games/endlessquiz.js',
  './js/games/refresher.js',
  './js/games/icytower.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
