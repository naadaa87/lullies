// 도메인 정리(www·pages.dev → lullies.kr), 검색엔진 소유 확인 태그, 동적 페이지 제목·설명·구조화 데이터
import { SITE, APEX, NAVER_VERIFY, NAVER_FILE } from '../server/seo.js';

let apex = { ok: false, at: 0 };
let seoCache = { v: null, at: 0 };

async function apexLive() {
  if (Date.now() - apex.at < 600000) return apex.ok;
  apex.at = Date.now();
  try {
    const r = await fetch(SITE + '/robots.txt', { signal: AbortSignal.timeout(2000), cf: { cacheTtl: 60 } });
    apex.ok = r.status === 200 && (await r.text()).includes('lullies.kr');
  } catch (e) { apex.ok = false; }
  return apex.ok;
}

async function seoSettings(env) {
  if (seoCache.v && Date.now() - seoCache.at < 300000) return seoCache.v;
  let v = {};
  try {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'seo'").first();
    if (row) v = JSON.parse(row.value) || {};
  } catch (e) {}
  seoCache = { v, at: Date.now() };
  return v;
}

const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const BOARD = { free: '잠 못 드는 밤', line: '굿나잇 한 줄', diary: '꿈 일기', tip: '꿀잠 노하우', family: '아이와 우리 집 밤', shift: '교대근무 라운지', review: '프로그램 후기', meet: '함께해요', qna: '궁금해요', notice: '공지' };

async function dynamicMeta(env, url) {
  const id = parseInt(url.searchParams.get('id') || '', 10);
  if (!id) return null;
  try {
    if (url.pathname === '/community/post/') {
      const p = await env.DB.prepare("SELECT id, board, title, body, created_at, updated_at, comment_count, todak_count FROM posts WHERE id = ? AND status = 'visible'").bind(id).first();
      if (!p) return null;
      const title = clip(p.title || p.body, 60);
      const desc = clip(p.body, 150);
      const u = SITE + '/community/post/?id=' + p.id;
      return { title: title + ' · ' + (BOARD[p.board] || '커뮤니티') + ' | 룰리즈', desc, url: u, ld: {
        '@context': 'https://schema.org', '@type': 'DiscussionForumPosting', headline: title, text: clip(p.body, 1200), url: u, inLanguage: 'ko-KR',
        datePublished: new Date(p.created_at).toISOString(), dateModified: new Date(p.updated_at || p.created_at).toISOString(), articleSection: BOARD[p.board] || '커뮤니티',
        author: { '@type': 'Person', name: '룰리즈 회원' },
        interactionStatistic: [{ '@type': 'InteractionCounter', interactionType: 'https://schema.org/CommentAction', userInteractionCount: p.comment_count || 0 },
          { '@type': 'InteractionCounter', interactionType: 'https://schema.org/LikeAction', userInteractionCount: p.todak_count || 0 }] } };
    }
    if (url.pathname === '/programs/view/') {
      const c = await env.DB.prepare("SELECT id, title, summary, description, area, place, address, price, duration, kind FROM classes WHERE id = ? AND status IN ('open','soon','closed')").bind(id).first();
      if (!c) return null;
      const s = await env.DB.prepare("SELECT starts_at FROM class_sessions WHERE class_id = ? AND status = 'open' AND starts_at >= ? ORDER BY starts_at LIMIT 1").bind(id, new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 16)).first();
      const u = SITE + '/programs/view/?id=' + c.id;
      const desc = clip(c.summary || c.description, 150);
      const ld = { '@context': 'https://schema.org', '@type': s ? 'Event' : 'Service', name: c.title, description: clip(c.description || c.summary, 600), url: u, inLanguage: 'ko-KR',
        provider: { '@type': 'Organization', name: '룰리즈', url: SITE + '/' } };
      if (s) {
        Object.assign(ld, { startDate: s.starts_at.length <= 16 ? s.starts_at + ':00+09:00' : s.starts_at, eventStatus: 'https://schema.org/EventScheduled',
          eventAttendanceMode: c.kind === 'online' ? 'https://schema.org/OnlineEventAttendanceMode' : 'https://schema.org/OfflineEventAttendanceMode',
          location: c.kind === 'online' ? { '@type': 'VirtualLocation', url: u } : { '@type': 'Place', name: c.place || c.area || '룰리즈 제휴 공간', address: { '@type': 'PostalAddress', streetAddress: c.address || c.area || '', addressCountry: 'KR' } },
          offers: { '@type': 'Offer', price: String(c.price || 0), priceCurrency: 'KRW', url: u, availability: 'https://schema.org/InStock' }, organizer: { '@type': 'Organization', name: '룰리즈', url: SITE + '/' } });
        delete ld.provider;
      }
      return { title: c.title + (c.area ? ' · ' + c.area : '') + ' | 룰리즈 체험·모임', desc, url: u, ld };
    }
  } catch (e) {}
  return null;
}

function verifyTags(s) {
  const t = [];
  if (s.google) t.push('<meta name="google-site-verification" content="' + esc(s.google) + '">');
  t.push('<meta name="naver-site-verification" content="' + NAVER_VERIFY + '">');
  if (s.naver && s.naver !== NAVER_VERIFY) t.push('<meta name="naver-site-verification" content="' + esc(s.naver) + '">');
  if (s.bing) t.push('<meta name="msvalidate.01" content="' + esc(s.bing) + '">');
  if (s.yandex) t.push('<meta name="yandex-verification" content="' + esc(s.yandex) + '">');
  return t.join('');
}

export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const host = url.hostname;
  const path = url.pathname;
  const isPage = request.method === 'GET' && !path.startsWith('/api/') && !path.startsWith('/admin');

  if (path === '/' + NAVER_FILE) {
    return new Response('naver-site-verification: ' + NAVER_FILE, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }

  if (host === 'www.' + APEX) return Response.redirect(SITE + path + url.search, 301);
  if (host === 'lullies.pages.dev' && isPage && (await apexLive())) return Response.redirect(SITE + path + url.search, 301);

  const res = await next();
  if (!isPage) return res;

  if (path === '/robots.txt') {
    const s = await seoSettings(env);
    if (!s.daum) return res;
    const line = /^#DaumWebMasterTool/i.test(s.daum) ? s.daum : '#DaumWebMasterTool:' + s.daum;
    const text = await res.text();
    const clean = line.replace(/[\r\n]/g, '');
    if (text.includes(clean)) return new Response(text, { status: res.status, headers: res.headers });
    const body = text + '\n' + clean + '\n';
    return new Response(body, { status: res.status, headers: res.headers });
  }

  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;
  const s = await seoSettings(env);
  const tags = verifyTags(s);
  const dyn = (path === '/community/post/' || path === '/programs/view/') ? await dynamicMeta(env, url) : null;
  if (!tags && !dyn) return res;

  let rw = new HTMLRewriter();
  if (tags) rw = rw.on('head', { element(e) { e.append(tags, { html: true }); } });
  if (dyn) {
    rw = rw
      .on('title', { element(e) { e.setInnerContent(dyn.title); } })
      .on('meta[name="description"]', { element(e) { e.setAttribute('content', dyn.desc); } })
      .on('meta[property="og:title"]', { element(e) { e.setAttribute('content', dyn.title.split(' | ')[0]); } })
      .on('meta[name="twitter:title"]', { element(e) { e.setAttribute('content', dyn.title.split(' | ')[0]); } })
      .on('meta[property="og:description"]', { element(e) { e.setAttribute('content', dyn.desc); } })
      .on('meta[name="twitter:description"]', { element(e) { e.setAttribute('content', dyn.desc); } })
      .on('meta[property="og:url"]', { element(e) { e.setAttribute('content', dyn.url); } })
      .on('link[rel="canonical"]', { element(e) { e.setAttribute('href', dyn.url); } })
      .on('meta[name="robots"]', { element(e) { e.setAttribute('content', 'index,follow,max-image-preview:large'); } })
      .on('head', { element(e) { e.append('<script type="application/ld+json">' + JSON.stringify(dyn.ld).replace(/</g, '\\u003c') + '</script>', { html: true }); } });
  }
  return rw.transform(res);
}
