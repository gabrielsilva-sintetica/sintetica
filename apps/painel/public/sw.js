/*
 * Service worker do Painel A2A (mesmo modelo do Admin da IOCUS).
 *
 * Faz só duas coisas:
 *   1. existe, para o Chrome considerar o painel instalável;
 *   2. serve o casco estático (JS, CSS e fontes do Next, com hash no nome, e os ícones) do cache quando a rede
 *      falha, para o app abrir e conseguir dizer que está sem conexão.
 *
 * Nunca guarda resposta de API nem página HTML: o painel mostra estado vivo de agentes, tarefas, clientes e custos,
 * e dado velho servido do cache é pior do que "sem conexão".
 */

// Trocar a versão invalida o cache inteiro na próxima ativação.
const CACHE = 'painel-a2a-casco-v1';
const ICONES = ['/painel/brand/icon-192.png', '/painel/brand/icon-512.png', '/painel/brand/icon-maskable-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ICONES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Só GET, só o próprio domínio, nunca a API (nem o fluxo ao vivo) e nunca as rotas internas do Next.
  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname.startsWith('/_next/webpack-hmr') || url.searchParams.has('_rsc')) return;

  event.respondWith(
    fetch(request)
      .then((resposta) => {
        const imutavel = url.pathname.startsWith('/_next/static/');
        if (resposta.ok && (imutavel || ICONES.includes(url.pathname))) {
          const copia = resposta.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copia));
        }
        return resposta;
      })
      .catch(() => caches.match(request)),
  );
});
