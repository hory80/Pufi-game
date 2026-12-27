#!/usr/bin/env python3
"""Imaginile arhipelagului (task 10) → src/late_worlds_img.html (window.__WORLDIMG).
worlds/raw/island-<lume>.png → w-<lume>  (decupat pe conținut, lățime 560 px, WebP)
worlds/raw/bg-<lume>.png     → wbg-<lume> (1280×853, WebP)
Rulează din rădăcina repo-ului: python3 tools/worlds/build_worlds.py"""
import base64, io, json, os
from PIL import Image
RAW='worlds/raw'; OUT='src/late_worlds_img.html'
# fundaluri încă nefolosite în joc (RoboPufi și Pufi au deja peisajul lor): rămân în repo, nu intră în aplicație
SKIP={'bg-robo','bg-pufi'}
data={}
if os.path.isdir(RAW):
    for f in sorted(os.listdir(RAW)):
        if not f.endswith('.png') or f.startswith('_'): continue
        name=f[:-4]
        if name in SKIP: continue
        im=Image.open(os.path.join(RAW,f)).convert('RGBA')
        if name.startswith('island-'):
            key='w-'+name[7:]; bb=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox() or (0,0,*im.size)
            im=im.crop(bb); w=560; im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); q=82
        elif name.startswith('bg-'):
            key='wbg-'+name[3:]; im=im.convert('RGB').resize((1280,853),Image.LANCZOS); q=72
        else: continue
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6)
        data[key]={'w':im.width,'h':im.height,'d':base64.b64encode(b.getvalue()).decode()}
with open(OUT,'w') as o:
    o.write('<script>\n/* imaginile arhipelagului și ale lumilor (task 10, generate cu Codex, optimizate) */\nwindow.__WORLDIMG='+json.dumps(data,separators=(',',':'))+';\n</script>\n')
print(len(data),'imagini,',sum(len(v['d']) for v in data.values())//1024,'KB base64 →',OUT)
