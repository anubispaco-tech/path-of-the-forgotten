"""整體宣傳片合成：下方字條、片頭片尾、遊戲音效與配樂。promo_mix.py card|all（在 promo.py 的輸出資料夾執行；羊的片段取自 ../sg）"""
import json,subprocess,os,sys,numpy as np
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from short_goat_mix import load,baa,b64,sh,R,SR
CAP=dict(B=('6 套套裝，9 種武器','打出來就能換上'),C=('十四章主線','每一章都有不同的機關'),I=('首領各有招式','看懂才活得下來'),D=('無盡模式','4 職業、8 派別，每局從零開始'),K=('羊魔牧場','2027 羊年限定，888 隻羊一起衝過來'),G=('走位生存','不能攻擊，只有 3 顆心'),H=('遠征的盡頭','萬墓之主，索爾維恩'));CAP['J']=CAP['C'];CAP['L']=CAP['K']
# 段落：字幕代號、影片、起始格、格數、音效紀錄
n=lambda s:json.load(open(f'l_{s}.json'))['n'];G='../sg/';SEQ=[(k,f'g_{k}.mp4',0,n(k),f'l_{k}.json') for k in 'BCJID']+[('K',G+'sg_B.mp4',28,72,G+'sl_B.json'),('L',G+'sg_C.mp4',20,62,G+'sl_C.json')]+[(k,f'g_{k}.mp4',0,n(k),f'l_{k}.json') for k in 'GH'];NA,NZ=54,96
def cards():
    f=b64(R+'/assets/fonts/title11.woff2');F2="'Noto Sans CJK TC'";A=R+'/assets/paint/';T=b64(A+'title.webp');ST=b64(A+'uk_ledge.webp') if os.path.exists(A+'uk_ledge.webp') else '';css=f"<style>@font-face{{font-family:T;src:url(data:font/woff2;base64,{f})}}</style>"
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':250})
        for k,(t,s) in CAP.items():
            bg='linear-gradient(#0000,#0a0b0cd9 30%)' if k=='B' else '#101315'
            g.set_content(f'''{css}<body style="margin:0;height:250px;box-sizing:border-box;background:{bg};border-top:{'0' if k=='B' else '6px solid #3a4143'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;white-space:nowrap"><b style="font:400 84px T,'Noto Serif CJK TC';color:#f6e7bd;text-shadow:0 5px 0 #000">{t}</b><span style="font:700 42px {F2};color:#c9cbbf">{s}</span>''');g.wait_for_timeout(250);g.screenshot(path=f'cap_{k}.png',omit_background=True)
        g=b.new_page(viewport={'width':1080,'height':1920});base=f"margin:0;height:1920px;background:#0a0b0c url(data:image/webp;base64,{T}) 50% 0/auto 1920px;text-align:center;font-family:T,'Noto Serif CJK TC'"
        g.set_content(f'''{css}<body style="{base}"><div style="position:absolute;inset:0;background:linear-gradient(#0000 45%,#0a0b0cd0 72%,#0a0b0c)"></div><div style="position:absolute;bottom:270px;left:0;right:0"><div style="font-size:160px;color:#f6e7bd;text-shadow:0 9px 0 #000">被遺忘者之路</div><div style="font:700 50px {F2};color:#c9cbbf;margin-top:28px">亡者醒來，拿回自己的名字</div></div>''');g.wait_for_timeout(700);g.screenshot(path='A.png')
        g.set_content(f'''{css}<body style="{base}"><div style="position:absolute;inset:0;background:#0a0b0cb8"></div><div style="position:absolute;top:640px;left:0;right:0"><div style="font-size:156px;color:#f6e7bd;text-shadow:0 9px 0 #000">被遺忘者之路</div><div style="margin:70px auto 0;width:800px;padding:30px 0;background:#d9cda8;color:#1d1510;font-size:64px;border-radius:6px;box-shadow:0 10px 0 #0009">點連結，直接開玩</div><div style="margin-top:56px;font:700 50px/1.6 {F2};color:#e8e4d4">免安裝、免註冊、免費<br>手機和電腦都能玩</div></div>''');g.wait_for_timeout(700);g.screenshot(path='Z.png');b.close()
if __name__=='__main__':
    cards()
    if sys.argv[1]=='card':sys.exit()
    E='-c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -r 30 -video_track_timescale 15360'.split();ev=[];t=NA/30
    still=lambda f,n,fd,o:sh(['-framerate','30','-i',f,'-vf',f'format=yuv420p,loop=-1:1,trim=duration={n/30},{fd}','-frames:v',str(n)]+E+[o]);still('A.png',NA,'fade=in:st=0:d=0.3','f_A.mp4');still('Z.png',NZ,f'fade=in:st=0:d=0.3,fade=out:st={NZ/30-.5}:d=0.5','f_Z.mp4')
    for k,v,a,m,l in SEQ:
        pre=f'[0]trim=start_frame={a}:end_frame={a+m},setpts=PTS-STARTPTS,fps=30'
        fc=pre+'[a];[a][1]overlay=0:1670:shortest=1,format=yuv420p' if k=='B' else pre+',crop=1080:1670:0:0[a];[a][1]vstack=shortest=1,format=yuv420p'
        sh(['-i',v,'-framerate','30','-loop','1','-i',f'cap_{k}.png','-filter_complex',fc,'-frames:v',str(m)]+E+[f'f_{k}.mp4'])
        ev+=[[q[0],q[1],q[2]-a/30+t,*q[3:]] for q in json.load(open(l))['log'] if a/30<=q[2]<(a+m)/30];t+=m/30
    T=t+NZ/30;open('list.txt','w').write(''.join(f"file 'f_{k}.mp4'\n" for k in ['A']+[q[0] for q in SEQ]+['Z']));sh(['-f','concat','-safe','0','-i','list.txt','-c','copy','v.mp4'])
    BK=[load('sfx1.mp3','sfx_meta.js'),load('ui1.mp3','ui_meta.js')];g=np.random.default_rng(3);o=np.zeros(int(SR*(T+4)))
    for nm,i,at,v,r,x in ev:
        if nm=='@baa':w=baa(r,g)*v*.8
        elif nm[0]in'#@':continue
        else:pcm,t0,M=BK[0] if nm in BK[0][2] else BK[1];s,d=M[nm][i];k=int((t0+s)*SR);w=pcm[k:k+int(d*SR)];w=np.interp(np.arange(0,len(w),r),np.arange(len(w)),w)*v
        p=int(at*SR);w=w[:max(0,len(o)-p)];o[p:p+len(w)]+=w
    N=int(T*SR);o=np.tanh(o[:N]*.7);tt=np.arange(N)/SR
    m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,83.5-T)),'-i',R+'/assets/audio/bgm_epic1.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N]
    x=np.tanh((o[:,None]*.6+m*1.5)*(np.minimum(1,tt/.4)*np.minimum(1,(T-tt)/1.5))[:,None]);x*=.9/np.abs(x).max();sh(['-f','s16le','-ar',str(SR),'-ac','2','-i','-','a.wav'],input=(x*32767).astype('<i2').tobytes())
    sh(['-i','v.mp4','-i','a.wav','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-b:v','7M','-maxrate','10M','-bufsize','14M','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.5','-ar','44100','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest','被遺忘者之路 宣傳片.mp4']);print('長度',round(T,1),'音效',len(ev))
