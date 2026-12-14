export default async (request) => {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, '');
  const allowed = path === '/search/movie' || /^\/(imdb\/movie\/tt\d+|tmdb\/movie\/\d+)$/.test(path);
  if (request.method !== 'GET' || !allowed) return new Response('{}', { status: 404 });

  const target = new URL('https://api.mdblist.com' + path);
  if (path === '/search/movie') {
    target.searchParams.set('query', (url.searchParams.get('query') || '').slice(0, 100));
    target.searchParams.set('limit', '8');
  }
  target.searchParams.set('apikey', process.env.MDBLIST_KEY);

  const r = await fetch(target);
  const headers = { 'Content-Type': 'application/json' };
  if (r.ok) {
    // Guarda a resposta por um dia para economizar o limite da API
    headers['Netlify-CDN-Cache-Control'] = 'public, durable, max-age=86400';
    headers['Netlify-Vary'] = 'query';
  }
  return new Response(r.body, { status: r.status, headers });
};

export const config = { path: '/api/*' };
