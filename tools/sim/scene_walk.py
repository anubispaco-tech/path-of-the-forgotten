exec(open('sc3.py').read().split("for i in(4,8,0,3,6)")[0])
ev("scTo(4,true)");shot(1500)
for x in(4.18,4.35,4.5,4.7,4.88):ev(f"()=>{{SC.drag=true;SC.run=1;scSet({x})}}");shot(160)
ev("()=>{SC.drag=false;scTo(5,true)}");shot(900);ev("()=>{SC.drag=true;SC.run=-1;scSet(4.8)}");shot(200);ev("SC.drag=false")
S=Image.new('RGB',(4*480,2*1043)) if 0 else None
from PIL import Image
S=Image.new('RGB',(4*480,2*1043))
for i in range(n[0]):S.paste(Image.open(f'/tmp/s{i}.png').convert('RGB').resize((480,1043)),((i%4)*480,i//4*1043))
S.save('/tmp/u9.jpg',quality=90)
