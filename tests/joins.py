"""Every scene transition through the real exporter.
python3 -I tests/joins.py make film.amadal folder [parts]: writes projects that change between two scenes of that film (the first and the third) with each transition in turn. Export them with film.cjs at height 270 and 4 frames a second.
python3 -I tests/joins.py check folder: reads the videos back, reports black frames and transitions that hardly differ from a plain dissolve or from each other, and writes joins.jpg."""
import json, re, sys, copy, os, subprocess, itertools
from PIL import Image, ImageDraw, ImageChops, ImageStat
D, F, L = 3, 4, 1.25
if sys.argv[1] == 'make':
    p = json.load(open(sys.argv[2])); out = sys.argv[3]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 3; src = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/engine/mix.ts')).read()
    kinds = [k for k in re.findall(r"\{ id: '(\w+)', name:", src) if k not in ('cut', 'move')]; os.makedirs(out, exist_ok=True); size = -(-len(kinds) // n)
    for i in range(n):
        ks = kinds[i * size:(i + 1) * size]; q = {**p, 'id': f'joins{i}', 'scenes': []}
        for j, k in enumerate([None, *ks]):
            s = copy.deepcopy(p['scenes'][(0, 2)[j % 2]]); s.update(id=f's{i}x{j}', dur=D, trans={'kind': k or 'cut', 'dur': L}); q['scenes'].append(s)
        json.dump(q, open(f'{out}/{i}.amadal', 'w')); json.dump(ks, open(f'{out}/{i}.json', 'w'))
else:
    d = sys.argv[2]; rows = []; bad = 0
    for i in itertools.count():
        if not os.path.exists(f'{d}/{i}.json'): break
        ks = json.load(open(f'{d}/{i}.json')); os.makedirs(f'{d}/f{i}', exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/{i}.mp4', '-q:v', '3', f'{d}/f{i}/%04d.jpg'], check=True); n = len(os.listdir(f'{d}/f{i}')); want = (len(ks) + 1) * D * F
        if abs(n - want) > 1: bad += 1; print(f'part {i}: {n} frames, expected {want}')
        for j, k in enumerate(ks): rows.append((k, j % 2, [Image.open(f'{d}/f{i}/{(j + 1) * D * F + x + 1:04d}.jpg').convert('RGB') for x in range(-1, 6)]))
    diff = lambda a, b: sum(ImageStat.Stat(ImageChops.difference(a.resize((64, 36)), b.resize((64, 36)))).mean) / 3; w, h = 256, 144; S = Image.new('RGB', (7 * (w + 3) + 110, len(rows) * (h + 3))); g = ImageDraw.Draw(S)
    for y, (k, _, f) in enumerate(rows):
        g.text((6, y * (h + 3) + 60), k)
        for x, im in enumerate(f): S.paste(im.resize((w, h)), (110 + x * (w + 3), y * (h + 3)))
        low = min(sum(ImageStat.Stat(im).mean) / 3 for im in f)
        if low < 6 and k != 'dip': bad += 1; print('LOOK', k, 'black frame', round(low, 1))
    S.save(f'{d}/joins.jpg', quality=85); near = []
    for a, b in itertools.combinations(rows, 2):
        if a[1] == b[1]: near.append((max(diff(a[2][x], b[2][x]) for x in range(1, 6)), a[0], b[0]))
    near.sort(); print(len(rows), 'transitions,', bad, 'faults; closest:', ', '.join(f'{a}/{b} {v:.1f}' for v, a, b in near[:8])); sys.exit(1 if bad else 0)
