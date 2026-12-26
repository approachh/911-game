"""Packs the people from ../data (people.json, staff.json; MakeHuman, CC0) and their textures into people-data.js."""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
data = here.parent / 'data'
# people.json (tools/build.py): the old woman of 4A, the man of 4E, Danny Reyes, the motel clerk, the barman, the man at the
# back door. staff.json (tools/build_staff.py): the night shift of the precinct, and the man in the cell.
SETS = {'people.json': ['neighbor', 'hale', 'cop', 'gun2', 'hall', 'gun1'], 'staff.json': ['diaz', 'park', 'osei', 'nowak', 'drunk']}
NORMALS = {'uniform_park': 'uniform_park_n', 'uniform_diaz': 'uniform_f_n', 'uniform_nowak': 'uniform_f_n'}
out, parts, files, chars, bones = bytearray(), [], {}, {}, None
for file, kinds in SETS.items():
    d = json.loads((data / file).read_text())
    raw = base64.b64decode(d['bin'])
    assert bones in (None, d['bones'])
    bones = d['bones']
    used = {name for k in kinds for name, _ in d['chars'][k]['parts']}
    for p in d['parts']:
        if p['name'] not in used:
            continue
        q = {'name': p['name'], 'lo': p['lo'], 'hi': p['hi']}
        for key in 'pnujwi':
            at, size = p[key]
            while len(out) % 4:
                out.append(0)
            q[key] = [len(out), size]
            out += raw[at:at + size * (2 if key in 'pui' else 1)]
        parts.append(q)
    for k in kinds:
        chars[k] = d['chars'][k]
        for _, m in d['chars'][k]['parts']:
            for name in ([m, m + '_n'] if 'casual' in m or 'kimono' in m else [m, NORMALS[m]] if m in NORMALS else ['brow2' if m == 'brow' else m]):
                path = next(p for p in (data / (name + '.jpg'), data / (name + '.webp')) if p.exists())
                files[name] = f"data:image/{'webp' if path.suffix == '.webp' else 'jpeg'};base64," + base64.b64encode(path.read_bytes()).decode()
result = {'bones': bones, 'chars': chars, 'parts': parts, 'bin': base64.b64encode(bytes(out)).decode(), 'files': files}
(here / 'people-data.js').write_text('const PEOPLE_DATA = ' + json.dumps(result, separators=(',', ':')) + ';\n')
print(len(parts), 'parts', len(out) // 1024, 'KB', len(files), 'textures')
