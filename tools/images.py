"""Tạo ảnh WebP cho web từ ảnh gốc trong src/img/. Chạy: python3 tools/images.py"""
import os, glob
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'src/img'), os.path.join(ROOT, 'public/img')
os.makedirs(OUT + '/sm', exist_ok=True)
for f in sorted(glob.glob(SRC + '/*')):
    name = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f)
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    big = im.copy(); big.thumbnail((1400, 1400)); big.save(f'{OUT}/{name}.webp', 'WEBP', quality=78, method=4)
    sm = im.copy(); sm.thumbnail((640, 640)); sm.save(f'{OUT}/sm/{name}.webp', 'WEBP', quality=74, method=4)
print('webp xong')
