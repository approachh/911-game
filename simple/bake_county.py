"""Paints Vesper County as a satellite would see it at night, from the numbers in county.js, into assets/tex_county.js."""
import base64, io, json, math, pathlib, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import uniform_filter
here = pathlib.Path(__file__).resolve().parent
C = json.loads((here / 'county.js').read_text(encoding='utf-8').split('/*json*/')[1].split('/*end*/')[0])
S, W, H = 1.6, 2560, 1600                                    # pixels per unit
R, rnd = np.random.default_rng(17), random.Random(17)

def grow(a, size=(W, H)): return np.asarray(Image.fromarray(a.astype(np.float32)).resize(size, Image.BICUBIC))
def noise(cell): return grow(R.random((math.ceil(H / cell) + 2, math.ceil(W / cell) + 2)))
def cloudy(cell, n): return sum(noise(cell / 2 ** i) / 2 ** i for i in range(n)) / sum(1 / 2 ** i for i in range(n))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255.0
def curve(points):                                           # a line through the points, without corners
    p = [points[0]] + points + [points[-1]]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(12):
            t = i / 12
            out.append(tuple(S * 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [tuple(S * v for v in points[-1])]
def mask(draw):
    m = Image.new('L', (W, H)); draw(ImageDraw.Draw(m)); return np.asarray(m) / 255.0

y, x = np.mgrid[0:H, 0:W] / S
hills = cloudy(420, 5)
gy, gx = np.gradient(hills)
shade = np.clip(1 + (gx + gy) * 120, 0.55, 1.5)
x0, y0, x1, y1 = C['city']
far = np.hypot(np.maximum(np.maximum(x0 - x, x - x1), 0), np.maximum(np.maximum(y0 - y, y - y1), 0)) + (cloudy(160, 4) - 0.5) * 105
town = 1 - step(-10, 28, far)
woods = step(0.47, 0.55, cloudy(300, 6) + np.clip((390 - y) / 900, -0.17, 0.32) - np.clip((x - 900) / 4200, 0, 0.13)) * (1 - step(80, 0, far) * 0.92)

# Fields: strips and squares, each with its own colour, askew where the land is
u, v = x * 0.97 + y * 0.22 + (cloudy(500, 2) - 0.5) * 90, y * 0.97 - x * 0.22 + (cloudy(500, 2) - 0.5) * 90
col = np.floor(u / 46).astype(int); row = np.floor(v / 30 + (col % 3) * 0.37).astype(int)
tone = R.random((997,))[(col * 131 + row * 57) % 997]; hue = R.random((997,))[(col * 71 + row * 193) % 997]
edge = np.minimum(np.abs((u / 46) % 1 - 0.5), np.abs((v / 30 + (col % 3) * 0.37) % 1 - 0.5))
plough = 0.93 + 0.07 * np.sin(np.where(hue > 0.5, u, v) * 3.2)
field = (0.33 + 0.2 * tone) * plough * np.where(edge > 0.475, 0.62, 1)
land = np.stack([field * (0.98 + 0.12 * hue), field * (1.0 - 0.02 * hue), field * (0.74 + 0.1 * hue)], -1)
grain = R.random((H, W)); crowns = soft(grain, 1.3); crowns = np.clip((crowns - crowns.mean()) / crowns.std() * 0.22 + 0.62, 0.1, 1.3)
tree = (0.17 + 0.09 * cloudy(60, 4)) * crowns
wood = np.stack([tree * 0.78, tree * 1.0, tree * 0.8], -1)
img = land * (1 - woods[..., None]) + wood * woods[..., None]
img *= (0.85 + 0.3 * cloudy(26, 3))[..., None] * shade[..., None]

# The town: blocks with roofs of all sizes along a grid that gives way a little
roofs = Image.new('L', (W, H), 60); d = ImageDraw.Draw(roofs)
for i in range(-2, 40):
    for j in range(-2, 40):
        bx, by = x0 - 70 + i * 21 + j * 1.6, y0 - 60 + j * 15.5 - i * 0.9
        far4 = math.hypot(max(x0 + 60 - bx, bx - x1 + 60, 0), max(y0 + 60 - by, by - y1 + 60, 0))
        k = 0
        while k < 17:
            w = rnd.uniform(2.2, 7) if far4 < 40 else rnd.uniform(1.6, 3); 
            for side in (0, 1):
                h = rnd.uniform(3.2, 5.8) if far4 < 40 else rnd.uniform(1.6, 2.6)
                if rnd.random() < (0.93 if far4 < 40 else 0.6): d.rectangle([(bx + k) * S, (by + side * 6.4) * S, (bx + min(17.5, k + w) - 0.5) * S, (by + side * 6.4 + h) * S], fill=rnd.randint(62, 170))
            k += w
roofs = np.asarray(roofs) / 255.0
lift = np.roll(roofs, (2, 2), (0, 1)) - roofs                # the shadow side of the roofs
city = np.clip(roofs - np.clip(lift, 0, 1) * 0.6, 0.08, 1) * 0.72
img = img * (1 - town[..., None]) + np.stack([city * 0.98, city, city * 1.02], -1) * town[..., None]

# Water, then roads on top of it
river = mask(lambda q: [q.line(curve(w['points']), fill=255, width=int(w['wide'] * S), joint='curve') for w in C['water']] + [q.ellipse([(a - c) * S, (b - e) * S, (a + c) * S, (b + e) * S], fill=255) for a, b, c, e in C['lakes']])
river = step(0.4, 0.6, soft(river, 5) + (cloudy(36, 4) - 0.5) * 0.3)
img = img * (1 - river[..., None]) + np.array([0.075, 0.1, 0.12]) * river[..., None] * (0.9 + 0.2 * noise(9))[..., None]
ROADS = {'city': (5, 0.42), 'suburb': (3.4, 0.46), 'industrial': (4, 0.42), 'country': (3, 0.5), 'forest': (2.6, 0.42)}
for r in C['roads']:
    w, light = ROADS[r['kind']]
    line = soft(mask(lambda q: q.line(curve(r['points']), fill=255, width=max(2, int(w * S)), joint='curve')), 0.8)[..., None]
    verge = soft(mask(lambda q: q.line(curve(r['points']), fill=255, width=int(w * S * 2.6), joint='curve')), 3)[..., None]
    img = img * (1 - verge * 0.45); img = img * (1 - line) + light * line

# Night: dark, cold, little colour. Then what is lit.
grey = img.mean(-1, keepdims=True)
img = (grey * 0.55 + img * 0.45) * np.array([0.27, 0.32, 0.36])
glow = np.zeros((H, W))
def lamp(px, py, power):
    px, py = int(px), int(py)
    if 1 <= px < W - 1 and 1 <= py < H - 1: glow[py, px] += power
for r in C['roads']:
    if r['kind'] in ('country', 'forest'): continue
    p = curve(r['points'])
    for a, b in zip(p, p[1:]):
        n = max(1, int(math.dist(a, b) / 11))
        for i in range(n):
            if r['kind'] == 'city' or rnd.random() < 0.35: lamp(a[0] + (b[0] - a[0]) * i / n + rnd.uniform(-2, 2), a[1] + (b[1] - a[1]) * i / n + rnd.uniform(-2, 2), rnd.uniform(0.7, 1.2))
for _ in range(9000):                                        # windows, yards, side streets
    px, py = rnd.uniform(0, W - 1), rnd.uniform(0, H - 1)
    if rnd.random() < town[int(py), int(px)] * 0.9 * (river[int(py), int(px)] < 0.05): lamp(px, py, rnd.uniform(0.2, 0.9))
for _ in range(120):                                         # farms
    px, py = rnd.uniform(0, W - 1), rnd.uniform(0, H - 1)
    if woods[int(py), int(px)] < 0.2 and river[int(py), int(px)] < 0.1: lamp(px, py, rnd.uniform(0.3, 0.7))
def spread(r): return uniform_filter(uniform_filter(glow, 2 * r + 1), 2 * r + 1) * (2 * r + 1) ** 2
warm = spread(1)[..., None] * np.array([0.62, 0.42, 0.22]) * 0.55 + spread(6)[..., None] * np.array([0.5, 0.3, 0.13]) * 0.075 + spread(26)[..., None] * np.array([0.5, 0.31, 0.16]) * 0.012
haze = step(0.5, 0.8, cloudy(520, 6))[..., None] * 0.045      # thin cloud
img = np.clip(img + warm, 0, 1) * (1 - haze * 3) + haze * np.array([0.8, 0.95, 1.1]) + (R.random((H, W, 1)) - 0.5) * 0.012
out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
data = io.BytesIO(); out.save(data, 'WEBP', quality=86, method=6)
(here / 'assets' / 'tex_county.js').write_text("assets.put('tex_county','data:image/webp;base64," + base64.b64encode(data.getvalue()).decode() + "');\n")
print(len(data.getvalue()) // 1024, 'KB')
if len(sys.argv) > 1: out.save(sys.argv[1])
