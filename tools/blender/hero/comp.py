import sys,cv2,numpy as np,subprocess
from rig import pose,fx,K
from PIL import Image,ImageDraw,ImageFont
FF=[l.split(':')[0] for l in subprocess.run(['fc-list'],capture_output=True,text=True).stdout.splitlines() if 'CJK' in l or 'NotoSansTC' in l];FB=[f for f in FF if 'Bold' in f and 'Serif' not in f] or FF
def rd(p):a=cv2.imread(p,-1).astype(np.float32);a[...,:3]*=a[...,3:]/255;return a
cur=rd('cur.png');CUR=[cur[:,i*440:(i+1)*440] for i in range(4)];BL=[rd(f'b{i:03d}.png') for i in range(70)]
W,H=1080,1400;fl=cv2.imread('/home/claude/path-of-the-forgotten/assets/paint/floor_desert.webp');fl=cv2.resize(fl,(560,560));flT=np.tile(fl,(3,4,1)).astype(np.float32)*.95
def place(img,sp,foot,x,y,h_src,h):   # sp 預乘 RGBA，foot=(腳中心 x, 腳底 y)，把角色 h_src 高縮成 h
    k=h/h_src;M=np.float32([[k,0,x-foot[0]*k],[0,k,y-foot[1]*k]]);o=cv2.warpAffine(cv2.GaussianBlur(sp,(0,0),max(.01,.45/k)) if k<.6 else sp,M,(img.shape[1],img.shape[0]),flags=cv2.INTER_LINEAR if k>.5 else cv2.INTER_AREA)
    a=o[...,3:]/255;hl=np.clip(cv2.GaussianBlur(o[...,3],(0,0),max(1.6,h/190))/255*1.7,0,1)[...,None]*.5;img[:]=img*(1-hl)+np.array([216,156,167],np.float32)*hl;img[:]=img*(1-a)+o[...,:3]
def shadow(img,x,y,w):
    yy,xx=np.mgrid[int(y-w*.3):int(y+w*.3),int(x-w):int(x+w)];d=np.hypot((xx-x)/w,(yy-y)/(w*.3));a=(np.clip(1-d,0,1)**1.2*.65)[...,None];s=img[int(y-w*.3):int(y+w*.3),int(x-w):int(x+w)];s[:]=s*(1-a)
SEG=[('idle',2.0,1,'待機'),('walk',4.32,1,'走路'),('atk',3.3,1,'攻擊'),('walk',4.32,.33,'走路・慢動作'),('atk',3.3,.4,'攻擊・慢動作')];tot=sum(s[1] for s in SEG)
f1,f2,f3=[ImageFont.truetype(FB[0],z) for z in(44,30,26)]
def text(lab):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);d.text((540,44),'主角動作對照：'+lab,font=f1,fill='#ffe3a0',anchor='mm')
    for i,(a,b) in enumerate((('現在','4 格切換'),('手繪拆件','保留原畫，部位會動'),('Blender','3D 模型'))):x=180+360*i;d.text((x,112),a,font=f1,fill='white',anchor='mm');d.text((x,154),b,font=f3,fill='#b9b0c6',anchor='mm')
    d.text((540,802),'遊戲中的實際大小',font=f2,fill='#ffe3a0',anchor='mm');return np.array(im).astype(np.float32)
TX={s[3]:text(s[3]) for s in SEG}
def frame(n):
    t=n/30;acc=0
    for m,d,sp,lab in SEG:
        if t<acc+d or (m,d,sp,lab)==SEG[-1]:break
        acc+=d
    u=(t-acc)*sp;img=np.full((H,W,3),(34,24,28),np.float32)
    for i in range(3):x=i*360;img[180:760,x+8:x+352]=np.array([62,48,54],np.float32)*(1-.35*np.linspace(0,1,580)[:,None,None])
    off=int((acc and (t-acc)*sp*250 if m=='walk' else 0))%560;img[830:1390,10:1070]=flT[0:560,560-off:560-off+1060]
    ft=u*9;k=int(ft)%4
    if m=='walk':c=CUR[1+k%2];by=abs(np.sin(ft*np.pi/2))*.12/2.5
    elif m=='atk':c=CUR[3 if .30<(u%1.1)<.62 else 0];by=0
    else:c=CUR[0];by=0
    cv,tip,g=pose(m,u);
    if g>.02:rgb=cv[...,:3];gl=fx(np.zeros_like(rgb),tip,g);al=gl.max(-1);cv[...,:3]=np.minimum(255,rgb*(1-al[...,None]/510)+gl);cv[...,3]=np.maximum(cv[...,3],al*.9)
    b=BL[int(u/2.4*24)%24 if m=='idle' else 24+int(u/.72*18)%18 if m=='walk' else 42+int((u%1.1)/1.1*28)%28]
    for (h,base) in((372,716),(205,1240)):
        S=[180,540,900]
        for x in S:shadow(img,x,base-2,h*.36)
        full=img;
        def pl(i,*a):
            if h<300:return place(full,*a)
            q=full[180:760,i*360+8:i*360+352].copy();a=list(a);a[2]-=i*360+8;a[3]-=180;place(q,*a);full[180:760,i*360+8:i*360+352]=q
        pl(0,c,(222,392),S[0],base-by*h,335,h);pl(1,cv,(290*K+480,900*K+110),S[1]+(48 if h>300 else 12),base,850,h);pl(2,b,(230,488),S[2],base,452,h)
    T=TX[lab];a=T[...,3:]/255;img=img*(1-a)+T[...,2::-1]*a;return np.clip(img,0,255).astype(np.uint8)
if __name__=='__main__':
    N=int(tot*30)
    if sys.argv[1]=='t':cv2.imwrite('/tmp/c.jpg',cv2.resize(np.hstack([frame(n) for n in(20,75,82,int((2+4.32+.45)*30))]),(2160,700)));sys.exit()
    p=int(sys.argv[1]);r=range(0,N//2) if p==0 else range(N//2,N);f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p',f'v{p}.tmp.mp4'],stdin=subprocess.PIPE)
    for n in r:f.stdin.write(frame(n).tobytes())
    f.stdin.close();sys.exit(f.wait())
