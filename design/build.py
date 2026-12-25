import json, os, datetime
import art
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screens')
os.makedirs(ROOT, exist_ok=True)

FF = "'Anek Latin','Anek Devanagari','Anek Kannada','Anek Bangla','Anek Tamil','Anek Telugu','Anek Malayalam','Anek Gujarati','Anek Gurmukhi','Anek Odia',system-ui,sans-serif"
FONT_ALL = ['Latin', 'Devanagari', 'Kannada', 'Bangla', 'Tamil', 'Telugu', 'Malayalam', 'Gujarati', 'Gurmukhi', 'Odia']

CSS = """body{margin:0}
a{color:#2B1540}a:hover{color:#2467E8}
button{font:inherit}
.b{transition:transform .08s,box-shadow .08s}
.b:active{transform:translateY(5px);box-shadow:0 0 0 #0000!important}
:focus-visible{outline:4px solid #2467E8;outline-offset:3px}
.bl{transform-box:fill-box;transform-origin:center;animation:bl 4.6s infinite}
.tk{transform-box:fill-box;transform-origin:50% 0;animation:tk .26s ease-in-out infinite alternate}
.sw{transform-box:fill-box;transform-origin:50% 100%;animation:sw 3.4s ease-in-out infinite alternate}
.wv{animation:wv .5s ease-in-out infinite alternate}
.rn{animation:rn .7s linear infinite}
.pop{animation:pop .38s cubic-bezier(.3,1.7,.5,1)}
.drive{animation:drive 5s cubic-bezier(.3,.1,.3,1)}
.print{animation:print 1.5s steps(14)}
@keyframes bl{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
@keyframes tk{from{transform:scaleY(.45)}to{transform:scaleY(1.25)}}
@keyframes sw{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}
@keyframes wv{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
@keyframes rn{from{transform:translateY(-40px)}to{transform:translateY(0)}}
@keyframes pop{from{transform:scale(.86)}to{transform:scale(1)}}
@keyframes drive{from{transform:translateX(-900px)}to{transform:translateX(0)}}
@keyframes print{from{transform:translateY(-105%)}to{transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}"""


def page(name, title, w, h, body, js, fonts=('Latin', 'Devanagari', 'Kannada')):
    fam = '&amp;'.join(f'family=Anek+{f}:wght@400..800' for f in fonts)
    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fam}&amp;display=swap">
<style>
{CSS}
</style>
</helmet>
{body.strip().replace('@FF@', FF)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
{js.strip()}
</script>
</body>
</html>
"""
    open(os.path.join(ROOT, name), 'w', encoding='utf-8', newline='\n').write(html)


# ---------- drawings ----------
def seller(style, mouth='M150 226 Q180 246 210 226 Q180 238 150 226Z', bl='M132 146 Q147 138 162 144', br='M198 144 Q213 138 228 146', talk=''):
    return f"""<svg viewBox="0 40 360 440" style="{style}" role="img" aria-label="Manju anna, the tomato seller">
<path d="M24 480 C28 330 96 276 180 276 C264 276 332 330 336 480Z" fill="#FFFFFF"/>
<path d="M214 278 C290 288 332 340 336 480 L252 480 C256 400 246 330 214 278Z" fill="#E3D8EE"/>
<path d="M150 230 H210 V282 Q180 306 150 282Z" fill="#8A4A2B"/>
<path d="M146 276 L180 318 L214 276 L226 284 L190 340 H170 L134 284Z" fill="#E3D8EE"/>
{art.SHIRT}<path d="M70 304 C92 286 112 280 132 278 L122 480 H62Z" fill="#D9311F"/>
<path d="M80 298 L74 480 M100 288 L94 480 M118 282 L110 480 M66 340 H128 M64 380 H126 M63 420 H124" stroke="#FFFFFF" stroke-width="4" fill="none"/>
{art.GAMCHA}<g class="sw">
<ellipse cx="108" cy="178" rx="15" ry="21" fill="#A8613A"/><ellipse cx="252" cy="178" rx="15" ry="21" fill="#8A4A2B"/>
<path d="M112 130 H248 V188 C248 232 218 262 180 262 C142 262 112 232 112 188Z" fill="#B56C42"/>
<path d="M216 130 H248 V188 C248 232 218 262 180 262 C212 244 224 200 216 130Z" fill="#9A5733"/>
{art.FACE}<path d="{mouth}" fill="#5A1420" class="{talk}"/>
<path d="M180 206 C166 192 136 198 122 220 C140 230 166 228 180 218 C194 228 220 230 238 220 C224 198 194 192 180 206Z" fill="#2B1540"/>
<path d="M172 170 Q164 200 180 202 Q196 200 188 170Z" fill="#9A5733"/>
<g class="bl"><ellipse cx="148" cy="166" rx="9" ry="11" fill="#2B1540"/><ellipse cx="212" cy="166" rx="9" ry="11" fill="#2B1540"/><circle cx="145" cy="162" r="3" fill="#FFFFFF"/><circle cx="209" cy="162" r="3" fill="#FFFFFF"/></g>
<path d="{bl}" stroke="#2B1540" stroke-width="8" stroke-linecap="round" fill="none" style="transition: d .3s"/>
<path d="{br}" stroke="#2B1540" stroke-width="8" stroke-linecap="round" fill="none" style="transition: d .3s"/>
<path d="M98 138 C88 84 130 50 184 50 C240 50 272 88 262 138 C220 118 140 118 98 138Z" fill="#FFFFFF"/>
<path d="M102 112 C140 78 214 74 262 112 L264 126 C214 96 142 98 98 130Z" fill="#D9311F"/>
<path d="M126 70 C164 54 214 56 240 78 L250 90 C212 68 156 66 114 86Z" fill="#D9311F"/>
<path d="M246 74 C280 62 290 92 262 104Z" fill="#FFFFFF"/>{art.TURBAN}
</g></svg>"""


def aunty(style, mouth='M84 138 Q100 154 116 138 Q100 146 84 138Z', talk='', bg='#2467E8'):
    return f"""<svg viewBox="0 0 200 200" style="{style}" role="img" aria-label="Sunita aunty">
<clipPath id="ac"><circle cx="100" cy="100" r="100"/></clipPath>
<g clip-path="url(#ac)"><rect width="200" height="200" fill="{bg}"/>
<g class="sw">
<circle cx="148" cy="60" r="28" fill="#2B1540"/>
<path d="M126 40 Q150 22 172 46" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 13" fill="none"/>
<path d="M18 200 C22 168 60 160 100 160 C140 160 178 168 182 200Z" fill="#1E9A58"/>
<path d="M44 200 C58 172 92 162 132 162 L160 170 C120 172 90 184 78 200Z" fill="#FFC22E"/>
<path d="M84 140 H116 V166 Q100 178 84 166Z" fill="#B06C40"/>
<path d="M50 96 C48 50 74 32 100 32 C128 32 152 50 150 96 C150 132 128 158 100 158 C72 158 50 132 50 96Z" fill="#D08D5C"/>
<path d="M130 44 C146 58 151 76 150 96 C150 132 128 158 100 158 C126 146 138 100 130 44Z" fill="#BB7848"/>
<path d="M46 104 C38 50 66 22 102 22 C140 22 162 52 154 104 C148 74 128 56 100 50 C72 56 52 74 46 104Z" fill="#2B1540"/>
<circle cx="100" cy="68" r="6" fill="#D9311F"/>
<g class="bl"><circle cx="78" cy="98" r="6.5" fill="#2B1540"/><circle cx="122" cy="98" r="6.5" fill="#2B1540"/></g>
<circle cx="78" cy="98" r="19" fill="#FFFFFF" fill-opacity=".22" stroke="#2B1540" stroke-width="4"/><circle cx="122" cy="98" r="19" fill="#FFFFFF" fill-opacity=".22" stroke="#2B1540" stroke-width="4"/><path d="M97 97 H103" stroke="#2B1540" stroke-width="4"/>
<path d="M96 108 Q94 122 104 121" stroke="#9A5733" stroke-width="4" stroke-linecap="round" fill="none"/>
<path d="{mouth}" fill="#8E1B2B" class="{talk}"/>
<circle cx="49" cy="124" r="7" fill="#FFC22E"/><circle cx="151" cy="124" r="7" fill="#FFC22E"/>
</g></g></svg>"""


def awning(h=72):
    return f"""<svg aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%; height: {h}px"><defs><pattern id="aw" width="80" height="{h}" patternUnits="userSpaceOnUse"><rect width="40" height="{h-18}" fill="#2467E8"/><circle cx="20" cy="{h-20}" r="20" fill="#2467E8"/><rect x="40" width="40" height="{h-18}" fill="#FFFFFF"/><circle cx="60" cy="{h-20}" r="20" fill="#FFFFFF"/></pattern></defs><rect width="100%" height="{h}" fill="url(#aw)"/></svg>"""


def counter(h):
    return f"""<svg aria-hidden="true" style="position: absolute; left: 0; bottom: 0; width: 100%; height: {h}px"><defs><pattern id="tm" width="56" height="{h}" patternUnits="userSpaceOnUse"><circle cx="28" cy="26" r="24" fill="#D9311F"/><path d="M40 6 A24 24 0 0 1 28 50 A30 30 0 0 0 40 6Z" fill="#A32013"/><path d="M28 10 L22 3 M28 10 L34 3 M28 10 L18 10 M28 10 L38 10" stroke="#1E9A58" stroke-width="4" stroke-linecap="round"/><ellipse cx="17" cy="20" rx="4" ry="6" fill="#FF8A73"/></pattern></defs><rect width="100%" height="{h}" fill="url(#tm)"/><rect y="32" width="100%" height="{h}" fill="#4A2A6B"/><rect y="32" width="100%" height="8" fill="#6A4590"/></svg>"""


SCALE = art.SCALE

CLOUD = """<div aria-hidden="true" style="position: absolute; @S@; transform: translateX({{cloudX}}px); transition: transform 1.1s ease-out">
<svg viewBox="0 0 220 170" style="display: block; width: 100%"><g class="rn" stroke="#2467E8" stroke-width="5" stroke-linecap="round"><path d="M40 90 v16 M80 100 v16 M120 88 v16 M160 100 v16 M60 130 v16 M100 136 v16 M140 128 v16"/></g><path d="M34 84 A26 26 0 0 1 36 34 A40 40 0 0 1 112 22 A34 34 0 0 1 172 40 A24 24 0 0 1 184 84Z" fill="#FFFFFF"/><path d="M34 84 A26 26 0 0 1 14 62 Q100 76 206 62 A24 24 0 0 1 184 84Z" fill="#DCE6FB"/></svg></div>"""

MIC = """<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="#FFFFFF"/><path d="M5 11 a7 7 0 0 0 14 0 M12 18 v3.5"/></svg>"""
WAVE = """<span aria-hidden="true" style="display: flex; align-items: center; gap: 4px; height: 28px"><sc-for list="{{bars}}" as="d" hint-placeholder-count="7"><span class="wv" style="display: block; width: 5px; height: 28px; border-radius: 3px; background: #FFFFFF; animation-delay: {{d}}s"></span></sc-for></span>"""
BATT = """<span style="display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: @C@"><svg aria-hidden="true" width="30" height="16" viewBox="0 0 30 16"><rect x="1.5" y="1.5" width="23" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="26" y="5" width="3" height="6" rx="1" fill="currentColor"/><rect x="4" y="4" width="{{battW}}" height="8" fill="#D9311F"/></svg>{{batt}}%</span>"""

PHRASE = """<div style="display: flex; flex-direction: column; gap: 2px">
<div lang="kn" style="display: flex; flex-wrap: wrap; column-gap: 10px; font-size: @K@px; font-weight: 700; line-height: 1.25"><sc-for list="{{words}}" as="w" hint-placeholder-count="2"><span style="color: {{w.c}}; transition: color .15s">{{w.t}}</span></sc-for></div>
<div lang="hi" style="font-size: @P@px; color: #4A2A6B"><b style="font-weight: 700">{{pron}}</b> <span style="color: #6B5780">({{mean}})</span></div>
</div>"""

BTN = "display: flex; align-items: center; justify-content: center; gap: 12px; box-sizing: border-box; min-height: 60px; padding: 6px 22px; border: 0; border-radius: 18px; font-size: 20px; font-weight: 700; text-decoration: none; cursor: pointer;"
RED = BTN + " background: #D9311F; color: #FFFFFF; box-shadow: 0 5px 0 #A32013;"
BLUE = BTN + " background: #2467E8; color: #FFFFFF; box-shadow: 0 5px 0 #1746A8;"
YEL = BTN + " background: #FFC22E; color: #2B1540; box-shadow: 0 5px 0 #C98B00;"
PLAIN = BTN + " background: #FFFFFF; color: #2B1540; box-shadow: 0 5px 0 #CDBFDC, inset 0 0 0 2px #CDBFDC;"

ACTIONS = f"""<sc-if value="{{{{playing}}}}" hint-placeholder-val="{{{{true}}}}"><button type="button" class="b" onClick="{{{{say}}}}" style="{RED} width: 100%"><sc-if value="{{{{idle}}}}" hint-placeholder-val="{{{{true}}}}">{MIC}<span>Tap and say it</span></sc-if><sc-if value="{{{{on}}}}" hint-placeholder-val="{{{{false}}}}">{WAVE}<span>Listening</span></sc-if></button></sc-if>
<sc-if value="{{{{done}}}}" hint-placeholder-val="{{{{false}}}}"><div class="pop" style="display: flex; gap: 12px"><button type="button" class="b" onClick="{{{{again}}}}" style="{PLAIN} flex: 1">Again</button><a class="b" href="@NEXT@" style="{RED} flex: 2">Pay ₹55</a></div></sc-if>"""

GAME = """
class Component extends DCLogic {
  state = { step: 0, on: false, lit: 0, talk: true };
  timers = [];
  turns = [
    { price: 80, tilt: 9, batt: 9, kn: 'ಕಿಲೋ ಎಂಬತ್ತು ರೂಪಾಯಿ!', hi: 'किलो अस्सी रुपये!', aunty: 'अभी पैसे की बात मत करो। पहले पूछो, खाना खाया?', words: ['ಊಟ', 'ಆಯ್ತಾ?'], pron: 'ऊटा आय्ता?', mean: 'खाना खाया?', bl: 'M130 140 Q147 142 164 154', br: 'M196 154 Q213 142 230 140', mouth: 'M156 228 Q180 236 204 228 Q180 242 156 228Z' },
    { price: 70, tilt: 5, batt: 6, kn: 'ಇಲ್ಲ, ಮಳೆ ಬರೋ ಮುಂಚೆ ಹೋಗ್ಬೇಕು', hi: 'नहीं, बारिश से पहले जाना है', aunty: 'अहा! इन्हें घर जाने की जल्दी है। अब दाम कम करवाओ।', words: ['ಸ್ವಲ್ಪ', 'ಕಮ್ಮಿ', 'ಮಾಡಿ'], pron: 'स्वल्प कम्मि माडि', mean: 'थोड़ा कम कीजिए', bl: 'M132 148 Q147 134 162 138', br: 'M198 138 Q213 134 228 148', mouth: 'M154 226 Q180 246 206 226 Q180 236 154 226Z' },
    { price: 55, tilt: 0, batt: 3, kn: 'ಸರಿ ಸರಿ, ಐವತ್ತೈದು!', hi: 'ठीक है, पचपन!', aunty: 'शाबाश! इससे अच्छा दाम नहीं मिलेगा। ले लो।', words: ['ಸರಿ,', 'ಕೊಡಿ'], pron: 'सरि, कोडि', mean: 'ठीक है, दीजिए', bl: 'M132 142 Q147 128 162 138', br: 'M198 138 Q213 128 228 142', mouth: 'M148 224 Q180 262 212 224 Q180 232 148 224Z' },
    { price: 55, tilt: 0, batt: 2, kn: 'ತಗೊಳ್ಳಿ!', hi: 'लीजिए!', aunty: 'पच्चीस रुपये बचाए! मेरी बैटरी तो बस जाने वाली है।', words: ['ಸರಿ,', 'ಕೊಡಿ'], pron: 'सरि, कोडि', mean: 'ठीक है, दीजिए', bl: 'M132 142 Q147 128 162 138', br: 'M198 138 Q213 128 228 142', mouth: 'M148 224 Q180 262 212 224 Q180 232 148 224Z' }
  ];
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }
  componentDidMount() { this.later(() => this.setState({ talk: false }), 2000); }
  componentWillUnmount() { this.timers.forEach(clearTimeout); }
  say() {
    if (this.state.on || this.state.step > 2) return;
    const n = this.turns[this.state.step].words.length;
    this.setState({ on: true, lit: 0, talk: false });
    for (let i = 1; i <= n; i++) this.later(() => this.setState({ lit: i }), 350 + i * 420);
    this.later(() => this.setState(s => ({ step: s.step + 1, on: false, lit: 0, talk: true })), 900 + n * 420);
    this.later(() => this.setState({ talk: false }), 2900 + n * 420);
  }
  again() { this.timers.forEach(clearTimeout); this.timers = []; this.setState({ step: 0, on: false, lit: 0, talk: true }); this.later(() => this.setState({ talk: false }), 2000); }
  renderVals() {
    const s = this.state, t = this.turns[s.step], done = s.step === 3;
    const dy = Math.round(126 * Math.sin(t.tilt * Math.PI / 180));
    return { ...t, upL: -dy, upR: dy, battW: Math.max(1, t.batt / 5),
      words: t.words.map((w, i) => ({ t: w, c: done || i < s.lit ? '#14794A' : '#2B1540' })),
      talk: s.talk ? 'tk' : '', cloudX: s.step > 0 ? 0 : 520, clue: s.step > 0,
      on: s.on, idle: !s.on, playing: !done, done, bars: [0, .12, .3, .05, .22, .16, .34],
      say: () => this.say(), again: () => this.again() };
  }
}
"""

SBUB = """<div style="@S@ display: flex; justify-content: center"><div style="position: relative; background: #FFFFFF; border-radius: 20px; padding: @PAD@; text-align: center; color: #2B1540"><div lang="kn" style="font-size: @K@px; font-weight: 700; line-height: 1.25">{{kn}}</div><div lang="hi" style="font-size: @H@px; line-height: 1.3; color: #6B5780">{{hi}}</div><svg aria-hidden="true" width="28" height="16" viewBox="0 0 28 16" style="position: absolute; left: 50%; bottom: -14px; margin-left: -14px"><path d="M0 0 H28 L12 16Z" fill="#FFFFFF"/></svg></div></div>"""

X = """<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M3 3 L17 17 M17 3 L3 17" stroke="#2B1540" stroke-width="4" stroke-linecap="round"/></svg>"""
CLUE = """<sc-if value="{{clue}}" hint-placeholder-val="{{false}}"><div class="pop" style="@S@ display: flex; justify-content: center"><span style="background: #FFC22E; color: #2B1540; font-weight: 700; font-size: @F@px; padding: 5px 16px 3px; border-radius: 8px; transform: rotate(-1.5deg)">Secret found: he wants to beat the rain</span></div></sc-if>"""


def fill(s, **k):
    for a, b in k.items():
        s = s.replace(f'@{a}@', str(b))
    return s


SEL = dict(mouth='{{mouth}}', bl='{{bl}}', br='{{br}}', talk='{{talk}}')

# ---------- desktop stall ----------
page('Main.dc.html', 'Haggling at the tomato stall', 1280, 800, f"""
<div style="display: flex; flex-wrap: wrap; min-height: 100vh; font-family: @FF@; color: #2B1540; background: #FFFFFF">
<main style="position: relative; flex: 999 1 560px; min-width: 0; min-height: 760px; overflow: hidden; background: #FFC22E">
<div aria-hidden="true" style="position: absolute; left: 50%; bottom: 120px; width: 660px; height: 660px; margin-left: -330px; border-radius: 50%; background: #FFD567"></div>
{art.skyline('#F7B51F', '#EBA30F', '#FFD567', '#FFF0B8', None, 'position: absolute; left: 0; bottom: 130px; width: 100%; height: 560px', '#A86C05')}
{fill(CLOUD, S='right: 4%; top: 110px; width: 210px')}
<div style="position: absolute; left: 50%; bottom: 150px; width: 380px; margin-left: -190px">{seller('display: block; width: 100%', **SEL)}</div>
{art.counter_front('position: absolute; left: 50%; bottom: 0; width: 1500px; height: 200px; margin-left: -750px')}
<div style="position: absolute; left: 50%; bottom: 134px; width: 480px; margin-left: -240px">{fill(SCALE, S='display: block; width: 100%; overflow: visible')}</div>
{art.scene_awning(84)}{art.hanging('position: absolute; left: 15%; top: 80px; width: 60px')}
{fill(SBUB, S='position: absolute; left: 16px; right: 16px; bottom: 624px;', PAD='12px 26px 10px', K=26, H=18)}
{fill(CLUE, S='position: absolute; left: 0; right: 0; bottom: 28px;', F=20)}
<a class="b" href="Market.dc.html" aria-label="Leave the stall" style="position: absolute; left: 20px; top: 96px; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 16px; background: #FFFFFF; box-shadow: 0 5px 0 #C98B00">{X}</a>
</main>
<aside style="flex: 1 1 400px; min-width: 0; box-sizing: border-box; padding: 32px 36px 36px; display: flex; flex-direction: column; justify-content: space-between; gap: 24px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 18px"><h1 style="margin: 0; font-size: 22px; font-weight: 700">Sunita aunty is on the call</h1>{BATT.replace('@C@', '#2B1540')}</div>
<div style="display: flex; flex-direction: column; align-items: center; gap: 22px">
{aunty('display: block; width: 210px; height: 210px')}
<div style="position: relative; background: #E4EDFF; border-radius: 22px; padding: 18px 24px 16px; min-height: 60px"><svg aria-hidden="true" width="32" height="18" viewBox="0 0 32 18" style="position: absolute; left: 50%; top: -16px; margin-left: -16px"><path d="M0 18 H32 L18 0Z" fill="#E4EDFF"/></svg><p lang="hi" style="margin: 0; font-size: 22px; line-height: 1.4; font-weight: 500; text-align: center">{{{{aunty}}}}</p></div>
</div>
<div style="display: flex; flex-direction: column; gap: 20px">
{fill(PHRASE, K=42, P=21)}
{ACTIONS.replace('@NEXT@', 'Results.dc.html')}
</div>
</aside>
</div>""", GAME)

# ---------- phone stall ----------
page('PhoneStall.dc.html', 'Haggling on the phone', 390, 844, f"""
<div style="width: 390px; height: 844px; overflow: hidden; position: relative; display: flex; flex-direction: column; font-family: @FF@; color: #2B1540; background: #FFFFFF">
<main style="position: relative; flex: none; height: 526px; overflow: hidden; background: #FFC22E">
<div aria-hidden="true" style="position: absolute; left: -5px; top: 130px; width: 400px; height: 400px; border-radius: 50%; background: #FFD567"></div>
{art.skyline('#F7B51F', '#EBA30F', '#FFD567', '#FFF0B8', None, 'position: absolute; left: 0; bottom: 60px; width: 100%; height: 330px', '#A86C05')}
{fill(CLOUD, S='right: -14px; top: 150px; width: 120px')}
<div style="position: absolute; left: 75px; top: 162px; width: 240px">{seller('display: block; width: 100%', **SEL)}</div>
{art.counter_front('position: absolute; left: 50%; bottom: -12px; width: 960px; height: 128px; margin-left: -480px')}
<div style="position: absolute; left: 40px; top: 276px; width: 310px">{fill(SCALE, S='display: block; width: 100%; overflow: visible')}</div>
{art.scene_awning(66)}
{fill(SBUB, S='position: absolute; left: 12px; right: 12px; top: 82px;', PAD='8px 16px 6px', K=19, H=15)}
{fill(CLUE, S='position: absolute; left: 0; right: 0; bottom: 8px;', F=16)}
<a class="b" href="PhoneMarket.dc.html" aria-label="Leave the stall" style="position: absolute; left: 12px; top: 12px; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 14px; background: #FFFFFF; box-shadow: 0 4px 0 #1746A8">{X}</a>
</main>
<section style="flex: 1; box-sizing: border-box; padding: 14px 20px 26px; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: flex; align-items: center; gap: 12px">
<div style="flex: none; width: 76px; display: flex; flex-direction: column; align-items: center; font-size: 14px">{aunty('display: block; width: 66px; height: 66px')}{BATT.replace('@C@', '#2B1540')}</div>
<div style="position: relative; flex: 1; background: #E4EDFF; border-radius: 18px; padding: 10px 14px 8px"><svg aria-hidden="true" width="14" height="24" viewBox="0 0 14 24" style="position: absolute; left: -12px; top: 26px"><path d="M14 0 V24 L0 10Z" fill="#E4EDFF"/></svg><p lang="hi" style="margin: 0; font-size: 17px; line-height: 1.35; font-weight: 500">{{{{aunty}}}}</p></div>
</div>
{fill(PHRASE, K=32, P=18)}
{ACTIONS.replace('@NEXT@', 'PhoneBattery.dc.html')}
</section>
</div>""", GAME)

# ---------- languages ----------
LANGJS = """
class Component extends DCLogic {
  state = { from: 'hi', to: 'kn', step: 1 };
  langs = [
    ['hi', 'हिन्दी', 'नमस्ते!'], ['en', 'English', 'Hello!'], ['kn', 'ಕನ್ನಡ', 'ನಮಸ್ಕಾರ!'], ['ta', 'தமிழ்', 'வணக்கம்!'],
    ['te', 'తెలుగు', 'నమస్కారం!'], ['ml', 'മലയാളം', 'നമസ്കാരം!'], ['bn', 'বাংলা', 'নমস্কার!'], ['mr', 'मराठी', 'नमस्कार!'],
    ['gu', 'ગુજરાતી', 'નમસ્તે!'], ['pa', 'ਪੰਜਾਬੀ', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ!'], ['od', 'ଓଡ଼ିଆ', 'ନମସ୍କାର!']
  ];
  pick(key, id) {
    this.setState(s => {
      const other = key === 'from' ? 'to' : 'from';
      return s[other] === id ? { [key]: id, [other]: s[key] } : { [key]: id };
    });
  }
  tiles(key) {
    return this.langs.map(([id, name]) => {
      const sel = this.state[key] === id;
      return { id, name, sel, bg: sel ? '#2B1540' : '#FFFFFF', ink: sel ? '#FFFFFF' : '#2B1540', edge: sel ? '#000000' : (key === 'from' ? '#1746A8' : '#C98B00'),
        beta: key === 'to' && id !== 'kn', sub: sel ? '#E3D8EE' : '#6B5780', pick: () => this.pick(key, id) };
    });
  }
  renderVals() {
    const s = this.state, hello = id => this.langs.find(l => l[0] === id)[2];
    return { from: this.tiles('from'), to: this.tiles('to'), helloFrom: hello(s.from), helloTo: hello(s.to),
      one: s.step === 1, two: s.step === 2, next: () => this.setState({ step: 2 }), back: () => this.setState({ step: 1 }) };
  }
}
"""


def tiles(key, cols, fs, h):
    return f"""<div style="display: grid; grid-template-columns: repeat({cols}, minmax(0, 1fr)); gap: 13px 10px"><sc-for list="{{{{{key}}}}}" as="l" hint-placeholder-count="11"><button type="button" class="b" aria-pressed="{{{{l.sel}}}}" onClick="{{{{l.pick}}}}" style="min-height: {h}px; padding: 4px 4px 2px; border: 0; border-radius: 14px; background: {{{{l.bg}}}}; color: {{{{l.ink}}}}; box-shadow: 0 5px 0 {{{{l.edge}}}}; font-size: {fs}px; font-weight: 700; line-height: 1.15; cursor: pointer">{{{{l.name}}}}<sc-if value="{{{{l.beta}}}}" hint-placeholder-val="{{{{false}}}}"><span style="display: block; font-size: 13px; font-weight: 500; color: {{{{l.sub}}}}">beta</span></sc-if></button></sc-for></div>"""


def hello(var, fs=28):
    return f"""<span style="align-self: center; background: #FFFFFF; color: #2B1540; border-radius: 20px 20px 20px 4px; padding: 10px 20px 7px; font-size: {fs}px; font-weight: 700; line-height: 1.2">{{{{{var}}}}}</span>"""


BUST = 'display: block; width: 100%'
page('Languages.dc.html', 'Choose your languages', 1280, 800, f"""
<div style="position: relative; display: flex; flex-wrap: wrap; min-height: 100vh; font-family: @FF@">
<a href="Khata.dc.html" style="position: absolute; top: 20px; right: 40px; z-index: 1; padding: 10px 0; font-size: 18px; font-weight: 700; color: #2B1540">Open my khata</a>
<section style="flex: 1 1 380px; min-width: 0; box-sizing: border-box; padding: 40px clamp(20px, 4vw, 56px) 120px; background: #2467E8; color: #FFFFFF; display: flex; flex-direction: column; justify-content: center; gap: 28px">
<div style="display: flex; gap: 14px; align-items: center; min-height: 190px">{aunty('display: block; flex: none; width: 180px; height: 180px', bg='#5B8DF2')}{hello('helloFrom')}</div>
<h1 style="margin: 0; font-size: 42px; font-weight: 800; line-height: 1.05">I'm comfortable in</h1>
{tiles('from', 4, 23, 64)}
</section>
<section style="flex: 1 1 380px; min-width: 0; box-sizing: border-box; padding: 40px clamp(20px, 4vw, 56px) 120px; background: #FFC22E; color: #2B1540; display: flex; flex-direction: column; justify-content: center; gap: 28px">
<div style="display: flex; gap: 14px; align-items: center; min-height: 190px"><div style="flex: none; width: 180px; height: 180px; overflow: hidden; border-radius: 50%; background: #FFD567">{seller(BUST)}</div>{hello('helloTo')}</div>
<h2 style="margin: 0; font-size: 42px; font-weight: 800; line-height: 1.05">I want to haggle in</h2>
{tiles('to', 4, 23, 64)}
</section>
<div style="position: absolute; left: 0; right: 0; bottom: 36px; display: flex; justify-content: center"><a class="b" href="Market.dc.html" style="{RED} min-width: 280px">Enter the market</a></div>
</div>""", LANGJS, FONT_ALL)

page('PhoneLanguages.dc.html', 'Choose your languages on the phone', 390, 844, f"""
<div style="width: 390px; height: 844px; overflow: hidden; font-family: @FF@">
<sc-if value="{{{{one}}}}" hint-placeholder-val="{{{{true}}}}"><div style="position: relative; height: 844px; box-sizing: border-box; padding: 48px 20px 30px; background: #2467E8; color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: flex; gap: 10px; align-items: center">{aunty('display: block; flex: none; width: 150px; height: 150px', bg='#5B8DF2')}{hello('helloFrom', 24)}</div>
<a href="PhoneKhata.dc.html" style="position: absolute; top: 8px; right: 20px; z-index: 1; padding: 10px 0; font-size: 18px; font-weight: 700; color: #FFFFFF">Open my khata</a>
<h1 style="margin: 0; font-size: 36px; font-weight: 800; line-height: 1.05">Which language are you comfortable in?</h1>
{tiles('from', 3, 21, 66)}
<button type="button" class="b" onClick="{{{{next}}}}" style="{YEL} width: 100%">Next</button>
</div></sc-if>
<sc-if value="{{{{two}}}}" hint-placeholder-val="{{{{false}}}}"><div style="height: 844px; box-sizing: border-box; padding: 36px 20px 30px; background: #FFC22E; color: #2B1540; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: flex; gap: 10px; align-items: center"><div style="flex: none; width: 150px; height: 150px; overflow: hidden; border-radius: 50%; background: #FFD567">{seller(BUST)}</div>{hello('helloTo', 24)}</div>
<h1 style="margin: 0; font-size: 36px; font-weight: 800; line-height: 1.05">Which one do you want to learn?</h1>
{tiles('to', 3, 21, 66)}
<div style="display: flex; gap: 12px"><button type="button" class="b" onClick="{{{{back}}}}" style="{PLAIN} flex: 1">Back</button><a class="b" href="PhoneMarket.dc.html" style="{RED} flex: 2">Enter the market</a></div>
</div></sc-if>
</div>""", LANGJS, FONT_ALL)

# ---------- market ----------
STALLS = [art.stall_morning(seller('')), art.stall_noon(), art.stall_afternoon(), art.stall_night()]
SKIES = [('#F9CE66', '#F0BB45', '#FFF0B8', '#FFFFFF', (262, 84)), ('#76BCE8', '#5DA8DA', '#CFEAFB', '#FFF3CF', (160, 66)), ('#EC8453', '#DB6F3F', '#FFC49E', '#FFD95E', (56, 92)), ('#4C2B69', '#2E1443', '#FFC22E', '#F4EEF8', (250, 72))]


def sky(i, style, windows=True):
    t, d, w, _, _ = SKIES[i]
    return art.skyline(t, d, w if windows else t, None, None, style)


STOPS = [
    ('Morning', 'Tomatoes from Manju anna', 'Aunty whispers every line', '#FFDD85', '#2B1540', '#2467E8', '#FFF3CF', 'tom', True),
    ('Noon', 'Bananas from Lakshmi akka', "Aunty's phone battery is low", '#8FD0F7', '#2B1540', '#D9311F', '#CFEAFB', 'ban', False),
    ('Afternoon', 'Mind the stall', 'Customers haggle with you', '#F79A6B', '#2B1540', '#1E9A58', '#FFD3BC', 'tom', False),
    ('Closing time', 'The last kilo', 'A rival wants it too', '#3B1E54', '#FFFFFF', '#FFC22E', '#5A3580', 'tom', False),
]
NOJS = "class Component extends DCLogic { renderVals() { return {}; } }"

cols = ''
for i, (t, n, d, bg, ink, c, c2, k, o) in enumerate(STOPS):
    act = f'<a class="b" href="Main.dc.html" style="{RED} width: 100%">Start haggling</a>' if o else f'<p style="margin: 0; min-height: 60px; display: grid; place-items: center; font-size: 17px; font-weight: 600; color: {ink}">{["", "Opens at noon", "Opens in the afternoon", "Opens at closing time"][i]}</p>'
    sun = SKIES[i][3]
    orb = f'<div aria-hidden="true" style="position: absolute; right: {[34, 128, 200, 30][i]}px; top: {[182, 172, 196, 176][i]}px; width: 58px; height: 58px; border-radius: 50%; background: {sun}; box-shadow: 0 0 0 11px {sun}66"></div>' + sky(i, 'position: absolute; left: 0; bottom: 0; width: 100%; height: 270px')
    cols += f"""<section style="position: relative; flex: 1 1 260px; min-width: 0; box-sizing: border-box; padding: 30px 20px 0; background: {bg}; color: {ink}; display: flex; flex-direction: column; justify-content: space-between; min-height: 600px">
{orb}<div style="position: relative"><p style="margin: 0 0 4px; font-size: 18px; font-weight: 600">{t}</p><h2 style="margin: 0; font-size: 30px; font-weight: 800; line-height: 1.08; min-height: 65px">{n}</h2><p style="margin: 8px 0 0; font-size: 17px; line-height: 1.35">{d}</p></div>
<div style="position: relative; display: flex; flex-direction: column; gap: 18px">{act}{art.stall_svg(STALLS[i], 'display: block; width: 100%; max-width: 340px; margin: 0 auto; overflow: visible')}</div>
</section>"""

page('Market.dc.html', 'One day at the market', 1280, 800, f"""
<div style="min-height: 100vh; display: flex; flex-direction: column; overflow: hidden; font-family: @FF@; background: #6A5580; color: #2B1540">
<header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 28px; padding: 16px 28px 12px; background: #FFFFFF"><h1 style="margin: 0; font-size: 32px; font-weight: 800; line-height: 1">Mol Bhav</h1><div style="display: flex; flex-wrap: wrap; gap: 6px 28px; align-items: center; font-size: 18px"><a href="Results.dc.html" style="font-weight: 700; padding: 10px 0">Save my progress</a><a href="Languages.dc.html" style="font-weight: 700; padding: 10px 0">Learning <span lang="kn">ಕನ್ನಡ</span> from <span lang="hi">हिन्दी</span></a></div></header>
<main style="flex: 1; display: flex; flex-wrap: wrap">{cols}</main>
<div aria-hidden="true" style="position: relative; height: 110px; overflow: visible">{art.road('position: absolute; inset: 0; width: 100%; height: 110px')}<div class="drive" style="position: absolute; left: 22px; bottom: 6px; width: 168px">{art.auto('display: block; width: 100%')}</div></div>
</div>""", NOJS)

rows = ''
for i, (t, n, d, bg, ink, c, c2, k, o) in enumerate(STOPS):
    h = 246 if o else 172
    act = f'<a class="b" href="PhoneStall.dc.html" style="{RED} margin-top: 14px; min-height: 54px; font-size: 18px; padding: 6px 12px">Start haggling</a>' if o else ''
    rows += f"""<section style="position: relative; height: {h}px; box-sizing: border-box; padding: 0 16px; background: {bg}; color: {ink}; display: flex; flex-direction: {'row' if i%2==0 else 'row-reverse'}; align-items: center; justify-content: space-between; gap: 12px">
{sky(i, 'position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; opacity: .5', False)}<div style="position: relative; flex: 1; min-width: 0"><p style="margin: 0 0 2px; font-size: 15px; font-weight: 600">{t}</p><h2 style="margin: 0; font-size: 23px; font-weight: 800; line-height: 1.08">{n}</h2><p style="margin: 5px 0 0; font-size: 15px; line-height: 1.3">{d}</p>{act}</div>
{art.stall_svg(STALLS[i], f'position: relative; flex: none; display: block; align-self: flex-end; width: {176 if o else 160}px', '0 -4 320 306')}
</section>"""
page('PhoneMarket.dc.html', 'One day at the market on the phone', 390, 844, f"""
<div style="width: 390px; height: 844px; overflow: hidden; font-family: @FF@; color: #2B1540; background: #FFFFFF">
<header style="height: 82px; box-sizing: border-box; padding: 10px 18px 6px; display: flex; align-items: center; justify-content: space-between"><h1 style="margin: 0; font-size: 28px; font-weight: 800; line-height: 1">Mol Bhav</h1><a href="PhoneSignup.dc.html" style="font-size: 17px; font-weight: 700; padding: 10px 0">Save progress</a><a href="PhoneLanguages.dc.html" style="font-size: 17px; font-weight: 700; padding: 10px 0"><span lang="hi">हिन्दी</span> to <span lang="kn">ಕನ್ನಡ</span></a></header>
{rows}
</div>""", NOJS)

# ---------- battery ----------
page('PhoneBattery.dc.html', "Aunty's battery dies", 390, 844, f"""
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; padding: 40px 22px 30px; font-family: @FF@; background: #2B1540; color: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between">
<div style="position: relative; align-self: center; width: 220px; height: 356px; box-sizing: border-box; border-radius: 34px; background: #6A4590; padding: 12px; transform: rotate(-4deg)">
<div style="position: relative; height: 100%; border-radius: 24px; overflow: hidden; background: #000000">
<div style="position: absolute; inset: 0; background: #2467E8; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; transform: scale({{{{sx}}}}, {{{{sy}}}}); opacity: {{{{op}}}}; transition: transform .28s ease-in, opacity .12s .24s">{aunty('display: block; width: 160px; height: 160px', talk='tk', bg='#5B8DF2')}<p lang="hi" style="margin: 0; padding: 0 14px; text-align: center; font-size: 19px; line-height: 1.35; font-weight: 600">सुनो, सबसे ज़रूरी बात, कभी भी उनको ये मत...</p></div>
<sc-if value="{{{{dead}}}}" hint-placeholder-val="{{{{false}}}}"><div class="pop" style="position: absolute; inset: 0; display: grid; place-items: center"><svg role="img" aria-label="Battery empty" width="96" height="52" viewBox="0 0 96 52"><rect x="3" y="3" width="78" height="46" rx="10" fill="none" stroke="#FFFFFF" stroke-width="6"/><rect x="85" y="16" width="8" height="20" rx="3" fill="#FFFFFF"/><rect x="12" y="12" width="9" height="28" rx="2" fill="#EF4130"/></svg></div></sc-if>
</div></div>
<div style="min-height: 116px"><h1 style="margin: 0; font-size: 36px; font-weight: 800; line-height: 1.05">{{{{title}}}}</h1><p style="margin: 8px 0 0; font-size: 18px; line-height: 1.4; color: #E3D8EE">{{{{sub}}}}</p></div>
<ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 20px">
<li style="display: flex; justify-content: space-between; gap: 12px"><b lang="kn" style="color: #FFC22E">ಊಟ ಆಯ್ತಾ?</b><span lang="hi">खाना खाया?</span></li>
<li style="display: flex; justify-content: space-between; gap: 12px"><b lang="kn" style="color: #FFC22E">ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ</b><span lang="hi">थोड़ा कम कीजिए</span></li>
<li style="display: flex; justify-content: space-between; gap: 12px"><b lang="kn" style="color: #FFC22E">ಸರಿ, ಕೊಡಿ</b><span lang="hi">ठीक है, दीजिए</span></li>
</ul>
<div style="display: flex; gap: 12px"><button type="button" class="b" onClick="{{{{replay}}}}" style="{BTN} flex: 1; background: #4A2A6B; color: #FFFFFF; box-shadow: 0 5px 0 #000000">Replay</button><a class="b" href="PhoneReceipt.dc.html" style="{YEL} flex: 2">Haggle alone</a></div>
</div>""", """
class Component extends DCLogic {
  state = { dead: false };
  componentDidMount() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) this.setState({ dead: true });
    else this.run();
  }
  componentWillUnmount() { clearTimeout(this.t); }
  run() { clearTimeout(this.t); this.setState({ dead: false }); this.t = setTimeout(() => this.setState({ dead: true }), 3200); }
  renderVals() {
    const d = this.state.dead;
    return { dead: d, sx: d ? 1.1 : 1, sy: d ? 0.01 : 1, op: d ? 0 : 1,
      title: d ? "Aunty's battery died" : 'Aunty has 1% left',
      sub: d ? 'Lakshmi akka is waiting, and nobody is whispering now. You have three phrases.' : 'She is about to tell you the most important thing.',
      replay: () => this.run() };
  }
}
""")

# ---------- receipt ----------
def bar(label, asked, paid, col):
    return f"""<div style="display: flex; flex-direction: column; gap: 6px"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px"><span style="font-size: 18px; font-weight: 600">{label}</span><b style="font-size: 32px; font-weight: 800; line-height: 1">₹{paid}</b></div><div role="img" aria-label="Asked {asked} rupees, paid {paid} rupees" style="height: 16px; border-radius: 8px; background: #E3D8EE; overflow: hidden"><div style="height: 100%; width: {paid/asked*100:.1f}%; background: {col}"></div></div><span style="font-size: 15px; color: #6B5780">Asked ₹{asked}</span></div>"""


import account
account.build(page, dict(RED=RED, YEL=YEL, PLAIN=PLAIN, BTN=BTN), aunty, bar, NOJS)

# ---------- index ----------
desk = [('Languages.dc.html', 'Desktop: pick languages'), ('Market.dc.html', 'Desktop: the market day'), ('Main.dc.html', 'Desktop: haggle (playable)'), ('Results.dc.html', 'Desktop: sticker and sign-up'), ('Khata.dc.html', 'Desktop: your khata')]
ph = [('PhoneLanguages.dc.html', 'Phone: pick languages'), ('PhoneMarket.dc.html', 'Phone: the market day'), ('PhoneStall.dc.html', 'Phone: haggle (playable)'), ('PhoneBattery.dc.html', 'Phone: the battery dies'), ('PhoneReceipt.dc.html', 'Phone: your sticker'), ('PhoneSignup.dc.html', 'Phone: save as you go'), ('PhoneShare.dc.html', 'Phone: show it off'), ('PhoneKhata.dc.html', 'Phone: your khata')]
boards = {}
for i, (f, t) in enumerate(desk):
    boards[f] = dict(x=i*1360, y=0, w=1280, h=800, title=t, expand='fill', is_interactive=True)
for i, (f, t) in enumerate(ph):
    boards[f] = dict(x=i*470, y=1220, w=390, h=844, title=t, radius=36, is_interactive=True)
idx = dict(v=3, createdOnFiles=dict(v=1, at=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')), title='Mol Bhav game screens', launch=dict(view='canvas'), pages=[], boards=boards,
           order=['Main.dc.html'] + [f for f, _ in desk + ph if f != 'Main.dc.html'],
           notes=dict(d=dict(x=0, y=-300, text='Desktop', kind='title1', maxW=6720), p=dict(x=0, y=940, text='Phone', kind='title1', maxW=4150)), designSystems=[])
json.dump(idx, open(os.path.join(ROOT, 'canvas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
