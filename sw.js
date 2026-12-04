/* Funciona offline quando o app é aberto por um endereço https (ex.: GitHub Pages). Em file:// não é usado. */
const CACHE = 'cf-v123';
const ARQS = ['./', './index.html', './css/estilo.css', './js/nucleo.js', './js/motor.js', './js/arquivos.js', './js/cofre.js', './js/dados.js', './js/dados-iniciais.js', './js/lista-pagina.js', './js/pdfjs-embutido.js', './js/app.js', './lista.html', './img/icone-192.png', './img/icone-512.png', './img/edge-icone.png', './img/edge-instalar.png', './img/edge-permitir.png', './manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* rede primeiro (pega a versão nova quando há internet); sem internet, usa a cópia guardada */
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); });
