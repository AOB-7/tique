'use strict';
/* Guarda la app en el móvil para que abra sin internet. Al cambiar algo, subir el número. */
const VERSION = 'tique-7';
const ARCHIVOS = ['./', 'estilos.css', 'app.js', 'config.js', 'categorias.js', 'privacidad.html', 'nube.js', 'excel.js', 'baloo2.woff2', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('tique-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(e.request.mode === 'navigate' && !e.request.url.includes('privacidad') ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
