"""Packs sounds/*.ogg and *.mp3 into sounds-data.js, so they play in a page opened from disk."""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
data = {f.stem: base64.b64encode(f.read_bytes()).decode() for f in sorted((here / 'sounds').iterdir()) if f.suffix in ('.ogg', '.mp3')}
(here / 'sounds-data.js').write_text('const SOUND_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print(len(data), 'sounds')
