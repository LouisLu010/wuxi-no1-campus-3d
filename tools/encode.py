"""Encode the generated irradiance atlas. No photographs or online textures are used."""
import json, sys
from pathlib import Path
from PIL import Image

if '--masks' in sys.argv:
    # Alpha in the same orientation as the DataArrayTexture, without color.
    sheet=Image.open('public/surfaces.webp')
    n=sheet.width
    with open('.tmp/masks.bin','wb') as stream:
        for layer in (10,11):
            mask=sheet.crop((0,n*layer,n,n*(layer+1))).getchannel('A')
            stream.write(mask.resize((256,256),Image.Resampling.BOX).tobytes())
    sys.exit(0)

meta=json.loads(Path('.tmp/bake.json').read_text())
im=Image.frombytes('RGB',(meta['size'],meta['height']),Path('.tmp/light.rgb').read_bytes())
dest=Path('public/light.webp')
im.save(dest,quality=93,method=5)
Path('public/bake.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
print('Encoded',dest.stat().st_size,'bytes')

count=meta['panes']
size=(64*56,((count+63)//64)*36)
probes=Image.frombytes('RGBA',size,Path('.tmp/reflect.rgba').read_bytes())
probes.save('public/reflections.webp',quality=82,method=5)
print('Reflection fields:', count, size)
