# 鐵匠鎚素材：python3 tools/build_gleam.py → fx_smith.webp
import numpy as np
from PIL import Image
im=Image.open('assets/paint/doll_en4.webp').convert('RGBA').crop((2,2,110,320))
h=np.array(im).astype(float);l=h[...,:3]@[.3,.59,.11];iron=np.dstack([l*.80+14,l*.80+13,l*.82+14]);k=np.clip(np.mgrid[0:h.shape[0],0:h.shape[1]][0]/h.shape[0]*6-2.0,0,1)[...,None]
wood=np.dstack([l*.62+34,l*.44+20,l*.28+10]);h[...,:3]=np.clip(iron*(1-k)+wood*k,0,255);Image.fromarray(h.astype('uint8')).save('assets/paint/fx_smith.webp',quality=88)
