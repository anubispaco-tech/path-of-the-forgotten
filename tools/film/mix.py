import json,subprocess,base64,numpy as np,wave
from playwright.sync_api import sync_playwright
SEQ=[('A',60)]+[(s,json.load(open(f'l_{s}.json'))['n']) for s in 'BCIDEFGH']+[('Z',105)]
E='-c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -r 30 -video_track_timescale 15360 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709'.split()
sh=lambda a:subprocess.run(['ffmpeg','-y','-loglevel','error']+a,check=True)
ev=[];t=0
for s,n in SEQ:
    d=n/30
    if s in'AZ':f=f'fade=in:st=0:d=0.4' if s=='A' else f'fade=in:st=0:d=0.3,fade=out:st={d-.5}:d=0.5';sh(['-framerate','30','-i',s+'.png','-vf',f'format=yuv420p,loop=-1:1,trim=duration={d},{f}','-frames:v',str(n)]+E+[f'f_{s}.mp4'])
    else:
        fc='[0]null[a];[a][1]overlay=0:1640:shortest=1,format=yuv420p' if s=='B' else '[0][1]vstack=shortest=1,format=yuv420p'
        sh(['-i',f'g_{s}.mp4','-framerate','30','-loop','1','-i',f'cap_{s}.png','-filter_complex',fc,'-frames:v',str(n)]+E+[f'f_{s}.mp4']);ev+=[[k,t+x,q] for k,x,q in json.load(open(f'l_{s}.json'))['log']]
    t+=d
open('list.txt','w').write(''.join(f"file 'f_{s}.mp4'\n" for s,_ in SEQ));sh(['-f','concat','-safe','0','-i','list.txt','-c','copy','v.mp4']);print('長度',t,'音效',len(ev))
src=open('/home/claude/path-of-the-forgotten/js/juice.js').read();i=src.index('function env(');j=src.index('// 節流');code=src[i:j]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page()
    r=g.evaluate('''async([code,ev,T])=>{const SFX={};const c=SFX.ctx=new OfflineAudioContext(1,44100*T,44100);SFX.out=c.createGain();SFX.out.gain.value=.5;const m=c.createDynamicsCompressor();m.threshold.value=-14;m.ratio.value=6;SFX.out.connect(m);m.connect(c.destination);const B=c.createBuffer(1,44100,44100),d=B.getChannelData(0);for(let i=0;i<44100;i++)d[i]=Math.random()*2-1;SFX.noise=B;const S=new Function('SFX',code+';return SOUNDS')(SFX);for(const[k,t,q]of ev)if(t<T-.6)S[k](Math.max(.01,t),q);const o=(await c.startRendering()).getChannelData(0);const I=new Int16Array(o.length);for(let i=0;i<o.length;i++)I[i]=Math.max(-1,Math.min(1,o[i]))*32000;const u=new Uint8Array(I.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}''',[code,ev,int(t)+1]);b.close()
fx=np.frombuffer(base64.b64decode(r),np.int16).astype(np.float32)/32768
R=44100;N=int(t*R);fx=np.pad(fx,(0,max(0,N-len(fx))))[:N]
raw=subprocess.run(['ffmpeg','-v','error','-ss',str(83.5-t),'-i','/home/claude/path-of-the-forgotten/assets/audio/bgm_epic1.mp3','-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout
M=np.frombuffer(raw,np.float32).reshape(-1,2);M=np.pad(M,((0,max(0,N-len(M))),(0,0)))[:N]
fade=np.minimum(1,np.arange(N)/R/.4)*np.minimum(1,(N-np.arange(N))/R/1.6);o=(M*2.2+fx[:,None]*.38)*fade[:,None];o=np.tanh(o*1.1);o*=.88/np.abs(o).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype(np.int16).tobytes());w.close()
sh(['-i','v.mp4','-i','a.wav','-map','0:v','-map','1:a','-c:v','libx264','-b:v','5500k','-maxrate','8M','-bufsize','12M','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest','被遺忘者之路_宣傳短片.mp4'])
