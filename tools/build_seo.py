# -*- coding: utf-8 -*-
"""검색·AI 노출용 정적 생성기.  python3 tools/build_seo.py
 - /sleep/ 꿀잠 가이드 글(tools/articles.py) → 정적 페이지
 - /stories/<id>/ 잠 이야기 원고 페이지(meditations.json)
 - 모든 공개 페이지 머리말 정리: 제목·설명·키워드·canonical·OG·구조화 데이터
 - sitemap.xml(색인) · sitemap-pages.xml · rss.xml · llms.txt · llms-full.txt · robots.txt
"""
import json, re, sys, html, datetime
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from articles import ARTICLES, CATS, SRC

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / 'public'
SITE = 'https://lullies.kr'
BRAND = '룰리즈 Lullies'
TODAY = datetime.date.today().isoformat()
PUBLISHED = '2026-12-20'
OG = SITE + '/assets/img/og.png'
E = lambda s: html.escape(s, quote=True)

# ───────── 페이지별 제목·설명·키워드 ─────────
META = {
 '/': ('룰리즈 Lullies · 잠 잘 오는 법부터 수면 기록까지, 수면 플랫폼', '잠이 안 올 때 듣는 잠 이야기와 수면 유도 소리, 14일 수면 기록, 수면 주기·카페인 계산기, 꿀잠 가이드, 낮잠 라운지·눕는 모임 체험, 커뮤니티까지. 밤에는 눈부시지 않은 야간 모드로 볼 수 있어요.', ['수면 플랫폼','잠 잘 오는 법','수면 앱','숙면','불면','수면 기록','수면 계산기','잠 이야기','룰리즈']),
 '/sleep/': ('꿀잠 가이드 · 잠이 안 올 때, 수면 시간, 숙면 방법 총정리 | 룰리즈', '잠이 안 올 때 빨리 잠드는 법, 새벽에 깨는 이유, 적정 수면 시간, 수면 주기 계산, 낮잠, 카페인, 코골이와 수면무호흡까지. 근거를 밝힌 수면 정보를 쉬운 말로 정리했어요.', ['숙면 방법','수면 정보','수면 가이드','잠 안 올때','수면 건강']),
 '/tonight/': ('오늘 밤 잠 준비 · 잠 준비 게이지와 수면 기록 | 룰리즈', '잠들기 전 10분 루틴. 저녁 습관 체크로 채우는 잠 준비 게이지, 아침 수면 기록, 숨 고르기, 빗소리·백색소음 소리 믹서, 잠 카드.', ['잠들기 전 루틴','수면 기록','숨 고르기','백색소음','수면 습관']),
 '/stories/': ('잠 이야기 · 잠 오는 이야기와 수면 유도 명상 | 룰리즈', '잠이 안 올 때 듣는 낭독 잠 이야기, 한밤중 다시 잠드는 SOS, 바디스캔, 걱정 내려놓기, 20분 낮잠 안내까지 16편. 원고를 미리 읽어 볼 수 있어요.', ['잠 오는 이야기','수면 유도','수면 명상','수면 asmr','잠 이야기','바디스캔']),
 '/diary/': ('14일 수면일지 · 수면 기록으로 내 잠 패턴 찾기 | 룰리즈', '첫 주는 평소대로 기록하고, 둘째 주는 한 가지만 바꿔 보는 14일 수면일지. 실제 수면 시간과 잠든 비율을 계산해 줘요. 기록은 내 브라우저에만 저장돼요.', ['수면일지','수면 기록','수면 패턴','수면 다이어리']),
 '/tools/': ('수면 계산기 · 수면 주기, 카페인, 시차, 교대근무 계산 | 룰리즈', '기상 시각에서 거꾸로 계산하는 잠자리 시각(수면 주기), 잘 시각에 남는 카페인, 주말 사회적 시차, 해외여행 시차 적응표, 교대근무 수면표를 무료로 계산해요.', ['수면 계산기','수면 주기 계산','카페인 계산기','시차 적응','교대근무 수면','몇시에 자야']),
 '/test/': ('잠 유형 테스트 · 나는 어떤 구름형일까? 3분 수면 테스트 | 룰리즈', '14개 질문으로 알아보는 여섯 가지 잠 유형. 내 잠버릇과 맞는 꿀잠 루틴, 함께 들으면 좋은 잠 이야기를 알려 드려요.', ['수면 테스트','잠 유형 테스트','수면 유형','심리테스트 잠']),
 '/library/': ('꿀잠 백과 · 수면 백서 15장 요약 | 룰리즈', '잠이 시작되는 원리, 나에게 맞는 수면시간, 아침 습관, 침실, 음식, 아이 잠, 교대근무, 불면과 코골이까지 수면 백서를 15장으로 쉽게 정리했어요.', ['수면 백과','수면 상식','수면 건강 정보','수면 백서']),
 '/village/': ('구름 마을 · 잘 자 편지, 잠꾸러기 도감, 잠 궁합 테스트 | 룰리즈', '소중한 사람에게 보내는 잘 자 편지, 별빛 메모 벽, 36종 잠꾸러기 도감, 잠 궁합 테스트, 밤하늘 갤러리가 있는 구름 마을.', ['잘자 편지','잠 궁합','굿나잇 메시지']),
 '/programs/': ('체험·모임 · 낮잠 라운지, 사운드 배스, 수면 클래스 | 룰리즈', '점심 20분 낮잠 라운지, 함께 눕는 사운드 배스, 요가 니드라, 14일 잠 리셋, 아이 잠 루틴 부모 클래스까지. 일정과 장소를 보고 예약하세요.', ['낮잠 카페','수면 클래스','사운드 배스','요가 니드라','파워냅 라운지']),
 '/challenges/': ('수면 챌린지 · 같은 시각 기상, 아침 빛 10분 | 룰리즈', '같은 시각에 일어나기, 아침 빛 10분, 커피는 점심까지. 혼자 어렵던 수면 습관을 함께하는 챌린지로 만들어요.', ['수면 챌린지','미라클모닝','기상 습관','갓생']),
 '/community/': ('수면 커뮤니티 · 잠 못 드는 밤, 꿀잠 노하우 | 룰리즈', '잠 못 드는 밤 이야기, 굿나잇 한 줄, 꿈 일기, 꿀잠 노하우, 아이와 우리 집 밤, 교대근무 라운지, 프로그램 후기를 나누는 커뮤니티.', ['불면 커뮤니티','수면 고민','꿀잠 노하우','꿈 일기']),
 '/shop/': ('꿀잠 스토어 · 근거 라벨 꿀잠 키트 | 룰리즈', '빛, 소리, 온도, 자세, 기록, 낮잠. 무엇에 도움이 되는지와 근거를 함께 적은 꿀잠 키트. 수면 안대, 귀마개, 무릎 베개, 수면일지 노트.', ['수면 용품','수면 안대','귀마개','숙면 아이템','꿀잠 템']),
 '/lully/': ('룰리와 친구들 · 룰리즈 캐릭터와 굿즈 | 룰리즈', '구름 마을에 사는 잠꾸러기 친구들, 룰리·올리·반짝을 소개해요. 수면 인형, 수면 안대, 무드등 등 룰리 굿즈 출시 알림도 신청할 수 있어요.', ['룰리','룰리즈 캐릭터','수면 인형','캐릭터 굿즈','무드등']),
 '/about/': ('룰리즈 소개 · 잘 자고 싶은 사람들을 위한 수면 플랫폼 | 룰리즈', '룰리즈는 잘 자고 싶은 사람들이 서로의 밤을 돌보는 수면 습관 플랫폼이에요. 무엇을 하는 곳인지, 어떤 원칙으로 정보를 만드는지 소개해요.', ['룰리즈','Lullies','수면 플랫폼','수면 스타트업']),
 '/business/': ('기업·기관 수면 프로그램 · 임직원 수면 워크숍 | 룰리즈', '교대근무 조직, 야근 많은 팀을 위한 수면 워크숍, 사옥 근처 낮잠 라운지, 익명 수면 리포트. 기업 복지와 안전 관리를 위한 수면 프로그램.', ['기업 수면 프로그램','임직원 복지','수면 워크숍','교대근무 안전']),
 '/host/': ('진행자·공간 지원 · 사운드 배스, 수면 코치, 공간 제휴 | 룰리즈', '사운드 배스·요가 니드라 진행자, 수면 코치, 낮잠 라운지와 눕는 모임을 열 공간 운영자를 찾아요.', ['공간 제휴','명상 강사 모집','사운드 배스 진행자']),
 '/help/': ('도움이 필요할 때 · 불면과 마음이 힘들 때 연락처 | 룰리즈', '잠 못 드는 밤과 힘든 마음이 오래 이어질 때 연락할 곳. 자살예방상담 109, 정신건강위기상담 1577-0199, 수면 진료 안내.', ['불면 상담','정신건강 상담','수면 클리닉']),
 '/guide/': ('구름 등급·뱃지 안내 · 솜 받는 법 | 룰리즈', '이슬에서 은하수까지 일곱 구름 등급, 솜 받는 법, 뱃지 42종 안내.', ['룰리즈 등급','솜 포인트']),
 '/ranking/': ('이번 주 솜 랭킹 | 룰리즈', '이번 주 솜 랭킹, 응원왕, 기록왕, 이야기 청취왕.', ['랭킹']),
 '/village/letter/': ('잘 자 편지 · 굿나잇 메시지 보내기 | 룰리즈', '소중한 사람의 좋은 점을 밤하늘 선물 세 개로 골라 잘 자 편지를 보내요. 카카오톡으로 링크를 보낼 수 있어요.', ['굿나잇 메시지','잘자 문자','잘자요 편지']),
 '/village/pair/': ('잠 궁합 테스트 · 우리의 밤, 얼마나 잘 맞을까 | 룰리즈', '함께 자는 사람과 둘이 하는 잠 궁합 테스트 10문항. 잠버릇과 꿀잠 조건을 비교해 서로에게 맞는 밤을 찾아요.', ['잠 궁합','커플 테스트','부부 수면']),
 '/village/capsule/': ('잠꾸러기 도감 · 하루 한 번 구름 알 열기 | 룰리즈', '하루 한 번 구름 알을 열고 36종 잠꾸러기 친구들을 모아요.', ['잠꾸러기 도감']),
 '/village/wall/': ('별빛 메모 벽 · 이름 없이 남기는 굿나잇 한 줄 | 룰리즈', '잠 못 드는 누군가에게 이름 없이 띄우는 굿나잇 한 줄.', ['굿나잇 한 줄','위로 한마디']),
 '/village/gallery/': ('밤하늘 갤러리 | 룰리즈', '지난밤의 아침 하늘과 잠 기분으로 만드는 세상에 하나뿐인 밤하늘 그림.', ['밤하늘 그림']),
 '/contact/': ('문의하기 | 룰리즈', '룰리즈에 궁금한 점, 제휴 제안을 남겨 주세요.', ['룰리즈 문의']),
}
NOINDEX = {'/my/', '/login/', '/signup/', '/signup/complete/', '/community/write/', '/village/letter/view/', '/stories/play/', '/404.html'}
CRUMB = {'sleep': '꿀잠 가이드', 'stories': '잠 이야기', 'village': '구름 마을', 'test': '잠 유형 테스트', 'r': '결과', 'community': '커뮤니티', 'programs': '체험·모임',
         'library': '꿀잠 백과', 'tools': '수면 계산기', 'tonight': '오늘 밤', 'diary': '수면일지', 'shop': '꿀잠 스토어', 'lully': '룰리와 친구들', 'about': '소개',
         'letter': '잘 자 편지', 'pair': '잠 궁합', 'capsule': '잠꾸러기 도감', 'wall': '별빛 메모 벽', 'gallery': '밤하늘 갤러리', 'challenges': '챌린지', 'business': '기업·기관',
         'host': '진행자·공간', 'help': '도움이 필요할 때', 'guide': '등급 안내', 'ranking': '랭킹', 'contact': '문의', 'privacy': '개인정보처리방침', 'terms': '이용약관'}


ABOUT_FAQ = [
 ('룰리즈는 어떤 서비스인가요?', '룰리즈(Lullies)는 잘 자고 싶은 사람을 위한 한국어 수면 습관 플랫폼이에요. 잠 이야기와 소리, 14일 수면 기록, 수면 계산기, 근거를 밝힌 꿀잠 가이드, 낮잠 라운지·눕는 모임 같은 오프라인 체험, 커뮤니티를 한곳에서 이용할 수 있어요.'),
 ('룰리즈는 무료인가요?', '잠 이야기, 수면 기록, 수면 계산기, 꿀잠 가이드, 커뮤니티는 무료로 쓸 수 있어요. 오프라인 체험·모임과 꿀잠 키트는 프로그램과 상품마다 비용이 있어요.'),
 ('앱을 설치해야 하나요?', '설치 없이 휴대폰과 PC 브라우저에서 바로 쓸 수 있어요. 휴대폰 홈 화면에 추가하면 앱처럼 열 수 있어요.'),
 ('밤에 화면이 눈부시지 않나요?', '기본·야간·자동 세 가지 화면 모드가 있어요. 자동으로 두면 밤 9시부터 아침 6시까지 어두운 야간 모드로 바뀌어요.'),
 ('수면 기록은 누가 볼 수 있나요?', '아침 수면 기록은 본인만 볼 수 있고, 14일 수면일지는 내 브라우저에만 저장돼요.'),
 ('룰리즈가 불면증을 치료해 주나요?', '아니에요. 룰리즈는 수면 습관을 돕는 서비스로 진단이나 치료를 대신하지 않아요. 불면이 3개월 넘게 이어지거나 코골이·숨 멈춤, 심한 낮 졸음이 있다면 전문의와 상담하도록 안내해요.'),
 ('룰리는 누구인가요?', '룰리는 룰리즈의 캐릭터로, 세상에서 제일 잘 자는 구름이에요. 잠 못 드는 올빼미 올리, 꿈길을 밝혀 주는 꼬마별 반짝과 함께 구름 마을에 살아요.'),
]

ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": "룰리즈", "alternateName": ["Lullies", "룰리즈 Lullies"], "url": SITE + "/",
       "logo": {"@type": "ImageObject", "url": SITE + "/assets/img/icon-512.png", "width": 512, "height": 512},
       "description": "잘 자고 싶은 사람을 위한 수면 습관 플랫폼. 잠 이야기, 수면 기록, 수면 계산기, 꿀잠 가이드, 낮잠 라운지와 눕는 모임 체험, 커뮤니티를 운영해요.",
       "email": "spaceblank0100@gmail.com", "areaServed": "KR", "knowsLanguage": "ko"}
WEBSITE = {"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "룰리즈", "alternateName": "Lullies", "inLanguage": "ko-KR", "publisher": {"@id": SITE + "/#org"}}


def crumbs(path, title=None):
    parts = [p for p in path.strip('/').split('/') if p]
    items = [{"@type": "ListItem", "position": 1, "name": "룰리즈", "item": SITE + "/"}]
    acc = ''
    for i, p in enumerate(parts):
        acc += '/' + p
        name = title if (i == len(parts) - 1 and title) else CRUMB.get(p, p)
        items.append({"@type": "ListItem", "position": i + 2, "name": name, "item": SITE + acc + '/'})
    return {"@type": "BreadcrumbList", "itemListElement": items}


def ld(objs):
    g = {"@context": "https://schema.org", "@graph": objs}
    return '<script type="application/ld+json" id="ld">' + json.dumps(g, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>'


def set_head(s, path, title, desc, kw=None, og_type='website', graph=None, noindex=False):
    """제목·설명·canonical·OG·트위터·키워드·구조화 데이터를 한 번에 정리"""
    s = s.replace('https://lullies.pages.dev', SITE)
    s = re.sub(r'<title>.*?</title>', '<title>' + E(title) + '</title>', s, count=1, flags=re.S)
    # 기존 SEO 줄 제거 후 새로 넣기
    s = re.sub(r'\n?<meta name="description"[^>]*>', '', s)
    s = re.sub(r'\n?<meta name="keywords"[^>]*>', '', s)
    s = re.sub(r'\n?<meta name="robots"[^>]*>', '', s)
    s = re.sub(r'\n?<link rel="canonical"[^>]*>', '', s)
    s = re.sub(r'\n?<link rel="alternate" type="application/rss\+xml"[^>]*>', '', s)
    s = re.sub(r'<meta (property|name)="(og|twitter):[^"]*" content="[^"]*">', '', s)
    s = re.sub(r'\n?<script type="application/ld\+json" id="ld">.*?</script>', '', s, flags=re.S)
    s = re.sub(r'\n\s*\n', '\n', s)
    url = SITE + path
    t2 = title.split(' | ')[0]
    head = [
        '<meta name="description" content="' + E(desc) + '">',
        ('<meta name="keywords" content="' + E(','.join(kw)) + '">') if kw else '',
        '<meta name="robots" content="' + ('noindex,follow' if noindex else 'index,follow,max-image-preview:large,max-snippet:-1') + '">',
        '<link rel="canonical" href="' + url + '">',
        '<link rel="alternate" type="application/rss+xml" title="룰리즈 꿀잠 가이드" href="' + SITE + '/rss.xml">',
        '<meta property="og:type" content="' + og_type + '"><meta property="og:site_name" content="' + BRAND + '"><meta property="og:locale" content="ko_KR">',
        '<meta property="og:title" content="' + E(t2) + '"><meta property="og:description" content="' + E(desc) + '">',
        '<meta property="og:url" content="' + url + '"><meta property="og:image" content="' + OG + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="룰리즈 캐릭터 룰리">',
        '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + E(t2) + '"><meta name="twitter:description" content="' + E(desc) + '"><meta name="twitter:image" content="' + OG + '">',
    ]
    if not noindex:
        g = list(graph or [])
        if not any(o.get('@type') == 'BreadcrumbList' for o in g) and path != '/':
            g.append(crumbs(path, t2 if path.count('/') > 2 else None))
        if not any(o.get('@type') in ('WebPage', 'Article', 'CollectionPage', 'FAQPage', 'AboutPage', 'CreativeWork') for o in g):
            g.append({"@type": "WebPage", "@id": url + "#page", "url": url, "name": t2, "description": desc, "inLanguage": "ko-KR", "isPartOf": {"@id": SITE + "/#site"}})
        if path != '/':
            g = [{"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": "룰리즈"}] + g
        head.append(ld(g))
    block = '\n'.join(h for h in head if h)
    s = s.replace('<meta name="viewport"', block + '\n<meta name="viewport"', 1) if False else s
    s = re.sub(r'(</title>)', r'\1\n' + block.replace('\\', '\\\\'), s, count=1)
    return s


# ───────── 공통 틀 ─────────
BASE = (PUB / 'about/index.html').read_text()
def page(path, title, desc, main, kw=None, og_type='website', graph=None, extra_js=''):
    s = BASE
    i, j = s.index('<main id="main">'), s.index('</main>') + len('</main>')
    s = s[:i] + main + s[j:]
    s = set_head(s, path, title, desc, kw, og_type, graph)
    if extra_js:
        s = s.replace('</body>', extra_js + '\n</body>')
    out = PUB / path.strip('/') / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(s)


def block_html(b):
    if isinstance(b, str):
        return '<p>' + b + '</p>'
    if isinstance(b, list):
        return '<ul>' + ''.join('<li>' + x + '</li>' for x in b) + '</ul>'
    if b[0] == 'table':
        return '<div class="ar-table"><table><thead><tr>' + ''.join('<th>' + h + '</th>' for h in b[1]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>' + c + '</td>' for c in r) + '</tr>' for r in b[2]) + '</tbody></table></div>'
    if b[0] == 'tip':
        return '<p class="ar-tip"><span data-lully="smile"></span><span>' + b[1] + '</span></p>'
    return ''


def strip(t): return re.sub(r'<[^>]+>', '', t)


def plain_blocks(blocks):
    out = []
    for b in blocks:
        if isinstance(b, str): out.append(strip(b))
        elif isinstance(b, list): out += ['- ' + strip(x) for x in b]
        elif b[0] == 'table': out.append(' | '.join(b[1])); out += [' | '.join(strip(c) for c in r) for r in b[2]]
        elif b[0] == 'tip': out.append('참고: ' + strip(b[1]))
    return out


BY = {a['slug']: a for a in ARTICLES}


def build_articles():
    for a in ARTICLES:
        path = '/sleep/' + a['slug'] + '/'
        chars = len(strip(a['answer'])) + sum(len(x) for _, bl in a['sections'] for x in plain_blocks(bl)) + sum(len(q) + len(x) for q, x in a['faq'])
        mins = max(2, round(chars / 600))
        toc = ''.join('<li><a href="#s' + str(i + 1) + '">' + E(h) + '</a></li>' for i, (h, _) in enumerate(a['sections']))
        secs = ''.join('<section class="ar-sec" id="s' + str(i + 1) + '"><h2>' + E(h) + '</h2>' + ''.join(block_html(b) for b in bl) + '</section>' for i, (h, bl) in enumerate(a['sections']))
        faq = ''.join('<details class="ar-faq"><summary><h3>' + E(q) + '</h3></summary><p>' + E(x) + '</p></details>' for q, x in a['faq'])
        tools = ''.join('<a href="' + u + '">' + E(l) + '</a>' for l, u in a['tools'])
        rel = ''.join('<a class="ar-rel" href="/sleep/' + r + '/"><small>' + CATS[BY[r]['cat']] + '</small><b>' + E(BY[r]['title']) + '</b></a>' for r in a['related'] if r in BY)
        src = ''.join('<li><a href="' + SRC[k][1] + '" target="_blank" rel="noopener">' + E(SRC[k][0]) + '</a></li>' for k in a['src'])
        main = f'''<main id="main" class="ar">
<div class="wrap ar-wrap">
  <nav class="ar-bc" aria-label="현재 위치"><a href="/">홈</a><span>›</span><a href="/sleep/">꿀잠 가이드</a><span>›</span><a href="/sleep/#{a['cat']}">{CATS[a['cat']]}</a></nav>
  <article class="ar-body">
    <header class="ar-hd">
      <p class="ar-cat">{CATS[a['cat']]}</p>
      <h1>{E(a['title'])}</h1>
      <p class="ar-meta">룰리즈 꿀잠 가이드 · 최종 검토 {TODAY.replace('-', '.')} · 읽는 데 {mins}분</p>
    </header>
    <div class="ar-answer"><div class="ar-answer-art" data-lully="happy"></div><div><b>한눈에 보는 답</b><p>{a['answer']}</p></div></div>
    <nav class="ar-toc" aria-label="목차"><b>이 글의 순서</b><ol>{toc}<li><a href="#faq">자주 묻는 질문</a></li></ol></nav>
    {secs}
    <section class="ar-sec" id="faq"><h2>자주 묻는 질문</h2>{faq}</section>
    <section class="ar-try"><b>룰리즈에서 바로 해 보기</b><div>{tools}</div></section>
    <section class="ar-src"><h2>참고 자료</h2><ul>{src}</ul>
      <p class="ar-note">이 글은 수면 습관에 관한 일반 정보예요. 진단이나 치료를 대신하지 않으며, 증상이 오래가거나 걱정된다면 전문의와 상담하세요.</p></section>
  </article>
  <aside class="ar-side"><b>함께 읽으면 좋은 글</b>{rel}<a class="ar-rel all" href="/sleep/"><b>꿀잠 가이드 전체 보기</b></a></aside>
</div>
</main>'''
        url = SITE + path
        graph = [
            {"@type": "Article", "@id": url + "#article", "headline": a['title'], "description": a['desc'], "url": url, "mainEntityOfPage": url,
             "inLanguage": "ko-KR", "datePublished": PUBLISHED, "dateModified": TODAY, "image": OG, "keywords": ', '.join(a['kw']),
             "articleSection": CATS[a['cat']], "author": {"@id": SITE + "/#org"}, "publisher": {"@id": SITE + "/#org"},
             "abstract": strip(a['answer']), "citation": [SRC[k][1] for k in a['src']]},
            {"@type": "FAQPage", "@id": url + "#faq", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": x}} for q, x in a['faq']]},
            ORG,
            crumbs('/sleep/' + a['cat'] + '/' if False else path, a['title']),
        ]
        # 브레드크럼: 홈 › 꿀잠 가이드 › 글
        graph[-1] = {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "룰리즈", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "꿀잠 가이드", "item": SITE + "/sleep/"},
            {"@type": "ListItem", "position": 3, "name": a['title'], "item": url}]}
        page(path, a['seo'] + ' | 룰리즈', a['desc'], main, a['kw'], 'article', graph)


def build_hub():
    cards = ''
    for c, name in CATS.items():
        items = [a for a in ARTICLES if a['cat'] == c]
        cards += '<section class="sg-cat" id="' + c + '"><h2>' + name + '</h2><div class="sg-list">' + ''.join(
            '<a href="/sleep/' + a['slug'] + '/"><b>' + E(a['title']) + '</b><p>' + E(a['desc']) + '</p></a>' for a in items) + '</div></section>'
    pop = ['cant-sleep', 'how-much-sleep', 'sleep-cycle', 'waking-at-night', 'power-nap', 'caffeine']
    quick = ''.join('<li><a href="/sleep/' + s + '/#faq">' + E(BY[s]['faq'][0][0]) + '</a></li>' for s in pop)
    main = f'''<main id="main" class="sg">
<section class="page-hd"><div class="wrap"><p class="eyebrow">꿀잠 가이드</p><h1>잠에 관한 궁금증,<br>근거 있는 답으로 정리했어요</h1>
<p class="lead">잠이 안 올 때, 새벽에 자꾸 깰 때, 몇 시간 자야 할지 헷갈릴 때. 미국수면의학회, 질병관리청 등의 자료를 바탕으로 쉬운 말로 풀었어요. 더 짧은 요약은 <a class="link" href="/library/">꿀잠 백과</a>에 있어요.</p></div></section>
<div class="wrap sg-wrap">
  <nav class="sg-jump" aria-label="주제">{''.join('<a href="#' + c + '">' + n + '</a>' for c, n in CATS.items())}</nav>
  <section class="sg-q"><h2>자주 묻는 질문 모음</h2><ol>{quick}</ol></section>
  {cards}
</div>
</main>'''
    url = SITE + '/sleep/'
    graph = [{"@type": "CollectionPage", "@id": url + "#page", "url": url, "name": "꿀잠 가이드", "description": META['/sleep/'][1], "inLanguage": "ko-KR", "isPartOf": {"@id": SITE + "/#site"},
              "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": SITE + '/sleep/' + a['slug'] + '/', "name": a['title']} for i, a in enumerate(ARTICLES)]}}, ORG]
    t, d, k = META['/sleep/']
    page('/sleep/', t, d, main, k, 'website', graph)


def build_stories():
    md = json.loads((PUB / 'assets/data/meditations.json').read_text())
    items = md['items']
    for m in items:
        path = '/stories/' + m['id'] + '/'
        title = m['title']
        kind = '잠 이야기' if m['id'].startswith('story_') else '수면 안내'
        lines = ''.join('<p>' + E(c[1]) + '</p>' for c in m.get('cues', []))
        others = [x for x in items if x['id'] != m['id'] and (x['slot'] == m['slot'] or set(x.get('themes', [])) & set(m.get('themes', [])))][:4]
        rel = ''.join('<a class="ar-rel" href="/stories/' + x['id'] + '/"><small>' + str(x['min']) + '분</small><b>' + E(x['title']) + '</b></a>' for x in others)
        slot = {'night': '밤', 'day': '낮', 'morning': '아침'}.get(m['slot'], '')
        desc = m['desc'] + ' ' + str(m['min']) + '분 동안 ' + ', '.join(m.get('themes', [])) + '에 듣기 좋은 ' + kind + '예요. 원고를 미리 읽고 바로 들어 보세요.'
        main = f'''<main id="main" class="ar">
<div class="wrap ar-wrap">
  <nav class="ar-bc" aria-label="현재 위치"><a href="/">홈</a><span>›</span><a href="/stories/">잠 이야기</a></nav>
  <article class="ar-body">
    <header class="ar-hd"><p class="ar-cat">{kind} · {slot} · {m['min']}분</p><h1>{E(title)}</h1><p class="ar-meta">{E(m['desc'])}</p></header>
    <div class="ar-answer"><div class="ar-answer-art" data-lully="sleep"></div><div><b>이럴 때 들어요</b><p>{E(', '.join(m.get('themes', [])))}. 화면을 어둡게 하고 눈을 감은 채 들어도 괜찮아요. 배경 소리와 함께 재생돼요.</p>
      <a class="btn" style="margin-top:12px" href="/stories/play/?id={m['id']}" data-track="story:play-{m['id']}">지금 들으며 잠들기</a></div></div>
    <section class="ar-sec ar-script"><h2>안내 원고</h2>{lines}</section>
    <section class="ar-try"><b>함께 쓰면 좋은 기능</b><div><a href="/tonight/">잠 준비 게이지</a><a href="/tools/#bedtime">잠자리 시각 계산</a><a href="/sleep/cant-sleep/">잠이 안 올 때 읽는 글</a></div></section>
    <p class="ar-note">룰리즈 잠 이야기는 휴식을 돕는 안내예요. 의학적 치료를 대신하지 않아요.</p>
  </article>
  <aside class="ar-side"><b>비슷한 이야기</b>{rel}<a class="ar-rel all" href="/stories/"><b>잠 이야기 전체 보기</b></a></aside>
</div>
</main>'''
        url = SITE + path
        graph = [{"@type": "CreativeWork", "@id": url + "#work", "name": title, "description": desc, "url": url, "inLanguage": "ko-KR", "timeRequired": 'PT' + str(m['min']) + 'M',
                  "genre": kind, "keywords": ', '.join(m.get('themes', []) + ['수면 유도', '잠 오는 이야기']), "text": ' '.join(c[1] for c in m.get('cues', [])), "publisher": {"@id": SITE + "/#org"}, "isAccessibleForFree": True},
                 ORG, {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "룰리즈", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": "잠 이야기", "item": SITE + "/stories/"}, {"@type": "ListItem", "position": 3, "name": title, "item": url}]}]
        page(path, title + ' · ' + str(m['min']) + '분 ' + kind + ' | 룰리즈', desc, main, m.get('themes', []) + ['잠 오는 이야기', '수면 유도', '수면 명상'], 'article', graph)
    hub = PUB / 'stories/index.html'
    h = hub.read_text()
    box = '<section class="sec" id="story-index"><div class="wrap"><h2 style="font-size:clamp(22px,2.6vw,28px);font-weight:800;margin-bottom:6px">이야기 원고 미리 읽기</h2><p class="muted" style="margin-bottom:16px">듣기 전에 어떤 이야기인지 먼저 읽어 볼 수 있어요.</p><div class="sg-list">' + ''.join(
        '<a href="/stories/' + m['id'] + '/"><b>' + E(m['title']) + '</b><p>' + str(m['min']) + '분 · ' + E(m['desc']) + '</p></a>' for m in items) + '</div></div></section>'
    h = re.sub(r'<section class="sec" id="story-index">.*?</section>', '', h, flags=re.S)
    h = h.replace('</main>', box + '\n</main>', 1)
    hub.write_text(h)
    return items


def all_pages():
    out = []
    for p in sorted(PUB.rglob('index.html')):
        rel = '/' + str(p.parent.relative_to(PUB)).replace('\\', '/') + '/'
        rel = '/' if rel == '/./' else rel
        if rel.startswith('/admin'): continue
        out.append((rel, p))
    return out


def normalize_existing():
    gen = {'/sleep/'} | {'/sleep/' + a['slug'] + '/' for a in ARTICLES}
    for rel, p in all_pages():
        if rel in gen or (rel.startswith('/stories/') and rel not in ('/stories/', '/stories/play/')): continue
        s = p.read_text()
        t = re.search(r'<title>(.*?)</title>', s, re.S).group(1)
        d = re.search(r'<meta name="description" content="([^"]*)"', s)
        d = html.unescape(d.group(1)) if d else BRAND
        kw = None
        if rel in META: t, d, kw = META[rel]
        t = html.unescape(t)
        graph = None
        if rel == '/':
            graph = [ORG, WEBSITE, {"@type": "WebPage", "@id": SITE + "/#page", "url": SITE + "/", "name": t, "description": d, "inLanguage": "ko-KR", "isPartOf": {"@id": SITE + "/#site"}, "about": {"@id": SITE + "/#org"}}]
        if rel == '/about/':
            graph = [ORG, {"@type": "AboutPage", "url": SITE + "/about/", "name": t, "description": d, "inLanguage": "ko-KR", "about": {"@id": SITE + "/#org"}},
                     {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": x}} for q, x in ABOUT_FAQ]}]
            if 'id="about-faq"' not in s:
                box = '<section class="sec" id="about-faq"><div class="wrap" style="max-width:860px"><h2 style="font-size:clamp(22px,2.6vw,28px);font-weight:800;margin-bottom:14px">룰리즈에 대해 자주 묻는 질문</h2><div class="card ab-faq">' + ''.join('<details class="ar-faq"><summary><h3>' + E(q) + '</h3></summary><p>' + E(x) + '</p></details>' for q, x in ABOUT_FAQ) + '</div></div></section>\n</main>'
                s = s.replace('</main>', box, 1)
        if rel == '/tools/':
            graph = [{"@type": "WebApplication", "name": "룰리즈 수면 계산기", "url": SITE + "/tools/", "applicationCategory": "HealthApplication", "operatingSystem": "Web", "inLanguage": "ko-KR",
                      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "KRW"}, "featureList": ["수면 주기로 잠자리 시각 계산", "카페인 잔량 계산", "사회적 시차 계산", "해외여행 시차 적응표", "교대근무 수면표"]}]
        if rel.startswith('/test/r/'):
            graph = None
        noindex = rel in NOINDEX
        s = set_head(s, rel, t, d, kw, 'website', graph, noindex)
        p.write_text(s)
    p = PUB / '404.html'
    s = p.read_text(); s = set_head(s, '/404.html', '페이지를 찾을 수 없어요 | 룰리즈', '찾으시는 페이지가 없어요. 룰리즈 홈에서 다시 시작해 보세요.', None, 'website', None, True); p.write_text(s)


def sitemaps(stories):
    urls = []
    pri = {'/': '1.0', '/sleep/': '0.9', '/stories/': '0.8', '/tools/': '0.8', '/tonight/': '0.8', '/library/': '0.8', '/test/': '0.8', '/programs/': '0.8'}
    for rel, p in all_pages():
        if rel in NOINDEX or rel in ('/community/post/', '/programs/view/', '/privacy/', '/terms/'): continue
        pr = pri.get(rel, '0.7' if rel.startswith('/sleep/') or rel.startswith('/stories/') else '0.5')
        cf = 'weekly' if rel.startswith('/sleep/') or rel in pri else 'monthly'
        urls.append('<url><loc>' + SITE + rel + '</loc><lastmod>' + TODAY + '</lastmod><changefreq>' + cf + '</changefreq><priority>' + pr + '</priority></url>')
    for rel in ('/privacy/', '/terms/'):
        urls.append('<url><loc>' + SITE + rel + '</loc><lastmod>' + TODAY + '</lastmod><changefreq>yearly</changefreq><priority>0.2</priority></url>')
    (PUB / 'sitemap-pages.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(urls) + '\n</urlset>\n')
    (PUB / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        '<sitemap><loc>' + SITE + '/sitemap-pages.xml</loc><lastmod>' + TODAY + '</lastmod></sitemap>\n'
        '<sitemap><loc>' + SITE + '/sitemap-community.xml</loc></sitemap>\n</sitemapindex>\n')
    # RSS
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%a, %d %b %Y %H:%M:%S +0900')
    items = ''.join('<item><title>' + E(a['title']) + '</title><link>' + SITE + '/sleep/' + a['slug'] + '/</link><guid>' + SITE + '/sleep/' + a['slug'] + '/</guid><category>' + CATS[a['cat']] + '</category><description>' + E(a['desc']) + '</description><pubDate>' + now + '</pubDate></item>\n' for a in ARTICLES)
    items += ''.join('<item><title>' + E(m['title']) + '</title><link>' + SITE + '/stories/' + m['id'] + '/</link><guid>' + SITE + '/stories/' + m['id'] + '/</guid><category>잠 이야기</category><description>' + E(m['desc']) + '</description><pubDate>' + now + '</pubDate></item>\n' for m in stories)
    (PUB / 'rss.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>룰리즈 꿀잠 가이드</title><link>' + SITE + '/</link><description>잠이 안 올 때, 수면 시간, 숙면 방법. 룰리즈가 근거를 밝혀 정리한 수면 정보와 잠 이야기.</description><language>ko</language><lastBuildDate>' + now + '</lastBuildDate><atom:link href="' + SITE + '/rss.xml" rel="self" type="application/rss+xml"/>\n' + items + '</channel></rss>\n')


def llms(stories):
    feats = ['오늘 밤(/tonight/): 잠 준비 게이지, 아침 수면 기록, 숨 고르기, 소리 믹서, 잠 카드',
             '잠 이야기(/stories/): 낭독 잠 이야기, 한밤중 SOS, 바디스캔, 걱정 내려놓기, 20분 낮잠 등 16편(원고 공개)',
             '14일 수면일지(/diary/): 첫 주 기록, 둘째 주 한 가지 바꾸기. 브라우저에만 저장',
             '수면 계산기(/tools/): 수면 주기로 잠자리 시각 역산, 카페인 잔량, 사회적 시차, 해외여행 시차표, 교대근무 수면표',
             '잠 유형 테스트(/test/): 14문항, 여섯 가지 구름 유형',
             '꿀잠 가이드(/sleep/)와 꿀잠 백과(/library/): 근거를 밝힌 수면 정보',
             '체험·모임(/programs/): 점심 20분 낮잠 라운지, 사운드 배스, 요가 니드라, 14일 잠 리셋, 아이 잠 루틴 부모 클래스',
             '커뮤니티(/community/), 구름 마을(/village/): 잘 자 편지, 잠 궁합 테스트, 잠꾸러기 도감',
             '꿀잠 스토어(/shop/): 근거 라벨을 붙인 수면 키트',
             '기본·야간 모드: 밤 9시~아침 6시 자동 야간 화면',
             '캐릭터(/lully/): 룰리(잘 자는 구름), 올리(잠 못 드는 올빼미), 반짝(꼬마별)']
    s = ['# 룰리즈 (Lullies)', '', '> 잘 자고 싶은 사람을 위한 한국어 수면 습관 플랫폼. 잠 이야기, 수면 기록, 수면 계산기, 근거 있는 수면 정보(꿀잠 가이드), 낮잠 라운지·눕는 모임 체험, 커뮤니티를 제공해요. 사이트: ' + SITE + '/', '',
         '운영 원칙: 진단·치료를 약속하지 않고, 수면제·보충제를 권하거나 팔지 않아요. 수면무호흡·운전 중 졸음·기분 변화 신호는 진료를 먼저 안내해요. 글에는 참고 자료를 밝혀요.', '',
         '## 주요 기능'] + ['- ' + f for f in feats] + ['', '## 꿀잠 가이드']
    for a in ARTICLES:
        s.append('- [' + a['title'] + '](' + SITE + '/sleep/' + a['slug'] + '/): ' + strip(a['answer']))
    s += ['', '## 잠 이야기']
    s += ['- [' + m['title'] + '](' + SITE + '/stories/' + m['id'] + '/): ' + m['desc'] + ' (' + str(m['min']) + '분)' for m in stories]
    s += ['', '## 더 보기', '- [전체 글 본문](' + SITE + '/llms-full.txt)', '- [사이트맵](' + SITE + '/sitemap.xml)', '- [문의](' + SITE + '/contact/) · spaceblank0100@gmail.com']
    (PUB / 'llms.txt').write_text('\n'.join(s) + '\n')
    full = ['# 룰리즈 꿀잠 가이드 전체 본문', '', '출처: ' + SITE + '/sleep/ · 최종 검토 ' + TODAY, '']
    for a in ARTICLES:
        full += ['## ' + a['title'], 'URL: ' + SITE + '/sleep/' + a['slug'] + '/', '', '요약 답: ' + strip(a['answer']), '']
        for h, bl in a['sections']:
            full += ['### ' + h] + plain_blocks(bl) + ['']
        full += ['### 자주 묻는 질문'] + ['Q. ' + q + '\nA. ' + x for q, x in a['faq']] + ['', '참고: ' + ', '.join(SRC[k][0] for k in a['src']), '', '---', '']
    (PUB / 'llms-full.txt').write_text('\n'.join(full) + '\n')


# 다음 웹마스터도구 소유 확인 (2026-12-21 발급)
DAUM_LINE = '#DaumWebMasterTool:7bf7423e1f18fdcb60876c0ee3bbd4219f83041189bc83a0a1ad77002f7bea5e:52/+Ob5WPIdvMu1wVX31Ew=='


def robots():
    bots = ['Googlebot', 'Bingbot', 'Yeti', 'Daum', 'DaumApps', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot', 'Applebot-Extended']
    dis = ['/admin/', '/api/', '/my/', '/login/', '/signup/', '/community/write/']
    s = ['# 룰리즈 robots.txt — 검색엔진과 AI 검색 모두 환영해요', 'User-agent: *', 'Allow: /'] + ['Disallow: ' + d for d in dis] + ['']
    for b in bots:
        s += ['User-agent: ' + b, 'Allow: /'] + ['Disallow: ' + d for d in dis] + ['']
    s += ['Sitemap: ' + SITE + '/sitemap.xml', '', DAUM_LINE, '']
    (PUB / 'robots.txt').write_text('\n'.join(s))


if __name__ == '__main__':
    build_articles()
    build_hub()
    st = build_stories()
    normalize_existing()
    sitemaps(st)
    llms(st)
    robots()
    print('articles', len(ARTICLES), 'stories', len(st), 'pages', len(all_pages()))
