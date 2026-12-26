"""Turns source/generic-hand-right.glb into hands-data.js, so the page works opened from disk.

Hand: "generic-hand" from @webxr-input-profiles/assets, MIT (source/generic-hand-LICENSE.md).
Run: python simple/bake_hands.py
"""
import json, pathlib, struct
import numpy as np

here = pathlib.Path(__file__).resolve().parent
raw = (here / 'source/generic-hand-right.glb').read_bytes()
size = struct.unpack('<I', raw[12:16])[0]
gltf, blob = json.loads(raw[20:20 + size]), raw[28 + size:]


def read(i):
    a = gltf['accessors'][i]
    view = gltf['bufferViews'][a['bufferView']]
    kind = {5121: np.uint8, 5123: np.uint16, 5126: np.float32}[a['componentType']]
    width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    start = view.get('byteOffset', 0) + a.get('byteOffset', 0)
    step = view.get('byteStride') or width * kind().itemsize
    return np.array([np.frombuffer(blob, kind, width, start + k * step) for k in range(a['count'])])


mesh, skin = gltf['meshes'][0]['primitives'][0], gltf['skins'][0]
at = mesh['attributes']
names = [gltf['nodes'][j]['name'] for j in skin['joints']]
bind = read(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
joints = {n: np.linalg.inv(m)[:3, 3].round(5).tolist() for n, m in zip(names, bind)}
flat = lambda a, digits: np.round(a.astype(float), digits).ravel().tolist()
out = {
    'names': names, 'joints': joints,
    'p': flat(read(at['POSITION']), 5), 'n': flat(read(at['NORMAL']), 3), 'u': flat(read(at['TEXCOORD_0']), 4),
    'j': read(at['JOINTS_0']).ravel().tolist(), 'w': flat(read(at['WEIGHTS_0']), 3), 'i': read(mesh['indices']).ravel().tolist(),
}
(here / 'hands-data.js').write_text('const HAND_DATA = ' + json.dumps(out, separators=(',', ':')) + ';\n')
for n in names:
    print(n, joints[n])
p = read(at['POSITION'])
print(p.min(0), p.max(0))
