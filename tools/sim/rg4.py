import base64,io,subprocess
from PIL import Image,ImageDraw,ImageFont
import glob
fn=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in f and f.endswith(('ttc','otf'))][0];FT=ImageFont.truetype(fn,20)
SETS=[['0_2','hat2','x_void','backx_seraph'],['2_2','helmet2','x_thunder','backx_frost'],['3_2','hood2','x_soul','backx_ghost'],['1_2','hood1','x_phoenix','backx_phoenix'],['0_1','hat1','x_dragon','backx_drake'],['2_1','helmet1','x_seraph','backx_seraph'],['1_1','hood0','x_eclipse','backx_night'],['3_1','hood2','x_moon','back2_2']]
ev("()=>{SAVE.showGear=true;SAVE.looks={}}");F=[[] for _ in range(150)]
nm=ev("()=>[LX_W,LX_B]")
for n,(a,h_,w,b) in enumerate(SETS):
    ev("([a,h,w,b])=>{SAVE.mog={armor:a,head:h,weapon:w,neck:b};rebuildHero();showHubScene(true)}",[a,h_,w,b])
    pg.wait_for_function("hubChar&&hubChar.rig&&hubChar.rig.on&&rgAtlas(dollLook().robe)",timeout=20000)
    ev("()=>{window.__noRender=1;const c=hubChar;c._u=c.mixer.update;c.mixer.update=()=>{};c.rig.k='';rgLook(c);c.rig.at=rgAtlas(c.rig.L.robe);c.rig.lt=99;c.rig.L.ag='';c.root.rotation.y=.35;c.one=null;c.cur='Idle';RG_S.ms=0}")
    for q in range(0,150,10):
        R=ev("""q=>{const c=hubChar,o=[];const v=document.createElement('canvas');v.width=390;v.height=430;const x=v.getContext('2d');for(let i=q;i<q+10;i++){const run=i>=24&&i<84;c.cur=run?'Running_A':'Idle';if(i===90||i===112||i===134){c.one='Spellcast_Shoot';c.ot=0;c.oneT=.35}
          c.rig.acc=1;c.back=false;c.root.rotation.y=i>=54&&i<84?2.6:.35;rgUpd(c,1/30);x.fillStyle='#25202e';x.fillRect(0,0,390,430);x.save();if(!c.back){x.translate(390,0);x.scale(-1,1)}x.drawImage(c.rig.cv,c.back?135:60,60,468,463,0,0,390,386);x.restore();o.push(v.toDataURL('image/jpeg',.93))}return o}""",q)
        for i,d in enumerate(R):F[q+i].append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))))
p=subprocess.Popen('ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1560x860 -r 30 -i - -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p /tmp/look.mp4',shell=True,stdin=-1)
for k,f in enumerate(F):
    S=Image.new('RGB',(1560,860));d=ImageDraw.Draw(S)
    for i,m in enumerate(f):
        X,Y=(i%4)*390,(i//4)*430;S.paste(m,(X,Y));w=SETS[i][2][2:];b=SETS[i][3];t=nm[0][w]['n']+(' · '+nm[1][b[6:]]['n'] if b.startswith('backx') else '');d.text((X+195,Y+408),t,font=FT,fill=(236,220,180),anchor='mm')
    p.stdin.write(S.tobytes())
    if k in(30,36,42,66,93,95,98,102):S.crop((0,0,1560,860)).resize((780,430)).save(f'/tmp/v{k}.png')
p.stdin.close();p.wait()
S=Image.new('RGB',(1560,1720))
for j,k in enumerate((30,36,42,66,93,95,98,102)):S.paste(Image.open(f'/tmp/v{k}.png'),((j%2)*780,(j//2)*430))
S.save('/tmp/a.jpg',quality=90)
