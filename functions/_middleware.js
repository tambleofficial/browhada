// 관리자에서 바꾼 내용(content/*.json)을 페이지에 넣어주는 클라우드플레어 미들웨어.
// window.__CMS = { text, media } 로 넣고, /assets/sj-cms.js 가 화면에 반영합니다.
const FILES = ['text', 'media'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function loadCms(ctx, url) {
  const data = {};
  await Promise.all(FILES.map(async (name) => {
    try { const r = await ctx.env.ASSETS.fetch(new URL('/content/' + name + '.json', url)); if (r.ok) data[name] = await r.json(); } catch (e) { }
  }));
  return data;
}
export function inject(html, data, extraHead = '', serverText = true) {
  const T = serverText ? ((data.text && data.text.t) || {}) : {};
  for (const [from, to] of Object.entries(T)) {
    if (!from || from.startsWith('#') || from.includes('\n') || String(to).includes('\n') || from.length < 2) continue;
    html = html.split('>' + esc(from) + '<').join('>' + esc(to) + '<');
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return html.replace(/<head>/i, (m) => m + extraHead + '<script>window.__CMS=' + json + ';</script>');
}
const MAIN_HOST = 'beautyhada.com';
// 네이버·구글 소유확인 파일: 주소 변경(.html 제거) 없이 바로 200 으로 응답
const VERIFY_FILES = {"/naverd1155ff321f86b64281beba5e2e688d2.html":"naver-site-verification: naverd1155ff321f86b64281beba5e2e688d2.html","/google62dbab7ae2046d65.html":"google-site-verification: google62dbab7ae2046d65.html"};
export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const p = url.pathname;
  if (VERIFY_FILES[p]) return new Response(VERIFY_FILES[p], { headers: { 'content-type': 'text/html; charset=utf-8' } });
  // 임시 주소(pages.dev)·www 로 들어오면 대표 도메인으로 영구 이동 (미리보기 브랜치 주소는 제외)
  if ((url.hostname === 'browhada.pages.dev' || url.hostname === 'www.' + MAIN_HOST) && !p.startsWith('/api/')) {
    return Response.redirect('https://' + MAIN_HOST + p + url.search, 301);
  }
  if (p.startsWith('/edit') || p.startsWith('/api/') || p.startsWith('/assets/') || p.startsWith('/content/')) return ctx.next();
  const res = await ctx.next();
  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html') || res.status !== 200) return res;
  const data = await loadCms(ctx, url);
  const html = inject(await res.text(), data);
  const headers = new Headers(res.headers); headers.delete('content-length'); headers.delete('etag');
  headers.set('cache-control', 'no-cache');
  return new Response(html, { status: res.status, headers });
}
