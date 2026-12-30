from PIL import Image
ev("()=>{SAVE.en={wave:20,win:1,runs:3,kills:4317};SAVE.trk={n:1,win:0,far:1,best:15,last:15,t:0,c:{}};renderHub()}")
S=[]
for n,j in (('a',"enEntry()"),('b',"tkEntry()"),('c',"dgEntry()")):
    ev("j=>{closeModal();eval(j)}",j);pg.wait_for_timeout(1200);pg.screenshot(path=f'u_{n}.png');S.append(n)
pg.set_viewport_size({'width':375,'height':667});ev("()=>{closeModal();tkEntry()}");pg.wait_for_timeout(700);pg.screenshot(path='u_d.png');S.append('d')
Q=Image.new('RGB',(1620,874))
for i,n in enumerate(S):
    m=Image.open(f'u_{n}.png').convert('RGB');Q.paste(m.resize((402,int(m.height*402/m.width))),(i*405,0))
Q.save('/tmp/u.jpg',quality=92)
