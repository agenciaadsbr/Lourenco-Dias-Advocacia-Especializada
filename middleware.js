/*
 * Subdomínio previdenciario.lourencodias.com.br → LP de previdenciário (/previdenciario/)
 * O trabalhista.lourencodias.com.br usa a raiz normalmente.
 * Middleware porque rewrites do vercel.json não sobrepõem arquivos existentes (index.html da raiz).
 */
export const config = { matcher: ['/', '/redirect', '/redirect/'] };

const PREV_HOST = 'previdenciario.lourencodias.com.br';
const MAP = { '/': '/previdenciario/', '/redirect': '/previdenciario/redirect/', '/redirect/': '/previdenciario/redirect/' };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.hostname !== PREV_HOST || !MAP[url.pathname]) return;
  url.pathname = MAP[url.pathname];
  return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
}
