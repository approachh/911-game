"""Packs the textures of walls, floors and furniture from ../data into assets/tex_*.js, so they work in a page opened from disk."""
import base64, pathlib
here = pathlib.Path(__file__).resolve().parent
(here / 'assets').mkdir(exist_ok=True)
names = [n + s for n in ('wallA', 'wallC', 'floor', 'carpet', 'ceil', 'wood', 'paint', 'cloth') for s in ('', '_n')] + ['floor_r', 'wood_r', 'paint_r']
for n in names:
    text = base64.b64encode((here.parent / 'data' / (n + '.jpg')).read_bytes()).decode()
    (here / 'assets' / f'tex_{n}.js').write_text(f"assets.put('tex_{n}','data:image/jpeg;base64,{text}');\n")
print(len(names), 'textures')
