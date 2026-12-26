"""Exports the drawings in design/ for the app. Run again after changing design/art.py: python scripts/export-art.py"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'design'))
sys.dont_write_bytecode = True
import art, build  # noqa: E402  (importing build also refreshes design/screens)


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8', newline='\n').write(text)


def picture(name, svg):
    """A drawing used as a background image."""
    svg = re.sub(r' (style|aria-hidden)="[^"]*"', '', svg, count=2)
    write(os.path.join(ROOT, 'public', 'art', f'{name}.svg'), svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1) + '\n')


picture('stage', art.skyline('#F7B51F', '#EBA30F', '#FFD567', '#FFF0B8', None, '', '#A86C05'))
for i, name in enumerate(['morning', 'noon', 'afternoon', 'night']):
    picture(f'sky-{name}', build.sky(i, ''))
    picture(f'sky-{name}-plain', build.sky(i, '', False))
picture('road', art.road(''))
picture('charm', art.hanging(''))
# One repeat of the awning's stripes, tiled across the top of the stall.
picture('awning', art.scene_awning(84).replace('width="100%"', 'width="80"').replace('<svg ', '<svg width="80" height="92" viewBox="0 0 80 92" ', 1))
picture('awning-red', art.scene_awning(84).replace('width="100%"', 'width="80"').replace('#2467E8', '#D9311F').replace('#1749AE', '#A32013').replace('#D18F06', '#3B7FAE').replace('<svg ', '<svg width="80" height="92" viewBox="0 0 80 92" ', 1))
picture('stage-noon', art.skyline('#76BCE8', '#5DA8DA', '#B5E0FA', '#CFEAFB', None, '', '#3B7FAE'))
picture('stage-afternoon', art.skyline('#EC8453', '#DB6F3F', '#FFC49E', '#FFD95E', None, '', '#A8481F'))
picture('stage-night', art.skyline('#4C2A6B', '#5A3580', '#FFC22E', '#F4EEF8', None, '', '#2B1540'))
picture('awning-green', art.scene_awning(84).replace('width="100%"', 'width="80"').replace('#2467E8', '#1E9A58').replace('#1749AE', '#0E5C37').replace('#D18F06', '#A8481F').replace('<svg ', '<svg width="80" height="92" viewBox="0 0 80 92" ', 1))
picture('awning-yellow', art.scene_awning(84).replace('width="100%"', 'width="80"').replace('#2467E8', '#FFC22E').replace('#1749AE', '#D18F06').replace('<svg ', '<svg width="80" height="92" viewBox="0 0 80 92" ', 1))
# Images cannot use the web fonts, so the price slates fall back to a system font.
picture('counter', art.counter_front('').replace('<svg ', '<svg font-family="system-ui, sans-serif" ', 1))

# These have signs on them, so they stay in the page, where the web fonts reach them.
inner = lambda svg: re.sub(r'^<svg[^>]*>|</svg>$', '', svg.strip())
for name, svg in {
    'stalls': {'morning': build.STALLS[0], 'noon': build.STALLS[1], 'afternoon': build.STALLS[2], 'night': build.STALLS[3]},
    'auto': {'auto': inner(art.auto(''))},
}.items():
    write(os.path.join(ROOT, 'src', 'art', f'{name}.json'), json.dumps(svg, ensure_ascii=False, indent=0) + '\n')
