// Funciona sin internet: guarda los archivos del juego y los sirve desde el celular.
// Sube VERSION cada vez que cambie algún archivo.
const VERSION = 'dinoletras-4';
const ARCHIVOS = [
  './', 'index.html', 'style.css', 'icono.svg', 'manifest.webmanifest',
  'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/apple-touch-icon.png',
  'fonts/fonts.css', 'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'fonts/fredoka.woff2',
  'js/silabas.js', 'js/audio.js', 'js/pics.js', 'js/data.js', 'js/trace.js', 'js/screens.js', 'js/numeros.js', 'js/app.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero lo guardado (rápido y sin internet); por detrás se actualiza para la próxima vez.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardado = await c.match(req, { ignoreSearch: true });
    const red = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
