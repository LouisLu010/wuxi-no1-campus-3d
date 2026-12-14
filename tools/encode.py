"""Encode the generated irradiance atlas. No photographs or online textures are used."""
import json
from pathlib import Path
from PIL import Image

meta=json.loads(Path('.tmp/bake.json').read_text())
im=Image.frombytes('RGB',(meta['size'],meta['height']),Path('.tmp/light.rgb').read_bytes())
dest=Path('public/light.webp')
im.save(dest,quality=90,method=5)
Path('public/bake.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
print('Encoded',dest.stat().st_size,'bytes')
