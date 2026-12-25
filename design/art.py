"""Market illustrations. Light comes from the upper left everywhere."""
import random

INK = '#2B1540'


def n(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


# ---------- produce ----------
def tomato(x, y, r=20, rot=0, base='#DE3423'):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rot)}) scale({round(r/20,3)})"><path d="M0-15C8-20 21-15 20 2C19 15 9 19 0 18C-9 19-19 15-20 2C-21-15-8-20 0-15Z" fill="{base}"/><path d="M13-15C19-12 21-5 20 2C19 15 9 19 0 18C-6 18.500-11 17-14 14C2 16 16 6 13-15Z" fill="#A81F12"/><path d="M-14-3C-14-8-11-11-7-12" stroke="#FF9A85" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M0-12L-10-15L-4-9L-8-2L0-7L6-1L4-9L12-13L3-13L2-20L-1-20Z" fill="#1B7F48"/></g>'


def brinjal(x, y, r=20, rot=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rot)}) scale({round(r/20,3)})"><path d="M-6-14C-20-6-22 20 0 22C22 20 18-6 7-14Z" fill="#5B2A86"/><path d="M7-14C18-6 22 20 0 22C-5 22-9 20-12 18C6 18 12 2 7-14Z" fill="#3D1763"/><path d="M-11-2C-13 4-13 8-11 12" stroke="#A87BD0" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-9-10L-6-18L-1-19V-25H4V-19L8-17L10-9L4-13L0-7L-4-13Z" fill="#2F8A4E"/></g>'


def onion(x, y, r=20, rot=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rot)}) scale({round(r/20,3)})"><path d="M-2-22C-2-14-20-14-20 3C-20 14-9 18 0 18C9 18 20 14 20 3C20-14 3-14 3-22Z" fill="#C2527F"/><path d="M8-12C16-8 20-4 20 3C20 14 9 18 0 18C-4 18-8 17-11 15C6 16 14 4 8-12Z" fill="#94325D"/><path d="M-1-14C-12-6-13 8-6 16M2-14C10-6 11 8 6 16M0-14V17" stroke="#E58FB1" stroke-width="1.500" fill="none"/><path d="M-4 18l-2 4M0 18v5M4 18l2 4" stroke="#D9B98A" stroke-width="1.500"/></g>'


def okra(x, y, r=20, rot=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rot)}) scale({round(r/20,3)})"><path d="M-7-16C-9 0-5 16 1 26C7 16 9 0 7-16Z" fill="#5DAA4B"/><path d="M2-16C4 0 4 14 1 26C7 16 9 0 7-16Z" fill="#37803A"/><path d="M-3-14C-4 0-2 12 0 20" stroke="#A6D98A" stroke-width="1.800" fill="none"/><path d="M-9-15Q0-21 9-15L6-20H3L2-26H-2L-3-20H-6Z" fill="#2B6B34"/></g>'


def lemon(x, y, r=20, rot=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rot)}) scale({round(r/20,3)})"><path d="M-22 0C-17-3-14-14 0-14C14-14 17-3 22 0C17 3 14 14 0 14C-14 14-17 3-22 0Z" fill="#FFD93B"/><path d="M22 0C17 3 14 14 0 14C-7 14-11 11-14 8C2 10 12 2 12-9C16-6 18-2 22 0Z" fill="#E0A912"/><path d="M-10-5Q-6-10 0-10" stroke="#FFF3B0" stroke-width="3" stroke-linecap="round" fill="none"/></g>'


VEG = dict(tom=tomato, bri=brinjal, oni=onion, okr=okra, lem=lemon)


def heap(kind, x, w, y, rows=3, r=14, seed=1):
    """A pile, back row first, with every piece turned a little differently."""
    g, rng = '', random.Random(seed)
    step = r * (0.85 if kind == 'okr' else 1.62)
    for row in range(rows - 1, -1, -1):
        cnt = max(1, int((w - r) / step) - row * (2 if kind == 'okr' else 1))
        x0 = x + w / 2 - (cnt - 1) * step / 2
        for i in range(cnt):
            rot = rng.uniform(-28, 28) + (180 if kind == 'okr' and rng.random() < .3 else 0)
            kw = {'base': rng.choice(['#DE3423', '#E8422F', '#D02C1C'])} if kind == 'tom' else {}
            g += VEG[kind](x0 + i * step + rng.uniform(-2, 2), y - row * r * .95 + rng.uniform(-1.5, 1.5), r * rng.uniform(.93, 1.07), rot, **kw)
    return g


# ---------- carpentry ----------
def plank(x, y, w, h, c='#A66A34', d='#7E4A20', l='#C58A4E', seed=0):
    rng = random.Random(seed + int(x * 7 + y))
    g = f'<path d="M{n(x)} {n(y)}H{n(x+w)}V{n(y+h)}H{n(x)}Z" fill="{c}"/><path d="M{n(x)} {n(y)}H{n(x+w)}V{n(y+max(1.5,h*.14))}H{n(x)}Z" fill="{l}"/>'
    for _ in range(max(1, int(w / 60))):
        gx, gy = x + rng.uniform(.05, .7) * w, y + rng.uniform(.4, .8) * h
        gl = min(w * .25, rng.uniform(14, 34))
        g += f'<path d="M{n(gx)} {n(gy)}q{n(gl/2)} {n(rng.choice([-2,2]))} {n(gl)} 0" stroke="{d}" stroke-width="1.300" stroke-linecap="round" fill="none"/>'
    return g


def crate(x, y, w, h, kind=None, rows=3, r=14, seed=1):
    g = f'<path d="M{n(x+3)} {n(y-5)}H{n(x+w-3)}V{n(y+h)}H{n(x+3)}Z" fill="#4A2A12"/>'
    if kind:
        g += heap(kind, x + 2, w - 4, y, rows, r, seed)
    sl = h / 3
    for i in range(3):
        g += plank(x, y + i * sl, w, sl - 3, seed=seed + i)
    for px in (x + 2, x + w - 11):
        g += f'<path d="M{n(px)} {n(y-3)}h9v{n(h+2)}h-9Z" fill="#8A5426"/><path d="M{n(px)} {n(y-3)}h2.500v{n(h+2)}h-2.500Z" fill="#C58A4E"/>'
        g += ''.join(f'<circle cx="{n(px+5)}" cy="{n(y+i*sl+sl/2-1)}" r="1.300" fill="#3A1F0C"/>' for i in range(3))
    return g


def slate(x, y, txt, rot=-4, s=1):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({rot}) scale({s})"><path d="M-2 10H2V34H-2Z" fill="#C58A4E"/><path d="M-21-13H21V13H-21Z" fill="#8A5426"/><path d="M-21-13H21V-11H-21Z" fill="#C58A4E"/><path d="M-18-10H18V10H-18Z" fill="{INK}"/><path d="M-15 7Q-4 4 6 8" stroke="#6A5580" stroke-width="2" fill="none"/><text x="0" y="6" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">{txt}</text></g>'


def bamboo(x, y1, y2, w=8):
    g = f'<path d="M{n(x)} {n(y1)}h{w}V{n(y2)}h-{w}Z" fill="#C99A4B"/><path d="M{n(x+w*.62)} {n(y1)}h{n(w*.38)}V{n(y2)}h-{n(w*.38)}Z" fill="#94682A"/>'
    y = y1 + 26
    while y < y2 - 8:
        g += f'<path d="M{n(x-1)} {n(y)}h{w+2}v3h-{w+2}Z" fill="#7A531F"/>'
        y += 38
    return g


def cloth(x, y, w, h, c, d, k=8, sag=5):
    """Striped tarpaulin with folds, a scalloped edge, stitching and its rope ties."""
    sw, g = w / k, ''
    for i in range(k):
        a, b = x + i * sw, x + (i + 1) * sw
        t = [y + sag * (1 - ((j / k) * 2 - 1) ** 2) for j in (i, i + 1)]
        f, s = (c, d) if i % 2 == 0 else ('#FFFFFF', '#D9CDE8')
        r = sw / 2
        g += f'<path d="M{n(a)} {n(t[0])}L{n(b)} {n(t[1])}L{n(b)} {n(y+h)}A{n(r)} {n(r)} 0 0 1 {n(a)} {n(y+h)}Z" fill="{f}"/>'
        g += f'<path d="M{n(a+sw*.68)} {n(t[1])}L{n(b)} {n(t[1])}L{n(b)} {n(y+h)}A{n(r)} {n(r)} 0 0 1 {n(a+sw*.56)} {n(y+h+r*.98)}Q{n(a+sw*.8)} {n(y+h*.6)} {n(a+sw*.68)} {n(t[1])}Z" fill="{s}"/>'
        g += f'<path d="M{n(a+3)} {n(y+h-2)}H{n(b-3)}" stroke="{s}" stroke-width="1.500" stroke-dasharray="4 3"/>'
    return g


def pole(x, y, w):
    return f'<path d="M{n(x)} {n(y)}h{n(w)}v8h-{n(w)}Z" fill="#C99A4B"/><path d="M{n(x)} {n(y+5)}h{n(w)}v3h-{n(w)}Z" fill="#94682A"/>' + ''.join(f'<path d="M{n(x+w*k)} {n(y-2)}l5 12M{n(x+w*k+5)} {n(y-2)}l-5 12" stroke="#F3E3BF" stroke-width="2.200"/>' for k in (.06, .5, .92))


def charm(x, y, s=1):
    """Lemon and green chillies on a thread, hung for luck."""
    g = f'<g transform="translate({n(x)} {n(y)}) scale({s})"><path d="M0 0V44" stroke="{INK}" stroke-width="1.500"/>'
    for i, a in enumerate((-62, 58, -48, 44)):
        yy = 14 + (i // 2) * 7
        g += f'<g transform="translate(0 {yy}) rotate({a})"><path d="M-2.500 0C-4 9-2 17 2 22C4 15 4 7 2.500 0Z" fill="{"#2F8A4E" if i%2 else "#46A85A"}"/></g>'
    return g + lemon(0, 40, 10, 8) + '</g>'


def bulb(x, y1, y2, lit=False):
    g = ''
    if lit:
        g += f'<circle cx="{x}" cy="{y2+12}" r="46" fill="#FFC22E" opacity=".16"/><circle cx="{x}" cy="{y2+12}" r="27" fill="#FFC22E" opacity=".3"/>'
    return g + f'<path d="M{x} {y1}V{y2}" stroke="{INK if not lit else "#170A26"}" stroke-width="2"/><path d="M{x-4} {y2-2}h8v7h-8Z" fill="#8A5426"/><path d="M{x-4} {y2+5}C{x-13} {y2+11} {x-9} {y2+23} {x} {y2+23}C{x+9} {y2+23} {x+13} {y2+11} {x+4} {y2+5}Z" fill="{"#FFF0B8" if lit else "#FFFFFF"}"/><path d="M{x-3} {y2+15}l2-5l2 5l2-5" stroke="#E8A317" stroke-width="1.500" fill="none"/>'


def sack(x, y, w=54, kind='oni', seed=4):
    h = w * .95
    return heap(kind, x + 3, w - 6, y - h + 4, 2, w * .17, seed) + f'<path d="M{n(x+4)} {n(y-h)}C{n(x-6)} {n(y-h*.4)} {n(x-4)} {n(y)} {n(x+6)} {n(y)}H{n(x+w-6)}C{n(x+w+4)} {n(y)} {n(x+w+6)} {n(y-h*.4)} {n(x+w-4)} {n(y-h)}Z" fill="#D8B77A"/><path d="M{n(x+w*.7)} {n(y-h)}C{n(x+w*.86)} {n(y-h*.5)} {n(x+w*.8)} {n(y-6)} {n(x+w*.5)} {n(y)}H{n(x+w-6)}C{n(x+w+4)} {n(y)} {n(x+w+6)} {n(y-h*.4)} {n(x+w-4)} {n(y-h)}Z" fill="#B08B4C"/><path d="M{n(x+1)} {n(y-h-3)}Q{n(x+w/2)} {n(y-h+7)} {n(x+w-1)} {n(y-h-3)}V{n(y-h+6)}Q{n(x+w/2)} {n(y-h+15)} {n(x+1)} {n(y-h+6)}Z" fill="#EBD29E"/><path d="M{n(x+8)} {n(y-h*.55)}h{n(w*.4)}M{n(x+6)} {n(y-h*.4)}h{n(w*.32)}M{n(x+9)} {n(y-h*.25)}h{n(w*.36)}" stroke="#B08B4C" stroke-width="1.500" stroke-dasharray="3 3"/>'


def signboard(x, y, w, txt, bg='#D9311F', fs=19):
    return f'<path d="M{x+14} {y-12}V{y}M{x+w-14} {y-12}V{y}" stroke="{INK}" stroke-width="2"/><path d="M{x} {y}h{w}v30h-{w}Z" fill="#7E4A20"/><path d="M{x+3} {y+3}h{w-6}v24h-{w-6}Z" fill="{bg}"/><path d="M{x+6} {y+6}h{w-12}v18h-{w-12}Z" fill="none" stroke="#FFC22E" stroke-width="1.500"/><text lang="kn" x="{x+w/2+1.2}" y="{y+21.5}" text-anchor="middle" font-size="{fs}" font-weight="800" fill="{INK}">{txt}</text><text lang="kn" x="{x+w/2}" y="{y+20.5}" text-anchor="middle" font-size="{fs}" font-weight="800" fill="#FFFFFF">{txt}</text>'


def bananas(x, y, s=1, green=False):
    """One hanging stem of bananas, in overlapping hands."""
    c, d, l = ('#A9C23F', '#7C952A', '#D3E27A') if green else ('#FFCB2E', '#DB9A0B', '#FFE98F')
    g = f'<g transform="translate({n(x)} {n(y)}) scale({s})"><path d="M0-14V66" stroke="#7C952A" stroke-width="6" stroke-linecap="round"/>'
    for r in range(4, -1, -1):
        yy, sp = r * 12, 1 - abs(r - 1.5) * .1
        for a in (-1, 1):
            for k in (3, 2, 1):
                X = a * k * 6.5 * sp
                g += f'<path d="M{n(a*1.5)} {yy}C{n(X*1.5)} {yy} {n(X*1.9)} {yy+12} {n(X*1.45)} {yy+23}C{n(X*1.2)} {yy+25} {n(X*1.05-a*1)} {yy+24} {n(X*.95)} {yy+22}C{n(X*1.1)} {yy+12} {n(X*.8)} {yy+7} {n(a*1.5)} {yy+7}Z" fill="{c if a<0 or k<3 else d}" stroke="{d}" stroke-width="1"/>'
        g += f'<path d="M-3.500 {yy+2}C-6 {yy+12}-5 {yy+20}-1 {yy+26}C4 {yy+20} 5 {yy+10} 3.500 {yy+2}Z" fill="{c}" stroke="{d}" stroke-width="1"/><path d="M-1.500 {yy+7}q-1.500 6 0 12" stroke="{l}" stroke-width="1.800" fill="none"/>'
    return g + '<path d="M0 66C-8 74-6 86 0 92C6 86 8 74 0 66Z" fill="#8E2C5B"/></g>'


def cat(x, y, s=1):
    return f'<g transform="translate({n(x)} {n(y)}) scale({s})"><path d="M-30 0C-34-22-12-30 8-26C28-24 36-12 32 0Z" fill="#F08A35"/><path d="M-4-27q3 7 0 12M6-27q3 7 0 12M16-24q2 6-1 11" stroke="#B95A14" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M30-2C42-4 40-18 32-18" stroke="#F08A35" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M-40-4C-42-16-36-20-36-20L-38-29L-29-23H-22L-14-29L-15-19C-10-10-14 0-26 0C-34 0-39 0-40-4Z" fill="#F7A052"/><path d="M-34-11q3 3 6 0M-24-11q3 3 6 0" stroke="{INK}" stroke-width="1.800" stroke-linecap="round" fill="none"/><path d="M-27-7l-1.500 2h3Z" fill="{INK}"/></g>'


def chai(x, y, s=1):
    return f'<g transform="translate({n(x)} {n(y)}) scale({s})"><path d="M-8-20H8L6 0H-6Z" fill="#DCE6FB"/><path d="M-7.300-14H7.300L6 0H-6Z" fill="#B5703A"/><path d="M3-20H8L6 0H2Z" fill="#8A4F22" opacity=".5"/><path d="M-3-25q-4-5 0-9q4-4 0-9M4-25q-3-4 0-8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/></g>'


def shadow(x, w, y=300, c='#8E7AA5'):
    return f'<path d="M{x} {y-3}H{x+w}L{x+w+16} {y+7}H{x+12}Z" fill="{c}"/>'


# ---------- the four stalls, 320 x 300 ----------
def stall_morning(seller_svg):
    inner = seller_svg.split('>', 1)[1].rsplit('</svg>', 1)[0]
    g = shadow(18, 284)
    g += '<path d="M38 74H282V220H38Z" fill="#7B3F1C"/>' + ''.join(plank(38, 78 + i * 24, 244, 22, '#8F4E26', '#6B3515', '#A5623A', i) for i in range(6))
    g += '<path d="M38 74H282V112Q160 126 38 112Z" fill="#4A2A12" opacity=".55"/>'
    g += plank(48, 128, 62, 7) + plank(214, 128, 62, 7)
    g += ''.join(f'<path d="M{52+i*15} {128-h}h11v{h}h-11Z" fill="{c}"/><path d="M{52+i*15} {128-h*.6:.1f}h11v{h*.3:.1f}h-11Z" fill="#FFF3CF"/>' for i, (h, c) in enumerate([(24, '#1E9A58'), (19, '#D9311F'), (24, '#2467E8'), (17, '#FFC22E')]))
    g += heap('lem', 218, 54, 121, 2, 8, 3)
    g += bamboo(28, 40, 300) + bamboo(284, 40, 300)
    g += f'<svg x="98" y="84" width="124" height="152" viewBox="0 40 360 440">{inner}</svg>'
    g += crate(40, 196, 78, 34, 'bri', 2, 12, 5) + crate(121, 200, 78, 32, 'tom', 2, 12, 9) + crate(202, 196, 78, 34, 'okr', 2, 13, 2)
    g += plank(26, 230, 268, 9, '#B5763B')
    g += crate(30, 254, 128, 44, 'tom', 3, 14, 11) + crate(162, 254, 128, 44, 'oni', 3, 14, 21)
    g += slate(94, 246, '₹80') + slate(236, 244, '₹40', 5)
    g += charm(250, 74, .95)
    g += cloth(14, 30, 292, 42, '#2467E8', '#1749AE') + pole(8, 24, 304)
    return g + signboard(92, 0, 136, 'ತಾಜಾ ತರಕಾರಿ')


def wheel(x, y, r):
    import math
    sp = ''.join(f'<path d="M{x} {y}L{n(x+math.cos(a*math.pi/6)*r)} {n(y+math.sin(a*math.pi/6)*r)}" stroke="#94682A" stroke-width="2.500"/>' for a in range(12))
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{INK}" stroke-width="7"/><circle cx="{x}" cy="{y}" r="{r-5}" fill="none" stroke="#C99A4B" stroke-width="4"/>{sp}<circle cx="{x}" cy="{y}" r="7" fill="#D9311F"/><circle cx="{x}" cy="{y}" r="2.500" fill="#FFC22E"/>'


def stall_noon():
    g = shadow(30, 262, c='#8E7AA5')
    g += bamboo(46, 40, 214) + bamboo(266, 40, 214) + pole(40, 72, 240)
    for i, (x, s, gr) in enumerate([(76, .95, True), (120, 1.08, False), (166, 1.0, False), (212, 1.1, False), (250, .88, True)]):
        g += bananas(x, 92, s, gr)
    # cart bed, with the day's stock still tied under a sheet
    g += '<path d="M36 214C44 184 78 190 96 182C130 168 150 186 176 180C214 172 250 182 284 214Z" fill="#D9311F"/><path d="M176 180C214 172 250 182 284 214H200C206 200 192 188 176 180Z" fill="#A81F12"/><path d="M70 214C76 202 84 194 96 182M132 214C134 200 142 186 150 180M232 214C236 204 232 192 224 180" stroke="#A81F12" stroke-width="3" fill="none"/><path d="M34 208C90 178 220 172 288 208" stroke="#F3E3BF" stroke-width="3" fill="none"/><path d="M158 180l-7 13l9 10l-3 12" stroke="#F3E3BF" stroke-width="3" fill="none"/>'
    g += plank(24, 214, 274, 12, '#2467E8', '#1749AE', '#6E9DF5') + plank(24, 228, 274, 22, '#FFC22E', '#C98B00', '#FFE08A')
    g += ''.join(f'<path d="M{44+i*29} 231l9 8l-9 8l-9-8Z" fill="{"#D9311F" if i%2 else "#1E9A58"}"/><circle cx="{44+i*29}" cy="239" r="2.500" fill="#FFFFFF"/>' for i in range(9))
    g += '<path d="M298 218h16q6 0 6 6" stroke="#94682A" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M44 250V262M276 250V262" stroke="#7E4A20" stroke-width="8"/>'
    g += wheel(86, 266, 30) + wheel(234, 266, 30) + f'<path d="M108 293l13-9v13Z" fill="#8A5426"/>'
    g += cloth(26, 30, 270, 36, '#D9311F', '#A81F12', 8, 7) + pole(20, 24, 282)
    return g + signboard(100, 0, 122, 'ಬಾಳೆಹಣ್ಣು', '#1E7A48')


def stall_afternoon():
    g = shadow(14, 292, c='#8E7AA5')
    g += '<path d="M22 60H298V300H22Z" fill="#3E9C93"/><path d="M22 214H298V300H22Z" fill="#24706B"/><path d="M286 60H298V300H286Z" fill="#1B5753"/>'
    g += '<path d="M30 96l9 5l-4 9l-9-3ZM30 180l7 4l-3 8l-5-2Z" fill="#7CC4BB"/><path d="M27 232l8 5l-3 9M290 120l-6 7l5 6" stroke="#1B5753" stroke-width="2" fill="none"/>'
    # the shutter is up and nobody is behind the counter, only a note on the back wall
    g += '<path d="M46 76H242V298H46Z" fill="#4A2A12"/>' + ''.join(plank(46, 100 + i * 24, 196, 22, '#8F4E26', '#6B3515', '#A5623A', i) for i in range(5))
    g += '<path d="M46 76H242V128Q144 146 46 128Z" fill="#2B1540" opacity=".45"/>'
    for i in range(3):
        y = 88 + i * 9
        g += f'<path d="M50 {y}H238V{y+8}H50Z" fill="#B9A8CB"/><path d="M50 {y}H238V{y+2}H50Z" fill="#E3D8EE"/><path d="M50 {y+6}H238V{y+8}H50Z" fill="#8570A0"/>'
    g += f'<path d="M112 126l64 -4l4 56l-64 4Z" fill="#FFF3CF"/><path d="M168 179l12-1l-1-13Z" fill="#D8B77A"/><circle cx="145" cy="129" r="4" fill="#D9311F"/><path d="M122 142l46-3M123 152l40-2.500M124 162l44-3M124 171l26-1.600" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
    g += plank(52, 156, 48, 6) + ''.join(f'<path d="M{56+k*14} {156-h}h11v{h}h-11Z" fill="{c}"/><path d="M{56+k*14} {156-h*.6:.1f}h11v{h*.3:.1f}h-11Z" fill="#FFF3CF"/>' for k, (h, c) in enumerate([(22, '#D9311F'), (17, '#FFC22E'), (20, '#2467E8')]))
    g += crate(52, 206, 88, 32, 'tom', 2, 13, 5) + chai(166, 238, 1.15) + crate(188, 210, 52, 28, 'lem', 2, 10, 3)
    g += plank(40, 238, 208, 9, '#B5763B') + crate(48, 266, 94, 34, 'oni', 2, 14, 9) + crate(146, 266, 94, 34, 'tom', 2, 14, 13)
    g += slate(110, 196, '₹60', -4, .95)
    g += '<path d="M42 72H246V90H42Z" fill="#8570A0"/><path d="M42 72H246V77H42Z" fill="#E3D8EE"/><path d="M42 85H246V90H42Z" fill="#5C4A73"/>'
    # electricity meter and wires, peeling poster
    g += f'<path d="M254 60V112M262 60V112" stroke="{INK}" stroke-width="2"/><path d="M247 112h26v30h-26Z" fill="#E3D8EE"/><path d="M266 112h7v30h-7Z" fill="#B9A8CB"/><path d="M251 117h14v9h-14Z" fill="{INK}"/><circle cx="258" cy="134" r="3" fill="#D9311F"/>'
    g += f'<path d="M250 156l30 3l-2 40l-9-4l-20 2Z" fill="#FFF3CF"/><path d="M269 195l9 4l1-13Z" fill="#D8B77A"/><circle cx="264" cy="172" r="7" fill="#D9311F"/><path d="M255 186h18M256 190h12" stroke="{INK}" stroke-width="2"/>'
    # stool with a sleeping cat
    g += '<path d="M252 266L247 300M282 266L287 300M250 284H285" stroke="#7E4A20" stroke-width="5" stroke-linecap="round"/>' + plank(244, 258, 48, 9, '#B5763B') + cat(270, 258, .56)
    return g + cloth(10, 26, 300, 36, '#1E9A58', '#12693B', 9, 6) + pole(4, 20, 312)


def stall_night():
    g = shadow(18, 284, c='#50406A')
    g += '<path d="M38 70H282V232H38Z" fill="#2A1240"/>' + ''.join(plank(38, 74 + i * 26, 244, 24, '#3B1D55', '#26103A', '#4E2B6E', i) for i in range(6))
    g += '<path d="M160 104L74 232H246Z" fill="#FFC22E" opacity=".2"/><path d="M160 104L108 232H212Z" fill="#FFC22E" opacity=".22"/>'
    g += bamboo(28, 40, 300) + bamboo(284, 40, 300) + bulb(160, 60, 92, True)
    # folded sheets and baskets already packed away
    g += '<path d="M46 214h54v18h-54Z" fill="#2467E8"/><path d="M46 214h54v5h-54ZM46 224h54v2h-54Z" fill="#6E9DF5"/><path d="M50 202h46v12h-46Z" fill="#D9311F"/><path d="M50 202h46v4h-46Z" fill="#F0705F"/>'
    g += '<path d="M222 198H276L268 232H230Z" fill="#B5763B"/><path d="M225 208H273M227 218H271M236 198l4 34M249 198v34M262 198l-4 34" stroke="#7E4A20" stroke-width="2.500"/><path d="M218 193h62v7h-62Z" fill="#D8A562"/>'
    g += crate(120, 208, 80, 24, 'tom', 2, 13, 7) + slate(212, 176, '1 kg', 6, 1.05).replace('V34', 'V54')
    g += plank(24, 232, 272, 10, '#B5763B')
    g += crate(32, 270, 84, 28) + crate(38, 240, 72, 26) + crate(126, 268, 92, 30)
    g += '<path d="M126 262q14-7 28-2t30-3" stroke="#46A85A" stroke-width="3" stroke-linecap="round" fill="none"/>'
    # broom, and the rival's cloth bag waiting by the counter
    g += '<path d="M272 196L262 262" stroke="#C99A4B" stroke-width="5" stroke-linecap="round"/><path d="M256 258L269 260L274 299L244 297Z" fill="#E8C173"/><path d="M257 268l-5 28M262 268l-1 29M266 268l3 29" stroke="#A97B2C" stroke-width="2"/><path d="M255 262l14 2" stroke="#D9311F" stroke-width="4"/>'
    g += '<path d="M226 262C224 240 246 240 244 262" stroke="#FFFFFF" stroke-width="4" fill="none"/><path d="M216 260H252L256 299H212Z" fill="#FFFFFF"/><path d="M242 260H252L256 299H240Z" fill="#C9BBD9"/><path d="M215 272H253M213 288H255" stroke="#D9311F" stroke-width="4"/><path d="M222 260q2-14 8-10q3-9 8-1q7-3 6 11Z" fill="#46A85A"/>'
    return g + cloth(14, 30, 292, 40, '#FFC22E', '#D18F06') + pole(8, 24, 304) + signboard(96, 0, 128, 'ಕೊನೆಯ ಕಿಲೋ', '#5B2A86', 18)


def stall_svg(inner, style, box='0 -8 320 316'):
    return f'<svg viewBox="{box}" aria-hidden="true" style="{style}">{inner}</svg>'


# ---------- street behind ----------
def skyline(tone, dark, win, sun, sun_at, style, birds=INK):
    """Old-city roofline: temple tower, flats with a water tank, tiled house, coconut palms, wires."""
    g = ''
    if sun_at:
        sx, sy = sun_at
        g = f'<circle cx="{sx}" cy="{sy}" r="30" fill="{sun}" opacity=".45"/><circle cx="{sx}" cy="{sy}" r="22" fill="{sun}"/>'
    g += f'<path d="M0 290V146H62V290Z" fill="{tone}"/><path d="M50 146h12v144h-12Z" fill="{dark}"/><path d="M-4 140H66v7H-4Z" fill="{dark}"/><path d="M14 122h26v18h-26Z" fill="{dark}"/><path d="M12 118h30v6h-30Z" fill="{tone}"/>'
    g += ''.join(f'<path d="M{8+c*20} {160+r*28}h11v15h-11Z" fill="{win}"/>' for r in range(4) for c in range(2))
    w, y = 74, 214
    g += f'<path d="M74 290V214H156V290Z" fill="{tone}"/>'
    for i in range(6):
        w2 = 78 - i * 11
        g += f'<path d="M{n(115-w2/2)} {n(214-i*16)}h{w2}l-5-16h-{w2-10}Z" fill="{tone}"/><path d="M{n(115-w2/2-2)} {n(212-i*16)}h{w2+4}v4h-{w2+4}Z" fill="{dark}"/>' + ''.join(f'<path d="M{n(115-w2/2+8+k*10)} {n(209-i*16)}v-6a3 3 0 0 1 6 0v6Z" fill="{dark}"/>' for k in range(int((w2 - 12) / 10)))
    g += f'<path d="M106 118q9-12 18 0Z" fill="{dark}"/><path d="M115 112v-9M109 113v-6M121 113v-6" stroke="{dark}" stroke-width="2.500"/>'
    g += f'<path d="M166 290V190H252V290Z" fill="{tone}"/><path d="M158 192L178 162H240L260 192Z" fill="{dark}"/><path d="M166 184h86M171 176h76M176 168h66" stroke="{tone}" stroke-width="1.500"/>' + ''.join(f'<path d="M{178+c*24} {204+r*30}h13v18h-13Z" fill="{win}"/>' for r in range(2) for c in range(3))
    g += f'<path d="M264 290V158H324V290Z" fill="{tone}"/><path d="M264 158h60v6h-60Z" fill="{dark}"/>' + ''.join(f'<path d="M{272+c*19} {174+r*26}h11v14h-11Z" fill="{win}"/>' for r in range(4) for c in range(3))
    g += f'<path d="M276 158v-20M276 142h14M276 148h10" stroke="{dark}" stroke-width="2"/>'
    for px, py, s in ((67, 128, 1), (258, 116, 1.15)):
        g += f'<path d="M{px} 290C{px+4} 230 {px-5} 180 {px} {py}" stroke="{dark}" stroke-width="5" fill="none"/>' + ''.join(f'<path d="M{px} {py}q{n(dx*.5*s)} {n(dy*s-8)} {n(dx*s)} {n(dy*s+8)}q{n(-dx*.55*s)} {n(-6)} {n(-dx*s)} {n(-dy*s-8)}Z" fill="{dark}"/>' for dx, dy in ((-30, 4), (30, 4), (-24, -12), (24, -12), (-14, 16), (14, 16)))
    g += f'<path d="M0 92Q80 116 160 96T320 88M0 100Q80 124 160 104T320 96" stroke="{dark}" stroke-width="1.300" fill="none"/>'
    return f'<svg viewBox="0 40 320 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="{style}">{g}</svg>'


# ---------- street in front ----------
def road(style):
    rng = random.Random(6)
    g = '<path d="M0 0H1800V22H0Z" fill="#CDBFDC"/>' + ''.join(f'<path d="M{i*58+rng.uniform(-5,5):.0f} 0l-7 22" stroke="#A996BD" stroke-width="2"/>' for i in range(32))
    g += ''.join(f'<path d="M{i*48} 22h24v11h-24Z" fill="#FFC22E"/><path d="M{i*48+24} 22h24v11h-24Z" fill="{INK}"/>' for i in range(38)) + '<path d="M0 22H1800V24.500H0Z" fill="#FFFFFF" opacity=".5"/>'
    g += '<path d="M0 33H1800V110H0Z" fill="#62507A"/><path d="M0 33H1800V39H0Z" fill="#46365C"/>'
    for i in range(46):
        x, y = rng.uniform(0, 1800), rng.uniform(44, 106)
        g += f'<path d="M{x:.0f} {y:.0f}h{rng.uniform(3,16):.0f}" stroke="{rng.choice(["#7A6893","#4F3E67"])}" stroke-width="2" stroke-linecap="round"/>'
    for x, w in ((330, 130), (980, 170), (1490, 120)):
        g += f'<path d="M{x} 90l12-22l{w*.5:.0f} -5l{w*.5:.0f} 9l-8 23l-{w*.6:.0f} 5Z" fill="#574569"/>'
    for i in range(18):
        x = 20 + i * 104
        a, b = rng.uniform(-4, 4), rng.uniform(-4, 4)
        g += f'<path d="M{x+a:.0f} 68h{56+b:.0f}l-5 7h-{20+b:.0f}l-4-2l-6 2h-{24+a:.0f}Z" fill="#F4EEF8"/>'
    g += '<ellipse cx="760" cy="93" rx="66" ry="9" fill="#8FD0F7"/><ellipse cx="752" cy="91" rx="40" ry="4.500" fill="#CFEAFB"/>'
    g += '<ellipse cx="1130" cy="55" rx="27" ry="8" fill="#46365C"/><ellipse cx="1130" cy="54" rx="22" ry="6" fill="#8570A0"/><path d="M1114 54h32M1118 50h24M1118 58h24" stroke="#46365C" stroke-width="1.800"/>'
    for x, y, c, r in ((250, 50, '#46A85A', 20), (560, 98, '#FFC22E', -30), (890, 48, '#46A85A', 160), (1210, 97, '#46A85A', 60), (640, 14, '#46A85A', 10), (1050, 13, '#FFC22E', 40)):
        g += f'<path transform="translate({x} {y}) rotate({r})" d="M0 0Q9-9 20 0Q9 7 0 0Z" fill="{c}"/>'
    g += tomato(302, 88, 9, 40)
    return f'<svg viewBox="0 0 1800 110" preserveAspectRatio="xMinYMax slice" aria-hidden="true" style="{style}">{g}</svg>'


def auto(style):
    def wh(x, r):
        return f'<circle cx="{x}" cy="150" r="{r}" fill="#170A26"/><circle cx="{x}" cy="150" r="{r-6}" fill="#8570A0"/><circle cx="{x}" cy="150" r="{r-9}" fill="#E3D8EE"/><circle cx="{x}" cy="150" r="4" fill="#5C4A73"/>' + ''.join(f'<circle cx="{x+dx}" cy="{150+dy}" r="1.300" fill="{INK}"/>' for dx, dy in ((-6, 0), (6, 0), (0, -6), (0, 6)))
    g = '<ellipse cx="124" cy="170" rx="108" ry="7" fill="#3C2C52"/>' + wh(64, 20)
    g += '<path d="M22 86H198L212 140H30Q18 120 22 86Z" fill="#170A26"/>'
    # cabin: seat, driver, handlebar
    g += '<path d="M40 60H186V128H40Z" fill="#3A1F54"/><path d="M46 78q22-7 40 0v44H46Z" fill="#A81F12"/><path d="M46 78q22-7 40 0v7q-20-6-40 0Z" fill="#E8422F"/><path d="M56 88v32M66 87v33M76 88v32" stroke="#7E140A" stroke-width="2"/>'
    g += '<path d="M118 128C116 98 124 88 140 88C156 88 160 100 160 128Z" fill="#C9A15A"/><path d="M146 89C156 91 160 100 160 128H150C152 112 152 98 146 89Z" fill="#9E7630"/><path d="M134 78h12v13h-12Z" fill="#8A4A2B"/><circle cx="142" cy="68" r="14" fill="#B56C42"/><path d="M128 68C124 50 146 48 155 58C148 58 138 60 136 64L133 72Z" fill="#2B1540"/><circle cx="149" cy="67" r="1.800" fill="#2B1540"/><path d="M146 75q6-3 9 0" stroke="#2B1540" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M144 100L176 106" stroke="#B56C42" stroke-width="7" stroke-linecap="round"/><path d="M172 98l8 14" stroke="#170A26" stroke-width="5" stroke-linecap="round"/>'
    # windscreen
    g += '<path d="M176 50L200 98H178L164 50Z" fill="#CFE4FF" opacity=".75"/><path d="M174 56l14 34M181 60l12 26" stroke="#FFFFFF" stroke-width="2.500"/><path d="M174 46L200 98" stroke="#170A26" stroke-width="5"/>'
    # body
    g += '<path d="M24 96H96V124H164L170 98H200Q216 104 220 138H198A24 24 0 0 0 172 140H90A27 27 0 0 0 38 146H28Q18 126 24 96Z" fill="#1E9A58"/><path d="M164 124L170 98H200Q216 104 220 138H198A24 24 0 0 0 172 140H90Q88 132 82 128H164Z" fill="#167A45"/><path d="M24 96H96V102H24ZM170 98H200L205 103H169Z" fill="#5FC78B"/><path d="M26 112H94" stroke="#FFC22E" stroke-width="4"/>'
    g += '<path d="M100 128h62" stroke="#0E5C37" stroke-width="4"/><path d="M30 104h20M30 118l5 0" stroke="#0E5C37" stroke-width="2"/>'
    # canvas roof with seams and a rolled side flap
    g += '<path d="M22 98C18 40 40 22 78 20H146Q170 22 180 52L176 58H44Q40 76 40 98Z" fill="#FFC22E"/><path d="M22 98C18 40 40 22 78 20H92C56 26 38 48 40 98Z" fill="#FFE08A"/><path d="M44 52H179L176 58H44Q42 66 41 74Q40 60 44 52Z" fill="#C98B00"/><path d="M84 21V52M126 20V52" stroke="#C98B00" stroke-width="2"/><path d="M50 58H112Q116 63 112 67H50Q46 63 50 58Z" fill="#E8A317"/><path d="M62 57v11M98 57v11" stroke="#170A26" stroke-width="2.500"/>'
    g += '<path d="M176 60Q186 66 184 78" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 6" fill="none"/><circle cx="184" cy="82" r="4" fill="#F08A35"/>'
    g += wh(186, 18) + '<path d="M164 142Q170 124 188 124Q206 126 212 142L204 142Q198 133 187 133Q176 133 172 142Z" fill="#0E5C37"/>'
    g += '<path d="M206 104q10 0 11 9q-1 8-9 8Z" fill="#E3D8EE"/><path d="M212 106q7 2 5 12q-4 3-6 2Z" fill="#FFF0B8"/><path d="M200 92h10v-9h6v6l-4 7h-12Z" fill="#170A26"/><path d="M50 126h32v11h-32Z" fill="#FFC22E"/><text x="66" y="135" text-anchor="middle" font-size="9" font-weight="800" fill="#2B1540">KA 01</text>'
    return f'<svg viewBox="8 12 224 168" aria-hidden="true" style="{style}">{g}</svg>'


# ---------- the haggling counter, 1500 wide, scale stands in the middle ----------
def counter_front(style):
    g = ''
    bins = [('oni', 40), ('okr', 210), ('lem', 380), ('bri', 490), ('tom', 860), ('okr', 1030), ('oni', 1140), ('tom', 1310)]
    widths = [162, 162, 102, 130, 162, 102, 162, 162]
    g += '<path d="M0 30H1500V108H0Z" fill="#4A2A12"/>'
    for i, ((k, x), w) in enumerate(zip(bins, widths)):
        g += crate(x, 48, w, 50, k, 3, 17 if k != 'okr' else 19, 30 + i)
    # the box the scale stands on, with loose tomatoes and weights around it
    g += crate(626, 58, 228, 40)
    g += plank(618, 50, 244, 10, '#C58A4E', '#8A5426', '#E0AC72')
    for x, h in ((640, 20), (658, 15), (673, 11)):
        g += f'<path d="M{x-h*.42:.1f} {50-h}h{h*.84:.1f}v{h}h-{h*.84:.1f}Z" fill="#5C4A73"/><path d="M{x+h*.12:.1f} {50-h}h{h*.3:.1f}v{h}h-{h*.3:.1f}Z" fill="#3A2A50"/><path d="M{x-h*.18:.1f} {50-h-3}h{h*.36:.1f}v4h-{h*.36:.1f}Z" fill="#8570A0"/>'
    g += tomato(838, 38, 13, -14) + tomato(815, 40, 11, 24)
    g += slate(290, 32, '₹30', -5, 1.35) + slate(560, 28, '₹40', 4, 1.35) + slate(945, 30, '₹80', -4, 1.35) + slate(1220, 30, '₹35', 5, 1.35)
    # plank edge, then a hand-painted cart panel
    g += ''.join(plank(i * 300, 98, 298, 14, '#B5763B', '#7E4A20', '#E0AC72', i) for i in range(5))
    g += '<path d="M0 112H1500V190H0Z" fill="#4A2A6B"/><path d="M0 112H1500V120H0Z" fill="#331A4D"/><path d="M0 126H1500V129H0ZM0 178H1500V181H0Z" fill="#FFC22E"/>'
    for i in range(25):
        x = 30 + i * 60
        g += ''.join(f'<path transform="translate({x} 153) rotate({a})" d="M0 0C-8-6-7-15 0-20C7-15 8-6 0 0Z" fill="{"#D9311F" if a%90==0 else "#F08A35"}"/>' for a in range(0, 360, 45)) + f'<circle cx="{x}" cy="153" r="5" fill="#FFC22E"/><path d="M{x+30} 141l6 12l-6 12l-6-12Z" fill="#1E9A58"/>'
    return f'<svg viewBox="0 -10 1500 200" aria-hidden="true" style="{style}">{g}</svg>'


def scene_awning(h):
    s = h - 20
    def st(x, f, d):
        return f'<path d="M{x} 0h40v{s}a20 20 0 0 1-40 0Z" fill="{f}"/><path d="M{x+28} 0h12v{s}a20 20 0 0 1-16 19.600Q{x+34} {s*.6:.0f} {x+28} 0Z" fill="{d}"/><path d="M{x+4} {s-3}h32" stroke="{d}" stroke-width="2" stroke-dasharray="5 4"/>'
    return f'<svg aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%; height: {h+8}px"><defs><pattern id="aw" width="80" height="{h+8}" patternUnits="userSpaceOnUse">{st(0, "#2467E8", "#1749AE")}{st(40, "#FFFFFF", "#D9CDE8")}</pattern><pattern id="as" width="40" height="{h+8}" patternUnits="userSpaceOnUse"><path d="M0 0h40v{s+8}a20 20 0 0 1-40 0Z" fill="#D18F06" opacity=".5"/></pattern></defs><rect width="100%" height="{h+8}" fill="url(#as)"/><rect width="100%" height="{h+8}" fill="url(#aw)"/><path d="M0 0H4000V7H0Z" fill="#94682A"/><path d="M0 0H4000V4H0Z" fill="#C99A4B"/></svg>'


def hanging(style):
    return f'<svg viewBox="0 0 60 140" aria-hidden="true" style="{style}">{charm(30, 0, 2)}</svg>'


SCALE = """<svg viewBox="0 0 360 230" style="@S@" role="img" aria-label="Weighing scale: tomatoes on one side, the price on the other">
<path d="M116 228Q118 214 146 212Q170 208 171 186V60H189V186Q190 208 214 212Q242 214 244 228Z" fill="#E8A317"/><path d="M181 60H189V186Q190 208 214 212Q242 214 244 228H196Q184 206 181 180Z" fill="#A86C05"/><path d="M175 66V184Q174 206 152 215" stroke="#FFE08A" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="M165 84H195V92H165ZM167 176H193V184H167Z" fill="#FFC22E"/><path d="M182 84H195V92H182ZM182 176H193V184H182Z" fill="#B97A08"/><circle cx="180" cy="132" r="12" fill="#B97A08"/><circle cx="180" cy="132" r="8" fill="#FFC22E"/><path d="M180 126v12M174 132h12" stroke="#A86C05" stroke-width="2"/><path d="M124 222H236" stroke="#A86C05" stroke-width="2"/>
<g style="transform: translateY({{upL}}px); transition: transform .7s cubic-bezier(.3,1.6,.5,1)">
<path d="M54 44L10 126M54 44L98 126M54 44V84" stroke="#7A4E05" stroke-width="3.500" stroke-dasharray="6 2.500" fill="none"/><circle cx="54" cy="46" r="5" fill="none" stroke="#7A4E05" stroke-width="3"/>
@T@
<path d="M4 126H104Q98 156 54 156Q10 156 4 126Z" fill="#E8A317"/><path d="M70 126H104Q98 156 54 156Q82 148 70 126Z" fill="#A86C05"/><path d="M14 134Q20 148 40 152" stroke="#FFE08A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M0 122H108V129H0Z" fill="#FFC22E"/><path d="M66 122H108V129H66Z" fill="#B97A08"/></g>
<g style="transform: translateY({{upR}}px); transition: transform .7s cubic-bezier(.3,1.6,.5,1)">
<path d="M306 44L262 126M306 44L350 126M306 44V66" stroke="#7A4E05" stroke-width="3.500" stroke-dasharray="6 2.500" fill="none"/><circle cx="306" cy="46" r="5" fill="none" stroke="#7A4E05" stroke-width="3"/>
<path d="M260 62H352V126H260Z" fill="#8A5426"/><path d="M260 62H352V66H260ZM260 62H264V126H260Z" fill="#C58A4E"/><path d="M268 70H344V122H268Z" fill="#2B1540"/><path d="M274 80Q296 74 318 82M286 117Q310 112 338 116" stroke="#4A2A6B" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M264 66l4 4M348 66l-4 4" stroke="#5C3413" stroke-width="2"/>
<text x="306" y="109" text-anchor="middle" font-size="34" font-weight="800" fill="#FFFFFF">₹{{price}}</text>
<path d="M256 126H356Q350 156 306 156Q262 156 256 126Z" fill="#E8A317"/><path d="M322 126H356Q350 156 306 156Q334 148 322 126Z" fill="#A86C05"/><path d="M266 134Q272 148 292 152" stroke="#FFE08A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M252 122H360V129H252Z" fill="#FFC22E"/><path d="M318 122H360V129H318Z" fill="#B97A08"/></g>
<g style="transform-origin: 180px 41px; transform: rotate({{tilt}}deg); transition: transform .7s cubic-bezier(.3,1.6,.5,1)"><path d="M46 41C60 32 74 38 96 36C130 34 150 30 180 30C210 30 230 34 264 36C286 38 300 32 314 41C300 50 286 45 264 47C230 48 210 52 180 52C150 52 130 48 96 47C74 45 60 50 46 41Z" fill="#FFC22E"/><path d="M46 41C60 50 74 45 96 47C130 48 150 52 180 52C210 52 230 48 264 47C286 45 300 50 314 41C286 42 230 43 180 43C130 43 74 42 46 41Z" fill="#B97A08"/><path d="M92 37V46M268 37V46" stroke="#A86C05" stroke-width="3"/></g>
<circle cx="180" cy="41" r="13" fill="#B97A08"/><circle cx="180" cy="41" r="9" fill="#FFC22E"/><circle cx="177" cy="38" r="3" fill="#FFF0B8"/></svg>""".replace('@T@', tomato(34, 106, 18, -12) + tomato(74, 106, 18, 16, '#D02C1C') + tomato(54, 88, 18, 4, '#E8422F'))

# extra drawing on the seller, slotted into the base figure
SHIRT = f"""<path d="M180 318V480" stroke="#CDBFDC" stroke-width="3"/><circle cx="188" cy="344" r="4" fill="#B9A8CB"/><circle cx="188" cy="386" r="4" fill="#B9A8CB"/><circle cx="188" cy="428" r="4" fill="#B9A8CB"/><path d="M226 366H284V424Q255 436 226 424Z" fill="#D3C5E2"/><path d="M226 366H284V376H226Z" fill="#BCABD0"/><path d="M236 350h24v16h-24Z" fill="#7FB58A"/><path d="M241 346h24v20h-24Z" fill="#A6D3AE"/><path d="M272 344v24" stroke="#2467E8" stroke-width="5" stroke-linecap="round"/><path d="M38 420Q52 400 50 372M318 420Q304 404 306 380M150 330Q146 380 154 430" stroke="#CDBFDC" stroke-width="3" stroke-linecap="round" fill="none"/>"""
GAMCHA = """<path d="M108 281L132 278L122 480H102Z" fill="#A81F12" opacity=".55"/><path d="M62 460H124" stroke="#FFFFFF" stroke-width="4"/>"""
FACE = """<path d="M128 232l2 5M138 242l2 5M150 249l1 5M164 253v5M196 253v5M210 249l-1 5M222 242l-2 5M232 232l-2 5M145 237l1 4M215 237l-1 4M180 250v5" stroke="#5A2E18" stroke-width="2.500" stroke-linecap="round" opacity=".55"/><path d="M132 181Q146 189 160 183M200 183Q214 189 228 181" stroke="#8A4A2B" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M120 190Q124 204 121 214" stroke="#D48D60" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M103 170Q111 178 104 190M257 170Q249 178 256 190" stroke="#6E3719" stroke-width="3" stroke-linecap="round" fill="none"/>"""
TURBAN = """<path d="M104 118C142 88 214 86 262 116M118 92C156 66 214 64 252 90M134 68C160 54 204 52 232 66" stroke="#CDBFDC" stroke-width="2.500" fill="none"/><path d="M222 56C256 62 272 92 263 136C250 128 240 124 228 122C242 98 238 72 222 56Z" fill="#2B1540" opacity=".16"/><path d="M252 82Q266 78 276 88" stroke="#CDBFDC" stroke-width="2.500" fill="none"/>"""
