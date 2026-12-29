import sys,math,json,os
sys.path[:0]=['/tmp/bl/t','/tmp/bl/t2']
import numpy as np, bpy
from skimage.measure import marching_cubes
rng=np.random.default_rng(7)
A=lambda *v:np.array(v,float)
def nz(v):return v/(np.linalg.norm(v)+1e-9)
def catm(P,n):
    P=np.array(P,float);P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);m=len(P)-3;o=[]
    for t in np.linspace(0,m-1e-6,n):
        i=int(t);f=t-i;a,b,c,d=P[i:i+4];o.append(.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    return np.array(o)
class M:
    def __init__(s):s.v=[];s.f=[];s.r=[];s.n=0
    def add(s,v,f,r):
        s.v.append(v);s.r.append(r);s.f+= [tuple(int(i)+s.n for i in q) for q in f];s.n+=len(v)
B={}
def mk(k):return B.setdefault(k,M())
_sd=[0]
def tube(k,P,R,seg=12,up=None,flat=1.,cap=True,off=None):
    P=np.array(P,float);n=len(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    u=np.array(up if up is not None else (0,0,1.) if abs(T[0][2])<.85 else (0,1.,0));V=[];r=[]
    if off is None:_sd[0]+=1;off=_sd[0]*3.17
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]);N0=u
    for i in range(n):
        N=nz(N0-T[i]*N0.dot(T[i]));N0=N;b=np.cross(T[i],N)
        for j in range(seg):
            a=j/seg*2*math.pi;V.append(P[i]+N*math.cos(a)*R[i]+b*math.sin(a)*R[i]*flat);r.append((L[i]+off,math.cos(a)*R[i],math.sin(a)*R[i]))
    F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    if cap:F+=[tuple(range(seg-1,-1,-1)),tuple(range((n-1)*seg,n*seg))]
    mk(k).add(np.array(V),F,np.array(r))
def ball(k,c,r,R=None,n=10,off=None):
    r=np.array([r]*3 if np.isscalar(r) else r,float);V=[];_sd[0]+=1;o=_sd[0]*3.17 if off is None else off
    for i in range(n+1):
        for j in range(n*2):
            t=math.pi*i/n;p=math.pi*j/n;V.append((math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t)))
    V=np.array(V)*r;rr=V+A(o,0,0);W=V@(R.T if R is not None else np.eye(3))+c;m=n*2
    mk(k).add(W,[(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)],rr)
def bone(a,b,r,k='bone',bend=None,knob=1.):
    a=np.array(a,float);b=np.array(b,float);u=np.linspace(0,1,22);P=a+(b-a)*u[:,None]
    if bend is not None:P=P+np.array(bend)*np.sin(u*math.pi)[:,None]
    R=r*(.62+.55*knob*np.exp(-(u/.13)**2)+.6*knob*np.exp(-((1-u)/.12)**2));R[0]*=.55;R[-1]*=.55
    tube(k,P,R,14)
def crystal(p,d,l,r,k='crystal',curve=None):
    # 六角水晶
    d=nz(np.array(d,float));p=np.array(p,float);n=7 if curve is not None else 4
    if curve is not None:
        u=np.linspace(0,1,n);P=p+d*l*u[:,None]+np.array(curve)*(u**2)[:,None]*l;R=r*np.array([.8,1,.9,.74,.55,.33,.02])
    else:u=np.array([0,.25,.62,1]);P=p+d*l*u[:,None];R=r*np.array([.75,1,.74,.02])
    s=6;x=nz(np.cross(d,A(.3,.8,.5)));y=np.cross(d,x);V=[];q=[]
    for i in range(n):
        for j in range(s):
            a=j/s*2*math.pi+.3;V.append(P[i]+(x*math.cos(a)+y*math.sin(a)*.72)*R[i]);q.append((u[i],j/s,0))
    F=[(i*s+j,i*s+(j+1)%s,(i+1)*s+(j+1)%s,(i+1)*s+j) for i in range(n-1) for j in range(s)]
    mk(k).add(np.array(V),F,np.array(q))
def scale(p,d,nr,l,w):
    # 鱗片：中脊隆起的葉形
    d=nz(d);nr=nz(nr-d*nr.dot(d));b=np.cross(d,nr);V=[p-b*w*.35,p+nr*w*.32,p+b*w*.35,p+d*l*.45-b*w*.5,p+d*l*.45+nr*w*.42,p+d*l*.45+b*w*.5,p+d*l+nr*.05*l,p-nr*w*.2]
    q=[(0,0,0),(0,.5,0),(0,0,0),(.45,0,0),(.45,.5,0),(.45,0,0),(1,.5,0),(0,0,0)]
    mk('scale').add(np.array(V),[(0,1,4,3),(1,2,5,4),(3,4,6),(4,5,6),(0,3,6,7),(7,6,5,2)],np.array(q,float))
# ---------- 頭骨 SDF ----------
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def ell(P,c,r):q=(P-A(*c))/A(*r);l=np.linalg.norm(q,axis=-1);return (l-1)*min(r)
def cap_(P,a,b,ra,rb):
    a=A(*a);b=A(*b);pa=P-a;ba=b-a;h=np.clip((pa@ba)/ba.dot(ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def mc(f,lo,hi,d):
    ax=[np.arange(l,h,d) for l,h in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=f(G);v,fc,_,_=marching_cubes(D,0,spacing=(d,d,d));return v+A(*lo),fc
def sym(P):Q=P.copy();Q[...,1]=np.abs(Q[...,1]);return Q
def skull(P):
    P=sym(P);d=ell(P,(.36,0,.2),(.44,.37,.33));S=P*A(1,1,1.0)
    d=smin(d,cap_(S*A(1,.92,1.12),(.6,0,.1),(1.36,0,-.02),.29,.17),.14)
    d=smin(d,cap_(P,(.36,.24,.47),(.98,.25,.21),.1,.085),.045)       # 眉骨
    d=smin(d,cap_(P,(.75,0,.36),(1.38,0,.17),.07,.05),.08)
    d=smin(d,cap_(P,(.2,.35,-.02),(.86,.3,-.06),.075,.07),.06)       # 顴骨
    d=smin(d,cap_(P,(.86,.24,-.07),(1.4,.12,-.1),.075,.065),.05)
    d=smin(d,ell(P,(1.43,0,.05),(.17,.16,.14)),.07)
    d=smax(d,-ell(P,(.7,.35,.12),(.2,.22,.135)),.03)
    d=smax(d,-ell(P,(1.47,.12,.1),(.1,.055,.05)),.03)
    d=smax(d,-ell(P,(.26,.42,.13),(.13,.12,.09)),.04)
    d=smax(d,-ell(P,(1.08,.29,.07),(.17,.07,.045)),.03)
    d=smax(d,-ell(P,(.95,0,-.32),(.62,.19,.2)),.04)
    x,y,z=P[...,0],P[...,1],P[...,2]
    d=d+.011*np.sin(9*x+3*np.sin(7*z))*np.sin(11*y+4*z+2*np.sin(5*x))+.006*np.sin(23*x+9*z)*np.sin(19*z-13*y)
    cr=np.abs(z-.42-.16*np.sin(6*x+1)-.05*np.sin(21*x))+np.clip(.12-x,0,1)*3+np.clip(x-.62,0,1)*3;d=d+.03*np.exp(-(cr/.018)**2)
    return smax(d,-(z+.2),.04)
def jaw(P):
    P=sym(P);d=cap_(P,(.2,.29,-.1),(.5,.29,-.27),.085,.09);d=smin(d,cap_(P,(.5,.28,-.27),(1.3,.1,-.27),.09,.08),.07);d=smin(d,ell(P,(1.28,0,-.28),(.18,.15,.09)),.08);d=smin(d,cap_(P,(1.3,0,-.33),(1.36,0,-.43),.06,.02),.06)
    d=smin(d,ell(P,(.9,0,-.32),(.42,.18,.045)),.05);return d
SK=mc(skull,(-.15,-.55,-.32),(1.75,.55,.65),.022);JW=mc(jaw,(0,-.5,-.55),(1.6,.5,.12),.024)
def rotY(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotZ(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def head(o,R,op,sc,glow):
    W=lambda p:o+(R@(np.array(p,float)*sc))
    mk('bone').add((SK[0]*sc)@R.T+o,SK[1][:,::-1],SK[0]*1.3+A(50,0,0))
    pv=A(.22,0,-.1);J=rotY(op)
    jp=lambda p:J@(np.array(p,float)-pv)+pv
    mk('bone').add((((JW[0]-pv)@J.T+pv)*sc)@R.T+o,JW[1][:,::-1],JW[0]*1.3+A(60,0,0))
    def tooth(a,b,r):u=np.linspace(0,1,6);a=W(a);b=W(b);P=a+(b-a)*u[:,None];tube('tooth',P,r*sc*(1-u*.93),7)
    for s in(-1,1):
        for i,(x,l) in enumerate([(.62,.1),(.74,.14),(.86,.2),(.98,.13),(1.1,.16),(1.22,.27),(1.36,.15),(1.47,.12)]):
            y=s*(.27-.17*max(0,(x-.8)/.7)) if x<1.4 else s*.06;tooth((x,y,-.1),(x+.02,y*1.02,-.14-l),.042 if l<.2 else .055)
        for x,l in[(.7,.1),(.84,.13),(.98,.12),(1.14,.22),(1.27,.12),(1.36,.12)]:
            y=s*(.235-.16*max(0,(x-.7)/.65));tooth(jp((x,y,-.24)),jp((x+.02,y,-.24+l+.05)),.04 if l<.2 else .05)
        # 眼
        ball('eye',W((.7,s*.215,.11)),.088*sc,n=8)
        # 角
        hd=lambda v:R@A(*v)
        crystal(W((.16,s*.2,.42)),hd((-.5,s*.32,.85)),0.8*sc,.135*sc,curve=hd((-.25,s*.1,.18)))
        crystal(W((.36,s*.16,.5)),hd((-.28,s*.2,.95)),.52*sc,.085*sc,curve=hd((-.2,0,.05)))
        crystal(W((.02,s*.3,.22)),hd((-.8,s*.5,.35)),.62*sc,.1*sc,curve=hd((-.1,0,.25)))
        crystal(W((.12,s*.36,-.02)),hd((-.75,s*.6,-.1)),.42*sc,.075*sc)
        crystal(jp((.3,s*.33,-.24))@(R.T*sc)+o,hd((-.6,s*.5,-.5)),.3*sc,.06*sc)
        crystal(W((.6,s*.24,.43)),hd((-.45,s*.25,.8)),.22*sc,.055*sc)
    crystal(W((.62,0,.46)),hd((-.45,0,.9)),.26*sc,.06*sc);crystal(W((.9,0,.36)),hd((-.45,0,.85)),.17*sc,.05*sc);crystal(W((1.15,0,.26)),hd((-.45,0,.85)),.12*sc,.04*sc)
    ball('flame',W(jp((.75,0,-.19))),A(.4,.15,.07)*sc*(.8+glow*.22),R)
    return W,jp
def ik(a,b,l1,l2,pole):
    d=b-a;D=min(np.linalg.norm(d),(l1+l2)*.995);u=nz(d);x=(l1*l1-l2*l2+D*D)/(2*D);h=math.sqrt(max(0,l1*l1-x*x));p=nz(pole-u*pole.dot(u));return a+u*x+p*h
def paw(f,yaw,sz,lift,s):
    R=rotZ(yaw)@rotY(lift)
    ball('bone',f+R@A(.02,0,.1),A(.2,.19,.13)*sz,R)
    for i,a in enumerate((-.62,-.2,.2,.62)):
        d=A(math.cos(a),math.sin(a),0);P=[A(.05,0,.12)+d*.05,A(0,0,.2)+d*.24,A(0,0,.07)+d*.42];Q=[f+R@(p*sz) for p in P]
        bone(Q[0],Q[1],.075*sz);bone(Q[1],Q[2],.068*sz);u=np.linspace(0,1,8);c=Q[2];cl=[c+R@((d*.24*x+A(0,0,.05*math.sin(x*math.pi)-.06*x*x))*sz) for x in u];tube('claw',cl,.055*sz*(1-u*.95),8)
def vert(p,t,up,r,sp,cr,big=1):
    # 一節脊椎：椎體＋兩側橫突＋背棘
    b=nz(np.cross(up,t));R=np.stack([t,b,np.cross(t,b)],1)
    ball('bone',p,A(r*.62,r*1.0,r*.95),R,n=8)
    for s in(-1,1):ball('bone',p+b*s*r*.85+R[:,2]*r*.2,A(r*.36,r*.5,r*.3),R,n=6)
    if cr:crystal(p+R[:,2]*r*.6,R[:,2]-t*.55,sp,r*.55*big)
def build(p):
    B.clear();_sd[0]=0;g=lambda k,d=0:p.get(k,d)
    pit=g('pitch',.12);bz=g('bz');pel=A(-1.15,0,1.8+bz+g('pz'));Rb=rotY(-pit);ch=pel+Rb@A(1.75,0,.18)
    tl=g('tail');ts=g('tph');sw=lambda k:g('tamp',.28)*math.sin(ts-k*.8)*k*.45
    tail=[pel,pel+A(-.62,sw(.6),-.28),pel+A(-1.25,sw(1.3),-.78),A(-3.05,sw(2),.62+tl*.2),A(-3.75,sw(2.6),.62+tl*.5),A(-4.35,sw(3.1),1.02+tl),A(-4.5,sw(3.3),1.65+tl*1.2)]
    TP=catm(tail,27)
    for i,q in enumerate(TP):
        t=nz(TP[max(i-1,0)]-TP[min(i+1,26)]);r=.19*(1-i/26)**.6+.065;vert(q,t,A(0,0,1),r,.12+r*1.5,i%2==1 and i<25)
    e=TP[-1];t=nz(TP[-1]-TP[-3])
    for a in(-.7,0,.7,1.4,-1.3):crystal(e,t+A(-math.sin(a)*.9,0,math.sin(a)*.6)*.9+A(0,a*.25,0),.62-.13*abs(a),.085)
    # 身體
    SP=catm([pel,pel+Rb@A(.6,0,.2),pel+Rb@A(1.2,0,.27),ch],12)
    for i,q in enumerate(SP):
        t=nz(SP[min(i+1,11)]-SP[max(i-1,0)]);vert(q,t,Rb@A(0,0,1),.2,.34+.1*math.sin(i/11*3.1),1,.8)
    br=1+.03*g('br');st=[]
    for i in range(9):
        k=i/8;c=pel+Rb@A(.38+k*1.42,0,.2+.05*math.sin(k*3)-.02);w=(.44+.24*math.sin(k*2.3+.2))*br;h=(.36+.29*math.sin(k*2.0+.1))*br;lean=.28
        for s in(-1,1):
            P=[]
            e=math.pi*(.96 if i>2 else .7+.06*i)
            for a in np.linspace(.12,e,20):P.append(c+Rb@A(-lean*math.sin(a*.5)*.5+lean*.9*(a/math.pi)**2,s*w*math.sin(a)**.8 if a<math.pi else 0,-h+h*math.cos(a)))
            u=np.linspace(0,1,20);tube('bone',P,.062*(1.1-.35*u)*(1.12 if i>5 else 1),9,flat=.75)
        if i>2:st.append(c+Rb@A(lean*.85,0,-2*h*.99))
    S2=catm(st+[ch+Rb@A(.34,0,-.5)],16);tube('bone',S2,.035+.075*np.sin(np.linspace(.4,3.05,16)),10,flat=1.35)
    ball('core',pel+Rb@A(1.05,0,-.42),A(.66,.44,.4)*br,Rb,n=20)
    for i,(x,w,h) in enumerate([(1.96,.45,.42)]):
        c=pel+Rb@A(x,0,.2)
        for s in(-1,1):
            a=np.linspace(.12,math.pi*.95,18);tube('bone',[c+Rb@A(.16*(t/math.pi),s*w*math.sin(t)**.8,-h*(1-math.cos(t))) for t in a],.06-.02*np.linspace(0,1,18),9,flat=.75)
    # 骨盆、肩胛
    for s in(-1,1):
        ball('bone',pel+A(.0,s*.27,-.02),A(.42,.1,.27),rotZ(s*.3)@rotY(-.5));ball('bone',pel+A(-.18,s*.22,-.3),A(.2,.09,.22),rotY(.4))
        ball('bone',ch+Rb@A(-.08,s*.52,-.08),A(.17,.09,.5),Rb@rotY(.45))
    # 頸
    hp=ch+A(*g('head',(1.02,0,1.62)));N=catm([ch,ch+Rb@A(.4,0,.2),ch+(hp-ch)*.62+A(.18,0,.02)+A(*g('nb',(0,0,0))),hp],12)
    for i,q in enumerate(N):
        t=nz(N[min(i+1,11)]-N[max(i-1,0)]);k=i/11;r=.255-.05*k;up=nz(np.cross(t,A(0,1,0)))
        if up.dot(A(-1,0,1))<0:up=-up
        vert(q,t,up,r,.2,0);b=np.cross(up,t)
        # 喉側節片
        ball('bone',q-up*r*.72,A(.105,r*.92,.1),np.stack([t,b,up],1),n=7)
        for a in np.linspace(-1.75,1.75,9):
            n=up*math.cos(a)+b*math.sin(a);scale(q+n*r*.82-t*.02,nz(-t*.75+n*.62),n,.4*(1-.25*abs(a)/1.75)*(1+.12*math.sin(i*2+a*3)),.25)
        if i%2==0:crystal(q+up*r*.8,up-t*.75,.5-.1*k,.085)
    yaw,hpit=g('hyaw',-.18),g('hp',.22);R=rotZ(yaw)@rotY(hpit);head(hp-R@A(.12,0,0),R,g('jaw',.22),g('hs',1.34),g('glow'))
    # 腿
    for j,s in enumerate((-1,1)):
        f=g('ff')[j] if 'ff' in p else (0,0,0,0);sh=ch+Rb@A(-.02,s*.58,-.42);ft=A(1.0+f[0],s*.74,.07+f[1]);up=ft+A(-.12,0,.36)
        if g('rear'):ft=ch+Rb@A(*f[:3])*1. if False else ft+(sh+A(.85,s*.12,-.75+.12*j)-ft)*g('rear');up=ft+A(-.2,0,.26+.1*(1-g('rear')))
        el=ik(sh,up,1.02,.98,A(-1,s*.35,0));bone(sh,el,.165);bone(el,up,.125,bend=(.03,0,0));bone(up+(up-ft)*.1,ft+(up-ft)*.3,.125,knob=.8);bone(el+A(-.03,s*.05,.06),up+A(-.05,s*.06,.03),.06)
        crystal(el+A(-.03,0,0),A(-1,s*.2,.25),.3,.07);paw(ft,s*.12,1.05,g('rear')*.5-f[2]*1.,s)
        for a,l in((-.7,.42),(-.1,.62),(.5,.5),(1.05,.34)):crystal(sh+Rb@A(-.12+a*.12,s*.1,.1),Rb@A(-.25+a*.55,s*(.65-.2*abs(a)),.85),l,.125)
        h=g('hf')[j] if 'hf' in p else (0,0,0);hip=pel+A(.02,s*.42,-.14);ft=A(-1.0+h[0],s*.64,.07+h[1]);hk=ft+A(-.36-.1*h[2],0,.52);kn=ik(hip,hk,.82,.78,A(1,s*.3,.1))
        bone(hip,kn,.19);bone(kn,hk,.13);bone(kn+A(0,s*.06,-.05),hk+A(.02,s*.05,.05),.06);bone(hk,ft+A(0,0,.1),.12);paw(ft,s*.15,1.12,-h[2]*.9,s);crystal(hk,A(-1,0,.35),.3,.065);crystal(kn,A(.6,s*.5,.7),.24,.07)
        # 翼
        fl=g('flap')+g('w%d'%j);so=ch+Rb@A(-.22,s*.36,.12);O=nz(A(-.52+g('wb'),s*.86,.0)) if s<0 else nz(A(.42-g('wb'),.9,0));U=nz(A(-.24,0,1));Nn=np.cross(O,U)
        ws=g('spread',0)
        def w2(q,lag=0):
            a=fl-lag*g('lag');c,sn=math.cos(a),math.sin(a);x,y=q;return so+O*(x*c-y*sn)+U*(x*sn+y*c)+Nn*(.0)
        r2={'e':(.62,.86),'w':(.78+.18*ws,2.0),'t':[(2.95+.25*ws,1.72+.35*ws),(3.0+.15*ws,.72+.2*ws),(2.45+.1*ws,-.12),(1.6,-.52)],'b':(-.12,-.5)}
        q0={'w':A(.78,2.0),'t':[A(2.95,1.72),A(3,.72),A(2.45,-.12),A(1.6,-.52)],'e':A(.62,.86),'b':A(-.12,-.5)}
        E=w2(r2['e']);Wr=w2(r2['w'],.1);bone(so,E,.13);bone(E,Wr,.11);crystal(Wr,U*1.+O*.12,.62,.115,curve=O*.25);crystal(Wr,U*.5-O*.7,.26,.07);crystal(E,-O+U*.2,.24,.06)
        F=[];G=[]
        for i,t in enumerate(r2['t']):
            T_=w2(t,.45+.12*i);u=np.linspace(0,1,24);bow=nz(np.cross(Nn,T_-Wr))*(-1 if np.cross(Nn,T_-Wr).dot(U)<0 else 1);C=Wr+(T_-Wr)*u[:,None]+bow*(np.sin(u*math.pi)*(.26-.05*i))[:,None]
            Rr=.066*(1-.62*u)*(1+.55*np.exp(-((u-.36)/.045)**2)+.5*np.exp(-((u-.7)/.04)**2)+.5*np.exp(-(u/.06)**2));tube('bone',C,Rr,9);crystal(C[-1],C[-1]-C[-3],.3,.05);F.append(C)
            a,b=q0['w'],q0['t'][i];d=b-a;bw=A(-d[1],d[0])/np.linalg.norm(d);G.append(a+d*u[:,None]+bw*(np.sin(u*math.pi)*(.26-.05*i))[:,None])
        u=np.linspace(0,1,24);bd=pel+Rb@A(.7,s*.25,.25)
        F.append(catm([Wr,E,so+(bd-so)*.4,bd],24));G.append(catm([[*q0['w'],0],[*q0['e'],0],[*q0['b'],0],[-.5,-.9,0]],24)[:,:2])
        for i in range(4):
            nu,nv=24,18;V=[];q=[]
            for a in range(nu):
                for b in range(nv):
                    v=b/(nv-1);uu=a/(nu-1)*(1-(.15 if i<3 else .22)*math.sin(v*math.pi)**.8);x=uu*(nu-1);i0=min(int(x),nu-2);fr=x-i0;L=lambda C:C[i0]*(1-fr)+C[i0+1]*fr
                    V.append(L(F[i])*(1-v)+L(F[i+1])*v+Nn*s*.16*math.sin(v*math.pi)*uu);z=L(G[i])*(1-v)+L(G[i+1])*v;q.append((z[0],z[1],a/(nu-1)))
            mk('memb').add(np.array(V),[(a*nv+b,a*nv+b+1,(a+1)*nv+b+1,(a+1)*nv+b) for a in range(nu-1) for b in range(nv-1)],np.array(q))
    return hp,R
