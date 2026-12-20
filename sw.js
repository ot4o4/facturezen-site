// Aucune facture, page authentifiée ou réponse API n'est stockée par le service worker.
const home = new URL('./', self.registration.scope);
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  const url = new URL(req.url);
  if (url.origin !== home.origin || ![home.pathname, home.pathname+'index.html'].includes(url.pathname)) return;
  event.respondWith(fetch(req).catch(() => new Response(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Facture Zen · Hors connexion</title>
<style>body{background:#0c0f12;color:white;font:17px/1.5 system-ui;max-width:25rem;margin:18vh auto;padding:24px}b{color:#f4f4f5}h1{line-height:1.15}a{display:inline-block;margin-top:16px;padding:14px 24px;background:#f4f4f5;border-radius:16px;color:#0a0f0e;font-weight:600;text-decoration:none}p{color:#ccd4d5}</style>
<b>Facture Zen</b><h1>Connexion indisponible</h1><p>Vérifiez votre accès à Internet pour retrouver vos factures et vos clients.</p><a href="./">Réessayer</a></html>`, {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
