"""被遺忘者之路 · 戰鬥音效（v1.49.0）：全部由程式合成，沒有使用任何取樣素材，因此沒有授權問題。
方向（Yomi 選定）：厚重寫實。每個聲音＝瞬間的「裂」＋中頻的「材質」＋低頻的「重量」＋短空間殘響；低頻加諧波，手機喇叭才聽得到重量
用法：python3 tools/build_sfx.py [ui]  → assets/audio/sfx1.mp3、ui1.mp3、data/sfx_meta.js、ui_meta.js"""
import sys,os,subprocess,json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));rg=np.random.default_rng(20270101)
T=lambda d:np.arange(int(SR*d))/SR
U=lambda a,b:rg.uniform(a,b)
nz=lambda d:rg.standard_normal(int(SR*d))
def flt(x,kind,f,o=2):
    f=np.clip(np.atleast_1d(f).astype(float),20,SR*.47);return sosfilt(butter(o,f if len(f)>1 else f[0],kind,fs=SR,output='sos'),x)
lp=lambda x,f,o=2:flt(x,'lowpass',f,o);hp=lambda x,f,o=2:flt(x,'highpass',f,o);bp=lambda x,a,b,o=2:flt(x,'bandpass',[a,b],o)
def nrm(x):return x*.8/(np.sqrt((x**2).mean())+1e-9)   # 噪音濾過後能量剩很少，統一拉回同一個基準，各層比例才有意義
Nl=lambda x,f,o=2:nrm(lp(x,f,o)) if f>30 else lp(x,f,o)
Nh=lambda x,f,o=2:nrm(hp(x,f,o));Nb=lambda x,a,b,o=2:nrm(bp(x,a,b,o))
def env(d,a,dec,p=1.):   # 起音 a 秒，指數衰減到 dec 秒約 -40 dB
    t=T(d);return np.minimum(1,t/max(a,1e-4))**p*np.exp(-np.maximum(0,t-a)*4.6/dec)
sat=lambda x,g:np.tanh(x*g)/np.tanh(g)
def fit(*L):
    n=max(len(x) for x in L);o=np.zeros(n)
    for x in L:o[:len(x)]+=x
    return o
def at(x,t):return np.concatenate([np.zeros(int(SR*t)),x])
def sweep(f0,f1,d,c=.35):t=T(d);f=f1+(f0-f1)*np.exp(-t/(d*c));return np.sin(2*np.pi*np.cumsum(f)/SR)
def thump(f0,f1,dec,g=2.2,d=None):   # 主體＋兩、三倍頻（手機喇叭放不出 60 Hz，靠諧波聽出重量）
    d=d or dec*1.3;e=env(d,.002,dec);a=sweep(f0,f1,d,.22);return .42*sat(a*e,g)+.34*sweep(f0*2.02,f1*2.3,d,.2)*env(d,.002,dec*.62)+.2*sweep(f0*3.1,f1*3.6,d,.16)*env(d,.002,dec*.4)
def modal(F,D,A,ex=.0015,d=None):   # 敲擊共振：非整數倍頻率、各自衰減
    d=d or max(D)*1.4+.02;t=T(d);x=np.zeros(len(t))
    for f,q,a in zip(F,D,A):x+=a*np.sin(2*np.pi*f*t+U(0,6.28))*np.exp(-t*4.6/q)
    e=nz(ex)*np.hanning(max(4,int(SR*ex)))[:int(SR*ex)];e/=np.abs(e).sum()+1e-9;return fftconvolve(x,e)[:len(x)]*3+x*.4
def grains(d,n,fa,fb,da=.004,db=.02,pw=1.6):   # 碎屑：越後面越稀、越小聲
    o=np.zeros(int(SR*(d+.08)))
    for i in range(n):
        p=rg.random()**pw;q=U(da,db);c=U(fa,fb);g=Nb(nz(q*2.4),c*.75,c*1.2+200)*env(q*2.4,.0005,q);k=int(p*d*SR);g=g[:len(o)-k];o[k:k+len(g)]+=g*(1-p*.75)*U(.4,1)
    return o/(np.abs(o).max()+1e-9)
def verb(x,dec=.35,mix=.18,dark=2600,pre=.012):
    n=nz(dec*1.3)*env(dec*1.3,.004,dec);ir=lp(n,dark);ir/=np.sqrt((ir**2).sum());w=at(fftconvolve(x,ir),pre);return fit(x,w*mix)
def whoosh(d,fa,fb,pk=.45,w=.7):   # 揮動：帶通中心先升後降
    t=T(d);o=np.zeros(len(t));x=nz(d);B=8
    for i in range(B):   # 分段濾波再疊接
        c=(i+.5)/B;f=fa+(fb-fa)*np.sin(np.pi*min(1,c/pk*.5) if c<pk else np.pi*(.5+.5*(c-pk)/(1-pk)));seg=.42*bp(x,f*(1-w*.45),f*(1+w*.6));W=np.clip(1-np.abs(t/d-c)*B,0,1);o+=seg*W
    return o*np.sin(np.pi*np.clip(t/d,0,1)**(np.log(.5)/np.log(pk)))**1.6
def clack(f,q=.03):return modal([f,f*1.71,f*2.63,f*4.1],[q,q*.7,q*.5,q*.3],[1,.6,.4,.2],.0008)
def bubble(f,d=.07):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+1.4*t/d))/SR)*env(d,.006,d*.8)
def growl(d,f0,f1,form,rough=28,br=.35):   # 喉音：鋸齒＋不規則顫動＋共振峰
    t=T(d);f=f0+(f1-f0)*t/d;f=f*(1+.05*Nl(nz(d),9)*6);ph=np.cumsum(f)/SR;s=2*(ph%1)-1;s=s+.6*(2*((ph*.5)%1)-1);am=.55+.45*np.sin(2*np.pi*np.cumsum(rough*(1+.5*Nl(nz(d),6)*6))/SR);x=s*am+br*nz(d);o=np.zeros(len(t))
    for a,b,g in form:o+=bp(x,a,b)*g
    return sat(o*2.2,1.6)*np.sin(np.pi*np.clip(t/d,0,1)**.55)**.8

S={}   # 名稱 -> [波形…]；L 名稱 -> 目標響度
L={}
def add(n,loud,k,fn,fade=.02):
    out=[]
    for i in range(k):
        x=np.asarray(fn(i),float);x=hp(x,42);e=int(SR*fade);x[-e:]*=np.linspace(1,0,e);th=np.abs(x).max()*.004;nzr=np.nonzero(np.abs(x)>th)[0];x=x[:min(len(x),nzr[-1]+int(SR*.01))]
        w=int(SR*.05);h=hp(x,150);r=np.sqrt(np.convolve(h**2,np.ones(w)/w,'same').max());x=x*(loud/(r+1e-9));p=np.abs(x).max()
        if p>.92:x=sat(x/p*1.0,1+min(2.2,(p-.92)*1.6))*.92
        out.append(x)
    S[n]=out;L[n]=loud

# ───────── 1. 打擊：武器層 ─────────
add('w_chop',.19,4,lambda i:verb(fit(Nh(nz(.05),2600)*env(.05,.001,.03)*.7,Nb(nz(.12),700,2600)*env(.12,.002,.07)*.9,modal([U(1500,1750),2870,4210,5630],[.09,.07,.05,.04],[.18,.14,.1,.06]),thump(U(150,175),58,.14)*.95),.18,.12))
add('w_blunt',.23,4,lambda i:verb(fit(Nl(nz(.05),1600)*env(.05,.001,.03)*1.1,thump(U(120,140),42,.26,3)*1.2,Nb(nz(.18),180,620)*env(.18,.002,.12)*.9,clack(U(420,520),.05)*.35),.26,.16,1800))
add('w_scy',.18,4,lambda i:verb(fit(whoosh(.13,900,4200,.7)*1.2,at(fit(Nh(nz(.06),2200)*env(.06,.001,.04)*.7,Nb(nz(.13),500,1900)*env(.13,.002,.08),thump(150,52,.16)*.8),.05)),.2,.14))
add('w_arrow',.18,4,lambda i:verb(fit(Nh(nz(.02),3000)*env(.02,.0005,.012)*.8,modal([U(280,340),U(690,760),1240,2100],[.06,.045,.03,.02],[1,.7,.4,.25],.001),thump(170,75,.09)*.7,Nb(nz(.05),900,2400)*env(.05,.001,.03)*.6),.16,.12))
add('w_magic',.18,4,lambda i:verb(fit(Nb(nz(.16),260,1500)*env(.16,.006,.1)*1.1,thump(U(135,155),50,.2,2)*.9,modal([U(610,680),917,1483,2210],[.16,.12,.09,.05],[.16,.13,.09,.05],.003),Nh(nz(.05),3200)*env(.05,.002,.03)*.25),.28,.2,2200))
# 材質層
add('m_bone',.14,5,lambda i:verb(fit(*[at(clack(U(780,2100),U(.02,.045))*U(.4,1),[0,U(.008,.03),U(.03,.07)][j]) for j in range(3)],Nb(nz(.05),1400,3800)*env(.05,.0006,.025)*.6),.14,.1))
add('m_flesh',.15,4,lambda i:fit(Nl(nz(.12),U(420,560))*env(.12,.002,.08)*1.6,Nb(nz(.09),500,1300)*env(.09,.003,.05)*(.6+.4*np.sin(2*np.pi*U(38,60)*T(.09)))*.8,thump(125,60,.11)*.7))
add('m_armor',.13,5,lambda i:verb(fit(modal([U(560,640),U(1080,1190),1840,2790,3920,5210],[.17,.14,.12,.09,.06,.04],[.7,.8,.6,.45,.3,.15],.0008),Nl(nz(.06),900)*env(.06,.001,.04)*.9,thump(130,65,.1)*.5),.2,.14))
add('m_stone',.16,4,lambda i:verb(fit(modal([U(190,240),U(390,450),770,1290],[.09,.07,.05,.03],[1,.8,.5,.3],.002),Nl(nz(.07),1700)*env(.07,.001,.045)*1.1,grains(.16,9,700,2600)*.45),.2,.12,1900))
add('m_ghost',.12,4,lambda i:verb(Nb(nz(.24),U(420,560),U(1100,1500))*env(.24,.02,.18)+.35*np.sin(2*np.pi*np.cumsum(U(330,420)*(1-.35*T(.24)/.24)*(1+.02*np.sin(2*np.pi*11*T(.24))))/SR)*env(.24,.03,.17),.45,.4,1800))
add('m_slime',.14,4,lambda i:fit(bubble(U(150,210),.09)*1.1,at(bubble(U(260,380),.05)*.6,U(.03,.06)),Nl(nz(.1),700)*env(.1,.004,.07)*1.1))
# 爆擊：疊在上面的重擊
add('crit',.27,3,lambda i:verb(fit(Nh(nz(.012),1800)*env(.012,.0003,.008)*1.5,Nb(nz(.09),900,3200)*env(.09,.0008,.045)*1.2,thump(U(105,120),34,.42,3.2)*1.3,Nb(nz(.22),120,420)*env(.22,.002,.16)*1.1),.5,.2,1700))
# 擊殺
add('k_bone',.2,5,lambda i:verb(fit(thump(130,46,.24,2.6)*1.7,Nb(nz(.07),900,3200)*env(.07,.0008,.04)*.9,*[at(clack(U(560,2000),U(.025,.06))*U(.25,.9)*(1-j/16),.012+(j/11)**1.4*.42+U(0,.02)) for j in range(11)]),.3,.16))
add('k_flesh',.19,4,lambda i:verb(fit(thump(110,42,.24)*1.1,Nl(nz(.2),520)*env(.2,.003,.13)*1.5,at(Nl(nz(.2),380)*env(.2,.004,.12)*1.3,.17),at(Nb(nz(.16),700,2000)*env(.16,.02,.1)*.3,.12)),.28,.14,1500))
add('k_armor',.19,4,lambda i:verb(fit(thump(120,45,.22)*.9,*[at(modal([U(430,640),U(980,1250),1890,2880,4150],[.24,.18,.14,.1,.06],[.8,.8,.6,.4,.2],.0008)*U(.35,.9)*(1-j*.14),j*U(.06,.1)) for j in range(5)]),.36,.18))
add('k_stone',.23,4,lambda i:verb(fit(thump(100,36,.36,2.8)*1.2,Nl(nz(.28),1100)*env(.28,.002,.2)*1.1,grains(.55,38,300,1900,.006,.04)*.95),.4,.17,1600))
add('k_ghost',.15,4,lambda i:verb(fit(Nb(nz(.55),380,1300)*env(.55,.05,.42),*[.3*np.sin(2*np.pi*np.cumsum(f*(1-.45*T(.55)/.55)*(1+.025*np.sin(2*np.pi*7.5*T(.55)+f)))/SR)*env(.55,.05,.4) for f in(U(300,350),U(440,500))]),.7,.45,1700))
add('k_slime',.18,4,lambda i:verb(fit(Nl(nz(.22),900)*env(.22,.002,.12)*1.4,*[at(bubble(U(130,420),U(.05,.1))*U(.4,.9),U(0,.22)) for _ in range(6)],thump(120,55,.15)*.8),.2,.12))
# 揮動、發射（自己的攻擊，很輕）
add('s_swing',.075,4,lambda i:whoosh(U(.16,.2),380,U(1500,2000),.55))
add('s_bow',.085,4,lambda i:fit(modal([U(150,170),310,468],[.09,.07,.05],[1,.5,.3],.002),at(whoosh(.12,1400,3200,.3)*.6,.01),clack(900,.015)*.4))
add('s_cast',.075,4,lambda i:verb(whoosh(U(.18,.22),260,U(900,1200),.35),.3,.25,1500))

# ───────── 2. 法術 ─────────
def crack(d,n,a=1200,b=4200):return grains(d,n,a,b,.001,.005,1.1)
add('fire',.2,3,lambda i:verb(fit(Nl(nz(.75),U(700,900))*env(.75,.035,.5)*1.5,Nb(nz(.6),240,1100)*env(.6,.02,.35)*(.8+.35*Nl(nz(.6),16)*7),thump(110,38,.4,2.4)*1.,crack(.65,34)*.45),.4,.15,1800))
add('ice',.19,4,lambda i:verb(fit(Nh(nz(.03),2400)*env(.03,.0005,.02)*.9,thump(150,60,.16)*.7,*[at(modal([U(1200,2900),U(2400,4000),U(3600,5400)],[U(.03,.1),.05,.03],[1,.6,.35],.0006)*U(.2,.65)*(1-j/16),(j/13)**1.3*.34+U(0,.015)) for j in range(13)],Nb(nz(.25),900,2800)*env(.25,.002,.13)*.6),.45,.22,4200))
def thunder(i):
    d=1.1;x=fit(Nh(nz(.05),1200)*env(.05,.0004,.03)*1.7,*[at(Nb(nz(.09),500,U(2600,5200))*env(.09,.0006,.05)*U(.5,1),U(.02,.17)) for _ in range(5)],Nl(nz(d),320)*env(d,.03,.8)*(1+.5*Nl(nz(d),12)*8)*2.4,thump(95,32,.5,3));return verb(x,.8,.25,1500)
add('bolt',.22,3,thunder)
add('zap',.15,4,lambda i:fit(Nb(nz(.24)*(np.sign(np.sin(2*np.pi*U(85,120)*T(.24)))*.5+.6)*(rg.random(int(SR*.24))>.55),700,3600)*env(.24,.002,.16)*1.1,thump(140,60,.12)*1.2))
add('poison',.16,4,lambda i:verb(fit(*[at(bubble(U(110,330),U(.05,.11))*U(.3,.9),U(0,.38)) for _ in range(9)],Nb(nz(.5),1600,4200)*env(.5,.05,.36)*.3,Nl(nz(.3),500)*env(.3,.006,.2)*1.2),.3,.16,1600))
add('water',.19,4,lambda i:verb(fit(Nb(nz(.5),350,U(1700,2400))*env(.5,.012,.3)*1.5,Nh(nz(.45),2600)*env(.45,.03,.26)*.32,thump(105,40,.3)*.95,*[at(bubble(U(380,1100),U(.02,.05))*U(.1,.32),U(.12,.5)) for _ in range(9)]),.4,.18,2400))
add('splash',.15,4,lambda i:verb(fit(Nb(nz(.28),500,2600)*env(.28,.006,.16)*1.3,thump(130,60,.13)*.7,*[at(bubble(U(500,1300),U(.02,.04))*U(.12,.35),U(.06,.28)) for _ in range(6)]),.28,.16,2600))
add('wave',.17,2,lambda i:verb(fit(Nl(nz(1.5),900)*np.sin(np.pi*np.clip(T(1.5)/1.5,0,1)**.7)**1.5*1.4,Nb(nz(1.5),900,3000)*np.sin(np.pi*np.clip(T(1.5)/1.5,0,1)**.9)**2*.4),.5,.2,1800),.2)
bell=lambda f,d,g=1:modal([f*.5,f,f*1.19,f*1.5,f*2,f*2.74,f*4.07],[d,d*.8,d*.6,d*.5,d*.4,d*.25,d*.12],[.6*g,1,.5,.4,.45,.25,.12],.003,d*1.1)
add('holy',.18,3,lambda i:verb(fit(bell(U(286,302),.9)*.55,bell(441,.6)*.22,thump(115,45,.3)*1.,Nb(nz(.5),700,2400)*env(.5,.02,.3)*.7,Nh(nz(.4),4200)*env(.4,.03,.25)*.13),.8,.3,3000))
add('shadow',.18,4,lambda i:verb(fit(Nb(nz(.55),170,760)*env(.55,.025,.38)*1.5,sat(sweep(140,41,.5,.3)*env(.5,.006,.42),3)*1.,.22*np.sin(2*np.pi*233*T(.5))*env(.5,.04,.35),.2*np.sin(2*np.pi*247*T(.5))*env(.5,.04,.35)),.7,.32,1300))
add('soul',.17,4,lambda i:verb(fit(Nb(nz(.7),500,1700)*env(.7,.06,.45)*(.7+.5*np.sin(2*np.pi*U(5,8)*T(.7))),*[.26*np.sin(2*np.pi*np.cumsum(f*(1+.35*T(.7)/.7))/SR)*env(.7,.08,.5) for f in(174,261,277)],thump(100,42,.3)*.8),.9,.4,1900))
add('sand',.17,3,lambda i:verb(fit(Nb(nz(.6),500,2400)*env(.6,.02,.36)*(.8+.4*Nl(nz(.6),22)*6),grains(.5,46,900,3400,.002,.008)*.6,thump(100,42,.26)*.9),.3,.12,1700))
add('star',.16,3,lambda i:verb(fit(thump(120,46,.3)*.9,Nb(nz(.35),400,1600)*env(.35,.008,.22)*.9,*[at(modal([f,f*2.01,f*3.2],[.5,.3,.15],[.28,.12,.06],.003),j*.035) for j,f in enumerate((523,698,932,1244))]),.8,.32,3200))
add('beam',.14,1,lambda i:verb(sat(sum(np.sin(2*np.pi*f*T(1.1)+2*np.sin(2*np.pi*31*T(1.1))) for f in(82,123,165,247))*.35*np.sin(np.pi*T(1.1)/1.1)**.6,2)+Nb(nz(1.1),1200,3600)*np.sin(np.pi*T(1.1)/1.1)*.25,.5,.2),.15)
add('suck',.16,2,lambda i:verb(Nb(nz(.6),250,1500)*np.linspace(0,1,int(SR*.6))**2.2*1.3+sweep(60,190,.6,2)*np.linspace(0,1,int(SR*.6))**2*.6,.35,.2,1500))
add('drain',.13,2,lambda i:verb(fit(*[at(thump(90,48,.16)*.9,j*.17) for j in range(2)],Nb(nz(.5),300,1100)*np.linspace(0,1,int(SR*.5))**1.5*.8),.3,.2,1300))
def horn(f,d):
    t=T(d);v=1+.006*np.sin(2*np.pi*5*t);x=sum(np.sin(2*np.pi*np.cumsum(f*v*h)/SR)/h**1.05 for h in range(1,11));x=lp(sat(x,1.3),1900);x=x+1.6*bp(x,300,1500);return x*.5*np.minimum(1,t/.09)*np.exp(-np.maximum(0,t-d*.6)*9)
add('warhorn',.16,1,lambda i:verb(fit(horn(98,1.1),horn(146.8,1.1)*.6),.9,.3,1500),.1)
add('scream',.15,2,lambda i:verb(sum(bp(sat(np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*T(.75)/.75)+.03*np.sin(2*np.pi*13*T(.75))))/SR),4),a,b)*g for f,a,b,g in((440,700,1500,1),(467,1200,2600,.7)))*env(.75,.05,.5)+Nb(nz(.75),900,2600)*env(.75,.05,.45)*.5,.9,.35,2600))
add('charge',.085,3,lambda i:verb(Nb(nz(.55),200,900)*np.linspace(0,1,int(SR*.55))**1.6+.3*sweep(95,180,.55,2.5)*np.linspace(0,1,int(SR*.55))**2,.3,.2,1300),.05)
add('launch',.11,4,lambda i:verb(fit(whoosh(.2,300,U(1300,1700),.25),thump(120,60,.12)*.6),.25,.16,1700))
add('nova',.19,2,lambda i:verb(fit(thump(105,38,.42,2.8)*1.1,whoosh(.5,260,1500,.2)*1.4,Nb(nz(.3),180,600)*env(.3,.006,.2)),.5,.22,1600))
add('heal',.12,2,lambda i:verb(fit(*[at(modal([f,f*2.005],[.7,.35],[.4,.12],.006),j*.07) for j,f in enumerate((220,277,330,440))],Nb(nz(.6),500,1600)*env(.6,.1,.4)*.35),1,.35,2400))
add('sizzle',.07,2,lambda i:fit(Nb(nz(.5),2200,6000)*env(.5,.02,.38)*.7,crack(.45,26,900,3000)*.8,Nl(nz(.3),500)*env(.3,.01,.2)))
add('chain',.15,3,lambda i:verb(fit(*[at(modal([U(850,1500),U(2100,2900),U(3500,4800)],[.07,.05,.03],[1,.7,.4],.0006)*U(.3,.9),j*.037+U(0,.012)) for j in range(9)],Nl(nz(.35),600)*env(.35,.02,.25)*.7),.25,.14))
add('fuse',.07,1,lambda i:whoosh(.32,500,1700,.4)*.9+Nh(nz(.32),3500)*env(.32,.01,.3)*.3)

# ───────── 3. 震地、爆炸、首領 ─────────
add('bomb',.27,3,lambda i:verb(fit(Nh(nz(.03),1400)*env(.03,.0004,.02)*1.5,Nl(nz(.8),U(900,1200))*env(.8,.003,.42)*2.,thump(92,28,.62,3.4)*1.5,grains(.7,40,400,2400,.004,.025)*.5),.7,.22,1500))
add('slam',.26,4,lambda i:verb(fit(thump(U(92,104),30,.5,3.4)*1.5,Nl(nz(.4),800)*env(.4,.002,.22)*1.7,Nb(nz(.06),700,2200)*env(.06,.001,.035),grains(.6,34,350,2000,.006,.035)*.7),.5,.18,1400))
add('erupt',.24,2,lambda i:verb(fit(Nl(nz(1),620)*env(1,.05,.65)*1.9,thump(84,30,.6,3)*1.2,crack(.9,46,700,3000)*.5,Nb(nz(.7),200,900)*env(.7,.03,.4)),.6,.18,1500))
add('bs_land',.3,2,lambda i:verb(fit(thump(80,25,1.0,4)*1.8,Nl(nz(.9),700)*env(.9,.002,.45)*2.1,Nb(nz(.1),500,1800)*env(.1,.001,.06)*1.2,grains(1.3,80,250,1700,.008,.05)*.8,at(thump(62,27,.5,2.5)*.6,.16)),1.2,.3,1200),.15)
add('bs_phase',.27,1,lambda i:verb(fit(at(fit(thump(78,26,1.1,3.6)*1.6,Nl(nz(.8),900)*env(.8,.002,.45)*1.7,horn(65.4,1.5)*.55,horn(69.3,1.5)*.4,horn(98,1.5)*.3),.42),Nb(nz(.45),200,1400)*np.linspace(0,1,int(SR*.45))**2.4*1.1),1.4,.32,1300),.2)
add('bs_die',.28,1,lambda i:verb(fit(thump(76,24,1.3,3.6)*1.5,Nl(nz(2.),480)*env(2.,.02,1.5)*(1+.4*Nl(nz(2.),8)*8)*2.2,*[at(fit(thump(U(75,95),30,.45,3)*.9,Nl(nz(.3),700)*env(.3,.002,.18)*1.2),q) for q in(.38,.74,1.2)],grains(1.9,120,220,1700,.008,.05,1.)*.7,at(bell(98,2.4,1.2)*.5,.5)),1.6,.32,1300),.3)
add('r_beast',.24,2,lambda i:verb(fit(growl(1.3,U(74,82),52,((180,420,1.2),(520,980,1),(1300,2200,.45)),26,.5),sweep(70,38,1.2)*env(1.2,.08,.9)*.5),1.1,.28,1500),.15)
add('r_undead',.22,2,lambda i:verb(fit(growl(1.3,U(92,100),66,((260,520,1),(760,1200,.8),(2000,3000,.3)),19,1.1),Nb(nz(1.3),500,1500)*np.sin(np.pi*T(1.3)/1.3)*.7),1.4,.36,1500),.15)
add('r_demon',.25,2,lambda i:verb(fit(growl(1.4,U(58,64),41,((130,330,1.4),(430,820,1),(1050,1800,.5)),33,.45),growl(1.4,87,60,((300,620,.6),),21,.2)*.5),1.2,.3,1300),.15)
add('dread',.21,2,lambda i:verb(fit(thump(82,30,.8,3)*1.3,Nb(nz(.3),120,520)*env(.3,.002,.2)*1.2,horn(73.4,.9)*.4,horn(77.8,.9)*.25),1.1,.3,1200),.1)
add('elitek',.26,2,lambda i:verb(fit(thump(94,30,.55,3.2)*1.4,Nl(nz(.4),1000)*env(.4,.002,.24)*1.5,*[at(clack(U(420,1500),U(.03,.08))*U(.3,.8),.03+(j/10)**1.3*.55) for j in range(10)]),.7,.22,1500))
add('hurt',.2,3,lambda i:verb(fit(thump(130,52,.18,2.6)*1.1,Nl(nz(.12),900)*env(.12,.001,.07)*1.4,clack(U(520,700),.05)*.4,Nb(nz(.2),400,1100)*env(.2,.01,.12)*.4),.25,.14,1500))
add('dash',.12,3,lambda i:whoosh(U(.24,.3),280,U(1500,1900),.35)*1.2)

# ───────── 4. 介面（v1.50.0）：墓園裡的東西。另外存成 ui1.mp3，先下載 ─────────
NC=len(S)   # 前面是戰鬥音效；介面的接在後面，前面的亂數順序才不會變
knock=lambda f,q=.05,g=.9:fit(modal([f,f*2.3,f*3.9],[q,q*.6,q*.35],[1,.5,.25],.0015),thump(f*.55,f*.3,q*1.5)*.6*g,Nl(nz(.03),1400)*env(.03,.0006,.018)*.5)
add('u_bone',.1,4,lambda i:verb(fit(clack(U(820,980),.035),at(clack(U(1250,1500),.02)*.35,.012),thump(165,90,.05)*.5),.12,.1))
add('u_wood',.1,4,lambda i:verb(knock(U(270,320),.055),.14,.12,1800))
add('u_iron',.09,4,lambda i:verb(fit(modal([U(480,540),1130,1890,2710],[.11,.08,.05,.03],[.9,.6,.35,.15],.001),thump(150,80,.06)*.6,Nl(nz(.04),1200)*env(.04,.001,.025)*.5),.16,.12,2200))
add('u_stone',.09,4,lambda i:verb(fit(modal([U(340,400),U(760,860),1500],[.045,.03,.02],[1,.6,.3],.0015),Nb(nz(.06),500,2000)*env(.06,.002,.035)*.5,thump(140,80,.05)*.5),.14,.12,2000))
add('u_open',.13,2,lambda i:verb(fit(Nb(nz(.22),220,900)*np.linspace(.2,1,int(SR*.22))**1.5*.55,at(fit(thump(112,48,.2)*1.1,Nl(nz(.14),900)*env(.14,.002,.08)*.9,grains(.2,10,400,1800)*.35),.17)),.35,.18,1500))
add('u_close',.1,2,lambda i:verb(fit(Nb(nz(.17),260,1000)*env(.17,.02,.13)*.8,thump(120,70,.1)*.7),.22,.14,1500))
add('u_step',.1,3,lambda i:verb(fit(whoosh(.3,240,U(900,1100),.35)*.9,at(thump(105,60,.09)*.5,.03)),.25,.2,1500))
add('u_door',.17,1,lambda i:verb(fit(Nb(nz(.8),120,620)*env(.8,.12,.6)*(.7+.5*lp(nz(.8),14)*8),thump(88,36,.4,3)*1.1,at(thump(74,32,.35,3)*.8,.55),grains(.8,26,300,1500)*.4),.8,.3,1300),.1)
add('u_deny',.11,2,lambda i:verb(fit(knock(205,.05),at(knock(165,.07),.11)),.15,.12,1300))
add('u_blade',.12,2,lambda i:verb(fit(Nb(nz(.26),800,2600)*env(.26,.09,.14)*.45,at(modal([U(900,980),1790,2700,3900],[.34,.24,.16,.1],[.5,.4,.28,.15],.001),.13),thump(140,70,.08)*.5),.35,.2,3600))
add('u_mail',.12,2,lambda i:verb(fit(Nl(nz(.12),700)*env(.12,.004,.08)*.9,*[at(modal([U(900,1500),U(2200,3000)],[.05,.035],[1,.6],.0008)*U(.25,.7),.02+j*.03+U(0,.012)) for j in range(6)],thump(120,62,.1)*.8),.25,.16,2600))
add('u_ring',.1,2,lambda i:verb(fit(modal([1180,2360*1.02,3710],[.4,.24,.14],[.6,.35,.18],.002),at(modal([1570,3120],[.34,.2],[.45,.2],.002),.06),clack(700,.02)*.4),.5,.24,3400))
add('u_coin',.1,5,lambda i:verb(fit(modal([U(1350,1550),U(2200,2450),3600],[.1,.07,.04],[.8,.6,.25],.0006),at(modal([U(1600,1800),U(2700,2900)],[.08,.05],[.5,.3],.0006),U(.03,.05)),knock(480,.02)*.5),.14,.12,3400))
add('u_shard',.1,4,lambda i:verb(modal([U(980,1080),U(1950,2100),U(3050,3300)],[.3,.18,.1],[.7,.35,.15],.0015)+0*T(.44),.45,.26,2800))
add('u_xp',.055,4,lambda i:verb(fit(sweep(U(330,380),U(520,580),.11,1.)*env(.11,.012,.08)*.7,Nb(nz(.1),600,1500)*env(.1,.01,.07)*.3),.2,.25,1700))
add('u_lvl',.17,2,lambda i:verb(fit(thump(104,42,.3)*.9,bell(196,1.,.9)*.5,at(bell(293.7,.9)*.3,.09),at(bell(392,.8)*.24,.18),Nb(nz(.7),400,1500)*env(.7,.12,.45)*.5),1.,.32,2400),.1)
add('u_pick',.14,3,lambda i:verb(fit(knock(U(300,340),.05)*.9,at(Nb(nz(.4),350,1400)*env(.4,.07,.26)*.75,.03),at(.3*sweep(165,247,.38,1.5)*env(.38,.06,.28),.03)),.45,.28,1800))
add('u_horn',.15,1,lambda i:verb(fit(horn(98,.5),at(horn(146.8,.8),.16),thump(90,40,.3)*.8),.7,.28,1600),.1)
add('u_stamp',.19,2,lambda i:verb(fit(thump(112,40,.22,3)*1.3,Nl(nz(.1),1100)*env(.1,.001,.05)*1.1,at(Nl(nz(.16),600)*env(.16,.02,.1)*.35,.06)),.28,.16,1500))
add('u_gather',.13,1,lambda i:verb(fit(Nb(nz(.62),250,1500)*np.linspace(0,1,int(SR*.62))**1.8,.5*sweep(90,210,.62,2.)*np.linspace(0,1,int(SR*.62))**1.6),.35,.22,1700))
add('u_anvil',.17,4,lambda i:verb(fit(modal([U(590,640),U(1480,1560),2460,3720,5150],[.34,.26,.2,.13,.08],[.55,.8,.55,.35,.16],.0007),thump(150,62,.12)*1.1,Nh(nz(.02),2500)*env(.02,.0004,.012)*.5),.35,.2,3200))
add('u_forge',.24,1,lambda i:verb(fit(modal([440,1108,1790,2710,3900],[.9,.7,.5,.34,.2],[.7,.8,.5,.3,.14],.001),thump(96,32,.5,3)*1.5,Nl(nz(.35),1500)*env(.35,.002,.2)*.9,at(bell(220,1.3)*.4,.05),grains(.6,24,900,3200)*.3),1.,.3,2800),.15)
add('u_rare',.17,2,lambda i:verb(fit(thump(92,36,.5,3)*1.1,*[at(bell(f,1.2)*g,t) for f,g,t in((220,.5,0),(329.6,.32,.07),(440,.26,.14),(659.3,.16,.22))],Nb(nz(.9),500,2000)*env(.9,.08,.6)*.5),1.3,.36,2800),.15)
add('u_heart',.15,1,lambda i:fit(thump(74,44,.15,2)*1.,at(thump(66,40,.18,2)*.75,.2)))
add('u_win',.2,1,lambda i:verb(fit(thump(90,32,.7,3)*1.3,horn(98,1.9)*.7,at(horn(146.8,1.7)*.6,.18),at(horn(196,1.5)*.5,.36),at(bell(196,2.2)*.5,.36),at(bell(293.7,2)*.3,.5)),1.5,.34,1900),.3)
add('u_lose',.19,1,lambda i:verb(fit(thump(80,26,1.,3)*1.2,bell(110,2.6,1.2)*.8,at(bell(103.8,2.6,1.2)*.55,1.05),at(thump(70,26,.8,3)*.7,1.05),Nb(nz(2.2),140,600)*env(2.2,.4,1.5)*.4),1.6,.36,1300),.3)
# 戰鼓：跟著背景音樂的拍子即時排進去，戰況越緊越密
add('t_low',.24,3,lambda i:verb(fit(thump(U(88,94),46,.42,3.2)*1.5,Nl(nz(.09),900)*env(.09,.001,.06)*2.2,Nb(nz(.05),500,1800)*env(.05,.0008,.03)*1.6),.55,.2,1300))
add('t_mid',.19,3,lambda i:verb(fit(thump(U(138,150),84,.24,2.6)*1.2,Nl(nz(.06),1300)*env(.06,.001,.04)*2,Nb(nz(.04),700,2200)*env(.04,.0008,.025)*1.4),.4,.18,1500))
add('t_rim',.12,3,lambda i:verb(fit(modal([U(410,450),930,1560],[.045,.03,.02],[1,.6,.3],.001),thump(190,120,.06)*.5),.25,.16,2000))

def pack(names,mp3,js,var):   # 打包成一個 mp3＋切點表
    out=[np.zeros(int(SR*.12))];pos=.12;mk=np.zeros(int(SR*.13));mk[:40]=.9*np.hanning(40);out.append(mk);T0=pos;pos+=.13;M={}   # 開頭一個尖點：不同瀏覽器解 mp3 的開頭留白不同，用它對時
    for n in names:
        M[n]=[]
        for x in S[n]:
            M[n].append([round(pos-T0,4),round(len(x)/SR,3)]);x=np.concatenate([x,np.zeros(int(SR*.06))]);out.append(x);pos+=len(x)/SR
    a=np.concatenate(out+[np.zeros(int(SR*.2))]);pcm=(np.clip(a,-1,1)*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','112k',R+'/assets/audio/'+mp3],input=pcm,check=True)
    open(R+'/data/'+js,'w').write('/* tools/build_sfx.py 產生：[開始秒, 長度秒]，相對於開頭的對時點 */\nconst '+var+'='+json.dumps(M,separators=(',',':'))+';\n')
    print(mp3,len(names),'種',sum(len(S[n]) for n in names),'個，',round(pos,1),'秒',os.path.getsize(R+'/assets/audio/'+mp3)//1024,'KB')
if __name__=='__main__':
    K=list(S)
    if 'ui' not in sys.argv[1:]:pack(K[:NC],'sfx1.mp3','sfx_meta.js','SND_M')   # 只改介面音效時加 ui，已上線的戰鬥音效檔不動
    pack(K[NC:],'ui1.mp3','ui_meta.js','SND_U')
    for n in (K[NC:] if 'ui' in sys.argv[1:] else K):
        V=S[n];x=V[0];X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2;f=np.fft.rfftfreq(len(x),1/SR);tot=X.sum();b=lambda p,q:100*X[(f>=p)&(f<q)].sum()/tot;w=int(SR*.05);h=hp(x,200);r=np.sqrt(np.convolve(h**2,np.ones(w)/w,'same').max())
        print(f"{n:9} {len(V)} {len(x)/SR:5.2f}s 峰{np.abs(x).max():.2f} 手機響度{r:.3f} | <150:{b(0,150):3.0f}% 150-500:{b(150,500):3.0f}% 500-2k:{b(500,2000):3.0f}% 2k+:{b(2000,22050):3.0f}%")
