// 커뮤니티 글·체험 프로그램 사이트맵 (DB에서 바로 만듦)
import { SITE } from '../server/seo.js';

export async function onRequestGet({ env }) {
  const urls = [];
  try {
    const posts = await env.DB.prepare("SELECT id, created_at, updated_at FROM posts WHERE status = 'visible' AND board != 'meet' ORDER BY id DESC LIMIT 2000").all();
    for (const p of posts.results || []) urls.push([SITE + '/community/post/?id=' + p.id, new Date(p.updated_at || p.created_at).toISOString().slice(0, 10), '0.5']);
    const cls = await env.DB.prepare("SELECT id, created_at FROM classes WHERE status IN ('open','soon','closed') ORDER BY id").all();
    for (const c of cls.results || []) urls.push([SITE + '/programs/view/?id=' + c.id, new Date(c.created_at || Date.now()).toISOString().slice(0, 10), '0.7']);
  } catch (e) {}
  const x = (s) => s.replace(/&/g, '&amp;');
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => '<url><loc>' + x(u[0]) + '</loc><lastmod>' + u[1] + '</lastmod><priority>' + u[2] + '</priority></url>').join('\n') + '\n</urlset>\n';
  return new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
