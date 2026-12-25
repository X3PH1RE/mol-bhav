"""Exports lettering as outlines for the share card, which has no fonts to draw with.

Needs `pip install uharfbuzz fonttools` and the Anek fonts (https://github.com/google/fonts, ofl/anek*):
    python scripts/export-lettering.py <folder with AnekLatin.ttf, AnekKannada.ttf and so on>
"""
import json, os, re, sys
import uharfbuzz as hb

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = sys.argv[1]
SCRIPTS = {'hi': 'Devanagari', 'mr': 'Devanagari', 'en': 'Latin', 'kn': 'Kannada', 'ta': 'Tamil', 'te': 'Telugu',
           'ml': 'Malayalam', 'bn': 'Bangla', 'gu': 'Gujarati', 'pa': 'Gurmukhi', 'od': 'Odia'}
CHARS = [chr(c) for c in range(32, 127)] + ['₹']


def outline(script, text, weight):
    """The path of some text at 100 units to the em, baseline at 0, and how far it advances."""
    face = hb.Face(hb.Blob.from_file_path(os.path.join(FONTS, f'Anek{script}.ttf')))
    font = hb.Font(face)
    font.set_variations({'wght': weight})
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf)
    assert all(g.codepoint for g in buf.glyph_infos), f'{script} has no letter for {text}'
    scale, x, path = 100 / face.upem, 0, []
    num = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < 0.05 else f'{v:.1f}'.rstrip('0').rstrip('.')
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        dx, dy = x + pos.x_offset, pos.y_offset
        at = lambda *p: ' '.join(num((v + dx) * scale if i % 2 == 0 else -(v + dy) * scale) for i, v in enumerate(p))
        pen = hb.DrawFuncs()
        pen.set_move_to_func(lambda a, b, _: path.append('M' + at(a, b)))
        pen.set_line_to_func(lambda a, b, _: path.append('L' + at(a, b)))
        pen.set_quadratic_to_func(lambda a, b, c, d, _: path.append('Q' + at(a, b, c, d)))
        pen.set_cubic_to_func(lambda a, b, c, d, e, f, _: path.append('C' + at(a, b, c, d, e, f)))
        pen.set_close_path_func(lambda _: path.append('Z'))
        font.draw_glyph(info.codepoint, pen, None)
        x += pos.x_advance
    return [''.join(path), round(x * scale, 1)]


names = re.findall(r"(\w\w): \{ name: '([^']+)'", open(os.path.join(ROOT, 'src/voice/names.ts'), encoding='utf-8').read())
assert len(names) == len(SCRIPTS)
lettering = {
    'bold': {c: outline('Latin', c, 800) for c in CHARS},
    'medium': {c: outline('Latin', c, 600) for c in CHARS},
    'names': {lang: outline(SCRIPTS[lang], name, 800) for lang, name in names},
}
out = os.path.join(ROOT, 'src/art/lettering.json')
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    json.dump(lettering, f, ensure_ascii=False, separators=(',', ':'))
    f.write('\n')
print(os.path.getsize(out) // 1024, 'KB')
