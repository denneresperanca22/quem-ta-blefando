// Guarda o jogo no aparelho. Mude a versão ao atualizar os arquivos.
const V = 'qtb-6';
const ARQ = ['./', 'index.html', 'jogo.js', 'palavras.js', 'manifest.json', 'icone-180.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(c => c || fetch(e.request))));
