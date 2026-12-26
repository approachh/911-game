"""Packs the apartment's textures from ../data into flat-data.js, so they work in a page opened from disk."""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
names = [n + s for n in ('wallA', 'wallC', 'floor', 'carpet', 'ceil', 'wood', 'paint', 'cloth') for s in ('', '_n')] + ['floor_r', 'wood_r', 'paint_r']
data = {n: 'data:image/jpeg;base64,' + base64.b64encode((here.parent / 'data' / (n + '.jpg')).read_bytes()).decode() for n in names}
(here / 'flat-data.js').write_text('const FLAT_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print(len(data), 'textures')
