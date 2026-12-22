"""Builds the full sprite sheets of the cast from their drawn front view (cell 0 of assets/chars/<id>.png).
Cells (5 per row): 0-1 front walk, 2-5 back walk, 6-10 side (facing left), 12-24 match poses seen from the front,
25-37 the same poses from the back, 38-39 front run with racket, 40-41 back run with racket, 43-44 side run with racket.
The five hand-animated sheets (112 px cells) keep cells 0-24 and only gain 31 and 38-44.   usage: build_cast.py <src dir> <out dir>"""
import sys, os, glob, math, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
K = (24, 22, 40, 255)
CHIN = {n: .515 for n in 'bento beto breno bruma capita cinza davi duda gil kai lu marta nina pepe rafa ravi sombra teo tita toni zara monge'.split()}
CHIN.update({n: .53 for n in 'bel elis lojista vito'.split()}, coco=.58, guarda=.53, sentinela=.53, vigia=.53, ze=.52)
FRAMES = [(226, 69, 60), (43, 109, 240), (245, 166, 35), (34, 160, 90), (138, 75, 224), (20, 176, 200)]
FULLC = dict(tuca=(60, 80, 170), lia=(40, 140, 90), bia=(130, 80, 210), pipo=(236, 110, 40), otavio=(70, 90, 130))

# hair colour (mid tone) for the back views; long hair covers the neck
HAIR = dict(bel='8a4f2c', bento='3a3d5e', beto='4a3a3e', breno='4a2f22', bruma='b4bcd6', caio='3a2a26', capita='eba42c', cinza='b9c4dc', coco='3a2a26', davi='2a6fd0', dina='d2d2de', duda='8c4a34',
  elis='8a4f2c', flor='c8603a', fogareu='c4c8dc', gael='d62a2e', gil='3e4a72', guarda='3a2a26', iara='6a35b8', ivo='2a78d8', jade='1f9a58', kai='e89a30', kenji='4a3644', leandro='eeb030', lis='6a35b8',
  lojista='8a4f2c', lu='5c3c94', lurdes='b6b0c0', marta='7a4630', mila='ee6fa4', monge='', nara='5c3a2c', neblina='b4d8e4', nina='5a3428', nino='2c2c40', noa='eeb030', oto='34344c', p2='d8402e', p2b='ee6fa4',
  pepe='8a5a34', rafa='4c3a2c', ravi='5a3a9c', rosa='7a3a36', sentinela='3a2a26', sombra='38384e', sora='ee6fa4', teo='3c3f66', tita='c8486c', tome='c4c6d2', toni='8a4a2a', ume='3a3c54', vera='e6a63a',
  vigia='3a2a26', vito='b8bcc4', zara='e07a88', ze='4a3222')
LONG = set('bel capita dina duda elis flor iara jade lis lojista lu lurdes marta mila nara neblina nina p2b rosa sora tita ume vera zara'.split())

def hsv(a):
    r, g, b = [a[..., i].astype(float) / 255 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b); d = mx - mn + 1e-9
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, (mx - mn) / (mx + 1e-9), 0), mx

def fix(n, a, ref):
    """hair recolours that stopped halfway down, and Pepê's missing leg"""
    h, s, v = hsv(a); H = a.shape[0]
    if n in ('nara', 'ume'):
        m = (a[..., 3] > 0) & (h > 255) & (h < 300) & (s > .3); m[100:] = False
        c = np.array([92, 58, 44] if n == 'nara' else [58, 60, 84]); f = np.clip(v[m] * 1.35, 0, 1.5)[:, None]; a[m, :3] = np.clip(c * f, 0, 255)
    if n in ('dina', 'lurdes', 'neblina', 'flor'):
        rh, rs, rv = hsv(ref); m = (ref[..., 3] > 0) & (rh > 22) & (rh < 56) & (rs > .55) & (rv > .3); m[100:] = False
        yy = np.arange(H)[:, None]; m |= (ref[..., 3] > 0) & (yy < 76) & (rv > .3) & (rs > .3)
        c = dict(dina=[232, 232, 240], lurdes=[196, 190, 204], neblina=[190, 226, 236], flor=[214, 104, 58])[n]
        a[m, :3] = np.clip(np.array(c) * (0.42 + .62 * rv[m])[:, None], 0, 255)
    if n == 'pepe':
        ys, xs = np.nonzero(a[..., 3]); b = ys.max(); y0 = b - 17; cx = 68
        leg = a[y0:b + 1, cx:cx + 20].copy(); a[y0:b + 1, cx - 20:cx] = leg[:, ::-1]
    return a

def racket(im, x, y, deg, size, col):
    """grip at (x, y), pointing at deg (0 right, 90 up)"""
    a, c, s = np.array(im), math.cos(math.radians(deg)), math.sin(math.radians(deg))
    L, rx, ry = size * .34, size * .33, size * .25; cx = L + rx
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    u, v = (X - x) * c - (Y - y) * s, (X - x) * s + (Y - y) * c
    e = lambda k: ((u - cx) / (rx + k)) ** 2 + (v / (ry + k)) ** 2 <= 1
    grip = (u > -2.5) & (u < L + 1)
    a[grip & (abs(v) < 2.6) | e(1.4)] = K
    a[grip & (u > -1.5) & (abs(v) < 1.5)] = (*[int(q * .9) for q in col], 255)
    a[grip & (u < L * .55) & (u > -1.5) & (abs(v) < 1.5)] = (240, 240, 246, 255)
    a[e(0.3)] = (*col, 255)
    a[e(0.3) & (v < -ry * .45)] = (*[min(255, q + 60) for q in col], 255)
    ins = e(-1.7); a[ins] = (236, 243, 252, 255)
    a[ins & ((np.round(u - cx) % 3 == 0) | (np.round(v) % 3 == 0))] = (164, 182, 212, 255)
    return Image.fromarray(a)

def limb(im, x0, y0, x1, y1, skin, sleeve):
    a = np.array(im); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; d2 = (x1 - x0) ** 2 + (y1 - y0) ** 2 + 1e-6
    t = np.clip(((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / d2, 0, 1); d = np.hypot(X - x0 - t * (x1 - x0), Y - y0 - t * (y1 - y0))
    h = np.hypot(X - x1, Y - y1); a[(d < 3.7) | (h < 4.1)] = K; m = d < 2.5
    a[m] = (*skin, 255); a[m & (Y > y0 + t * (y1 - y0) + .8)] = (*[int(q * .8) for q in skin], 255)
    a[m & (t < .38)] = (*sleeve, 255)
    a[h < 3] = (*skin, 255)
    return Image.fromarray(a)

def tidy(a, least=14):
    """drops loose specks"""
    l, k = ndimage.label(a[..., 3] > 0, np.ones((3, 3)))
    for i, z in enumerate(ndimage.sum(a[..., 3] > 0, l, range(1, k + 1)), 1):
        if z < least: a[l == i] = 0
    return a

class Char:
    def __init__(s, n, a):
        s.n = n; s.S = a.shape[0]; ys, xs = np.nonzero(a[..., 3]); s.top, s.bot = ys.min(), ys.max() + 1; s.h = s.bot - s.top
        s.chin = int(s.top + CHIN.get(n, .565) * s.h); thin = n in CHIN and CHIN[n] < .52
        s.hip = int(s.top + (.75 if thin else .83) * s.h)
        lx = np.nonzero(a[s.bot - 6:s.bot, :, 3])[1]; s.cx = int(round((lx.min() + lx.max()) / 2))
        # skin: the middle of the face
        f = a[int(s.chin - .13 * s.h):s.chin - 2, s.cx - 7:s.cx + 8].reshape(-1, 4); h, sa, v = hsv(f); k = (v > .35) & (h < 45) & (sa > .15) & (sa < .75) & (f[:, 3] > 0)
        s.skin = tuple(int(q) for q in np.median(f[k][:, :3], 0)) if k.sum() > 6 else (240, 190, 150)
        if n == 'monge': s.skin = (206, 142, 96)
        t = a[s.chin + 5:s.hip - 4, s.cx - 9:s.cx + 10].reshape(-1, 4); h, sa, v = hsv(t); near = np.abs(t[:, :3].astype(int) - s.skin).sum(1) < 70
        k = (v > .22) & ~near; s.shirt = tuple(int(q) for q in np.median(t[k][:, :3], 0)) if k.sum() > 6 else (90, 120, 200)
        # torso half width, from the hips
        r = np.nonzero(a[s.hip - 3, :, 3])[0]; s.tw = min(int(.13 * s.h) + 1, (r.max() - r.min()) // 2)
        s.front, s.back = a, s.mkback(a)
    def hairpal(s, a=None):
        c = np.array([int(HAIR[s.n][i:i + 2], 16) for i in (0, 2, 4)]) if HAIR.get(s.n) else np.array(s.skin)
        return [c * .55, c * .78, c, c * 1.2 + 14] if HAIR.get(s.n) else [c * .7, c * .86, c, c * 1.06]
    def mkback(s, a):
        b = a.copy(); pal = s.hairpal(a); bald = s.n == 'monge'
        y0 = int(s.top + (.27 if s.n not in ('coco',) else .33) * s.h)
        if bald: y0 = int(s.top + .1 * s.h)
        # the head keeps its own top (hair or cap) and gets locks of hair where the face was
        for y in range(y0 - int(.05 * s.h), s.chin + 1):
            r = np.nonzero(a[y, :, 3])[0]
            if len(r) < 6: continue
            l, rr = r.min(), r.max(); mid = (l + rr) / 2; w = max(4, (rr - l) / 2); ty = (y - y0) / (s.chin - y0)
            for x in range(l + 2, rr - 1):
                if not a[y, x, 3]: continue
                u = (x - mid) / w; edge = y0 + math.sin(x * 1.1) * 1.6 + abs(u) * -2
                if y < edge: continue
                nape = abs(u) < .42 and y > s.chin - 4 + abs(u) * 5 and not bald and s.n not in LONG
                lock = math.sin(x * .62 + math.sin(y * .11) * 1.1 + u * 2); sh = 2.25 - abs(u) ** 2 * 1.3 - max(0, ty) * .9 + lock * .42
                i = int(np.clip(round(sh), 0, 3)); b[y, x, :3] = K[:3] if y == s.chin and not (s.n in LONG) else [int(q * .85) for q in s.skin] if nape else np.clip(pal[i], 0, 255)
        # plain back of the shirt
        for y in range(s.chin + 1, s.hip - 3):
            r = np.nonzero(a[y, :, 3])[0]
            if not len(r): continue
            for x in range(s.cx - s.tw + 3, s.cx + s.tw - 2):
                q = a[y, x]
                if not q[3] or y > s.hip - .09 * s.h: continue
                u = (x - s.cx) / s.tw; f = 1.04 - abs(u) * .22 - (.1 if x == s.cx else 0) - (.12 if y < s.chin + 3 else 0); b[y, x, :3] = np.clip(np.array(s.shirt) * f, 0, 255)
        return b
    def split(s, a): up = a.copy(); up[s.hip:] = 0; lo = a.copy(); lo[:s.hip] = 0; return up, lo
    def legs(s, a, wide=0, lift=(0, 0), stride=(0, 0)):
        o = np.zeros_like(a); H = s.bot - s.hip
        for side in (0, 1):
            for y in range(s.hip, s.bot):
                t = (y - s.hip) / H; dx = int(round((wide * (1, -1)[1 - side] + stride[side]) * t)); yy = y - int(round(lift[side] * min(1, t * 2)))
                xs = range(0, s.cx) if side == 0 else range(s.cx, s.S)
                for x in xs:
                    if a[y, x, 3] and 0 <= x + dx < s.S:
                        q = a[y, x].copy()
                        if lift[side]: q[:3] = (q[:3] * .86).astype(np.uint8)
                        o[yy, x + dx] = q
        return o
    def compose(s, up, lo, dy=0, lean=0):
        o = lo.copy()
        for y in range(s.S):
            dx = int(round((s.hip - y) * lean)); yy = y + dy
            if not (0 <= yy < s.S): continue
            row = np.roll(up[y], dx, 0); m = row[:, 3] > 0; o[yy][m] = row[m]
        # the row right under a raised body would show a gap
        if dy < 0:
            for y in range(s.hip + dy, s.hip): m = (o[y, :, 3] == 0) & (up[s.hip - 1, :, 3] > 0); o[y][m] = up[s.hip - 1][m]
        return o
    def step(s, a, k):
        up, lo = s.split(a); L = max(3, round(.045 * s.h))
        return a.copy() if not k else s.compose(up, s.legs(a, lift=(L, 0) if k == 1 else (0, L)), dy=-1)
    def side(s, k, back=False):
        """turned to the left: the head and torso are remapped so the face moves to that side; the legs stride"""
        a = s.front; o = np.zeros_like(a)
        for y in range(s.top, s.bot):
            r = np.nonzero(a[y, :, 3])[0]
            if not len(r): continue
            l, rr = r.min(), r.max(); w = rr - l + 1; sq = .94 if y < s.chin else .84; W = max(2, int(w * sq)); g = 1.5 if y < s.chin else 1.25; L0 = int(round((l + rr) / 2 - W / 2)) - (1 if y < s.chin else 0)
            for i in range(W):
                u = (i + .5) / W; b = min(W, 3) / W
                src = i if i < 2 else w - (W - i) if i >= W - 2 else int(u ** (1 / g) * w)
                o[y, L0 + i] = a[y, l + min(w - 1, src)]
        up, lo = s.split(o); A = round(.075 * s.h); st = [(0, 0), (-A, A), (0, 0), (A, -A), (0, 0)][k]; lf = [(0, 0), (0, 3), (0, 4), (3, 0), (4, 0)][k]
        return s.compose(up, s.legs(o, lift=lf, stride=st), dy=-1 if k in (2, 4) else 0, lean=-.04 if k else 0)
    def noarm(s, up, right):
        o = up.copy(); e = s.cx + s.tw if right else s.cx - s.tw; hair = s.hairpal(s.front)
        rng = range(e, s.S) if right else range(0, e + 1)
        for y in range(s.chin + 2, s.hip):
            for x in rng:
                if o[y, x, 3]:
                    q = o[y, x, :3].astype(int)
                    if y < s.chin + .12 * s.h and hair is not None and abs(x - e) > 2 and min(np.abs(q - p).sum() for p in hair) < 60 and np.abs(q - s.skin).sum() > 90: continue
                    o[y, x] = 0
            if o[y, e - 1 if right else e + 1, 3]: o[y, e - 1 if right else e + 1] = K
        return tidy(o)
    def pose(s, back, arm, rk, wide=0, crouch=0, lean=0, left=None, over=True, alen=.17, col=None, hop=0):
        a = s.back if back else s.front; up, _ = s.split(a); lo = s.legs(a, wide=wide)
        up = s.noarm(up, True)
        if left is not None: up = s.noarm(up, False)
        body = Image.fromarray(s.compose(up, lo, dy=crouch, lean=lean)); sy = s.chin + 5 + crouch; ox = int((s.hip - s.chin) * lean)
        def put(im, sx, deg, r):
            hx, hy = sx + math.cos(math.radians(deg)) * alen * s.h, sy - math.sin(math.radians(deg)) * alen * s.h
            if r is not None: im = racket(im, hx, hy, r, s.h * .36, col)
            return limb(im, sx, sy, hx, hy, s.skin, s.shirt)
        blank = Image.new('RGBA', (s.S, s.S)); layer = put(blank, s.cx + s.tw - 2 + ox, arm, rk)
        if left is not None: layer.alpha_composite(put(blank, s.cx - s.tw + 2 + ox, left, None))
        out = Image.new('RGBA', (s.S, s.S))
        for q in ((body, layer) if over else (layer, body)): out.alpha_composite(q)
        return out if not hop else out.transform(out.size, Image.AFFINE, (1, 0, 0, 0, 1, hop))
    def poses(s, back, col):
        P = lambda *a, **k: s.pose(back, *a, col=col, **k); ov = not back; h = s.h / 90
        dive = P(80, 85, left=100, wide=2).rotate(-78, Image.NEAREST, center=(s.S / 2, s.S / 2)); a = np.array(dive); ys, xs = np.nonzero(a[..., 3]); dx = s.S // 2 - (xs.min() + xs.max()) // 2; a = np.roll(a, (s.bot - 1 - ys.max(), dx), (0, 1))
        stand = P(-68, -22, alen=.15); ready = P(-35, 38, wide=4 * h, crouch=int(4 * h), alen=.15)
        return [ready, P(-25, -60, left=82, wide=2 * h), P(68, 62, left=-60, wide=3 * h, lean=-.06), P(-4, 12, wide=5 * h, crouch=int(2 * h), lean=.05),
                P(152, 118, wide=5 * h, crouch=int(2 * h), lean=-.08, over=ov, alen=.19), P(186, 172, wide=5 * h, crouch=int(2 * h), lean=-.05, over=ov, alen=.24), stand, P(82, 66, wide=3 * h, lean=.04, hop=4),
                Image.fromarray(a), ready, stand, P(64, 78, left=118, wide=2 * h), P(-62, -8, left=-100, crouch=int(8 * h), wide=3 * h, lean=.05, alen=.14)]

def held(im, col, right=True, deg=-24, size=None, cxy=None):
    a = np.array(im); ys, xs = np.nonzero(a[..., 3]); h = ys.max() - ys.min() + 1
    x, y = cxy or (xs.max() - 3, ys.min() + int(.76 * h)); r = racket(Image.new('RGBA', im.size), x, y, deg, size or h * .36, col); r.alpha_composite(im) if right else None
    return r

def portrait(n, old, new):
    """the dialogue portrait is a crop of the front view: find it and cut it again from the corrected sprite"""
    f = np.array(Image.open(f'{SRC}/{n}_f.png').convert('RGBA')); h, w = f.shape[:2]; pad = lambda a: np.pad(a, ((w, w), (w, w), (0, 0))); o, q = pad(old), pad(new); best = None
    for y in range(w + 30, w + 90):
        for x in range(w + 20, w + 70):
            d = np.abs(o[y:y + h, x:x + w].astype(int) - f)[f[..., 3] > 0].mean()
            if best is None or d < best[0]: best = (d, y, x)
    print(n, 'portrait', best); r = q[best[1]:best[1] + h, best[2]:best[2] + w].copy(); r[f[..., 3] == 0] = 0
    if best[0] < 12: Image.fromarray(r).save(f'{OUT}/{n}_f.png', optimize=True)

def umpire():
    """the umpire sits on the high chair"""
    c = Image.open(f'{SRC}/../hr/chair.png').convert('RGBA'); c = c.resize((c.width * 2, c.height * 2), 0); i = Image.open(f'{SRC}/guarda.png').convert('RGBA').crop((0, 0, 136, 136)); bb = i.getbbox(); i = i.crop((bb[0], bb[1], bb[2], bb[1] + int(.8 * (bb[3] - bb[1]))))
    o = Image.new('RGBA', (c.width, c.height + 34)); o.alpha_composite(c, (0, 34)); o.alpha_composite(i, ((o.width - i.width) // 2 + 2, 6)); print('umpire', o.size); o.save(f'{OUT}/umpire.png', optimize=True)

def main():
    if not sys.argv[3:]: umpire()
    ref = np.array(Image.open(f'{SRC}/vera.png').convert('RGBA').crop((0, 0, 136, 136)))
    only = sys.argv[3:]
    for i, f in enumerate(sorted(glob.glob(SRC + '/*.png'))):
        n = os.path.basename(f)[:-4]
        if '_f' in n or only and n not in only: continue
        im = Image.open(f).convert('RGBA'); C = im.width // 5; out = Image.new('RGBA', (C * 5, C * 9)); cell = lambda k: im.crop(((k % 5) * C, k // 5 * C, (k % 5 + 1) * C, (k // 5 + 1) * C))
        put = lambda k, q: out.paste(q if isinstance(q, Image.Image) else Image.fromarray(q), ((k % 5) * C, k // 5 * C))
        if n in FULLC:
            col = FULLC[n]; out.paste(im.crop((0, 0, C * 5, C * 5)))
            put(31, held(cell(4), col)); put(38, held(cell(0), col)); put(39, held(cell(1), col)); put(40, held(cell(3), col)); put(41, held(cell(5), col))
            for k, c in ((43, 7), (44, 8), (42, 9)): put(k, held(cell(c), col, deg=-32, cxy=(C // 2 + 5, int(np.nonzero(np.array(cell(c))[..., 3])[0].max() - 24))))
        else:
            s = Char(n, fix(n, np.array(cell(0)), ref)); col = FRAMES[sum(map(ord, n)) % 6]
            if n in ('nara', 'ume', 'dina', 'lurdes', 'neblina', 'flor'): portrait(n, np.array(cell(0)), s.front)
            put(0, s.front); put(1, s.step(s.front, 1))
            for k, q in ((2, 2), (3, 1), (4, 0), (5, 2)): put(k, s.step(s.back, q))
            put(2, s.step(s.back, 1)); sd = [s.side(k) for k in range(5)]
            for k in range(5): put((6, 7, 9, 8, 10)[k], sd[k])
            for b in (0, 1):
                for k, q in enumerate(s.poses(b, col)): put((12, 25)[b] + k, q)
            def run(a, k):
                q = s.pose(a is s.back, -60, -16, col=col, alen=.15); t = np.array(q); f2 = s.legs(a, lift=(4, 0) if k == 1 else (0, 4)); keep = t.copy(); lo = np.zeros_like(t)
                bodyrows = s.legs(a); same = (t == bodyrows).all(2); t[same & (np.arange(s.S)[:, None] >= s.hip)] = 0; f3 = Image.fromarray(f2); f3.alpha_composite(Image.fromarray(np.roll(t, -1, 0))); return f3
            put(38, run(s.front, 1)); put(39, run(s.front, 2)); put(40, run(s.back, 1)); put(41, run(s.back, 2))
            for k, c in ((43, 1), (44, 3), (42, 2)): put(k, held(Image.fromarray(sd[c]), col, deg=-30, cxy=(s.cx + 5, s.hip - 2)))
        out.save(f'{OUT}/{n}.png', optimize=True)
main()
