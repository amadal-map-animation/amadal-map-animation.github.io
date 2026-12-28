"""python3 -I tests/say.py: writes src/say/ar.json and fr.json from src/say/words.txt, one line for each text: English|Arabic|French."""
import json, os
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'say'); ar, fr = {}, {}
for n, l in enumerate(open(os.path.join(d, 'words.txt'), encoding='utf8'), 1):
    p = l.rstrip('\n').split('|')
    if len(p) != 3: raise SystemExit(f'line {n}: {l}')
    if p[0] not in ar: ar[p[0]], fr[p[0]] = p[1], p[2]
for k, v in (('ar', ar), ('fr', fr)): open(os.path.join(d, k + '.json'), 'w', encoding='utf8').write(json.dumps(v, ensure_ascii=False, indent=0) + '\n')
print(len(ar), 'texts')
