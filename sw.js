const ONBELLEK_ADI = 'atolye-v1';

const ONBELLEK_DOSYALARI = [
  './index.html',
  './manifest.json',
  './ikon.svg',
  './ikon-192.png',
  './ikon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches
      .open(ONBELLEK_ADI)
      .then(function (onbellek) {
        return onbellek.addAll(ONBELLEK_DOSYALARI);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (adlar) {
        return Promise.all(
          adlar.map(function (ad) {
            if (ad !== ONBELLEK_ADI) {
              return caches.delete(ad);
            }
            return Promise.resolve();
          })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  const istek = event.request;
  if (istek.method !== 'GET') {
    return;
  }

  const adres = new URL(istek.url);

  if (adres.hostname === 'generativelanguage.googleapis.com') {
    return;
  }

  if (adres.origin !== self.location.origin) {
    return;
  }

  const yol = adres.pathname;
  const izinliMi =
    yol.endsWith('/') ||
    yol.endsWith('/index.html') ||
    yol.endsWith('/manifest.json') ||
    yol.endsWith('/ikon.svg') ||
    yol.endsWith('.png');

  if (!izinliMi) {
    return;
  }

  const onbellekAnahtari = yol.endsWith('/') ? './index.html' : istek;

  event.respondWith(
    fetch(istek)
      .then(function (yanit) {
        if (yanit && yanit.ok) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK_ADI).then(function (onbellek) {
            onbellek.put(onbellekAnahtari, kopya);
          });
        }
        return yanit;
      })
      .catch(function () {
        return caches.match(onbellekAnahtari).then(function (kayit) {
          if (kayit) {
            return kayit;
          }
          return caches.match('./index.html');
        });
      })
  );
});
