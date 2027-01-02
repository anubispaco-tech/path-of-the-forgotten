"""背景音樂：用程式寫譜 → FluidR3_GM 音色（MIT 授權）算成循環音檔 assets/audio/bgm_*.mp3
需要：apt install fluidsynth fluid-soundfont-gm、pip install mido、ffmpeg。用法：python3 tools/compose.py [曲名…]
無縫循環：整段連奏三次，取中間一段（前後各多留 .3 秒），遊戲裡用 loopStart .15、loopEnd .15＋長度"""
import sys,os,subprocess,json,random,re,mido
O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';T='/tmp/mus/';os.makedirs(T,exist_ok=True);os.makedirs(O+'assets/audio',exist_ok=True)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)',s);return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
Q={'':(0,4,7),'m':(0,3,7),'sus':(0,5,7),'dim':(0,3,6),'7':(0,4,7,10),'m7':(0,3,7,10),'add':(0,4,7,14),'madd':(0,3,7,14)}
def ch(s):
    m=re.match(r'([A-G][#b]?)(.*)',s);return p(m[1]+'0')%12,Q[m[2]]
class S:
    def __init__(s,bpm,bars,beats=4):s.b=bpm;s.n=bars;s.bt=beats;s.ev=[];s.cc=[];s.L=bars*beats
    def note(s,c,n,t,d,v):s.ev.append((c,int(n),t,d,int(max(1,min(127,v)))))
    def mel(s,c,txt,v,at=0,oct=0,leg=1.03):   # 'E5:2 D5 C5 | …'，預設一拍，r 休止
        t=at*s.bt
        for w in txt.replace('|',' ').split():
            n,_,d=w.partition(':');d=float(d or 1)
            if n!='r':s.note(c,p(n)+12*oct,t+random.uniform(0,.012),d*leg,v+random.randint(-5,5)+(5 if t%s.bt==0 else 0))
            t+=d
    def pad(s,c,cs,v,lo,at=0,leg=1.02,n=4):   # 聲部接近的和弦長音
        last=None
        for i,q in enumerate(cs):
            r,iv=ch(q);pc=[(r+k)%12 for k in iv];cand=[x for x in range(lo,lo+22) if x%12 in pc]
            if last is None:vo=cand[:n]
            else:vo=sorted({min(cand,key=lambda x:abs(x-l)) for l in last});
            for x in cand:
                if len(vo)>=n:break
                if x not in vo:vo.append(x)
            last=sorted(vo)[:n]
            for x in last:s.note(c,x,(at+i)*s.bt,s.bt*leg,v)
def bass(q,lo=28):r,_=ch(q);return next(x for x in range(lo,lo+12) if x%12==r)
def tones(q,lo,n):
    r,iv=ch(q);return [x for x in range(lo,lo+40) if (x-r)%12 in [k%12 for k in iv]][:n]
def water(f,sec,lv,seed=11):   # 疊上水聲：首尾相接的噪音（浪）＋水滴，長度剛好一個循環
    import numpy as np,wave
    w=wave.open(f);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype(float);w.close();n=int(round(sec*sr));g=np.random.default_rng(seed);out=np.zeros((n,2));fr=np.fft.rfftfreq(n,1/sr);t=np.arange(n)/n
    for k,(a,b,cy,q) in enumerate(((70,420,10,1.),(300,1500,10,.42),(1200,4200,20,.10))):
        for c in(0,1):
            X=np.fft.rfft(g.standard_normal(n));X*=1/(1+(a/np.maximum(fr,1))**4)/(1+(fr/b)**4);y=np.fft.irfft(X,n);y/=y.std();out[:,c]+=y*q*(.35+.65*(.5-.5*np.cos(2*np.pi*(cy*t+.18*c+.12*k)))**2)
    for i in range(int(sec*1.1)):   # 水滴：帶回音
        d=int(.09*sr);tt=np.arange(d)/sr;f0=g.uniform(480,1250);y=np.sin(2*np.pi*f0*(tt+3.2*tt**2))*np.exp(-tt*46)*g.uniform(.25,1);at=g.integers(0,n);pan=g.uniform(.2,.8)
        for e,(dl,ga) in enumerate(((0,1),(.23,.4),(.47,.18))):
            j=(at+int(dl*sr)+np.arange(d))%n;out[j,0]+=y*ga*(1-pan)*1.5;out[j,1]+=y*ga*pan*1.5
    m=np.tile(out,(len(x)//n+2,1))[:len(x)]*lv*x.std();y=np.clip(x+m,-32767,32767).astype('<i2');w=wave.open(f,'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(y.tobytes());w.close()
def render(name,s,prog,vol,gain,rev=(.75,.9),rate=112,amb=0):
    m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.b)));E=[]
    for c,g in prog.items():
        if c!=9 or g:E.append((0,0,mido.Message('program_change',channel=c,program=g)))
        v,pan,rv=vol[c];E+=[(0,1,mido.Message('control_change',channel=c,control=k,value=x)) for k,x in((7,v),(10,pan),(91,rv))]
    for k in range(3):
        for c,n,t,d,v in s.ev:
            a=int((t+k*s.L)*480);E+=[(a,3,mido.Message('note_on',channel=c,note=n,velocity=v)),(a+max(30,int(d*480)),2,mido.Message('note_off',channel=c,note=n,velocity=0))]
    for k in range(3):
        for c,n,t,v in getattr(s,'cc',[]):E.append((int((t+k*s.L)*480),2,mido.Message('control_change',channel=c,control=n,value=max(0,min(127,v)))))
    E.sort(key=lambda e:(e[0],e[1]));l=0
    for a,_,x in E:tr.append(x.copy(time=a-l));l=a
    m.save(T+name+'.mid');sec=s.L*60/s.b
    subprocess.run(['fluidsynth','-ni','-F',T+name+'.wav','-r','44100','-g',str(gain),'-o','synth.reverb.room-size=%s'%rev[0],'-o','synth.reverb.width=%s'%(rev[1]*10),'-o','synth.reverb.level=.7','-o','synth.reverb.damp=.35','/usr/share/sounds/sf2/FluidR3_GM.sf2',T+name+'.mid'],check=True,capture_output=True)
    if amb:water(T+name+'.wav',sec,amb)
    f=f'atrim={sec-.3}:{2*sec+.3},asetpts=PTS-STARTPTS,highpass=f=32,equalizer=f=240:t=q:w=1:g=-2,equalizer=f=5200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=25:release=260,volume=VOLdB,alimiter=limit=.89:level=0'
    if name.startswith('epic'):f=f.replace('equalizer=f=240:t=q:w=1:g=-2','bass=g=-2.2:f=85,equalizer=f=300:t=q:w=1:g=-1.5,equalizer=f=1100:t=q:w=1.2:g=1.5,treble=g=4:f=2800').replace('threshold=-20dB:ratio=2.2:attack=25','threshold=-14dB:ratio=1.6:attack=40')
    r=subprocess.run(['ffmpeg','-hide_banner','-i',T+name+'.wav','-af',f.replace('VOL','0')+',ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+name+'.wav','-af',f.replace('VOL',str(round((-15.5 if name.startswith('epic') else -17)-I,2))),'-c:a','libmp3lame','-b:a',f'{rate}k',O+f'assets/audio/bgm_{name}.mp3'],check=True)
    return round(sec,4)
R=lambda x:x*1
def camp():
    s=S(70,16);C='Am F C G Am F Dm E Am Em F C Dm Am E Am'.split()
    s.pad(0,C,46,50);s.pad(1,C[8:],36,57,at=8,n=3)
    for i,q in enumerate(C):
        t=tones(q,45,7);pat=[0,2,3,4,5,4,3,2]
        for k,x in enumerate(pat):s.note(2,t[x],i*4+k*.5,1.4,52+(8 if k==0 else 0)+random.randint(-5,5))
        s.note(3,bass(q),i*4,3.9,52)
    s.mel(4,'E4:3 D4 | C4:3 A3 | G4:2 E4:2 | D4:4 | E4:2 A4:2 | C5:2 A4 G4 | F4:2 A4:2 | G#4:4',66)
    s.mel(5,'C5:2 E5:2 | B4:3 G4 | A4:2 C5 F5 | E5:4 | F5:2 E5 D5 | C5:2 E5:2 | D5 C5 B4:2 | A4:4',62,at=8)
    for b in(0,8):s.note(6,57,b*4,4,40)
    return render('camp',s,{0:48,1:52,2:46,3:43,4:42,5:73,6:14},{0:(78,58,80),1:(62,74,95),2:(92,40,75),3:(80,64,50),4:(104,72,85),5:(88,52,95),6:(54,90,110)},.5)
def drums(s,b,lv,fill=False):   # 太鼓、定音鼓、鼓組
    for t,v in([(0,112),(1.5,78),(2,98),(3,84),(3.5,72)] if lv>1 else [(0,104),(2.5,72)]):s.note(7,43 if t in(0,2) else 48,b*4+t,.5,v)
    if lv>1:
        for k in range(8):s.note(9,42 if lv>2 else 54,b*4+k*.5,.2,34+(14 if k%2 else 0))
    if lv>2:
        for t in(1,3):s.note(9,38,b*4+t,.3,74)
        for t in(0,.75,2,2.5):s.note(9,36,b*4+t,.3,88)
    if fill:
        for k in range(8):s.note(7,50-k//2*2,b*4+2+k*.25,.25,66+k*7)
def ost(s,c,q,b,pat,lo,v,step=.5,d=.36):
    t=tones(q,lo,5)
    for k,x in enumerate(pat):
        if x is not None:s.note(c,t[x],b*4+k*step,d,v+(14 if k%4==0 else 0)+random.randint(-4,4))
def stage():
    s=S(108,24);C=('Dm Dm Bb C Dm Gm A A '+'Dm F C Gm Bb F A A '+'Bb C Dm Dm Gm Dm A A').split()
    for b,q in enumerate(C):
        ost(s,1,q,b,[0,0,2,0,1,0,2,1],50,58);s.note(3,bass(q),b*4,1.8,78);s.note(3,bass(q),b*4+2,1.8,68);drums(s,b,1 if b<8 else 2,b in(7,15,23))
    s.pad(0,C,54,53);s.pad(2,C[8:],50,60,at=8,n=3)
    s.mel(4,'D4:3 E4 | F4:3 D4 | D4:2 F4:2 | E4:4 | A4:3 G4 | Bb4:2 G4:2 | A4:3 G4 | E4:4',78)
    s.mel(5,'F5:3 E5 | C5:3 A4 | G4:2 C5:2 | Bb4:2 D5:2 | D5:3 F5 | C5:2 A4:2 | C#5:3 D5 | E5:4',72,at=8)
    s.mel(4,'F4:2 D4:2 | G4:2 E4:2 | F4:2 A4:2 | D5:4 | Bb4:3 A4 | A4:2 F4:2 | E4:3 F4 | E4:4',84,at=16);s.mel(5,'F5:2 D5:2 | G5:2 E5:2 | F5:2 A5:2 | A5:4 | G5:3 F5 | F5:2 D5:2 | E5:3 F5 | E5:4',66,at=16)
    for b in(8,16):s.note(9,49,b*4,3,70)
    return render('stage',s,{0:48,1:48,2:52,3:43,4:60,5:48,7:116,9:0},{0:(70,64,75),1:(88,44,45),2:(70,84,95),3:(94,64,40),4:(98,50,80),5:(80,80,80),7:(100,64,60),9:(58,64,50)},.5)
def snow():
    s=S(126,32);C=('Em Em C D Em Em Am B '+'Em G D Am C G B B '+'Am Em C G Am Em B B '+'C D Em Em C D B B').split()
    for b,q in enumerate(C):
        lv=2 if b<16 else 3;ost(s,1,q,b,[0,1,2,1,3,1,2,1],52,58);ost(s,2,q,b,[0,None,None,2,None,None,3,None],64,54,d=.6)
        for t in(0,1.5,3):s.note(3,bass(q),b*4+t,1.2,82-t*4)
        drums(s,b,lv,b%8==7)
    s.pad(0,C[8:],56,55,at=8);s.pad(4,C[16:],62,59,at=16,n=3)
    s.mel(5,'E4:3 F#4 | G4:4 | E4:2 G4:2 | F#4:4 | G4:3 A4 | B4:4 | C5:2 A4:2 | B4:4',74)
    s.mel(6,'B4:3 G4 | D5:4 | A4:2 F#4:2 | E4:4 | G4:2 C5:2 | B4:3 D5 | D#5:4 | F#5:4',74,at=8)
    s.mel(6,'E5:3 C5 | B4:4 | G5:2 E5:2 | D5:4 | C5:2 E5:2 | G5:3 E5 | F#5:4 | D#5:4',80,at=16);s.mel(5,'E4:4 | G4:4 | E4:4 | D4:4 | E4:4 | E4:4 | F#4:4 | B3:4',76,at=16)
    s.mel(6,'G5:2 E5:2 | F#5:2 D5:2 | E5:2 G5:2 | B5:4 | G5:2 E5:2 | A5:2 F#5:2 | F#5:4 | D#5:4',88,at=24);s.mel(5,'E4:2 G4:2 | F#4:2 A4:2 | G4:2 B4:2 | E4:4 | E4:2 G4:2 | F#4:2 A4:2 | B4:4 | F#4:4',86,at=24)
    for b in(0,8,16,24):s.note(9,49,b*4,3,72)
    return render('snow',s,{0:48,1:48,2:46,3:43,4:52,5:60,6:48,7:116,9:0},{0:(72,60,75),1:(88,42,42),2:(70,92,80),3:(94,64,40),4:(82,74,95),5:(96,48,75),6:(92,82,75),7:(100,64,55),9:(66,64,45)},.45)
def boss():
    s=S(144,32);C=('Cm Cm Db Cm Cm Ab G G '+'Cm Eb Bb Fm Ab Eb G G '+'Fm Cm Db Ab Fm Cm G G '+'Ab Bb Cm Cm Ab Bb G G').split()
    for b,q in enumerate(C):
        ost(s,1,q,b,[0,0,1,0,2,0,1,0,3,0,1,0,2,0,1,2],48,60,step=.25,d=.2);drums(s,b,3,b%8 in(3,7))
        for t in(0,.75,1.5,2,2.75,3.5):s.note(3,bass(q,24),b*4+t,.6,88)
        if b%2==0:s.note(8,bass(q,36),b*4,2,98)
        for t in((0,1.5,3) if b<8 or b>=24 else (0,)):
            for x in tones(q,43,3):s.note(4,x,b*4+t,1.1 if t<3 else .8,92)
    s.pad(0,C[8:],62,55,at=8);s.pad(2,C[8:],78,60,at=8,n=4);s.pad(10,C[24:],52,48,at=24,n=4)
    s.mel(5,'C4:3 D4 | Eb4:4 | F4:2 Db4:2 | C4:4 | G4:3 F4 | Eb4:4 | D4:2 F4:2 | G4:4',90)
    s.mel(6,'G4:3 C5 | Bb4:4 | D5:2 F5:2 | C5:4 | Eb5:3 C5 | G4:4 | B4:2 D5:2 | G5:4',88,at=8);s.mel(5,'Eb4:4 | G4:4 | F4:4 | Ab4:4 | Eb4:4 | Eb4:4 | D4:4 | B3:4',84,at=8)
    s.mel(6,'Ab5:3 G5 | Eb5:4 | F5:2 Db5:2 | C5:4 | F5:2 Ab5:2 | G5:3 Eb5 | D5:4 | G5:4',92,at=16);s.mel(5,'F4:2 Ab4:2 | G4:4 | Ab4:4 | Eb4:4 | C4:2 F4:2 | Eb4:4 | G4:4 | D4:4',88,at=16)
    s.mel(6,'C5:2 Eb5:2 | D5:2 F5:2 | Eb5:2 G5:2 | C6:4 | Ab5:2 G5:2 | F5:2 D5:2 | G5:4 | B5:4',98,at=24);s.mel(5,'Eb4:2 Ab4:2 | F4:2 Bb4:2 | G4:2 C5:2 | Eb4:4 | C4:2 Eb4:2 | D4:2 F4:2 | G4:4 | G4:4',98,at=24)
    for b in(0,4,8,12,16,20,24,28):s.note(9,49 if b%8==0 else 57,b*4,3,84)
    return render('boss',s,{0:48,1:48,2:52,3:43,4:61,5:60,6:48,7:116,8:47,9:0,10:19},{0:(70,60,70),1:(92,42,35),2:(96,76,90),3:(96,64,35),4:(84,54,60),5:(98,46,65),6:(94,84,65),7:(104,64,50),8:(96,64,60),9:(78,64,40),10:(50,64,90)},.4,rate=112)
def lava():
    s=S(116,32);C=('Fm Fm Gb Fm Fm Db C C '+'Fm Ab Eb Bbm Db Ab C C '+'Bbm Fm Gb Db Bbm Fm C C '+'Db Eb Fm Fm Db Eb C C').split()
    for b,q in enumerate(C):
        ost(s,1,q,b,[0,None,0,1,0,None,2,1],41,66);drums(s,b,2 if b<8 else 3,b%8==7)
        for t in(0,1.5,2,3.5):s.note(3,bass(q,24),b*4+t,.9,90)
        if b%2==0:s.note(8,bass(q,36),b*4,2,96)
        if b>=8:
            for t in(0,2.5):
                for x in tones(q,41,3):s.note(4,x,b*4+t,1.2,80)
    s.pad(0,C,50,53);s.pad(2,C[8:],64,56,at=8,n=3)
    s.mel(5,'F3:3 G3 | Ab3:4 | Bb3:2 Gb3:2 | F3:4 | C4:3 Bb3 | Ab3:4 | G3:2 Bb3:2 | C4:4',92,oct=0)
    s.mel(6,'C5:3 F5 | Eb5:4 | G5:2 Eb5:2 | Db5:4 | F5:3 Db5 | C5:4 | E5:2 G5:2 | C5:4',80,at=8);s.mel(5,'F4:4 | Eb4:4 | Bb3:4 | Db4:4 | F4:4 | Eb4:4 | E4:4 | C4:4',80,at=8)
    s.mel(6,'Db5:2 F5:2 | C5:3 Ab4 | Bb4:2 Db5:2 | F5:4 | Db5:2 Bb4:2 | C5:4 | E5:4 | G5:4',84,at=16);s.mel(5,'Bb3:2 Db4:2 | F4:4 | Gb4:4 | F4:4 | F4:4 | Ab4:4 | G4:4 | E4:4',88,at=16)
    s.mel(6,'F5:2 Ab5:2 | G5:2 Bb5:2 | Ab5:3 G5 | F5:4 | F5:2 Ab5:2 | Bb5:2 G5:2 | G5:4 | E5:4',90,at=24);s.mel(5,'Ab4:2 F4:2 | Bb4:2 G4:2 | C5:3 Bb4 | Ab4:4 | Ab4:2 Db5:2 | G4:2 Eb5:2 | E4:4 | C5:4',94,at=24)
    for b in(0,8,16,24):s.note(9,49,b*4,3,78)
    return render('lava',s,{0:44,1:48,2:52,3:43,4:57,5:60,6:48,7:116,8:47,9:0},{0:(66,60,75),1:(94,42,42),2:(88,76,90),3:(98,64,38),4:(78,54,60),5:(100,46,68),6:(86,84,68),7:(108,64,55),8:(96,64,60),9:(64,64,40)},.42)
def desert():   # 弗里吉亞調式：手鼓、烏德琴、雙簧管
    s=S(104,32);C=('Dm Dm Eb Dm Dm Cm Eb D '+'Dm Eb Cm Dm Gm Eb Cm D '+'Gm Dm Eb Dm Gm Cm Eb D '+'Bb Eb Cm Dm Bb Eb D D').split()
    for b,q in enumerate(C):
        ost(s,1,q,b,[0,None,2,1,None,2,3,1],50,70);bs=bass(q,26)
        for t,d in((0,1.4),(1.5,.5),(2.5,1.3)):s.note(3,bs,b*4+t,d,88)
        for t,v in((0,104),(1.5,78),(2,60),(2.5,92),(3.5,70)):s.note(7,45 if v>85 else 52,b*4+t,.4,v)
        for k in range(8):s.note(9,54,b*4+k*.5,.2,40+(16 if k in(2,6) else 0))
        for t,n in((.5,63),(1,62),(1.75,63),(3,62),(3.25,63),(3.75,62)):s.note(9,n,b*4+t,.2,62+random.randint(-6,6))
        if b>=16:
            for t in(0,1.5,2.5):s.note(9,36,b*4+t,.3,84)
            s.note(9,39,b*4+2,.3,50)
        if b%2==0:s.note(8,bass(q,38),b*4,2,88)
    s.pad(0,C,46,50);s.pad(2,C[16:],56,55,at=16,n=3)
    s.mel(6,'D5:2 Eb5 F#5 | G5 F#5 Eb5 D5 | Eb5:3 D5 | D5:4 | A5:2 G5 F#5 | G5 F#5 Eb5:2 | Eb5 D5 C5 Eb5 | D5:4',90,at=8)
    s.mel(5,'D4:2 Eb4:2 | F#4:2 G4:2 | A4 G4 F#4 Eb4 | D4:4 | G4:2 A4:2 | Bb4 A4 G4:2 | F#4:2 Eb4:2 | D4:4',84)
    s.mel(6,'Bb5:2 A5 G5 | A5 G5 F#5 A5 | G5:2 Bb5:2 | A5:4 | D6:2 Bb5:2 | C6 Bb5 G5:2 | G5 F#5 Eb5 G5 | F#5:4',92,at=16);s.mel(5,'G4:4 | F4:4 | G4:4 | F4:4 | G4:2 D5:2 | C5:4 | Bb4:4 | A4:4',80,at=16)
    s.mel(6,'D6:3 C6 | Bb5:2 G5:2 | C6 Bb5 G5 Eb5 | D5:4 | F5:2 Bb5:2 | G5:2 Bb5:2 | A5:2 F#5:2 | D5:4',94,at=24);s.mel(5,'Bb4:4 | G4:2 Bb4:2 | Eb4:2 G4:2 | F4:4 | Bb4:4 | Bb4:4 | F#4:4 | A4:4',88,at=24)
    for b in(8,16,24):s.note(9,49,b*4,3,66)
    return render('desert',s,{0:48,1:24,2:52,3:43,5:42,6:68,7:116,8:47,9:0},{0:(68,60,78),1:(104,40,55),2:(82,76,92),3:(94,64,42),5:(92,50,72),6:(98,80,80),7:(98,64,55),8:(84,64,60),9:(80,64,45)},.45)
# ---------- v1.23.0 新增：電子、弦樂、鋼琴 ----------
def arp(s,c,q,b,pat,lo,v,step=.25,d=.2,n=6):   # 十六分音符琶音
    t=tones(q,lo,n)
    for k in range(int(4/step)):
        x=pat[k%len(pat)]
        if x is not None:s.note(c,t[x],b*4+k*step,d,v+(12 if k%4==0 else 0)+random.randint(-3,3))
def ebeat(s,b,lv,fill=False):   # 電子鼓：四拍大鼓、反拍開鈸、二四拍小鼓
    for t in range(4):s.note(9,36,b*4+t,.3,104 if lv else 84)
    if lv>0:
        for t in(1,3):s.note(9,39 if lv<2 else 38,b*4+t,.3,82);
        for t in(.5,1.5,2.5,3.5):s.note(9,46,b*4+t,.3,52)
    if lv>1:
        for k in range(16):
            if k%4!=2:s.note(9,42,b*4+k*.25,.1,36+(14 if k%4==0 else 0)+random.randint(-4,4))
        s.note(9,36,b*4+2.75,.2,74)
    if fill:
        for k in range(8):s.note(9,38,b*4+2+k*.25,.2,50+k*7)
def sbass(s,c,q,b,v,lo=28,off=False):   # 合成貝斯
    r=bass(q,lo)
    for k in range(8):
        if off and k%2==0:continue
        s.note(c,r+(12 if k in(3,6) and not off else 0),b*4+k*.5,.4,v+(8 if k%2==0 else 0))
def camp2():   # 營地二：鋼琴獨奏＋弦樂
    s=S(74,24);C=('Am F C G Am F Dm E '+'F G Em Am F Dm Bb E '+'Am Em F C Dm Am E Am').split()
    for b,q in enumerate(C):
        t=tones(q,45,6);r=bass(q,33)
        for k,x in enumerate((r,t[1],t[2],t[3],t[4],t[3],t[2],t[1])):s.note(0,x,b*4+k*.5,1.6,50+(10 if k==0 else 0)+random.randint(-5,5))
        s.note(3,r,b*4,3.9,50)
    s.pad(1,C[8:],50,52,at=8,n=4);s.pad(2,C[16:],44,60,at=16,n=3)
    s.mel(4,'E5:3 D5 | C5:2 A4:2 | G4:3 E5 | D5:4 | C5:2 E5:2 | F5:3 C5 | D5:2 F5:2 | E5:4',72)
    s.mel(4,'A5:2 G5 F5 | G5:3 D5 | E5:2 G5 B4 | C5:4 | A5:2 C6 A5 | F5:3 D5 | D5:2 F5:2 | E5:2 G#5:2',76,at=8)
    s.mel(5,'C4:4 | D4:4 | B3:4 | A3:2 C4:2 | C4:4 | D4:2 F4:2 | D4:4 | B3:4',70,at=8)
    s.mel(4,'C6:3 B5 | G5:2 E5:2 | A5:2 F5 C5 | E5:4 | D5:2 F5 A5 | C6:2 A5:2 | B5:2 G#5:2 | A5:4',74,at=16);s.mel(5,'E4:4 | G4:4 | F4:2 A4:2 | G4:4 | F4:4 | E4:4 | E4:2 D4:2 | C4:4',76,at=16)
    return render('camp2',s,{0:0,1:48,2:52,3:43,4:0,5:42},{0:(84,54,70),1:(74,70,95),2:(52,64,105),3:(74,60,60),4:(108,68,75),5:(96,48,85)},.5)
def stage2():   # 瘴霧大陸：電子節拍＋弦樂
    s=S(122,32);C=('Em Em C D Em Em C B '+'Em C G D Am C B B '+'C D Em G Am Em C B '+'Em C G D Am Em B Em').split()
    for b,q in enumerate(C):
        ebeat(s,b,0 if b<4 else 1 if b<16 else 2,b%8==7);sbass(s,3,q,b,88,28,b<8)
        arp(s,1,q,b,[0,2,4,2,3,1,4,2] if b%2 else [0,1,2,4,3,2,1,2],52,56 if b<16 else 62)
        if b>=8:ost(s,2,q,b,[0,0,2,1,3,2,1,2],55,66)
        if b>=16:
            for t in(0,1.5,3):
                for x in tones(q,60,3):s.note(4,x,b*4+t,.9,72)
    s.pad(0,C,48,52)
    s.mel(5,'B4:3 G4 | E4:2 G4:2 | E4:2 C5:2 | A4:3 F#4 | G4:3 B4 | E5:2 B4:2 | C5:2 G4:2 | F#4:4',84)
    s.mel(5,'E5:2 B4 E5 | G5:3 E5 | D5:2 B4:2 | F#5:3 A4 | E5:2 C5:2 | G5:2 E5:2 | F#5:3 D#5 | B4:4',92,at=8)
    s.mel(6,'G5:2 E5:2 | A5:2 F#5:2 | B5:3 G5 | D6:4 | C6:2 A5:2 | B5:2 G5:2 | G5:2 E5:2 | F#5:2 D#5:2',88,at=16);s.mel(5,'E4:4 | F#4:4 | G4:2 B4:2 | B4:4 | A4:2 C5:2 | B4:4 | C5:4 | B4:4',84,at=16)
    s.mel(6,'E6:3 B5 | C6:2 G5:2 | B5:2 D6:2 | A5:3 F#5 | C6:2 E6:2 | B5:3 G5 | F#5:2 D#5:2 | E5:4',92,at=24);s.mel(5,'G4:2 B4:2 | E4:2 G4:2 | D5:4 | D5:2 A4:2 | E5:4 | E5:2 B4:2 | D#5:4 | B4:4',90,at=24)
    return render('stage2',s,{0:50,1:81,2:45,3:38,4:0,5:42,6:40,9:25},{0:(56,64,85),1:(42,84,60),2:(82,40,50),3:(92,64,10),4:(74,54,50),5:(98,50,70),6:(88,78,80),9:(92,64,25)},.42)
def dodge():   # 走位生存：純電子、快節奏
    s=S(140,32);C=('Fm Fm Db Eb Fm Fm Db C '+'Fm Ab Eb Bbm Db Ab Eb C '+'Db Eb Fm Ab Db Eb C C '+'Fm Db Ab Eb Fm Db C Fm').split()
    for b,q in enumerate(C):
        ebeat(s,b,1 if b<8 else 2,b%8==7);sbass(s,3,q,b,94,29)
        arp(s,1,q,b,[0,1,2,3,4,3,2,1],53,62);
        if b>=8:arp(s,2,q,b,[0,None,2,None,1,None,3,None,2,None,4,None,3,None,1,None],65,58,.25,.18)
        if b%4==0:s.note(9,49,b*4,2,74)
        if b>=16:
            for t in(0,.75,1.5,2.5,3.25):
                for x in tones(q,60,3):s.note(4,x,b*4+t,.4,76)
    s.pad(0,C,48,53)
    s.mel(5,'F5:1.5 Ab5:1.5 C6 | F5:2 C5:2 | F5:1.5 Ab5:1.5 Db6 | Bb5:2 G5:2 | C6:1.5 Ab5:1.5 F5 | C5:2 F5:2 | Ab5:2 F5:2 | E5:4',76,at=0)
    s.mel(5,'C6:3 Ab5 | C6:2 Eb6:2 | Bb5:3 G5 | Db6:2 Bb5:2 | Ab5:2 Db6:2 | C6:3 Eb5 | G5:2 Bb5:2 | G5:2 E5:2',82,at=8)
    s.mel(5,'F5:2 Ab5:2 | G5:2 Bb5:2 | C6:3 Ab5 | Eb6:4 | Db6:2 Ab5:2 | Bb5:2 Eb6:2 | E5:2 G5:2 | C6:4',86,at=16);s.mel(6,'Ab4:4 | Bb4:4 | C5:4 | C5:2 Eb5:2 | F5:4 | G5:4 | E5:4 | G5:4',80,at=16)
    s.mel(5,'F6:1.5 C6:1.5 Ab5 | F6:2 Db6:2 | Eb6:1.5 C6:1.5 Ab5 | Eb6:2 Bb5:2 | C6:1.5 Ab5:1.5 F5 | Ab5:2 Db6:2 | C6:2 G5:2 | F5:4',88,at=24);s.mel(6,'C5:4 | Db5:4 | C5:4 | Bb4:4 | Ab4:4 | F5:4 | E5:4 | C5:4',84,at=24)
    return render('dodge',s,{0:89,1:81,2:80,3:38,4:62,5:81,6:50,9:25},{0:(70,64,80),1:(50,38,45),2:(34,92,60),3:(100,64,5),4:(54,64,45),5:(60,64,65),6:(76,60,80),9:(100,64,20)},.4)
def boss2():   # 首領二：電吉他＋弦樂快奏
    s=S(152,32);C=('Dm Dm Bb C Dm Dm Bb A '+'Dm F C Gm Bb F A A '+'Gm Dm Bb F Gm Dm A A '+'Bb C Dm F Bb C A Dm').split()
    for b,q in enumerate(C):
        r=bass(q,38)
        for k in range(8):
            v=96 if k in(0,3,6) else 74;L=.42 if k in(0,3,6) else .22
            s.note(1,r,b*4+k*.5,L,v);s.note(1,r+7,b*4+k*.5,L,v-8)
            s.note(3,r-12,b*4+k*.5,.42,92)
        ost(s,2,q,b,[0,2,1,2,3,2,1,2],62,70)
        for t in(0,.5,1.5,2,2.5,3.5) if b%2 else (0,.75,2,2.75):s.note(9,36,b*4+t,.2,98)
        for t in(1,3):s.note(9,38,b*4+t,.2,96)
        for k in range(8):s.note(9,42 if b<16 else 51,b*4+k*.5,.2,54+(12 if k%2==0 else 0))
        if b%4==0:s.note(9,49,b*4,2,90)
        if b%8==7:
            for k in range(8):s.note(9,(50,50,48,48,47,47,43,43)[k],b*4+2+k*.25,.2,84+k*3)
    s.pad(0,C,52,52);s.pad(4,C[16:],60,57,at=16,n=3)
    s.mel(5,'D5:1.5 F5:1.5 A5 | D5:4 | F5:2 D5:2 | E5:2 G5:2 | A5:1.5 F5:1.5 D5 | A4:4 | Bb4:2 D5:2 | C#5:4',86)
    s.mel(5,'F5:2 A5:2 | C6:3 A5 | G5:2 E5:2 | D5:2 Bb5:2 | F5:2 D5:2 | A5:2 C6:2 | C#6:2 A5:2 | E5:4',92,at=8)
    s.mel(5,'D6:3 Bb5 | A5:2 F5:2 | D6:2 Bb5:2 | C6:4 | Bb5:2 D6:2 | A5:2 D6:2 | E6:2 C#6:2 | A5:4',96,at=16);s.mel(6,'Bb4:4 | A4:4 | F4:2 Bb4:2 | A4:4 | G4:2 Bb4:2 | F4:2 A4:2 | A4:4 | C#5:4',92,at=16)
    s.mel(5,'F6:2 D6:2 | E6:2 C6:2 | F6:3 D6 | C6:2 A5:2 | D6:2 F6:2 | E6:2 G5:2 | A5:2 C#6:2 | D6:4',98,at=24);s.mel(6,'D5:4 | E5:4 | F5:2 A4:2 | A4:4 | F5:4 | G5:4 | E5:4 | F5:4',92,at=24)
    return render('boss2',s,{0:48,1:30,2:45,3:34,4:52,5:40,6:60,9:16},{0:(58,64,80),1:(54,40,35),2:(84,86,45),3:(94,64,10),4:(66,64,95),5:(96,54,65),6:(88,76,65),9:(98,64,30)},.38)
def final():   # 王之試煉：鋼琴＋合唱＋管弦＋電子低音
    s=S(132,32);C=('Cm Cm Ab G Cm Cm Fm G '+'Cm Eb Bb Fm Ab Eb G G '+'Fm Cm Ab Eb Fm Cm G G '+'Ab Bb Cm Eb Ab Bb G Cm').split()
    for b,q in enumerate(C):
        arp(s,0,q,b,[0,2,4,3,2,4,1,2],48,62+(8 if b>=16 else 0),.25,.3);r=bass(q,36)
        for t in(0,1.5,3):s.note(10,r,b*4+t,1.4,80);s.note(10,r-12,b*4+t,1.4,80)
        drums(s,b,1 if b<8 else 2 if b<16 else 3,b%8==7)
        if b>=8:sbass(s,3,q,b,84,28)
        if b>=16:ost(s,2,q,b,[0,1,2,3,2,1,2,3],60,72)
        if b%2==0:s.note(8,bass(q,36),b*4,2,96)
        if b%8==0:s.note(9,49,b*4,3,92)
    s.pad(1,C,54,53);s.pad(4,C[4:],66,55,at=4,n=4)
    s.mel(5,'C5:4 | Eb5:3 C5 | C5:2 Eb5:2 | D5:4 | G5:3 Eb5 | C5:4 | Ab4:2 C5:2 | B4:4',84)
    s.mel(6,'G4:2 C5:2 | Eb5:3 Bb4 | D5:2 F5:2 | C5:3 Ab4 | C5:2 Eb5:2 | G5:4 | D5:2 G5:2 | B4:4',92,at=8);s.mel(5,'Eb5:4 | G5:4 | F5:2 D5:2 | Ab5:4 | Eb5:2 C5:2 | Bb5:4 | B5:4 | G5:4',84,at=8)
    s.mel(5,'C6:2 Ab5:2 | G5:2 Eb5:2 | C6:2 Eb6:2 | Bb5:3 G5 | Ab5:2 C6:2 | Eb6:3 C6 | D6:2 B5:2 | G5:4',94,at=16);s.mel(6,'F4:2 Ab4:2 | G4:4 | Ab4:2 C5:2 | Bb4:4 | C5:2 F5:2 | Eb5:4 | D5:4 | B4:2 D5:2',94,at=16)
    s.mel(5,'Eb6:3 C6 | D6:2 F6:2 | Eb6:2 G5:2 | Bb5:2 Eb6:2 | C6:2 Eb6:2 | F6:3 D6 | D6:2 B5:2 | C6:4',98,at=24);s.mel(6,'Ab4:2 C5:2 | Bb4:2 D5:2 | C5:2 Eb5:2 | G5:4 | Eb5:2 C5:2 | D5:2 F5:2 | G5:4 | Eb5:4',98,at=24)
    return render('final',s,{0:1,1:48,2:45,3:38,4:52,5:48,6:60,7:116,8:47,9:0,10:0},{0:(80,48,60),1:(66,72,90),2:(78,82,50),3:(78,64,10),4:(100,64,100),5:(92,52,75),6:(94,78,70),7:(98,64,55),8:(94,64,60),9:(72,64,45),10:(84,56,50)},.36)
def tower():   # 骨塔、競技場：鋼琴動機＋合成氛圍
    s=S(100,24);C=('Bm Bm G G Em Em F# F# '+'Bm G D A Em G F# F# '+'G A Bm D Em Bm F# Bm').split()
    for b,q in enumerate(C):
        t=tones(q,59,5)
        for k,x in((0,0),(.75,2),(1.5,3),(2.25,2),(3,4),(3.5,1)):s.note(0,t[x],b*4+k,1,64+(10 if k==0 else 0)+random.randint(-4,4))
        s.note(3,bass(q,28),b*4,2.4,86);s.note(3,bass(q,28),b*4+2.5,1.2,78)
        if b>=4:
            for u in(0,2.5):s.note(9,36,b*4+u,.3,88)
            s.note(9,39,b*4+2,.3,62)
            for k in range(8):s.note(9,42,b*4+k*.5,.1,36+(12 if k%2 else 0))
        if b>=8:arp(s,2,q,b,[0,2,1,3,2,4,3,1],59,42)
        if b>=16:ost(s,4,q,b,[0,2,1,2,3,2,1,2],50,64)
    s.pad(1,C,56,50);s.pad(6,C[8:],48,54,at=8,n=3)
    s.mel(5,'F#4:4 | B4:3 D5 | D5:4 | B4:4 | G4:2 B4:2 | E5:4 | C#5:4 | A#4:4',74)
    s.mel(5,'D5:3 B4 | B4:2 D5:2 | F#5:4 | E5:2 C#5:2 | B4:2 E5:2 | D5:2 G5:2 | F#5:3 C#5 | A#4:4',84,at=8)
    s.mel(5,'G5:2 D5:2 | A5:2 E5:2 | F#5:3 D5 | A5:4 | G5:2 E5:2 | F#5:2 B5:2 | A#5:2 F#5:2 | B5:4',90,at=16)
    return render('tower',s,{0:0,1:89,2:88,3:38,4:45,5:40,6:48,9:25},{0:(98,60,75),1:(82,64,85),2:(46,88,80),3:(88,64,10),4:(72,38,50),5:(90,72,85),6:(60,56,90),9:(80,64,35)},.46)
def check(n):   # 每小節第一拍與長音必須是和弦內音，抓寫錯的音
    import inspect;src=inspect.getsource(globals()[n]);C=re.search(r"C=\((.*?)\)\.split",src,re.S);C=''.join(re.findall(r"'([^']*)'",C[1])).split();bad=[]
    for m in re.finditer(r"s\.mel\((\d+),'([^']*)',\d+(?:,at=(\d+))?",src):
        t=int(m[3] or 0)*4;t0=t
        for w in m[2].replace('|',' ').split():
            a,_,d=w.partition(':');d=float(d or 1);b=int(t//4);r,iv=ch(C[b%len(C)])
            if (t%4==0 or d>=2) and p(a)%12 not in [(r+k)%12 for k in iv]:bad.append((b+1,C[b],a))
            t+=d
        if (t-t0)%16:bad.append(('len',m[1],t-t0))
    return bad
# ---------- v1.24.0 史詩首領曲：大編制管弦、合唱、管風琴、太鼓群 ----------
def swell(s,c,b0,b1,v0,v1):   # 表情控制（CC11）漸強漸弱
    n=max(2,int((b1-b0)*8))
    for i in range(n+1):s.cc.append((c,11,(b0+(b1-b0)*i/n)*4,int(v0+(v1-v0)*i/n)))
def dyn(s,L):   # 已寫好的節奏與低音照段落調整力度
    def k(t):return [g for b,g in L if b*4<=t+.01][-1]
    s.ev=[(c,n,t,d,int(max(1,min(127,v*k(t))))) for c,n,t,d,v in s.ev]
def taiko(s,b,lv,fill=False):   # 太鼓群＋定音鼓感的低音撞擊
    P={0:[(0,120)],1:[(0,120),(1.5,84),(2,104),(3.5,80)],2:[(0,124),(.75,80),(1.5,96),(2,112),(2.75,84),(3,96),(3.5,88)],3:[(0,127),(.5,78),(.75,84),(1.5,100),(2,118),(2.5,84),(2.75,88),(3,104),(3.25,84),(3.5,96)]}[lv]
    for t,v in P:
        s.note(7,41 if t in(0,2) else 48,b*4+t,.6,v);
        if v>100:s.note(7,36,b*4+t,.8,v);s.note(9,36,b*4+t,.4,v-8);s.note(9,35,b*4+t,.5,v-20)
    if lv>1:
        s.note(9,38,b*4+2,.3,84)
        for k in range(8):s.note(9,37 if lv<3 else 40,b*4+k*.5,.1,26+(12 if k%2 else 0))
    if fill:   # 滾奏推到下一段
        for k in range(16):s.note(7,(48,47,45,43)[k//4],b*4+k*.25,.25,58+k*4);s.note(9,38,b*4+k*.25,.12,40+k*5)
        s.note(9,55,b*4+3,1,90)
def low(s,b,q,v=100):   # 低音銅管＋低音提琴＋大號踏步
    r=bass(q,26)
    for c in(3,10):s.note(c,r+(12 if c==10 else 0),b*4,1.9,v);s.note(c,r+(12 if c==10 else 0),b*4+2,1.9,v-8)
def stab(s,c,q,b,ts,lo,v,d=.35,n=4):
    for t in ts:
        for x in tones(q,lo,n):s.note(c,x,b*4+t,d,v)
def crash(s,b,v=108):s.note(9,49,b*4,4,v);s.note(9,57,b*4,4,v-10);s.note(8,bass(s.C[b],36),b*4,3,118);s.note(7,36,b*4,1,127)
EV={0:(80,46,95),1:(98,40,60),2:(92,88,60),3:(72,64,45),4:(116,64,110),5:(114,52,85),6:(106,80,85),7:(92,64,75),8:(88,64,75),9:(84,64,60),10:(80,60,60)}
def epic1():   # 首領一：D 小調，半拍行進，法國號主題
    s=S(92,32);s.C=C=('Dm Bb F C Gm Dm Bb A '+'Dm Bb F C Gm Bb C A '+'Bb C Dm F Gm Dm A A '+'Dm F C Gm Bb Dm A A').split()
    for b,q in enumerate(C):
        lv=1 if b<8 else 2 if b<16 else 3;taiko(s,b,lv,b%8==7);low(s,b,q,92+lv*6)
        arp(s,1,q,b,[0,0,2,0,1,0,2,0,3,0,2,0,1,2,1,0],50,60+lv*5,.25,.18)
        if b>=8:arp(s,2,q,b,[3,2,1,2,4,2,1,2],62,48+lv*6,.25,.18)
        if b>=16:stab(s,11,q,b,(0,.75,1.5,3) if b%2 else (0,1.5,2.5),58,92)
        if b in(0,8,16,24):crash(s,b)
        elif b%4==0:s.note(9,49,b*4,3,82);s.note(8,bass(q,36),b*4,2,100)
        if b>=24 and b%2==0:s.note(12,bass(q,60),b*4,6,92)
    dyn(s,[(0,.66),(4,.72),(8,.84),(16,.94),(24,1.06)])
    s.pad(0,C,66,50,n=5);s.pad(4,C[4:],78,55,at=4,n=5);s.pad(13,C[16:],70,48,at=16,n=5)
    s.mel(5,'D4:3 E4 | F4:2 D4:2 | A4:3 G4 | E4:4 | D4:2 G4:2 | F4:3 A4 | Bb4:2 D5:2 | C#5:4',104)
    s.mel(5,'A4:3 D5 | F5:2 D5:2 | C5:3 A4 | G4:2 C5:2 | Bb4:2 D5:2 | F5:3 D5 | E5:2 G5:2 | E5:4',104,at=8);s.mel(6,'D5:4 | F5:4 | A5:4 | G5:4 | G5:2 Bb5:2 | F5:4 | G5:4 | A5:4',88,at=8)
    for c,o,v in((5,0,110),(6,1,100)):s.mel(c,'D4:2 F4:2 | E4:2 G4:2 | A4:3 F4 | C5:4 | Bb4:2 D5:2 | A4:2 D5:2 | C#5:3 E5 | A4:4',v,at=16,oct=o)
    for c,o,v in((5,0,112),(6,1,106),(14,1,84)):s.mel(c,'D5:3 A4 | C5:2 F5:2 | E5:3 C5 | D5:2 Bb4:2 | F5:2 D5:2 | A4:2 F5:2 | E5:3 C#5 | E5:4',v,at=24,oct=o if c!=5 else 0)
    s.mel(0,'A4:4 | A4:4 | G4:4 | G4:4 | D5:4 | D5:4 | C#5:4 | A4:4',84,at=24)
    for a,z in((0,8),(8,16),(16,24)):swell(s,0,a,z,78,118);swell(s,4,a,z,82,122)
    swell(s,0,24,32,120,127);swell(s,4,24,32,122,127)
    return render('epic1',s,{0:48,1:45,2:48,3:43,4:52,5:60,6:56,7:116,8:47,9:48,10:58,11:61,12:14,13:19,14:48},{**EV,11:(84,72,65),12:(82,58,105),13:(58,64,95),14:(92,40,80)},.34,(.88,.95))
def epic2():   # 首領二：C 小調，快速弦樂＋電吉他＋銅管
    s=S(144,40);s.C=C=('Cm Cm Ab Bb Cm Cm Fm G '+'Cm Ab Eb Bb Fm Cm G G '+'Ab Bb Cm Eb Fm Ab G G '+'Fm Cm Bb Eb Ab Fm G G '+'Cm Eb Ab Bb Fm Ab G G').split()
    for b,q in enumerate(C):
        lv=1 if b<8 else 2 if b<24 else 3
        if 24<=b<28:lv=0
        taiko(s,b,lv,b%8==7);low(s,b,q,96);r=bass(q,36)
        arp(s,1,q,b,[0,2,1,2,3,2,1,2],55,66+lv*5,.25,.16)
        if b>=16 and lv:arp(s,2,q,b,[4,3,2,3,1,2,3,2],67,62,.25,.16)
        if b>=8 and lv:
            for t,d in((0,.7),(.75,.7),(1.5,.4),(2,.7),(2.75,.7),(3.5,.4)):
                for k in(0,7,12):s.note(12,r+k,b*4+t,d,88)
            for t in(1,3):s.note(9,40,b*4+t,.2,96)
        if b>=16 and lv:stab(s,11,q,b,(0,.75,1.5,2.5,3.25),58,94,.28)
        if b in(0,8,16,28,32):crash(s,b)
        elif b%4==0:s.note(9,49,b*4,3,84);s.note(8,r,b*4,2,104)
    dyn(s,[(0,.68),(8,.84),(16,.95),(24,.72),(28,.86),(32,1.08)])
    s.pad(0,C,66,50,n=5);s.pad(4,C[8:],80,55,at=8,n=5);s.pad(13,C[24:],72,48,at=24,n=5)
    s.mel(5,'C4:2 Eb4:2 | G4:4 | Ab4:2 Eb4:2 | F4:4 | G4:2 C5:2 | Eb5:4 | C5:2 Ab4:2 | B4:4',104)
    for c,o in((5,0),(6,1)):s.mel(c,'C5:3 G4 | Ab4:2 C5:2 | Bb4:3 G4 | F4:2 Bb4:2 | Ab4:2 C5:2 | Eb5:3 C5 | D5:2 G4:2 | B4:4',104-o*6,at=8,oct=o)
    for c,o in((5,0),(6,1),(14,1)):s.mel(c,'C5:2 Eb5:2 | D5:2 F5:2 | Eb5:3 C5 | G5:4 | F5:2 C5:2 | Eb5:2 Ab4:2 | D5:2 B4:2 | G4:4',108-o*6,at=16,oct=o if c!=5 else 0)
    s.mel(4,'C5:4 | Eb5:4 | F5:4 | G5:4 | Ab5:4 | C5:2 F5:2 | D5:4 | B4:4',104,at=24);s.mel(5,'Ab4:4 | G4:4 | F4:4 | Bb4:4 | C5:2 Eb5:2 | F5:4 | D5:4 | G5:4',104,at=24)
    for c,o in((5,0),(6,1),(14,1)):s.mel(c,'Eb5:3 C5 | Bb4:2 Eb5:2 | Eb5:2 C5:2 | D5:2 F5:2 | F5:3 Ab4 | C5:2 Eb5:2 | D5:3 G5 | G5:4',112-o*6,at=32,oct=o if c!=5 else 0)
    swell(s,0,0,8,80,118);swell(s,4,8,24,86,122);swell(s,4,24,32,92,127);swell(s,0,24,40,92,127);swell(s,13,24,32,70,120)
    return render('epic2',s,{0:48,1:45,2:48,3:43,4:52,5:60,6:56,7:116,8:47,9:48,10:58,11:61,12:30,13:19,14:48},{**EV,11:(86,72,60),12:(50,48,40),13:(58,64,95),14:(92,40,80)},.33,(.85,.95))
def epicf():   # 最終王：管風琴與合唱起頭 → 行軍 → 鋼琴與獨唱 → 全編制高潮
    s=S(104,48);s.C=C=('Em Em C B Em Am C B '+'Em G D Am C G B B '+'C D Em G Am Em B B '+'Em C G D Am Em C B '+'C D Em Em Am C B B '+'Em G D C Am C B B').split()
    for b,q in enumerate(C):
        sec=b//8;r=bass(q,36)
        if sec==0:   # 鐘聲與管風琴
            if b%2==0:s.note(12,bass(q,59),b*4,7,104);s.note(7,36,b*4,1,120);s.note(9,35,b*4,1,96)
            s.note(3,r-12,b*4,3.9,84);s.note(10,r,b*4,3.9,70)
            if b>=4:arp(s,1,q,b,[0,None,2,None,1,None,2,None],52,58,.25,.18)
            if b==7:taiko(s,b,0,True)
            continue
        if sec==3:   # 靜下來：鋼琴與合唱
            for k,x in enumerate((0,2,3,4,3,2,4,3)):s.note(15,tones(q,52,6)[x],b*4+k*.5,1.5,74)
            s.note(3,r-12,b*4,3.9,78)
            if b>=28:taiko(s,b,0 if b<30 else 1,b==31);arp(s,1,q,b,[0,2,1,2],52,56+(b-28)*8,.25,.18)
            continue
        lv={1:2,2:2,4:3,5:3}[sec];taiko(s,b,lv,b%8==7);low(s,b,q,96+lv*4)
        arp(s,1,q,b,[0,2,1,2,3,2,1,2],52,64+lv*6,.25,.17)
        if sec>1:arp(s,2,q,b,[4,3,2,3,1,2,3,2],64,56+lv*5,.25,.17);stab(s,11,q,b,(0,.75,1.5,3) if b%2 else (0,1.5,2.5),59,94)
        if sec>3:
            for t in(1,3):s.note(9,40,b*4+t,.2,92)
            if b%2==0:s.note(12,bass(q,59),b*4,6,98)
        if b%8==0:crash(s,b,114)
        elif b%4==0:s.note(9,49,b*4,3,88);s.note(8,r,b*4,2,106)
    dyn(s,[(0,.9),(8,.76),(16,.9),(24,.85),(32,1.02),(40,1.1)])
    s.pad(13,C[:8],86,40,n=6);s.pad(4,C,82,52,n=5);s.pad(0,C[8:24],66,50,at=8,n=5);s.pad(0,C[28:],72,50,at=28,n=5);s.pad(13,C[32:],78,45,at=32,n=6)
    s.mel(4,'B4:4 | E5:4 | G4:2 C5:2 | B4:4 | E5:2 G5:2 | E5:4 | C5:2 E5:2 | D#5:4',100)
    for c,o in((5,0),(6,1)):s.mel(c,'E4:3 G4 | B4:2 D5:2 | A4:3 F#4 | E4:2 A4:2 | G4:2 C5:2 | B4:3 D5 | B4:2 F#4:2 | D#5:4',108-o*14,at=8,oct=o)
    for c,o in((5,0),(6,1),(14,1)):s.mel(c,'E5:3 C5 | D5:2 F#5:2 | G5:3 E5 | D5:4 | C5:2 E5:2 | G5:2 E5:2 | D#5:2 F#5:2 | B4:4',108-o*8,at=16,oct=o if c!=5 else 0)
    s.mel(15,'E6:3 B5 | G5:2 C6:2 | D6:3 B5 | A5:4 | C6:2 E6:2 | B5:3 G5 | G5:2 E5:2 | F#5:4',84,at=24);s.mel(4,'E5:4 | E5:4 | D5:4 | F#5:4 | E5:4 | G5:4 | E5:4 | D#5:4',98,at=24)
    for c,o in((5,0),(6,1),(14,1)):s.mel(c,'G5:3 E5 | F#5:2 A5:2 | G5:2 B5:2 | E5:4 | E5:2 A5:2 | G5:2 C5:2 | F#5:3 D#5 | F#5:4',112-o*10,at=32,oct=0)
    s.mel(4,'E5:4 | A5:4 | B5:4 | G5:4 | A5:4 | G5:4 | F#5:4 | D#5:4',112,at=32)
    for c,o in((5,0),(6,0),(14,1)):s.mel(c,'E5:2 G5:2 | B5:3 G5 | A5:2 F#5:2 | G5:4 | A5:2 E5:2 | G5:2 E5:2 | F#5:2 B5:2 | B5:4',114,at=40,oct=o)
    s.mel(4,'B5:4 | B5:4 | A5:4 | G5:4 | A5:4 | G5:4 | F#5:4 | F#5:4',118,at=40)
    swell(s,4,0,8,76,124);swell(s,13,0,8,80,120);swell(s,0,8,24,86,122);swell(s,4,8,24,92,124);swell(s,4,24,32,80,124);swell(s,0,28,32,70,122);swell(s,4,32,48,118,127);swell(s,0,32,48,118,127)
    return render('epicf',s,{0:48,1:45,2:48,3:43,4:52,5:60,6:56,7:116,8:47,9:48,10:58,11:61,12:14,13:19,14:48,15:0},{**EV,11:(86,72,65),12:(92,58,110),13:(66,64,100),14:(94,40,80),15:(104,64,85)},.32,(.92,.98))
def drown():   # 第十一章 沉沒的聖堂：低沉合唱、水聲、鐘聲，慢板行進（v1.49.0）
    s=S(72,24);s.C=C=('Gm Gm Eb D Gm Cm Eb D '+'Gm Bb F Gm Eb Cm D D '+'Eb F Gm Bb Cm Gm D D').split()
    for b,q in enumerate(C):
        sec=b//8;r=bass(q,31)
        s.note(3,r,b*4,3.9,86);s.note(10,r+12 if sec else r,b*4,3.9,60+sec*10)
        if b%2==0:s.note(12,bass(q,55),b*4,7,104);s.note(12,bass(q,43),b*4,7,84)   # 沉在水底的鐘
        if b%8==5:s.note(12,tones(q,62,3)[1],b*4+2,5,70)
        # 太鼓：心跳一樣的重低音，後段才變密
        for t,v in(((0,112),(.75,70),(2.5,84)),((0,116),(.75,76),(2,92),(2.75,72),(3.5,80)),((0,122),(.75,84),(1.5,78),(2,108),(2.75,84),(3.25,76),(3.5,92)))[sec]:s.note(7,36 if v>90 else 41,b*4+t,.9,v)
        if b%4==3:
            for k in range(4):s.note(8,r+12,b*4+3+k*.25,.24,60+k*12)
        if b%8==0:s.note(9,49,b*4,4,70+sec*12);s.note(9,35,b*4,2,110)
        # 豎琴水滴
        ta=tones(q,67,5);
        for k,x in enumerate((0,None,3,None,1,4,None,2)):
            if x is not None and (sec or k%4==0):s.note(2,ta[x],b*4+k*.5,1.6,58+random.randint(-6,6))
        if sec:arp(s,1,q,b,[0,None,2,1,None,2,3,1] if sec==1 else [0,2,1,2,3,2,1,2],43,54+sec*7,.25,.2)
    s.pad(4,C,74,43,n=4);s.pad(13,C[8:],58,55,at=8,n=4);s.pad(0,C[8:],56,50,at=8,n=4)
    s.mel(5,'G3:3 Bb3 | D4:4 | Eb4:2 Bb3:2 | A3:3 F#3 | Bb3:3 G3 | C4:2 Eb4:2 | G4:2 Eb4:2 | D4:4',92)
    s.mel(5,'D4:3 G4 | F4:2 D4:2 | C4:2 A3:2 | Bb3:4 | Eb4:3 G4 | G4:2 Eb4:2 | D4:2 F#4:2 | A4:4',98,at=8)
    for c,o in((4,0),(6,0)):s.mel(c,'G4:3 Bb4 | A4:2 C5:2 | D5:3 Bb4 | F4:4 | Eb5:2 C5:2 | D5:3 G4 | A4:2 F#4:2 | D4:4',104,at=16,oct=o)
    s.mel(5,'Eb4:4 | F4:4 | G4:2 D4:2 | D4:4 | G4:4 | Bb4:4 | F#4:4 | A4:4',92,at=16)
    dyn(s,[(0,.66),(8,.86),(16,1.06)]);swell(s,4,0,4,64,104);swell(s,4,4,8,104,84);swell(s,4,8,16,84,112);swell(s,4,16,22,108,127);swell(s,4,22,24,127,70);swell(s,0,8,24,70,118);swell(s,13,8,24,64,112)
    return render('drown',s,{0:48,1:45,2:46,3:43,4:52,5:42,6:60,7:116,8:47,9:48,10:58,12:14,13:53},{0:(64,58,85),1:(58,84,60),2:(66,38,95),3:(98,64,40),4:(112,64,100),5:(100,52,80),6:(78,78,85),7:(112,64,60),8:(76,64,70),9:(76,64,80),10:(62,70,60),12:(92,60,115),13:(74,64,110)},.4,(.95,.99),amb=.22)
def temple():   # 第十三章 金紋神殿：管風琴與合唱，鋼片琴的十六分音符像金線流過，中段轉亮（v1.58.2）
    s=S(88,32);s.C=C=('Dm Bb F C Dm Gm A A '+'Dm F C Gm Bb F A A '+'F C Dm Bb F C Gm A '+'Bb C Dm F Gm Bb A A').split()
    for b,q in enumerate(C):
        sec=b//8;r=bass(q,31)
        s.note(3,r,b*4,3.9,84+sec*5);s.note(1,r+12,b*4,3.95,66+sec*4)
        if b%4==0:s.note(12,bass(q,55),b*4,7,98)
        if b%8==7:s.note(12,tones(q,64,2)[1],b*4+2,5,80)
        # 金線：鋼片琴＋豎琴，往上流再落下
        ta=tones(q,72,6);pt=[0,1,2,3,4,5,4,3,2,3,4,5,4,2,1,None] if b%2==0 else [5,4,3,2,1,2,3,4,5,4,3,2,1,None,2,None]
        for k,x in enumerate(pt):
            if x is None or (sec==0 and k%2):continue
            s.note(6,ta[x],b*4+k*.25,.5,(66,64,72,76)[sec]+(8 if k%4==0 else 0)+random.randint(-4,4))
            if k%2==0:s.note(2,ta[x]-12,b*4+k*.25,1.2,(62,62,68,70)[sec]+random.randint(-4,4))
        # 鼓：行進，越後面越密
        for t,v in(((0,108),(2.5,78)),((0,114),(1.5,76),(2,94),(3.5,80)),((0,118),(1.5,84),(2,104),(3,76),(3.5,86)),((0,122),(.75,84),(1.5,84),(2,110),(2.75,80),(3.5,94)))[sec]:s.note(7,36 if v>92 else 41,b*4+t,.9,v)
        if sec:s.note(9,49 if b%8==0 else 51,b*4,2,74 if b%8==0 else 40)
        if b%8==7:
            for k in range(8):s.note(8,r+12,b*4+2+k*.25,.24,56+k*8)
        if sec:arp(s,0,q,b,[0,None,1,0,2,None,1,None] if sec==1 else [0,1,2,1,3,2,1,2],50,58+sec*6,.5,.42)
    s.pad(4,C,72,48,n=4);s.pad(1,C,60,55,n=3);s.pad(10,C[8:],62,55,at=8,n=3)
    s.mel(5,'D4:3 F4 | F4:2 D4:2 | C4:3 A3 | G3:4 | A3:3 D4 | D4:2 Bb3:2 | C#4:2 E4:2 | A3:4',92)
    s.mel(5,'F4:3 D4 | C4:2 F4:2 | E4:3 G4 | D4:4 | F4:3 Bb4 | A4:2 F4:2 | E4:2 C#4:2 | A4:4',100,at=8)
    for c,o in((13,0),(5,-1)):s.mel(c,'A4:3 C5 | G4:2 C5:2 | D5:3 F5 | D5:4 | C5:3 F5 | E5:2 C5:2 | D5:2 Bb4:2 | C#5:4',102,at=16,oct=o)
    for c,o in((13,0),(5,-1),(10,0)):s.mel(c,'F5:3 D5 | E5:2 G5:2 | F5:3 D5 | C5:4 | D5:2 G5:2 | F5:3 D5 | E5:2 C#5:2 | A4:4',106,at=24,oct=o)
    dyn(s,[(0,.68),(8,.86),(16,.98),(24,1.08)]);swell(s,4,0,8,66,92);swell(s,4,8,16,80,106);swell(s,4,16,30,100,127);swell(s,4,30,32,127,66);swell(s,13,16,30,84,122);swell(s,13,30,32,122,70);swell(s,1,0,8,70,88);swell(s,1,8,30,88,116);swell(s,1,30,32,116,70)
    return render('temple',s,{0:48,1:19,2:46,3:43,4:52,5:60,6:8,7:116,8:47,9:48,10:61,12:14,13:53},{0:(66,40,80),1:(52,64,95),2:(72,86,80),3:(92,64,40),4:(106,64,105),5:(88,50,85),6:(78,78,95),7:(106,64,60),8:(74,64,70),9:(66,64,80),10:(56,80,80),12:(84,60,110),13:(84,64,110)},.4,(.92,.98))
def rift():   # 第十四章 虛空祭壇：低音弦樂與人聲墊底，玻璃音色忽遠忽近，E 弗里吉亞，鼓像很慢的心跳（v1.59.0）
    s=S(76,32);s.C=C=('Em F Em F Am Bb F B '+'Em F Dm Em C F Am B '+'Am F C G Dm Bb F B '+'Em C F Dm Am Bb F B').split()
    for b,q in enumerate(C):
        sec=b//8;r=bass(q,28)
        s.note(3,r,b*4,3.95,88+sec*4);s.note(1,r+12,b*4,3.95,64+sec*5)
        if sec:s.note(1,r+19 if b%2 else r+24,b*4+2,1.9,52+sec*5)
        # 玻璃：稀疏、不對稱，像有東西在眨眼
        ta=tones(q,71,6);pt=[0,None,None,3,None,1,None,None,4,None,None,2,None,None,None,None] if b%2==0 else [None,None,5,None,None,None,3,None,None,1,None,None,2,None,4,None]
        if sec>1:pt=[0,None,2,3,None,1,None,4,5,None,3,2,None,1,None,2]
        for k,x in enumerate(pt):
            if x is None:continue
            s.note(6,ta[x],b*4+k*.25,1.1,(58,62,68,72)[sec]+random.randint(-5,4))
            if sec and k%3==0:s.note(2,ta[x]-12,b*4+k*.25,1.4,(0,54,62,66)[sec]+random.randint(-4,4))
        # 心跳
        for t,v in(((0,112),(.5,82)),((0,114),(.5,84),(2.5,70)),((0,118),(.5,88),(2,98),(3.25,76)),((0,122),(.5,92),(1.5,80),(2,110),(2.5,86),(3.5,94)))[sec]:s.note(7,36 if v>92 else 41,b*4+t,1.1,v)
        if sec>1:s.note(9,49 if b%8==0 else 51,b*4,2,72 if b%8==0 else 36)
        if b%8==7:
            s.note(12,bass(q,54),b*4,6,90)
            for k in range(8):s.note(8,r+12,b*4+2+k*.25,.24,50+k*8)
        if sec>1:arp(s,0,q,b,[0,None,2,0,None,1,0,None] if sec==2 else [0,2,1,0,3,1,2,0],47,58+sec*6,.5,.4)
    s.pad(4,C,67,44,n=4);s.pad(1,C,57,52,n=3);s.pad(10,C[16:],60,58,at=16,n=3)
    s.mel(13,'E4:3 G4 | F4:4 | E4:2 B3:2 | C4:4 | A3:3 C4 | D4:2 Bb3:2 | C4:2 A3:2 | B3:4',84)
    s.mel(5,'B4:3 G4 | A4:2 F4:2 | D4:3 F4 | E4:4 | G4:2 E4:2 | A4:3 C5 | C5:2 A4:2 | B4:4',98,at=8)
    for c,o in((13,0),(5,-1)):s.mel(c,'E5:3 C5 | A4:2 C5:2 | G4:3 C5 | D5:4 | F5:3 D5 | D5:2 Bb4:2 | C5:2 A4:2 | D#5:4',102,at=16,oct=o)
    for c,o in((13,0),(5,-1),(10,0)):s.mel(c,'E5:2 G5:2 | G5:3 E5 | F5:2 A5:2 | F5:2 D5:2 | E5:3 C5 | D5:2 F5:2 | C5:2 A4:2 | B4:4',106,at=24,oct=o)
    dyn(s,[(0,.7),(8,.84),(16,.98),(24,1.08)]);swell(s,4,0,8,58,90);swell(s,4,8,16,74,104);swell(s,4,16,30,96,127);swell(s,4,30,32,127,58);swell(s,13,0,8,70,92);swell(s,13,16,30,84,122);swell(s,13,30,32,122,66);swell(s,1,0,8,66,90);swell(s,1,8,30,86,116);swell(s,1,30,32,116,66)
    return render('rift',s,{0:48,1:44,2:46,3:43,4:52,5:60,6:92,7:116,8:47,9:48,10:61,12:14,13:53},{0:(66,40,80),1:(56,64,95),2:(60,86,100),3:(94,64,40),4:(104,64,115),5:(84,50,95),6:(70,78,115),7:(108,64,70),8:(74,64,70),9:(60,64,90),10:(54,80,80),12:(78,60,118),13:(86,64,118)},.4,(.92,.98))
if __name__=='__main__':
    random.seed(7);F=O+'data/bgm_meta.js';old=open(F).read() if os.path.exists(F) else '';J=json.loads(re.search(r'\{.*\}',old)[0]) if old else {}
    for n in sys.argv[1:] or ['camp','stage','snow','lava','desert','camp2','stage2','dodge','tower','epic1','epic2','epicf','drown','temple','rift']:J[n]=globals()[n]();print(n,J[n],os.path.getsize(O+f'assets/audio/bgm_{n}.mp3')//1024,'KB')
    open(F,'w').write('/* tools/compose.py 自動產生：每首循環長度（秒） */\nconst BGM_L='+json.dumps(J)+';\n')
