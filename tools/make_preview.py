"""Generates src/preview.png (1200x630) - the social share card (Open Graph).
Run:  python3 tools/make_preview.py
Requires Pillow and a font with Cyrillic (DejaVu Sans)."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, S = 1200, 630, 2           # S = supersampling factor
FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def font(path, size): return ImageFont.truetype(path, size * S)

img = Image.new('RGB', (W * S, H * S))
px = img.load()
# diagonal gradient #0a2017 -> #17492f
c1, c2 = (10, 32, 23), (23, 73, 47)
for y in range(H * S):
    for x in range(W * S):
        t = (x / (W * S) * 0.6 + y / (H * S) * 0.4)
        px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))

# soft glows
glow = Image.new('RGBA', img.size, (0, 0, 0, 0))
g = ImageDraw.Draw(glow)
g.ellipse((-200 * S, -260 * S, 520 * S, 300 * S), fill=(134, 229, 174, 70))
g.ellipse((760 * S, 330 * S, 1400 * S, 860 * S), fill=(66, 133, 244, 55))
glow = glow.filter(ImageFilter.GaussianBlur(90 * S))
img = Image.alpha_composite(img.convert('RGBA'), glow)
d = ImageDraw.Draw(img)

def rr(box, r, fill=None, outline=None, width=0):
    global img, d
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle([v * S for v in box], r * S, fill=fill, outline=outline, width=width)
    img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)

# logo tile with drop + sprout (same motif as the site icon)
lx, ly, ls = 80, 80, 120
rr((lx, ly, lx + ls, ly + ls), 30, fill=(255, 255, 255, 36), outline=(255, 255, 255, 90), width=2 * S)
k = ls / 64.0
def P(x, y): return ((lx + x * k) * S, (ly + y * k) * S)
drop = [P(32, 9), P(40, 18.5), P(45, 24.6), P(45, 32), P(32, 45), P(19, 32), P(19, 24.6), P(24, 18.5)]
d.polygon(drop, fill=(255, 255, 255))
d.ellipse([P(19, 19)[0], P(19, 19)[1], P(45, 45)[0], P(45, 45)[1]], fill=(255, 255, 255))
green = (31, 138, 88)
w = int(3 * k * S)
d.line([P(32, 47), P(32, 30)], fill=green, width=w)
d.line([P(32, 37), P(38, 31)], fill=green, width=w)
d.line([P(32, 33), P(27, 28)], fill=green, width=w)

# title / subtitle
d.text((80 * S, 240 * S), 'Калькулятор', font=font(FONT_B, 78), fill=(255, 255, 255))
d.text((80 * S, 330 * S), 'гідропоніки', font=font(FONT_B, 78), fill=(134, 229, 174))
d.text((82 * S, 445 * S), 'Наважки добрив · EC · pH · долив води',
       font=font(FONT_R, 28), fill=(207, 233, 218))

# chips
cx = 82
for label in ('EC', 'pH', 'NPK', '14+ профілів', '6 мов'):
    f = font(FONT_B, 24)
    tw = d.textlength(label, font=f) / S
    rr((cx, 520, cx + tw + 36, 566), 23, fill=(255, 255, 255, 30), outline=(134, 229, 174, 150), width=2 * S)
    d.text(((cx + 18) * S, 531 * S), label, font=f, fill=(190, 245, 215))
    cx += tw + 36 + 12

# right-hand readout cards
def card(x, y, w_, h, label, value, unit):
    rr((x, y, x + w_, y + h), 26, fill=(255, 255, 255, 30), outline=(255, 255, 255, 70), width=2 * S)
    d.text(((x + 28) * S, (y + 24) * S), label, font=font(FONT_B, 22), fill=(207, 233, 218))
    d.text(((x + 28) * S, (y + 62) * S), value, font=font(FONT_B, 84), fill=(255, 255, 255))
    vw = d.textlength(value, font=font(FONT_B, 84)) / S
    d.text(((x + 28 + vw + 12) * S, (y + 112) * S), unit, font=font(FONT_B, 28), fill=(134, 229, 174))
card(780, 90, 340, 190, 'ПІДСУМКОВИЙ EC', '2.10', 'EC')
card(780, 310, 340, 190, 'ПІДСУМКОВИЙ pH', '5.8', 'pH')

d.text((780 * S, 548 * S), 'vilyam2430.github.io/hydroponics-calculator',
       font=font(FONT_R, 17), fill=(180, 214, 194))

out = img.convert('RGB').resize((W, H), Image.LANCZOS)
os.makedirs(os.path.join(ROOT, 'src'), exist_ok=True)
path = os.path.join(ROOT, 'src', 'preview.png')
out.save(path, optimize=True)
print('saved', path, os.path.getsize(path), 'bytes')
