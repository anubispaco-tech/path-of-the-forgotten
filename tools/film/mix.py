import json,subprocess,base64,numpy as np,wave
from playwright.sync_api import sync_playwright
SEQ=[('A',66)]+[(s,json.load(open(f'l_{s}.json'))['n']) for s in 'BCDEFGH']+[('Z',96)]
E='-c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -r 30 -video_track_timescale 15360 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709'.split()
sh=lambda a:subprocess.run(['ffmpeg','-y','-loglevel','error']+a,check=True)
ev=[];t=0
for s,n in SEQ:
    d=n/30
    if s in'AZ':f=f'fade=in:st=0:d=0.4' if s=='A' else f'fade=in:st=0:d=0.3,fade=out:st={d-.5}:d=0.5';sh(['-framerate','30','-i',s+'.png','-vf',f'format=yuv420p,loop=-1:1,trim=duration={d},{f}','-frames:v',str(n)]+E+[f'f_{s}.mp4'])
    else:sh(['-i',f'g_{s}.mp4','-framerate','30','-loop','1','-i',f'cap_{s}.png','-filter_complex','[0]scale=720:1150[a];[1]scale=720:130[b];[b][a]vstack=shortest=1,format=yuv420p','-frames:v',str(n)]+E+[f'f_{s}.mp4']);ev+=[[k,t+x,q] for k,x,q in json.load(open(f'l_{s}.json'))['log']]
    t+=d
open('list.txt','w').write(''.join(f"file 'f_{s}.mp4'\n" for s,_ in SEQ));sh(['-f','concat','-safe','0','-i','list.txt','-c','copy','v.mp4']);print('長度',t,'音效',len(ev))
src=open('/home/claude/path-of-the-forgotten/js/juice.js').read();i=src.index('function env(');j=src.index('// 節流');code=src[i:j]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page()
    r=g.evaluate('''async([code,ev,T])=>{const SFX={};const c=SFX.ctx=new OfflineAudioContext(1,44100*T,44100);SFX.out=c.createGain();SFX.out.gain.value=.5;const m=c.createDynamicsCompressor();m.threshold.value=-14;m.ratio.value=6;SFX.out.connect(m);m.connect(c.destination);const B=c.createBuffer(1,44100,44100),d=B.getChannelData(0);for(let i=0;i<44100;i++)d[i]=Math.random()*2-1;SFX.noise=B;const S=new Function('SFX',code+';return SOUNDS')(SFX);for(const[k,t,q]of ev)if(t<T-.6)S[k](Math.max(.01,t),q);const o=(await c.startRendering()).getChannelData(0);const I=new Int16Array(o.length);for(let i=0;i<o.length;i++)I[i]=Math.max(-1,Math.min(1,o[i]))*32000;const u=new Uint8Array(I.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}''',[code,ev,int(t)+1]);b.close()
fx=np.frombuffer(base64.b64decode(r),np.int16).astype(np.float32)/32768
R=44100;N=int(t*R);fx=np.pad(fx,(0,max(0,N-len(fx))))[:N];M=np.zeros(N,np.float32);rng=np.random.default_rng(3);bt=.6
def add(at,s):
    a=int(at*R)
    if a<N:e=min(N,a+len(s));M[a:e]+=s[:e-a]
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d,v):x=np.arange(int(d*R))/R;f=hz(m);return v*np.exp(-x*4.5)*(np.sin(2*np.pi*f*x)+.45*np.sin(4*np.pi*f*x)*np.exp(-x*5)+.2*np.sin(6*np.pi*f*x)*np.exp(-x*9))
def pad(ms,d,v):
    x=np.arange(int(d*R))/R;s=0
    for m in ms:
        for k in(-.07,.07):s=s+np.sin(2*np.pi*hz(m+k)*x)+.3*np.sin(4*np.pi*hz(m+k)*x)
    return v*s*np.minimum(1,x/.5)*np.minimum(1,(d-x)/.5)
def kick(v):x=np.arange(int(.35*R))/R;return v*np.sin(2*np.pi*(48*x+28*(1-np.exp(-x*22))/11))*np.exp(-x*9)
def snr(v):x=np.arange(int(.18*R))/R;n=rng.standard_normal(len(x));n=n-np.convolve(n,np.ones(9)/9,'same');return v*n*np.exp(-x*22)
CH=[(38,[62,65,69]),(34,[58,62,65]),(41,[60,65,69]),(36,[60,64,67])];bar=0
while bar*4*bt<t:
    b0=bar*4*bt;root,c=CH[bar%4];add(b0,pad([root,root+12]+c,4*bt+.3,.022));live=b0>=2.1 and b0<t-3.4
    for k in range(8):add(b0+k*bt/2,pluck([c[0],c[1],c[2],c[1]+12,c[2],c[1],c[0]+12,c[2]][k]+0,.7,.055 if live else .035))
    if live:
        for k in(0,1.5,2):add(b0+k*bt,kick(.5))
        for k in(1,3):add(b0+k*bt,snr(.07))
    bar+=1
fade=np.minimum(1,np.arange(N)/R/.4)*np.minimum(1,(N-np.arange(N))/R/1.6);o=(M*1.0+fx*.75)*fade;o=np.tanh(o*1.15);o*=.86/np.abs(o).max()
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype(np.int16).tobytes());w.close()
sh(['-i','v.mp4','-i','a.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest','path-of-the-forgotten-demo.mp4'])
