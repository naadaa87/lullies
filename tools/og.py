#!/usr/bin/env python3
"""공유 미리보기 이미지(og)와 아이콘 생성: python3 tools/og.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'assets', 'img')
B = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
R = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
EMO = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
F = lambda p, s: ImageFont.truetype(p, s, index=1)  # KR
BRAND, INK, MUTED = (91, 141, 239), (31, 42, 68), (120, 132, 158)
PINK = (238, 120, 168)
TINT = {'lilac': (232, 238, 255), 'mint': (220, 245, 235), 'sky': (221, 235, 255), 'peach': (255, 233, 222), 'sun': (255, 244, 204), 'sage': (228, 241, 222), 'rose': (255, 230, 240), 'night': (225, 232, 250)}
MONG = {'lilac': ((255, 255, 255), (201, 220, 255)), 'sky': ((255, 255, 255), (175, 203, 255)), 'rose': ((255, 251, 253), (255, 198, 220)), 'mint': ((251, 255, 253), (181, 234, 211)), 'peach': ((255, 252, 248), (255, 205, 180)), 'sun': ((255, 254, 246), (255, 225, 154)), 'sage': ((251, 254, 249), (200, 230, 184)), 'night': ((238, 243, 255), (143, 169, 232))}

def emoji(ch, size):
    f = ImageFont.truetype(EMO, 109)
    im = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((80, 80), ch, font=f, embedded_color=True, anchor='mm')
    im = im.crop(im.getbbox())
    return im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)

def mong(size, color='lilac', mood='smile'):
    """룰리즈 마스코트 룰리(구름)를 그림 — 웹 SVG와 같은 모양"""
    S = 4; W = 120 * S
    light, dark = MONG[color]
    mask = Image.new('L', (W, W), 0)
    md = ImageDraw.Draw(mask)
    for (cx, cy, r) in ((35, 70, 21), (58, 50, 28), (85, 64, 22)):
        md.ellipse(((cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S), fill=255)
    md.rounded_rectangle((16 * S, 64 * S, 106 * S, 102 * S), radius=19 * S, fill=255)
    body = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    px = body.load()
    for y in range(0, W, 2):
        for x in range(0, W, 2):
            d = (((x / S - 46) ** 2 + (y / S - 40) ** 2) ** 0.5) / 86
            t = 0 if d < .55 else min(1, (d - .55) / .45)
            c = tuple(int(light[k] + (dark[k] - light[k]) * t) for k in range(3)) + (255,)
            px[x, y] = c; 
            if x + 1 < W: px[x + 1, y] = c
            if y + 1 < W: px[x, y + 1] = c; 
            if x + 1 < W and y + 1 < W: px[x + 1, y + 1] = c
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    sh = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((24 * S, 106 * S, 96 * S, 116 * S), fill=(36, 52, 90, 20))
    im = Image.alpha_composite(im, sh)
    im.paste(body, (0, 0), mask)
    hi = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(hi).ellipse((41 * S, 33 * S, 59 * S, 43 * S), fill=(255, 255, 255, 190))
    im = Image.alpha_composite(im, hi.rotate(24, center=(50 * S, 38 * S)))
    d = ImageDraw.Draw(im)
    ink = (36, 52, 90)
    if mood in ('calm', 'sleep'):
        d.arc((42 * S, 68 * S, 54 * S, 79 * S), 20, 160, fill=ink, width=3 * S)
        d.arc((66 * S, 68 * S, 78 * S, 79 * S), 20, 160, fill=ink, width=3 * S)
    else:
        for cx in (48, 72):
            d.ellipse(((cx - 4.2) * S, 68 * S, (cx + 4.2) * S, 78 * S), fill=ink)
            d.ellipse(((cx + 0.3) * S, 69.6 * S, (cx + 2.9) * S, 72.4 * S), fill='white')
    blush = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    bdr = ImageDraw.Draw(blush)
    for cx in (37, 83):
        bdr.ellipse(((cx - 6.2) * S, 80.4 * S, (cx + 6.2) * S, 87.6 * S), fill=(245, 163, 196, 130))
    im = Image.alpha_composite(im, blush)
    d = ImageDraw.Draw(im)
    d.arc((54 * S, 78 * S, 66 * S, 88 * S), 20, 160, fill=ink, width=3 * S)
    if mood == 'sleep':
        d.text((92 * S, 18 * S), 'z', font=ImageFont.truetype(B, 15 * S, index=1), fill=(141, 180, 247))
    return im.resize((size, size), Image.LANCZOS)

def blobs(im, spots):
    bg = im.convert('RGB').getpixel((0, 0))
    layer = Image.new('RGB', im.size, bg)
    d = ImageDraw.Draw(layer)
    for (x, y, r, c) in spots:
        d.ellipse((x - r, y - r, x + r, y + r), fill=c)
    layer = layer.filter(ImageFilter.GaussianBlur(80))
    return Image.blend(Image.new('RGB', im.size, bg), layer, 0.75).convert('RGBA')

def logo(im, x, y, s):
    m = mong(s, 'lilac')
    im.paste(m, (x, y), m)

def base(bg=(255, 255, 255), spots=None):
    im = Image.new('RGBA', (1200, 630), bg + (255,))
    im = blobs(im, spots or [(1050, 80, 220, (220, 233, 255)), (820, 600, 200, (255, 228, 240)), (80, 620, 180, (227, 238, 255))])
    logo(im, 64, 50, 70)
    d = ImageDraw.Draw(im)
    d.text((146, 86), '룰리즈', font=F(B, 34), fill=INK, anchor='lm')
    d.text((262, 88), 'Lullies', font=F(B, 24), fill=MUTED, anchor='lm')
    return im, d

def save(im, name):
    im.convert('RGB').save(os.path.join(OUT, name), optimize=True)

# 기본
im, d = base()
m = mong(360, 'lilac', 'sleep'); im.paste(m, (790, 140), m)
st = emoji('🌙', 80); im.paste(st, (1060, 110), st)
d.text((70, 220), '오늘 밤은', font=F(B, 78), fill=INK)
d.text((70, 318), '포근하게 잠들어요', font=F(B, 78), fill=BRAND)
d.text((70, 460), '수면 기록 · 잠 이야기 · 수면 계산기 · 함께하는 꿀잠 습관', font=F(R, 30), fill=MUTED)
save(im, 'og.png')

# 잘 자 편지
im, d = base((245, 248, 255), [(1000, 120, 240, (255, 222, 236)), (700, 640, 220, (221, 233, 255)), (120, 600, 180, (232, 238, 255))])
x = 820
for i, ch in enumerate(['🌙', '⭐', '☁️']):
    e = emoji(ch, 110); im.paste(e, (x + i * 100, 160 + (0 if i == 1 else 30)), e)
m = mong(170, 'rose', 'smile'); im.paste(m, (960, 380), m)
d = ImageDraw.Draw(im)
d.text((70, 220), '잘 자 편지가', font=F(B, 70), fill=INK)
d.text((70, 312), '도착했어요', font=F(B, 70), fill=PINK)
d.text((70, 440), '누군가 당신의 좋은 점을 밤하늘 선물로 골랐어요.', font=F(R, 32), fill=MUTED)
save(im, 'og-letter.png')

# 잠 궁합 테스트
im, d = base((250, 247, 255), [(1000, 120, 240, (255, 226, 238)), (760, 640, 220, (221, 235, 255)), (100, 600, 160, (232, 238, 255))])
a = mong(220, 'sky', 'sleep'); b = mong(220, 'rose', 'smile')
im.paste(a, (760, 220), a); im.paste(b, (930, 200), b)
h = emoji('💗', 70); im.paste(h, (920, 150), h)
d = ImageDraw.Draw(im)
d.text((70, 220), '우리의 밤,', font=F(B, 74), fill=INK)
d.text((70, 314), '얼마나 잘 맞을까?', font=F(B, 74), fill=PINK)
d.text((70, 450), '잠버릇과 꿀잠 조건 10문항으로 보는 잠 궁합', font=F(R, 30), fill=MUTED)
save(im, 'og-pair.png')

# 잠 유형 결과
types = json.load(open(os.path.join(ROOT, 'public', 'assets', 'data', 'types.json'), encoding='utf-8'))
for k, t in types.items():
    tint = TINT.get(t['color'], (232, 238, 255))
    im, d = base(tint, [(1050, 100, 220, (255, 255, 255)), (700, 640, 200, (255, 255, 255))])
    e = emoji(t['emoji'], 200); im.paste(e, (900, 200), e)
    d = ImageDraw.Draw(im)
    d.text((70, 220), '나의 잠 유형은', font=F(R, 40), fill=MUTED)
    d.text((70, 280), t['name'], font=F(B, 92), fill=INK)
    short = t['short'] if len(t['short']) <= 26 else t['short'][:t['short'].rfind(',', 0, 26) + 1]
    d.text((70, 420), short, font=F(R, 32), fill=INK)
    d.text((70, 520), '나는 어떤 구름일까? · 룰리즈 잠 유형 테스트', font=F(B, 28), fill=BRAND)
    save(im, f'og-{k}.png')

# 아이콘
for size in (180, 512):
    ic = Image.new('RGBA', (size, size), (238, 244, 255, 255))
    m = mong(int(size * .86), 'lilac', 'sleep'); ic.paste(m, (int(size * .07), int(size * .08)), m)
    save(ic, f'icon-{size}.png')
print('og images done')
