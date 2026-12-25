"""Results, sticker, sign-up, share and khata screens."""
import math
import art

INK = '#2B1540'


def sticker_g(color='#2467E8', edge='#1749AE', big='₹60', small='saved in ಕನ್ನಡ', icon=''):
    pts = ''
    for i in range(24):
        a, b, m = (math.radians(15 * k - 90) for k in (i, i + 1, i + .5))
        pts += (f'M{92*math.cos(a):.1f} {92*math.sin(a):.1f}' if i == 0 else '') + f'Q{104*math.cos(m):.1f} {104*math.sin(m):.1f} {92*math.cos(b):.1f} {92*math.sin(b):.1f}'
    return f"""<path d="{pts}Z" fill="{INK}" opacity=".28" transform="translate(5 8)"/><path d="{pts}Z" fill="#FFFFFF" stroke="#CDBFDC" stroke-width="1.5"/><circle r="84" fill="{color}"/><path d="M59-59A84 84 0 0 1 -59 59A96 96 0 0 0 59-59Z" fill="{edge}"/><circle r="75" fill="none" stroke="#FFC22E" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
<text y="-36" text-anchor="middle" font-size="19" font-weight="800" fill="#FFFFFF">Mol Bhav</text>{icon}<text y="22" text-anchor="middle" font-size="{54 if len(big) < 4 else 34}" font-weight="800" fill="#FFC22E">{big}</text>
<path d="M-96 34L-78 32V62L-96 64L-88 49ZM96 34L78 32V62L96 64L88 49Z" fill="#A81F12"/><path d="M-82 30Q0 44 82 30V58Q0 72-82 58Z" fill="#D9311F"/><path d="M-78 34Q0 48 78 34" stroke="#FF9A85" stroke-width="2" fill="none"/><text y="57" text-anchor="middle" font-size="19" font-weight="700" fill="#FFFFFF">{small}</text>
<path d="M-62-46Q-50-64-28-70" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".55" fill="none"/>"""


def trophy(style, big='₹60'):
    """The sticker on a big ripe tomato."""
    return f"""<svg viewBox="0 0 360 330" style="{style}" role="img" aria-label="Your sticker: 60 rupees saved in Kannada"><ellipse cx="186" cy="308" rx="130" ry="13" fill="{INK}" opacity=".3"/>{art.tomato(180, 176, 142, 0).split('<path d="M0-12L')[0]}</g><path d="M74 236Q90 268 122 284" stroke="#EE6A55" stroke-width="7" stroke-linecap="round" fill="none"/>{LEAVES}<g class="pop" style="transform-box: fill-box; transform-origin: center"><g transform="translate(184 192) rotate(-9) scale(.98)">{sticker_g(big=big)}</g></g></svg>"""


LEAVES = (''.join(f'<g transform="translate(180 82) rotate({a}) scale({s})"><path d="M0 0C16 8 24 34 10 78C-2 66-20 34 0 0Z" fill="#1B7F48"/><path d="M0 0C16 8 24 34 10 78C10 50 10 24 0 0Z" fill="#12613A"/><path d="M1 8Q8 36 9 66" stroke="#5FC78B" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>' for a, s in ((100, 1), (62, 1.05), (-108, 1), (-70, 1.05), (22, .8), (-26, .8)))
          + '<path d="M172 84C174 62 166 44 156 30L172 24C184 40 190 62 190 84Z" fill="#1B7F48"/><path d="M182 84C184 62 178 42 166 26L172 24C184 40 190 62 190 84Z" fill="#12613A"/><ellipse cx="164" cy="27" rx="8.5" ry="4" transform="rotate(-20 164 27)" fill="#5FC78B"/>'
          + ''.join(f'<circle cx="{x}" cy="{y}" r="2.4" fill="#FFB3A2" opacity=".8"/>' for x, y in ((92, 210), (104, 232), (84, 226), (248, 118), (266, 134), (286, 176), (112, 254), (290, 210))))


def empty(name):
    return f'<g><circle r="88" fill="none" stroke="#B9A8CB" stroke-width="4" stroke-dasharray="9 9"/><text y="7" text-anchor="middle" font-size="24" font-weight="600" fill="#6B5780">{name}</text></g>'


def build(page, B, aunty, bar, NOJS):
    RED, YEL, PLAIN, BTN = B['RED'], B['YEL'], B['PLAIN'], B['BTN']
    LINK = 'display: block; text-align: center; padding: 10px 0; font-size: 18px; font-weight: 700;'

    def form(target, tid):
        return f"""<a class="b" href="{target}" style="{PLAIN} width: 100%">Continue with Google</a>
<div style="display: flex; flex-direction: column; gap: 8px"><label for="{tid}" style="font-size: 17px; font-weight: 600">Or use your email</label><div style="display: flex; gap: 10px"><input id="{tid}" type="email" autocomplete="email" placeholder="you@example.com" style="flex: 1; min-width: 0; box-sizing: border-box; height: 60px; padding: 4px 16px 0; border: 2px solid #8570A0; border-radius: 16px; font: inherit; font-size: 18px; color: {INK}; background: #FFFFFF"><a class="b" href="{target}" style="{RED} flex: none; padding: 6px 18px">Send code</a></div></div>"""

    # ---- phone results
    page('PhoneReceipt.dc.html', 'Your first sticker', 390, 844, f"""
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; padding: 14px 24px 18px; font-family: @FF@; background: #FFC22E; color: {INK}; display: flex; flex-direction: column; justify-content: space-between">
{trophy('display: block; align-self: center; width: 290px; flex: none')}
<div style="background: #FFFFFF; border-radius: 6px; padding: 20px 20px 16px; display: flex; flex-direction: column; gap: 14px">
<div><h1 style="margin: 0; font-size: 34px; font-weight: 800; line-height: 1.02">You saved ₹60</h1><p style="margin: 5px 0 0; font-size: 17px; line-height: 1.35">Your better price came without aunty.</p></div>
{bar('Tomatoes, with aunty', 80, 55, '#2467E8')}
{bar('Bananas, on your own', 80, 45, '#D9311F')}
</div>
<div style="display: flex; flex-direction: column; gap: 15px"><a class="b" href="PhoneSignup.dc.html" style="{RED} width: 100%">Save my progress</a><a class="b" href="PhoneShare.dc.html" style="{PLAIN} width: 100%; box-shadow: 0 5px 0 #C98B00">Show off my sticker</a><a href="PhoneMarket.dc.html" style="{LINK} padding: 4px 0">Keep playing as a guest</a></div>
</div>""", NOJS)

    # ---- phone sign-up
    page('PhoneSignup.dc.html', 'Save your progress', 390, 844, f"""
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; font-family: @FF@; background: #2467E8; color: {INK}; display: flex; flex-direction: column; justify-content: space-between">
<div style="padding: 30px 20px 0; display: flex; gap: 14px; align-items: center">{aunty('display: block; flex: none; width: 132px; height: 132px', bg='#5B8DF2')}<p lang="hi" style="margin: 0; background: #FFFFFF; border-radius: 20px 20px 20px 4px; padding: 14px 16px 11px; font-size: 19px; line-height: 1.35; font-weight: 600">अपना नाम लिखवा दो। कल यहीं से शुरू करेंगे!</p></div>
<div style="background: #FFFFFF; border-radius: 28px 28px 0 0; padding: 28px 22px 18px; display: flex; flex-direction: column; gap: 20px">
<div><h1 style="margin: 0; font-size: 36px; font-weight: 800; line-height: 1.04">Save your progress</h1><p style="margin: 8px 0 0; font-size: 18px; line-height: 1.4">Open a khata to keep what you earned as a guest.</p></div>
<div style="display: flex; align-items: center; gap: 16px; background: #E4EDFF; border-radius: 16px; padding: 12px 16px"><svg viewBox="-106 -106 216 220" aria-hidden="true" style="flex: none; width: 92px; height: 92px">{sticker_g()}</svg><ul style="list-style: none; margin: 0; padding: 0; font-size: 18px; line-height: 1.5; font-weight: 600"><li>1 sticker</li><li>3 phrases</li><li>₹60 saved</li></ul></div>
{form('PhoneKhata.dc.html', 'email-phone')}
<p style="margin: 0; font-size: 16px; line-height: 1.4; color: #6B5780">We save your progress, never your voice.</p>
<a href="PhoneMarket.dc.html" style="{LINK} padding: 6px 0">Not now</a>
</div></div>""", NOJS)

    # ---- phone share
    page('PhoneShare.dc.html', 'Show off your sticker', 390, 844, f"""
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; padding: 22px 22px 22px; font-family: @FF@; background: #2B1540; color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between">
<h1 style="margin: 0; font-size: 30px; font-weight: 800; line-height: 1.05">Show it off</h1>
<div style="position: relative; height: 474px; border-radius: 10px; overflow: hidden; background: #FFC22E; color: {INK}">
{art.scene_awning(56)}
<div style="position: absolute; left: 0; right: 0; top: 74px; display: flex; justify-content: center">{trophy('display: block; width: 272px')}</div>
<div style="position: absolute; left: 0; right: 0; bottom: 0; background: #FFFFFF; padding: 16px 20px 14px"><p style="margin: 0; font-size: 26px; font-weight: 800; line-height: 1.1">I haggled in <span lang="kn">ಕನ್ನಡ</span> and paid ₹45, not ₹80</p><p style="margin: 6px 0 0; font-size: 18px; font-weight: 600; color: #4A2A6B">Same seller, same secret. Can you beat me?</p></div>
</div>
<div style="display: flex; flex-direction: column; gap: 15px"><button type="button" class="b" style="{YEL} width: 100%">Share with friends</button><div style="display: flex; gap: 12px"><button type="button" class="b" style="{BTN} flex: 1; padding: 6px 10px; background: #4A2A6B; color: #FFFFFF; box-shadow: 0 5px 0 #000000">Save image</button><button type="button" class="b" style="{BTN} flex: 1; padding: 6px 10px; background: #4A2A6B; color: #FFFFFF; box-shadow: 0 5px 0 #000000">Copy link</button></div><a href="PhoneReceipt.dc.html" style="{LINK} padding: 4px 0; color: #FFFFFF">Back</a></div>
</div>""", NOJS)

    # ---- desktop results, with sign-up in place
    page('Results.dc.html', 'Your first sticker, desktop', 1280, 800, f"""
<div style="display: flex; flex-wrap: wrap; min-height: 100vh; font-family: @FF@; color: {INK}; background: #FFFFFF">
<main style="position: relative; flex: 999 1 480px; min-width: 0; min-height: 700px; box-sizing: border-box; overflow: hidden; background: #FFC22E; padding: 110px 32px 40px; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; gap: 20px">
{art.skyline('#F7B51F', '#EBA30F', '#FFD567', '#FFF0B8', None, 'position: absolute; left: 0; bottom: 0; width: 100%; height: 560px', '#A86C05')}
{art.scene_awning(84)}
{trophy('position: relative; display: block; width: 100%; max-width: 500px')}
<div style="position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 14px"><a class="b" href="Market.dc.html" style="{PLAIN} box-shadow: 0 5px 0 #C98B00">Keep playing as a guest</a><button type="button" class="b" style="{BTN} background: #2467E8; color: #FFFFFF; box-shadow: 0 5px 0 #1746A8">Show off my sticker</button></div>
</main>
<aside style="flex: 1 1 440px; min-width: 0; box-sizing: border-box; padding: 44px 44px 40px; display: flex; flex-direction: column; justify-content: space-between; gap: 26px">
<div><h1 style="margin: 0; font-size: 48px; font-weight: 800; line-height: 1.02">You saved ₹60</h1><p style="margin: 8px 0 0; font-size: 20px; line-height: 1.4">Your better price came without aunty.</p></div>
{bar('Tomatoes, with aunty', 80, 55, '#2467E8')}
{bar('Bananas, on your own', 80, 45, '#D9311F')}
<div style="border-top: 3px dashed #CDBFDC; padding-top: 26px; display: flex; flex-direction: column; gap: 18px"><div><h2 style="margin: 0; font-size: 28px; font-weight: 800; line-height: 1.1">Save your progress in a khata</h2><p style="margin: 6px 0 0; font-size: 18px; line-height: 1.4">Your sticker, 3 phrases and ₹60 come with you.</p></div>
{form('Khata.dc.html', 'email-desk')}
<p style="margin: 0; font-size: 16px; color: #6B5780">We save your progress, never your voice.</p></div>
</aside></div>""", NOJS)

    # ---- khata, one fluid layout for both sizes
    def khata(name, title, w, h, market, desk):
        days = ''.join(f'<li style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 15px; font-weight: 600"><svg viewBox="0 0 40 40" aria-hidden="true" style="width: 100%; max-width: 42px">{art.tomato(20, 21, 17, 0) if i < 3 else "<circle cx=%s20%s cy=%s21%s r=%s15%s fill=%snone%s stroke=%s#B9A8CB%s stroke-width=%s3%s stroke-dasharray=%s4 4%s/>".replace("%s", chr(34))}</svg>{d}</li>' for i, d in enumerate(['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu']))
        cap = lambda t: '' if desk else f'<p style="margin: 4px 0 0; text-align: center; font-size: 15px; font-weight: 600; line-height: 1.15">{t}</p>'
        slots = [('First bargain', sticker_g()), ('Going solo', sticker_g('#1E7A48', '#0E5C37', '₹35', 'no aunty')), ('Mind the stall', empty('Mind the stall' if desk else '')), ('Beat the rival', empty('Beat the rival' if desk else ''))]
        st = ''.join(f'<div><svg viewBox="-108 -108 220 222" role="img" aria-label="{t}" style="display: block; width: 100%">{g}</svg>{cap(t)}</div>' for t, g in slots)
        rule = 'border-bottom: 2px solid #CFE0FF;'
        rows = ''.join(f'<li style="{rule} display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 12px; padding: 9px 0 5px"><b lang="kn" style="font-size: 22px">{k}</b><span style="font-size: 17px; color: {c}; font-weight: 600">{m}</span></li>' for k, m, c in [('ಊಟ ಆಯ್ತಾ?', 'Know it', '#14794A'), ('ಸರಿ, ಕೊಡಿ', 'Know it', '#14794A'), ('ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ', 'Practise today', '#B3261A')])
        pg = f'flex: 1 1 320px; min-width: 0; box-sizing: border-box; background: #FFFFFF; padding: {"34px 40px 30px" if desk else "18px 18px 14px"}; display: flex; flex-direction: column; justify-content: space-between; gap: {22 if desk else 12}px;'
        page(name, title, w, h, f"""
<div style="{'' if desk else 'width: 390px; overflow: hidden; '}min-height: {'100vh' if desk else '844px'}; box-sizing: border-box; padding: {'44px clamp(16px, 5vw, 72px) 40px' if desk else '16px 14px 18px'}; font-family: @FF@; background: #B3261A; color: {INK}; display: flex; flex-direction: column; justify-content: space-between; gap: {26 if desk else 12}px">
<header style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px 24px; color: #FFFFFF"><h1 style="margin: 0; font-size: {44 if desk else 32}px; font-weight: 800; line-height: 1.05">Asha's khata</h1><span style="font-size: {20 if desk else 17}px; font-weight: 600">Learning <span lang="kn">ಕನ್ನಡ</span></span></header>
<div style="flex: 1; display: flex; flex-wrap: wrap; gap: {'6px' if desk else '10px'}; padding: {'14px' if desk else '8px'}; border: 3px dashed #F0A79E; border-radius: 10px">
<section style="{pg}"><div style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px"><h2 style="margin: 0; font-size: 20px; font-weight: 700">Saved so far</h2><b style="font-size: {64 if desk else 40}px; font-weight: 800; line-height: 1">₹185</b></div>
<div><h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 700">3 market days in a row</h2><ul style="list-style: none; margin: 0; padding: 0; display: flex; gap: 6px">{days}</ul></div>
<div><h2 style="margin: 0; font-size: 20px; font-weight: 700">Phrases</h2><ul style="list-style: none; margin: 0; padding: 0">{rows}</ul></div></section>
<section style="{pg}"><h2 style="margin: 0; font-size: 20px; font-weight: 700">Stickers</h2><div style="display: grid; grid-template-columns: repeat({2 if desk else 4}, minmax(0, 1fr)); gap: {'14px 30px' if desk else '8px'}; {'max-width: 400px; width: 100%; margin: 0 auto' if desk else ''}">{st}</div></section>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; color: #FFFFFF"><p style="margin: 0; flex: 1 1 260px; font-size: {22 if desk else 18}px; line-height: 1.35; font-weight: 600">Manju anna kept the good tomatoes for you today.</p><a class="b" href="{market}" style="{YEL} flex: 1 1 260px; max-width: {'340px' if desk else 'none'}; box-shadow: 0 5px 0 #7E140A">Go to today's market</a></div>
</div>""", NOJS)
    khata('PhoneKhata.dc.html', 'Your khata', 390, 844, 'PhoneMarket.dc.html', False)
    khata('Khata.dc.html', 'Your khata, desktop', 1280, 800, 'Market.dc.html', True)
