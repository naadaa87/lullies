#!/usr/bin/env python3
"""룰리즈 Lullies 페이지 생성기: tools/pages/*.html 본문에 공통 머리·메뉴·푸터를 입혀 정적 HTML을 만든다.
실행: python3 tools/build.py  (저장소 최상단에서)"""
import os, json, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
SITE = 'https://lullies.pages.dev'
VER = '20261211L1'

# (출력 경로, 본문 파일, 제목, 설명, 페이지 스크립트, 검색 노출)
PAGES = [
    ('/', 'home', '룰리즈 Lullies · 오늘 밤은 포근하게 잠들어요', '아침엔 지난밤을 기록하고, 밤엔 잠 이야기로 하루를 내려놓아요. 14일 수면일지, 수면 계산기, 잠 유형 테스트, 눕는 모임과 낮잠 라운지까지. 잘 자고 싶은 사람들의 구름 마을, 룰리즈.', 'cards,art,home', True),
    ('/tonight/', 'rest', '오늘 밤 · 잠 준비 | 룰리즈', '잠 준비 게이지, 아침 하늘 수면 기록, 숨 고르기, 소리 믹서, 잠 카드로 잠들기 전 10분을 함께 준비해요.', 'sound,cards,rest', True),
    ('/stories/', 'meditate', '잠 이야기 | 룰리즈', '눈 내리는 밤기차, 새벽 빵집, 등대지기의 순찰. 천천히 흘러가는 잠 이야기와 몸의 힘을 빼는 안내, 한밤중에 깼을 때 듣는 SOS까지.', 'sound,meditate', True),
    ('/stories/play/', 'player', '잠 이야기 듣기 | 룰리즈', '자막과 음성 안내, 배경 소리와 함께 듣는 잠 이야기', 'sound,player', False),
    ('/diary/', 'diary', '14일 수면일지 | 룰리즈', '첫 주는 평소대로 기록하고, 둘째 주는 한 가지만 바꿔요. 실제로 잔 시간, 잠든 비율, 사회적 시차를 자동으로 계산해 주는 무료 수면일지.', 'diary', True),
    ('/tools/', 'tools', '수면 계산기 | 룰리즈', '카페인 잔량, 사회적 시차, 기상 시각에서 거꾸로 계산한 취침 시각, 야간 근무 수면표, 해외여행 시차 준비표까지 다섯 가지 무료 수면 계산기.', 'tools', True),
    ('/test/', 'test', '잠 유형 테스트 · 나는 어떤 구름일까? | 룰리즈', '14개 질문으로 알아보는 여섯 가지 잠 유형. 조각구름형부터 솜사탕구름형까지, 이번 주 첫 실험과 어울리는 프로그램을 알려 드려요.', 'test', True),
    ('/library/', 'library', '수면 백과 | 룰리즈', '잠이 시작되는 원리, 나에게 맞는 수면시간, 아침부터 시작하는 숙면 습관, 아이와 노년의 잠, 교대근무와 시차, 불면과 수면무호흡, 수면제와 스마트워치 읽는 법까지.', None, True),
    ('/village/', 'lounge', '구름 마을 | 룰리즈', '잘 자 편지, 별빛 메모 벽, 잠꾸러기 도감, 잠 궁합 테스트, 밤하늘 갤러리. 잠들기 전 잠깐 놀다 가는 구름 마을이에요.', 'art,lounge', True),
    ('/village/letter/', 'letter', '잘 자 편지 | 룰리즈', '소중한 사람의 좋은 점을 밤하늘 선물 세 개로 고르고, 굿나잇 편지와 함께 링크로 보내 보세요.', 'letter', True),
    ('/village/letter/view/', 'letter-view', '잘 자 편지가 도착했어요 | 룰리즈', '누군가 당신의 좋은 점을 밤하늘 선물로 골라 굿나잇 편지를 보냈어요. 열어 보세요.', 'letter', False, '/assets/img/og-letter.png', '💌 잘 자 편지가 도착했어요'),
    ('/village/wall/', 'wall', '별빛 메모 벽 | 룰리즈', '잠 못 드는 누군가에게 이름 없이 띄우는 굿나잇 한마디.', 'art,wall', True),
    ('/village/capsule/', 'capsule', '잠꾸러기 도감 | 룰리즈', '하루 한 번 구름 알을 열고 36종 잠꾸러기 동물 친구를 모아 보세요.', 'capsule', True),
    ('/village/pair/', 'pair', '잠 궁합 테스트 | 룰리즈', '우리의 밤, 얼마나 잘 맞을까? 잠버릇과 꿀잠 조건 10문항에 답하고 링크를 보내면 둘의 앎 지수와 닮음 지수를 알려 드려요.', 'pair', True, '/assets/img/og-pair.png', '👫 우리의 밤, 얼마나 잘 맞을까?'),
    ('/village/gallery/', 'gallery', '밤하늘 갤러리 | 룰리즈', '지난밤의 아침 하늘과 잠 기분으로 세상에 하나뿐인 밤하늘을 그리고 갤러리에 걸어 보세요.', 'art,gallery', True),
    ('/programs/', 'classes', '프로그램·모임 | 룰리즈', '눕는 모임 사운드 배스, 점심 20분 낮잠 라운지, 14일 잠 리셋, 아이 잠 루틴 부모 클래스, 교대근무자 수면 설계 모임을 지역과 날짜별로 찾아보세요.', 'classes', True),
    ('/programs/view/', 'class', '프로그램 | 룰리즈', '프로그램 일정과 장소를 확인하고 예약을 신청하세요.', 'class', True),
    ('/challenges/', 'challenges', '수면 챌린지 | 룰리즈', '같은 시각에 일어나기, 아침 빛 10분, 커피는 점심까지. 꿀잠 습관을 함께 만들어요.', 'challenges', True),
    ('/community/', 'community', '커뮤니티 | 룰리즈', '잠 못 드는 밤, 굿나잇 한 줄, 꿈 일기, 꿀잠 노하우, 교대근무 라운지. 서로 토닥이는 룰리즈 커뮤니티.', 'community', True),
    ('/community/post/', 'post', '커뮤니티 | 룰리즈', '룰리즈 커뮤니티 글', 'post', False),
    ('/community/write/', 'write', '글쓰기 | 룰리즈', '커뮤니티에 글 쓰기', 'write', False),
    ('/ranking/', 'ranking', '랭킹 | 룰리즈', '이번 주 솜 랭킹, 응원왕, 기록왕, 이야기 청취왕, 이야기꾼.', 'ranking', True),
    ('/guide/', 'guide', '구름 등급·뱃지 안내 | 룰리즈', '이슬에서 은하수까지 일곱 구름 등급, 솜 받는 법, 뱃지 도감.', 'guide', True),
    ('/shop/', 'shop', '근거 라벨 꿀잠 키트 | 룰리즈', '빛, 소리, 온도, 자세, 기록. 무엇에 도움이 되는지 정직하게 적은 근거 라벨 수면 환경 키트.', None, True),
    ('/my/', 'my', '마이페이지 | 룰리즈', '내 구름 등급, 솜, 뱃지, 잠 리포트, 아침 하늘 기록, 예약 내역', 'art,my', False),
    ('/login/', 'login', '로그인 | 룰리즈', '룰리즈 로그인', 'auth', False),
    ('/signup/', 'signup', '가입하기 | 룰리즈', '가입하면 솜 100을 드려요. 카카오, 구글, 이메일로 가입할 수 있어요.', 'auth', True),
    ('/signup/complete/', 'complete', '가입 마무리 | 룰리즈', '닉네임을 정하고 가입을 마무리하세요.', 'auth', False),
    ('/about/', 'about', '룰리즈 소개', '룰리즈는 잘 자고 싶은 사람들이 서로의 밤을 돌보는 수면 습관 플랫폼이에요.', None, True),
    ('/business/', 'business', '기업·기관 수면 프로그램 | 룰리즈', '교대근무 조직, 야근 많은 팀을 위한 저녁 워크숍, 사내 낮잠 라운지, 팀 14일 잠 리셋, 출장자 시차 키트.', 'forms', True),
    ('/host/', 'host', '진행자·공간 지원 | 룰리즈', '사운드 배스·요가 니드라 진행자, 수면 코치, 낮잠 라운지 공간 운영자를 기다려요.', 'forms', True),
    ('/contact/', 'contact', '문의하기 | 룰리즈', '룰리즈에 궁금한 점을 남겨 주세요.', 'forms', True),
    ('/help/', 'help', '도움이 필요할 때 | 룰리즈', '잠 못 드는 밤과 힘든 마음이 오래 이어질 때 연락할 수 있는 곳', None, True),
    ('/privacy/', 'privacy', '개인정보처리방침 | 룰리즈', '룰리즈 개인정보처리방침', None, True),
    ('/terms/', 'terms', '이용약관 | 룰리즈', '룰리즈 이용약관', None, True),
]
SLEEP_CSS = {'diary', 'tools', 'library', 'shop'}

NAV = [('/tonight/', '오늘 밤'), ('/stories/', '잠 이야기'), ('/diary/', '수면일지'), ('/village/', '구름 마을<span class="new">N</span>'), ('/programs/', '프로그램'), ('/challenges/', '챌린지'), ('/community/', '커뮤니티'), ('/library/', '수면 백과')]
TABS = [('/', '🏠', '홈'), ('/tonight/', '🌙', '오늘 밤'), ('/stories/', '🎧', '잠 이야기'), ('/community/', '💬', '커뮤니티'), ('/my/', '☁️', '마이')]

LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="tmlg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9DC0FA"/><stop offset="1" stop-color="#5B8DEF"/></linearGradient></defs><circle cx="10.5" cy="18.5" r="6.5" fill="url(#tmlg)"/><circle cx="16.5" cy="13.5" r="8" fill="url(#tmlg)"/><circle cx="23" cy="17.5" r="6.5" fill="url(#tmlg)"/><rect x="4" y="17" width="25.5" height="10.5" rx="5.25" fill="url(#tmlg)"/><path d="M11.4 20.4q1.6 1.4 3.2 0M18 20.4q1.6 1.4 3.2 0" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="10.4" cy="23" r="1.3" fill="#FFC6DC"/><circle cx="22.4" cy="23" r="1.3" fill="#FFC6DC"/><path d="M27.6 3.2a3.4 3.4 0 1 0 2.9 5 2.7 2.7 0 1 1-2.9-5z" fill="#FFD36E"/></svg>'

def head(title, desc, path, index, og_image=None, og_title=None, extra_css=False):
    url = SITE + path
    img = og_image or SITE + '/assets/img/og.png'
    robots = '' if index else '<meta name="robots" content="noindex">'
    return f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
{robots}
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="룰리즈">
<meta property="og:title" content="{html.escape(og_title or title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="manifest" href="/manifest.webmanifest">
<script>window.TM_VER='{VER}'</script>
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/app.css?v={VER}">{f'<link rel="stylesheet" href="/assets/css/sleep.css?v={VER}">' if extra_css else ''}
</head>
<body>
<a class="sr" href="#main">본문 바로가기</a>
<header class="hd"><div class="wrap">
<a class="logo" href="/" aria-label="룰리즈 홈">{LOGO}룰리즈</a>
<nav class="nav" aria-label="주 메뉴">{''.join(f'<a href="{h}">{t}</a>' for h, t in NAV)}</nav>
<div class="hd-right"><div id="hd-user" class="row" style="gap:8px"></div>
<button class="icon-btn burger" id="burger" aria-label="메뉴 열기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</div></header>
<main id="main">
'''

FOOT = f'''</main>
<div class="help-strip"><div class="wrap"><b>잠 못 드는 밤과 힘든 마음이 오래 이어진다면 혼자 견디지 마세요.</b><span>자살예방상담전화 <a href="tel:109">109</a> · 정신건강위기상담 <a href="tel:15770199">1577-0199</a> (24시간)</span><a href="/help/">도움받을 수 있는 곳</a></div></div>
<footer class="ft"><div class="wrap">
<div class="cols">
<div><a class="logo" href="/" style="margin-bottom:10px">{LOGO}룰리즈 <small style="font-weight:700;color:var(--muted);font-size:13px">Lullies</small></a><p>오늘 밤은 포근하게 잠들어요.<br>룰리즈는 수면 습관과 휴식을 돕는 서비스예요. 불면증, 수면무호흡 같은 질환의 진단과 치료가 필요하면 전문 진료를 안내해 드려요.</p></div>
<div><h4>잠 돌보기</h4><a href="/tonight/">오늘 밤 · 잠 준비</a><a href="/stories/">잠 이야기</a><a href="/diary/">14일 수면일지</a><a href="/tools/">수면 계산기</a><a href="/test/">잠 유형 테스트</a><a href="/library/">수면 백과</a></div>
<div><h4>함께하기</h4><a href="/community/">커뮤니티</a><a href="/challenges/">수면 챌린지</a><a href="/village/">구름 마을</a><a href="/programs/">프로그램·모임</a><a href="/guide/">구름 등급·뱃지</a><a href="/ranking/">랭킹</a><a href="/shop/">꿀잠 키트</a></div>
<div><h4>룰리즈</h4><a href="/about/">룰리즈 소개</a><a href="/business/">기업·기관 프로그램</a><a href="/host/">진행자·공간 지원</a><a href="/contact/">문의하기</a><a href="/help/">도움이 필요할 때</a><a href="/terms/">이용약관</a><a href="/privacy/"><b>개인정보처리방침</b></a></div>
</div>
<div class="biz">운영 주식회사 블랭크 · 문의 spaceblank0100@gmail.com<br>© 룰리즈 Lullies. 룰리즈의 프로그램과 콘텐츠는 의료 행위가 아니며 질병의 진단·치료를 대신하지 않습니다.</div>
</div></footer>
<nav class="tabbar" aria-label="하단 메뉴">{''.join(f'<a href="{h}"><span>{e}</span>{t}</a>' for h, e, t in TABS)}</nav>
'''

def scripts(js):
    s = f'<script src="/assets/js/core.js?v={VER}"></script>\n'
    for j in (js or '').split(','):
        if j:
            s += f'<script src="/assets/js/{j}.js?v={VER}"></script>\n'
    return s + '<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>\n</html>\n'

def write(path, content):
    out = os.path.join(PUB, path.strip('/'), 'index.html') if path != '/' else os.path.join(PUB, 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(content)

def main():
    urls = []
    for row in PAGES:
        path, src, title, desc, js, index = row[:6]
        og_img = SITE + row[6] if len(row) > 6 else None
        og_title = row[7] if len(row) > 7 else None
        body = open(os.path.join(ROOT, 'tools', 'pages', src + '.html'), encoding='utf-8').read()
        write(path, head(title, desc, path, index, og_img, og_title, src in SLEEP_CSS) + body + FOOT + scripts(js))
        if index:
            urls.append(path)
    # 잠 유형 결과 공유 페이지 (유형별 공유 미리보기)
    types = json.load(open(os.path.join(PUB, 'assets', 'data', 'types.json'), encoding='utf-8'))
    body = open(os.path.join(ROOT, 'tools', 'pages', 'test.html'), encoding='utf-8').read()
    for key, t in types.items():
        p = f'/test/r/{key}/'
        title = f"나의 잠 유형은 {t['name']} | 룰리즈"
        desc = t['short'] + ' 나는 어떤 구름일까요? 14개 질문으로 알아보세요.'
        write(p, head(title, desc, p, True, SITE + f'/assets/img/og-{key}.png', f"{t['emoji']} 나의 잠 유형은 '{t['name']}'") + body.replace('data-preset=""', f'data-preset="{key}"') + FOOT + scripts('test'))
        urls.append(p)
    # 404
    nf = '<section class="sec"><div class="wrap center"><div data-mong="sky" data-mood="sleep" style="width:120px;margin:0 auto"></div><h1 style="font-size:30px;margin:10px 0">구름 사이로 길을 잃었어요</h1><p class="muted">찾는 페이지가 없거나 주소가 바뀌었어요.</p><div class="row" style="justify-content:center;margin-top:22px"><a class="btn" href="/">홈으로</a><a class="btn ghost" href="/stories/">잠 이야기 듣기</a></div></div></section>'
    with open(os.path.join(PUB, '404.html'), 'w', encoding='utf-8') as f:
        f.write(head('페이지를 찾을 수 없어요 | 룰리즈', '룰리즈', '/404', False) + nf + FOOT + scripts(None))
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n'
    open(os.path.join(PUB, 'sitemap.xml'), 'w').write(sm)
    open(os.path.join(PUB, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /my/\nSitemap: {SITE}/sitemap.xml\n')
    print(f'built {len(PAGES)} pages + {len(types)} result pages')

if __name__ == '__main__':
    main()
