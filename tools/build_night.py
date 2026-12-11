"""app.css·sleep.css 안의 고정 색을 읽어 야간 모드 덮어쓰기(night.css)를 만듭니다.
   CSS를 고친 뒤 다시 실행하세요:  python3 tools/build_night.py"""
import re, colorsys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent / 'public/assets/css'
SRC = ['app.css', 'sleep.css']
PRE = 'html[data-theme="night"]'
BGP = {'background', 'background-color', 'background-image', 'fill'}
TXP = {'color', 'stroke', 'caret-color'}
BDP = {'border', 'border-color', 'border-top', 'border-bottom', 'border-left', 'border-right', 'outline', 'border-top-color', 'border-bottom-color', 'border-left-color', 'border-right-color'}
COL = re.compile(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)')

def parse(c):
    if c.startswith('#'):
        h = c[1:]
        if len(h) == 3: h = ''.join(x * 2 for x in h)
        return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 1.0
    v = [x.strip() for x in c[c.index('(') + 1:-1].split(',')]
    if len(v) < 3 or not all(re.match(r'^[\d.]+$', x) for x in v[:3]): return None
    return float(v[0]), float(v[1]), float(v[2]), float(v[3]) if len(v) > 3 else 1.0

def fmt(r, g, b, a):
    r, g, b = [max(0, min(255, round(x))) for x in (r, g, b)]
    return '#%02X%02X%02X' % (r, g, b) if a >= 1 else 'rgba(%d,%d,%d,%s)' % (r, g, b, round(a, 3))

def hls(r, g, b): return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
def rgb(h, l, s): return [x * 255 for x in colorsys.hls_to_rgb(h, l, s)]

def map_bg(c):
    p = parse(c)
    if not p: return c
    r, g, b, a = p
    h, l, s = hls(r, g, b)
    if l >= .985 and s < .5: return fmt(22, 28, 40, a)          # 흰 카드 → 야간 표면
    if l >= .88: return fmt(*rgb(h, .15, min(s, .5) * .55), a)
    if l >= .7: return fmt(*rgb(h, .21, min(s, .6) * .6), a)
    return c

def map_tx(c):
    p = parse(c)
    if not p: return c
    r, g, b, a = p
    h, l, s = hls(r, g, b)
    if l >= .9: return c
    if s > .35 and l > .25: return fmt(*rgb(h, max(l, .72), s * .85), a)
    if l < .6: return fmt(*rgb(h, .86 - l * .25, s * .35), a)
    return c

def map_bd(c):
    p = parse(c)
    if not p: return c
    r, g, b, a = p
    h, l, s = hls(r, g, b)
    if l >= .75: return fmt(*rgb(h, .2, min(s, .4) * .5), a)
    return c

def rules(css):
    """(media, selector, body) 목록. @keyframes·@font-face 는 건너뜀"""
    out, i, n = [], 0, len(css)
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    def block(s, media):
        j = 0
        while j < len(s):
            k = s.find('{', j)
            if k < 0: break
            sel = s[j:k].strip()
            depth, m = 1, k + 1
            while depth and m < len(s):
                depth += {'{': 1, '}': -1}.get(s[m], 0); m += 1
            body = s[k + 1:m - 1]
            if sel.startswith('@media') or sel.startswith('@supports'): block(body, sel)
            elif not sel.startswith('@'): out.append((media, sel, body))
            j = m
    block(css, None)
    return out

def pre(sel):
    parts = []
    for p in sel.split(','):
        p = p.strip()
        if p.startswith(':root') or p.startswith('html'): continue
        parts.append(PRE + ' ' + p)
    return ','.join(parts)

def main():
    lines = ['/* 자동 생성: tools/build_night.py — 직접 고치지 마세요 */']
    for f in SRC:
        for media, sel, body in rules((ROOT / f).read_text()):
            decls = []
            for d in body.split(';'):
                if ':' not in d: continue
                prop, val = d.split(':', 1); prop = prop.strip().lower(); val = val.strip()
                if not COL.search(val) or 'var(' in val and not COL.search(val): continue
                if prop in BGP: nv = COL.sub(lambda m: map_bg(m.group(0)), val)
                elif prop in TXP: nv = COL.sub(lambda m: map_tx(m.group(0)), val)
                elif prop in BDP: nv = COL.sub(lambda m: map_bd(m.group(0)), val)
                else: continue
                if nv != val: decls.append(prop + ':' + nv)
            if not decls: continue
            if 'kakao' in sel: continue
            s = pre(sel)
            if not s: continue
            r = s + '{' + ';'.join(decls) + '}'
            lines.append((media + '{' + r + '}') if media else r)
    (ROOT / 'night.css').write_text('\n'.join(lines) + '\n')
    print('night.css', len(lines) - 1, 'rules')

if __name__ == '__main__': main()
