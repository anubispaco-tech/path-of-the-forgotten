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
    def __init__(s,bpm,bars,beats=4):s.b=bpm;s.n=bars;s.bt=beats;s.ev=[];s.L=bars*beats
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
def render(name,s,prog,vol,gain,rev=(.75,.9),rate=112):
    m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.b)));E=[]
    for c,g in prog.items():
        if c!=9:E.append((0,0,mido.Message('program_change',channel=c,program=g)))
        v,pan,rv=vol[c];E+=[(0,1,mido.Message('control_change',channel=c,control=k,value=x)) for k,x in((7,v),(10,pan),(91,rv))]
    for k in range(3):
        for c,n,t,d,v in s.ev:
            a=int((t+k*s.L)*480);E+=[(a,3,mido.Message('note_on',channel=c,note=n,velocity=v)),(a+max(30,int(d*480)),2,mido.Message('note_off',channel=c,note=n,velocity=0))]
    E.sort(key=lambda e:(e[0],e[1]));l=0
    for a,_,x in E:tr.append(x.copy(time=a-l));l=a
    m.save(T+name+'.mid');sec=s.L*60/s.b
    subprocess.run(['fluidsynth','-ni','-F',T+name+'.wav','-r','44100','-g',str(gain),'-o','synth.reverb.room-size=%s'%rev[0],'-o','synth.reverb.width=%s'%(rev[1]*10),'-o','synth.reverb.level=.7','-o','synth.reverb.damp=.35','/usr/share/sounds/sf2/FluidR3_GM.sf2',T+name+'.mid'],check=True,capture_output=True)
    f=f'atrim={sec-.3}:{2*sec+.3},asetpts=PTS-STARTPTS,highpass=f=32,equalizer=f=240:t=q:w=1:g=-2,equalizer=f=5200:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=25:release=260,volume=VOLdB,alimiter=limit=.89:level=0'
    r=subprocess.run(['ffmpeg','-hide_banner','-i',T+name+'.wav','-af',f.replace('VOL','0')+',ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',T+name+'.wav','-af',f.replace('VOL',str(round(-17-I,2))),'-c:a','libmp3lame','-b:a',f'{rate}k',O+f'assets/audio/bgm_{name}.mp3'],check=True)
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
if __name__=='__main__':
    random.seed(7);F=O+'data/bgm_meta.js';old=open(F).read() if os.path.exists(F) else '';J=json.loads(re.search(r'\{.*\}',old)[0]) if old else {}
    for n in sys.argv[1:] or ['camp','stage','snow','boss','lava','desert']:J[n]=globals()[n]();print(n,J[n],os.path.getsize(O+f'assets/audio/bgm_{n}.mp3')//1024,'KB')
    open(F,'w').write('/* tools/compose.py 自動產生：每首循環長度（秒） */\nconst BGM_L='+json.dumps(J)+';\n')
