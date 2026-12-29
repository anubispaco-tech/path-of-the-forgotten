from scene import *
import runpy
lights();setup(640,560,24);os.makedirs(D+'tt',exist_ok=True)
for i in range(24):
    for o in [o for o in bpy.data.objects if o.type=='CAMERA']:bpy.data.objects.remove(o)
    cam(az=-52+i*15,scale=9.9,at=(-1.1,0,2.5));
    if i==0:build(pose('idle',0,12))
    push();f=D+f'tt/{i:02d}.png';shot(f+'.t.png');post(Image.open(f+'.t.png')).save(f)
