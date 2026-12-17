"""Tạo ảnh chia sẻ 1200x630 cho từng bài (public/og/<slug>.jpg) và ảnh mặc định.
Chạy: python3 tools/og.py   (cần Pillow)"""
import os, glob, re
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/og'); os.makedirs(OUT, exist_ok=True)
F = os.path.join(ROOT, 'tools/fonts')
SERIF = lambda s: ImageFont.truetype(F + '/lora-700.ttf', s)
SANS = lambda s: ImageFont.truetype(F + '/be-vietnam-pro-700.ttf', s)
SANS_M = lambda s: ImageFont.truetype(F + '/be-vietnam-pro-500.ttf', s)
MOSS, CREAM, COPPER, TAN = (35, 56, 45), (244, 243, 238), (231, 196, 158), (154, 91, 46)
SPACES = {'tu-duy': 'Tư duy', 'tien': 'Tiền & Sự nghiệp', 'ai': 'AI & Marketing', 'loi-song': 'Lối sống', 'tro-thanh': 'Trở thành'}
W, H = 1200, 630


def wrap(draw, text, font, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur)
    return lines


def photo(name, box):
    src = os.path.join(ROOT, 'src/img', name)
    im = Image.open(src).convert('RGB')
    return ImageOps.fit(im, box, Image.LANCZOS, centering=(0.5, 0.35))


def card(title, kicker, cover, out):
    img = Image.new('RGB', (W, H), MOSS)
    d = ImageDraw.Draw(img)
    text_w = 660
    if cover:
        img.paste(photo(cover, (W - 740, H)), (740, 0))
    else:
        d.rectangle([740, 0, W, H], fill=(225, 232, 225))
        p = Image.open(os.path.join(ROOT, 'src/img/chan-dung-micro.png')).convert('RGBA')
        p = ImageOps.grayscale(p.convert('RGB')).convert('RGBA'); p.putalpha(Image.open(os.path.join(ROOT, 'src/img/chan-dung-micro.png')).getchannel('A'))
        p.thumbnail((440, 600)); img.paste(p, (740 + (460 - p.width) // 2, H - p.height), p)
    d.rectangle([0, 0, 740, 8], fill=TAN)
    kx = 60
    for wd in kicker.upper().split():
        d.text((kx, 58), wd, font=SANS(22), fill=COPPER); kx += d.textlength(wd, font=SANS(22)) + 9
    size = 58
    while size > 34:
        f = SERIF(size); lines = wrap(d, title, f, text_w)
        if len(lines) * size * 1.22 <= 330: break
        size -= 4
    y = 120
    for ln in lines:
        d.text((60, y), ln, font=f, fill=CREAM); y += int(size * 1.22)
    d.text((60, H - 92), 'Nhattran', font=SANS(30), fill=CREAM)
    x = 60 + d.textlength('Nhattran', font=SANS(30))
    d.text((x, H - 92), '.Life', font=SANS(30), fill=COPPER)
    d.text((60, H - 50), 'Nhật Trần · 1% better every day', font=SANS_M(20), fill=(200, 211, 203))
    img.save(out, quality=85)


def meta(path):
    raw = open(path, encoding='utf8').read()
    m = re.match(r'^---\n([\s\S]*?)\n---', raw)
    out = {}
    for l in m.group(1).split('\n'):
        if ':' in l: k, v = l.split(':', 1); out[k.strip()] = v.strip()
    return out

for f in sorted(glob.glob(os.path.join(ROOT, 'content/bai/*.md'))):
    m = meta(f); slug = os.path.splitext(os.path.basename(f))[0]
    card(m['title'], SPACES.get(m.get('space'), m.get('space', '')), m.get('cover'), os.path.join(OUT, slug + '.jpg'))
card('Mỗi ngày tốt hơn 1%, và ghi lại trọn hành trình ấy.', 'Blog của Nhật Trần', None, os.path.join(OUT, 'default.jpg'))
print('og xong')
