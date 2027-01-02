"""短片「888 隻羊」合成：字卡、片尾、音效與配樂。在 short_goat.py 的輸出資料夾執行：short_goat_mix.py card|all"""
import json,subprocess,base64,sys,os,re,numpy as np
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));b64=lambda f:base64.b64encode(open(f,'rb').read()).decode();SR=44100
# 字幕：(檔名, 段落, 開始, 結束, 大字, 小字)
CAP=[('1','A',.1,1.6,'這群羊看起來很乖',''),('2','A',1.72,2.95,'走近看看',''),('7','A',3.12,5.5,'牠們醒了',''),('3','B',.15,2.6,'888 隻','一隻都不少'),('4','B',2.75,5.5,'全部衝過來',''),('5','C',.5,2.9,'最後羊王登場',''),('6','C',3.05,5.6,'萬羊奔騰','站到沒有紅線的地方')]
ZN=90;F="'Noto Serif CJK TC'"
def cards():
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':400})
    for k,_,_,_,t,s in CAP:
        g.set_content(f'''<body style="margin:0;height:400px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;white-space:nowrap;text-align:center"><b style="font:900 {118 if len(t)<7 else 104}px {F};color:#fff3cf;-webkit-text-stroke:22px #150d08;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #0009)">{t}</b>{f'<span style="font:900 54px {F};color:#ffd25e;-webkit-text-stroke:14px #150d08;paint-order:stroke fill">{s}</span>' if s else ''}''');g.wait_for_timeout(200);g.screenshot(path=f'sc_{k}.png',omit_background=True)
    g=b.new_page(viewport={'width':1080,'height':1920});A=R+'/assets/paint/';bg=b64(A+'sc_goat.webp') if os.path.exists(A+'sc_goat.webp') else b64(A+'title.webp')
    f=b64(R+'/assets/fonts/title11.woff2')
    g.set_content(f'''<style>@font-face{{font-family:T;src:url(data:font/woff2;base64,{f})}}</style><body style="margin:0;height:1920px;background:#0a0810 url(data:image/webp;base64,{bg}) 50% 0/cover;text-align:center;font-family:T,{F}"><div style="position:absolute;inset:0;background:linear-gradient(#0a0810b0,#0a081030 30%,#0a0810a0 62%,#0a0810f2)"></div><div style="position:absolute;top:1010px;left:0;right:0"><div style="font-size:58px;color:#ffd25e;text-shadow:0 4px 0 #000">2027 羊年限定</div><div style="font-size:176px;line-height:1.25;color:#fff3cf;text-shadow:0 9px 0 #000">羊魔牧場</div><div style="font-size:66px;color:#e9dfc8;margin-top:16px;text-shadow:0 4px 0 #000">被遺忘者之路</div><div style="margin:52px auto 0;width:800px;padding:26px 0;background:#d9cda8;color:#1d1510;font-size:56px;border-radius:6px;box-shadow:0 10px 0 #0008">免安裝，手機電腦直接玩</div></div>''');g.wait_for_timeout(900);g.screenshot(path='sg_Z.png');b.close()
def load(mp3,js):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',R+'/assets/audio/'+mp3,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'<i2')/32768.
    return x,np.abs(x[:int(SR*.24)]).argmax()/SR,json.loads(re.search(r'\{.*\}',open(R+'/data/'+js).read())[0])
def baa(k,g):
    L=g.uniform(.45,.75);n=int(L*SR);t=np.arange(n)/SR;f0=k*g.uniform(300,390);ph=np.cumsum(f0*(1.06-.2*t/L))/SR;s=2*(ph%1)-1;X=np.fft.rfft(s*(.6+.5*np.sin(2*np.pi*g.uniform(9,12)*t)));f=np.fft.rfftfreq(n,1/SR);X*=np.exp(-((np.log2(np.maximum(f,1)/(900*k)))/.75)**2)+.5*np.exp(-((f-2100)/500)**2);o=np.fft.irfft(X,n);o/=np.abs(o).max()
    return o*np.minimum(1,t/.04)*np.minimum(1,(L-t)/(L*.3))
sh=lambda a,**k:subprocess.run(['ffmpeg','-y','-loglevel','error']+a,check=True,**k)
if __name__=='__main__':
    cards()
    if sys.argv[1]=='card':sys.exit()
    E='-c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -r 30 -video_track_timescale 15360'.split();ev=[];T=0;st={}
    for s in 'ABC':
        J=json.load(open(f'sl_{s}.json'));st[s]=T;ev+=[[q[0],q[1],q[2]+T,*q[3:]] for q in J['log']];C=[c for c in CAP if c[1]==s];a=['-i',f'sg_{s}.mp4'];fc='[0]null[v0]'
        for i,c in enumerate(C):
            a+=['-framerate','30','-loop','1','-i',f'sc_{c[0]}.png'];k=f"between(t,{c[2]},{c[3]})"
            fc+=f";[{i+1}]format=rgba,fade=in:st={c[2]}:d=0.1:alpha=1,fade=out:st={c[3]-.12}:d=0.12:alpha=1[c{i}];[v{i}][c{i}]overlay=x=0:y='400+46*exp(-14*max(0\\,t-{c[2]}))':enable='{k}':shortest=1[v{i+1}]"
        sh(a+['-filter_complex',fc+f',format=yuv420p'.replace(',','',0) if 0 else fc+f";[v{len(C)}]format=yuv420p[o]",'-map','[o]','-frames:v',str(J['n'])]+E+[f'sf_{s}.mp4']);T+=J['n']/30
    sh(['-framerate','30','-i','sg_Z.png','-vf',f'format=yuv420p,loop=-1:1,trim=duration={ZN/30},fade=in:st=0:d=0.25','-frames:v',str(ZN)]+E+['sf_Z.mp4']);Z0=T;T+=ZN/30
    open('sl.txt','w').write(''.join(f"file 'sf_{s}.mp4'\n" for s in 'ABCZ'));sh(['-f','concat','-safe','0','-i','sl.txt','-c','copy','sv.mp4'])
    BK=[load('sfx1.mp3','sfx_meta.js'),load('ui1.mp3','ui_meta.js')];g=np.random.default_rng(3);o=np.zeros(int(SR*(T+4)))
    ev+=[['@baa',0,.35,.35,1.05,0],['@baa',0,1.6,.3,.85,0],['@baa',0,2.5,.35,1.2,0],['@baa',0,Z0+.35,.7,1,0]]
    for n,i,t,v,r,x in ev:
        if n=='@baa':w=baa(r,g)*v*.8
        elif n[0]in'#@':continue
        else:pcm,t0,M=BK[0] if n in BK[0][2] else BK[1];s,d=M[n][i];k=int((t0+s)*SR);w=pcm[k:k+int(d*SR)];w=np.interp(np.arange(0,len(w),r),np.arange(len(w)),w)*v
        p=int(t*SR);w=w[:max(0,len(o)-p)];o[p:p+len(w)]+=w
    o=o[:int(T*SR)];N=len(o);tt=np.arange(N)/SR;o=np.tanh(o*.8)
    m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',os.environ.get('MS','40'),'-i',R+'/assets/audio/bgm_epic2.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);W=EVW=92/30
    M=np.zeros((N,2));p=int(W*SR);q=m[:N-p];M[p:p+len(q)]=q;env=np.minimum(1,(T-tt)/1.2)
    mx=(o[:,None]*.75+M*1.25)*env[:,None];mx=np.tanh(mx);mx*=.9/np.abs(mx).max()
    sh(['-f','s16le','-ar',str(SR),'-ac','2','-i','-','sa.wav'],input=(mx*32767).astype('<i2').tobytes())
    sh(['-i','sv.mp4','-i','sa.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-b:v','9M','-maxrate','12M','-bufsize','16M','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.5','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest','888隻羊 直式短片.mp4']);print('長度',T)
