import { walletArt } from './wallet-art.js';
import { serveAsset } from './assets.js';
import { goals } from './goals.js';
import { demo } from './demo.js';
import { effects } from './effects.js';
import { board } from './board.js';
import { shop } from './shop.js';
import { missions } from './missions.js';
import { STYLES } from './styles.js';
import { CLIENT_SCRIPT } from './client.js';
import api from './index.js';

const FAVICON_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#0F5E43" stroke="#17201C" stroke-width="2.5"/><circle cx="32" cy="32" r="21" fill="#FFD15C" stroke="#17201C" stroke-width="2"/><path d="M32 13l3.6 13.4L49 32l-13.4 3.6L32 51l-3.6-15.4L15 32l13.4-5.6z" fill="#FFFDF6" stroke="#17201C" stroke-width="2" stroke-linejoin="round"/></svg>`;
const FAVICON_DATA_URI = 'data:image/svg+xml,' + encodeURIComponent(FAVICON_SVG);

const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>우리 부서 달란트 · 성탄절 에디션</title>
  <meta name="description" content="전도4부 성탄절 달란트 지갑 · 실시간 선물, 보상 상점, 공동 목표와 현황판">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="전도4부 달란트">
  <meta property="og:title" content="전도4부 달란트 🎁">
  <meta property="og:description" content="함께 모이고 나누며 차곡차곡 쌓아가는 우리 부서 달란트 ✨">
  <meta property="og:url" content="https://talent-wallet-db.search-trends.workers.dev/">
  <meta property="og:image" content="https://skypsj032-code.github.io/talent-wallet/og-preview-2027.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1734">
  <meta property="og:image:height" content="907">
  <meta property="og:image:alt" content="달란트 동전이 담긴 초록색 지갑과 전도4부 달란트 제목">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="전도4부 달란트 🎁">
  <meta name="twitter:description" content="함께 모이고 나누며 차곡차곡 쌓아가는 우리 부서 달란트 ✨">
  <meta name="twitter:image" content="https://skypsj032-code.github.io/talent-wallet/og-preview-2027.jpg">
  <meta name="theme-color" content="#FFFDF8">
  <link rel="icon" type="image/svg+xml" href="${FAVICON_DATA_URI}">
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <style>${STYLES}</style>
</head>
<body>
  <canvas id="snow-canvas" aria-hidden="true"></canvas>
  <main id="app" class="app-shell is-narrow" aria-live="polite">
    <div class="loading-card" role="status">
      <svg class="loading-coin" width="60" height="60" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="#FFD15C" stroke="#17201C" stroke-width="2.4"/>
        <circle cx="32" cy="32" r="20" stroke="#0F5E43" stroke-width="1.5" stroke-dasharray="3 3"/>
        <path d="M32 14l3.6 12.8L48.5 32l-12.9 3.6L32 50l-3.6-14.4L15.5 32l12.9-5.2z" fill="#FFFDF6" stroke="#17201C" stroke-width="2" stroke-linejoin="round"/>
      </svg>
      <h1>달란트 지갑을 열고 있어요…</h1>
      <p>잠시만 기다려 주세요.</p>
    </div>
  </main>
  <div id="modal-root"></div>
  <div id="toast" role="status" aria-live="polite"></div>
  ${effects}
  ${goals}
  <script>${CLIENT_SCRIPT}</script>
</body>
</html>
`;

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/wallet-3d-v1.webp') return walletArt();
    if (pathname === '/favicon.ico') {
      return new Response(FAVICON_SVG, {
        headers: { 'Content-Type': 'image/svg+xml;charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
      });
    }
    if (pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', {
        headers: { 'Content-Type': 'text/plain;charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
      });
    }
    if (request.method === 'GET' && pathname.startsWith('/assets/')) return serveAsset(pathname);
    if (/^\/test(?:\/|$)/.test(pathname)) return demo(request, env);
    if (['/board', '/board/', '/board/data'].includes(pathname)) return board(request, env);
    if (pathname === '/shop/posts' || pathname.startsWith('/shop/posts/')) {
      return shop(request, env).catch(() => Response.json({ error: '상점을 불러오지 못했어요. 다시 시도해 주세요.' }, { status: 500 }));
    }
    if (pathname === '/missions/claim' || pathname === '/missions/qr' || pathname === '/missions/proofs' || pathname.startsWith('/missions/proofs/')) {
      return missions(request, env).catch(() => Response.json({ error: '인증을 처리하지 못했어요. 다시 시도해 주세요.' }, { status: 500 }));
    }
    if (pathname === '/api') {
      return api
        .fetch(request, env)
        .catch(() =>
          Response.json(
            { error: '서버 처리에 실패했어요. 저장 여부를 확인해 주세요.' },
            { status: 500 }
          )
        );
    }
    if (pathname !== '/' && pathname !== '/index.html') {
      return new Response('Not Found', { status: 404 });
    }
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html;charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'X-Robots-Tag': 'noindex'
      }
    });
  }
};
