"""Packs the people from ../data (people.json, staff.json; MakeHuman, CC0): each into a file of their own, assets/person_*.js,
and their pictures into assets/tex_*.js. A place fetches only the people who are in it (REGISTRY in world.js)."""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
data, out = here.parent / 'data', here / 'assets'
out.mkdir(exist_ok=True)
# people.json (tools/build.py): the old woman of 4A, the man of 4E, Danny Reyes, the motel clerk, the barman, the man at the
# back door. staff.json (tools/build_staff.py): the night shift of the precinct, the man in the cell, and the officers of the chapter: Cole, Boyd, Sergeant Whelan, Tran.
SETS = {'people.json': ['neighbor', 'hale', 'cop', 'gun2', 'hall', 'gun1'], 'staff.json': ['diaz', 'park', 'osei', 'nowak', 'drunk', 'cole', 'boyd', 'whelan', 'tran']}
NORMALS = {'uniform_m': 'uniform_m_n', 'uniform_f': 'uniform_f_n'}
pictures = set()
for file, kinds in SETS.items():
    d = json.loads((data / file).read_text())
    raw = base64.b64decode(d['bin'])
    for kind in kinds:
        char, packed, parts, bumpy = d['chars'][kind], bytearray(), [], []
        used = {name for name, _ in char['parts']}
        for p in d['parts']:
            if p['name'] not in used:
                continue
            q = {'name': p['name'], 'lo': p['lo'], 'hi': p['hi']}
            for key in 'pnujwi':
                at, size = p[key]
                while len(packed) % 4:
                    packed.append(0)
                q[key] = [len(packed), size]
                packed += raw[at:at + size * (2 if key in 'pui' else 1)]
            parts.append(q)
        for _, m in char['parts']:
            if 'casual' in m or 'kimono' in m:
                bumpy.append(m)
            pictures.update([m, m + '_n'] if m in bumpy else [m, NORMALS[m]] if m in NORMALS else ['brow2' if m == 'brow' else m])
        result = {'bones': d['bones'], 'char': char, 'parts': parts, 'bumpy': bumpy, 'bin': base64.b64encode(bytes(packed)).decode()}
        (out / f'person_{kind}.js').write_text(f"assets.put('person_{kind}'," + json.dumps(result, separators=(',', ':')) + ');\n')
        print(kind, len(packed) // 1024, 'KB')
for name in sorted(pictures):
    path = next(p for p in (data / (name + '.jpg'), data / (name + '.webp')) if p.exists())
    kind = 'webp' if path.suffix == '.webp' else 'jpeg'
    (out / f'tex_{name}.js').write_text(f"assets.put('tex_{name}','data:image/{kind};base64," + base64.b64encode(path.read_bytes()).decode() + "');\n")
print(len(pictures), 'pictures')
