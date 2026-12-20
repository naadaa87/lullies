"""모든 공개 페이지의 머리말·로고·메뉴·하단 탭을 한 번에 맞춥니다.  python3 tools/update_pages.py"""
import re, sys
from pathlib import Path
PUB = Path(__file__).resolve().parent.parent / 'public'
VER = '20261220S'
MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 33H31C36 33 39 29 38 25C40 22 39 17 34 16C34 11 29 8 24 10C22 6 16 6 14 10C9 9 5 13 6 18C3 20 2 26 5 29C6 31 7 33 9 33Z" fill="#fff" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 23q2 2 4 0M23 23q2 2 4 0" stroke="#1F2A44" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="12.5" cy="27" rx="2.2" ry="1.4" fill="#FFB3C7"/><ellipse cx="27.5" cy="27" rx="2.2" ry="1.4" fill="#FFB3C7"/><path d="M12 13C13 6 19 2 25 3C30 4 33 7 35 11C32 10 30 11 29 13C24 11 17 11 12 13Z" fill="#3B6FF5" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35.5" cy="12" r="2.8" fill="#FFD45C" stroke="#1F2A44" stroke-width="1.8"/></svg>'
BOOT = ("<script>window.TM_VER='" + VER + "';(function(){try{var p=localStorage.getItem('lly_theme')||'auto',h=new Date().getHours(),d=false;"
        "try{d=matchMedia('(prefers-color-scheme: dark)').matches}catch(e){}var t=p==='auto'?(h>=21||h<6||d?'night':'day'):p;"
        "var e=document.documentElement;e.setAttribute('data-theme',t);e.setAttribute('data-theme-pref',p)}catch(e){}})()</script>")
NAV = ('<nav class="nav" aria-label="주 메뉴"><a href="/tonight/">오늘 밤</a><a href="/stories/">잠 이야기</a><a href="/diary/">수면 기록</a>'
       '<a href="/sleep/">꿀잠 가이드</a><a href="/programs/">체험·모임</a><a href="/community/">커뮤니티</a><a href="/shop/">스토어</a><a href="/lully/">룰리<span class="new">N</span></a></nav>')
I = lambda d: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'
TAB = ('<nav class="tabbar" aria-label="하단 메뉴">'
       '<a href="/">' + I('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>') + '홈</a>'
       '<a href="/tonight/">' + I('<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z"/>') + '오늘 밤</a>'
       '<a href="/stories/">' + I('<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>') + '잠 이야기</a>'
       '<a href="/community/">' + I('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>') + '커뮤니티</a>'
       '<a href="/my/">' + I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>') + '마이</a></nav>')

def fix(path):
    s = path.read_text(); o = s
    s = re.sub(r"<script>window\.TM_VER='[^']*'(;\(function\(\)\{.*?\}\)\(\))?</script>", lambda m: BOOT, s, count=1)
    s = re.sub(r'\?v=[0-9A-Za-z]+', '?v=' + VER, s)
    if 'night.css' not in s: s = re.sub(r'(<link rel="stylesheet" href="/assets/css/app\.css\?v=[^"]+">)', r'\1\n<link rel="stylesheet" href="/assets/css/night.css?v=' + VER + '">', s, count=1)
    if 'lully.js' not in s: s = s.replace('<script src="/assets/js/core.js', '<script src="/assets/js/lully.js?v=' + VER + '"></script>\n<script src="/assets/js/core.js', 1)
    s = re.sub(r'(<a class="logo" href="/"[^>]*>)<svg.*?</svg>', lambda m: m.group(1) + MARK, s, flags=re.S)
    s = re.sub(r'<nav class="nav" aria-label="주 메뉴">.*?</nav>', NAV, s, count=1, flags=re.S)
    s = re.sub(r'<nav class="tabbar".*?</nav>', TAB, s, count=1, flags=re.S)
    if '/lully/">룰리와 친구들' not in s: s = s.replace('<a href="/about/">룰리즈 소개</a>', '<a href="/about/">룰리즈 소개</a><a href="/lully/">룰리와 친구들</a>', 1)
    s = s.replace('<a href="/challenges/">수면 챌린지</a><a href="/village/">구름 마을</a><a href="/programs/">프로그램·모임</a>', '<a href="/challenges/">수면 챌린지</a><a href="/village/">구름 마을</a><a href="/programs/">체험·모임</a>')
    if '/sleep/">꿀잠 가이드</a><a href="/library/">' not in s: s = s.replace('<a href="/library/">수면 백과</a>', '<a href="/sleep/">꿀잠 가이드</a><a href="/library/">꿀잠 백과</a>', 1)
    if s != o: path.write_text(s); return True
    return False

n = 0
for p in sorted(PUB.rglob('*.html')):
    if 'admin' in p.parts: continue
    n += fix(p)
print('updated', n)
