# 用法: python3 bg.py c|s scale samples ; 對準遊戲鏡頭算場景（遊戲 x,y,z → Blender x,-z,y）
from scene import *
from scipy import ndimage as ndi
K=sys.argv[1];SCL=float(sys.argv[2]);SMP=int(sys.argv[3]);r=np.random.default_rng(5)
B.clear();TT={}
HX,HZ=6,10.5
# 圓角石塊樣板
def tmpl(n=4):
    V=[];F=[]
    for ax in range(3):
        for s in(-1,1):
            b=len(V)
            for i in range(n+1):
                for j in range(n+1):
                    p=[0,0,0];p[ax]=s;p[(ax+1)%3]=-1+2*i/n;p[(ax+2)%3]=-1+2*j/n;V.append(p)
            for i in range(n):
                for j in range(n):
                    q=(b+i*(n+1)+j,b+(i+1)*(n+1)+j,b+(i+1)*(n+1)+j+1,b+i*(n+1)+j+1);F.append(q if s>0 else q[::-1])
    return np.array(V,float),F
TV,TF_=tmpl()
def nz3(P,f,s=0):x,y,z=(P*f+s).T;return (np.sin(x*1.7+np.sin(y*1.3+1))*np.sin(y*1.9+np.sin(z*1.1))+np.sin(z*2.3+np.sin(x*1.7+2)))*.5
def rot(rx=0,ry=0,rz=0):
    a=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]]);return rotZ(rz)@rotY(ry)@a
def block(k,c,s,R=None,bev=.06,rough=.02):
    c=np.array(c,float);h=np.array(s,float)/2;b=min(bev,h.min()*.9);u=TV*h;inn=np.clip(u,-(h-b),h-b);d=u-inn;l=np.linalg.norm(d,axis=1,keepdims=True);P=inn+np.where(l>1e-6,d/np.maximum(l,1e-6)*b,0);o=r.random()*50
    if rough:P=P+P/np.maximum(np.linalg.norm(P,axis=1,keepdims=True),.01)*(nz3(P,3.1,o)*rough)[:,None]
    W=P@(R.T if R is not None else np.eye(3))+c;mk(k).add(W,TF_,W+o)
def rock(k,c,s,seed=None,R=None,n=14,am=.28):
    V=[];s=np.array([s]*3 if np.isscalar(s) else s,float);m=n*2;o=r.random()*50
    for i in range(n+1):
        for j in range(m):t=math.pi*i/n;p=TAU*j/m;V.append((S_(t)*C_(p),S_(t)*S_(p),C_(t)))
    V=np.array(V);V=V*(1+am*nz3(V,1.9,o)+am*.4*nz3(V,4.7,o))[:,None]*s
    W=V@(R.T if R is not None else np.eye(3))+c;mk(k).add(W,[(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)],W+o)
def column(k,x,y,h,rd,broken=True,flute=12,base=True):
    n,m=int(h/.12)+2,flute*4;o=r.random()*50;V=[]
    for i in range(n):
        for j in range(m):
            a=TAU*j/m;z=h*i/(n-1);q=rd*(1-.05*abs(math.cos(a*flute/2))**.6*1.6)*(1-.08*z/max(h,.1))
            if broken and i==n-1 or broken and z>h*.62:z=min(z,h*(.9+.1*math.sin(a+o)+.035*math.sin(a*5+o)))
            V.append((x+C_(a)*q,y+S_(a)*q,z))
    V=np.array(V);V[:,:2]+=(nz3(V,4,o)*.025)[:,None]*np.sign(V[:,:2]-A(x,y));top=len(V);F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m)]
    V=np.vstack([V,[V[-m:].mean(0)-A(0,0,.08)]]);F+=[((n-1)*m+j,(n-1)*m+(j+1)%m,top) for j in range(m)];mk(k).add(V,F,V+o)
    if base:block(k,(x,y,.1),(rd*2.9,rd*2.9,.24));tube(k,[(x,y,.2),(x,y,.27),(x,y,.36),(x,y,.42)],[rd*1.3,rd*1.36,rd*1.28,rd*1.05],28)
# 人頭骨
def hsk(P):
    P=sym(P);d=ell(P,(0,0,.1),(.5,.42,.42));d=smin(d,ell(P,(.33,0,-.17),(.2,.22,.24)),.12);d=smin(d,cap_(P,(.3,.3,-.02),(.05,.38,-.05),.06,.05),.06)
    d=smax(d,-ell(P,(.46,.17,.02),(.13,.115,.11)),.03);d=smax(d,-ell(P,(.54,0,-.14),(.1,.05,.08)),.02);x,y,z=P[...,0],P[...,1],P[...,2];return d+.02*np.exp(-((z+.31)/.02)**2)*(x>.3)+.012*(x>.35)*(z<-.24)*np.sin(y*70)
HS=mc(hsk,(-.6,-.6,-.5),(.65,.6,.62),.05)
def hskull(c,s,yaw,pit=0,k='bone'):R=rotZ(yaw)@rotY(pit);mk(k).add(HS[0]*s@R.T+np.array(c,float),HS[1][:,::-1],HS[0]*1.5+r.random()*50)
def pile(x,y,n,s=.3):
    for i in range(n):
        q=r.random()**.5*.55;a=r.random()*TAU;z=max(0,.32-q*.5)*(i>n*.35)+.12;hskull((x+C_(a)*q,y+S_(a)*q*.8,z+.05),s*(.85+.3*r.random()),-math.pi/2+(r.random()-.5)*2,(r.random()-.5)*.8)
    for i in range(n):
        a=r.random()*TAU;p=A(x+(r.random()-.5)*1.4,y+(r.random()-.5)*1,.06);bone(p,p+A(C_(a),S_(a),.1)*.5,.05)
def light(p,c,e,rd=.12):
    l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=rd;o=bpy.data.objects.new('p',l);o.location=p;sc.collection.objects.link(o)
def flame(p,s,k='flame'):
    u=np.linspace(0,1,9);tube(k,[A(*p)+A(.05*s*S_(t*5),0,t*s) for t in u],[s*.24*w for w in(.35,.8,1,.95,.75,.52,.32,.15,.02)],10)
def candle(x,y,z=0,n=3):
    for i in range(n):
        a=r.random()*TAU;q=(.13+.1*r.random())*(i>0);h=.18+r.random()*.3;p=(x+C_(a)*q,y+S_(a)*q);tube('wax',[(*p,z),(*p,z+h*.5),(*p,z+h)],[.075,.06,.055],9);flame((*p,z+h+.02),.17)
def slabs(k,x0,x1,y0,y1,dw,dd,skip=None,jit=.03,gap=.05,th=.3):
    y=y0
    while y<y1:
        d=dd*(.75+.5*r.random());x=x0-r.random()*dw
        while x<x1:
            w=dw*(.6+.8*r.random());cx,cy=x+w/2,y+d/2
            if not(skip and skip(cx,cy)):
                L=[(x,y,w,d)]
                if r.random()<.18:f=.35+.3*r.random();L=[(x,y,w*f,d),(x+w*f,y,w*(1-f),d)]
                for a,b,c,e in L:block(k,(a+c/2,b+e/2,-th/2+(r.random()-.5)*jit*2),(c-gap,e-gap,th),rot((r.random()-.5)*jit,(r.random()-.5)*jit,(r.random()-.5)*jit*.8),.05,.013)
            x+=w
        y+=d
def wallx(k,x0,x1,y,h,rh=.55,bw=1.05,th=.6,hole=None,top=None):
    z=0;i=0
    while z<h:
        x=x0-(.5 if i%2 else 0)*bw
        while x<x1:
            w=bw*(.7+.6*r.random());cx=x+w/2;t=top(cx) if top else h
            if z+rh*.5<t and not(hole and hole(cx,z+rh/2)):block(k,(cx,y+(r.random()-.5)*.09,z+rh/2),(w-.04,th,rh-.04),None,.07,.02)
            x+=w
        z+=rh;i+=1
def wally(k,y0,y1,x,top,rh=.5,bw=1.,th=.62):
    z=0;i=0
    while z<4:
        y=y0-(.5 if i%2 else 0)*bw
        while y<y1:
            w=bw*(.7+.6*r.random());cy=y+w/2
            if z+rh*.5<top(cy):block(k,(x+(r.random()-.5)*.1,cy,z+rh/2),(th,w-.04,rh-.04),rot(0,0,(r.random()-.5)*.05),.07,.02)
            y+=w
        z+=rh;i+=1
def stone(name,cols,rough,noise,bump=.35,moss=None,scale2=9.,em=None):
    m=mat(name,cols,rough,noise,ao=.85);nt=m.node_tree;L=nt.links.new;bs=nt.nodes['Principled BSDF'];at=[n for n in nt.nodes if n.type=='ATTRIBUTE'][0]
    n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale2;n.inputs['Detail'].default_value=8;L(at.outputs['Vector'],n.inputs['Vector']);v=node(nt,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');v.inputs['Scale'].default_value=.9
    w=node(nt,'ShaderNodeVectorMath',operation='ADD');sc2=node(nt,'ShaderNodeVectorMath',operation='SCALE');sc2.inputs['Scale'].default_value=.35;L(n.outputs['Color'],sc2.inputs[0]);L(at.outputs['Vector'],w.inputs[0]);L(sc2.outputs[0],w.inputs[1]);L(w.outputs[0],v.inputs['Vector'])
    rp=node(nt,'ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.0;rp.color_ramp.elements[1].position=.022;L(v.outputs['Distance'],rp.inputs[0]);ma=node(nt,'ShaderNodeMath',operation='MULTIPLY');L(rp.outputs[0],ma.inputs[0]);L(n.outputs['Fac'],ma.inputs[1])
    ad=node(nt,'ShaderNodeMath',operation='ADD');mu=node(nt,'ShaderNodeMath',operation='MULTIPLY');mu.inputs[1].default_value=.5;L(rp.outputs[0],mu.inputs[0]);L(n.outputs['Fac'],ad.inputs[0]);L(mu.outputs[0],ad.inputs[1])
    bp=node(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.08;L(ad.outputs[0],bp.inputs['Height']);L(bp.outputs[0],bs.inputs['Normal'])
    src=bs.inputs['Base Color'].links[0].from_socket
    mx=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mx.inputs[0].default_value=.6;L(src,mx.inputs[6]);L(rp.outputs[0],mx.inputs[7]);src=mx.outputs[2]
    if moss:
        n2=node(nt,'ShaderNodeTexNoise');n2.inputs['Scale'].default_value=.55;n2.inputs['Detail'].default_value=6;tc=node(nt,'ShaderNodeNewGeometry');L(tc.outputs['Position'],n2.inputs['Vector']);r2=node(nt,'ShaderNodeValToRGB');r2.color_ramp.elements[0].position=moss[1];r2.color_ramp.elements[1].position=moss[1]+.12;L(n2.outputs['Fac'],r2.inputs[0]);m2=node(nt,'ShaderNodeMix',data_type='RGBA');L(r2.outputs[0],m2.inputs[0]);L(src,m2.inputs[6]);m2.inputs[7].default_value=(*moss[0],1);src=m2.outputs[2]
    L(src,bs.inputs['Base Color'])
    rr=node(nt,'ShaderNodeMapRange');rr.inputs['To Min'].default_value=rough*.55;rr.inputs['To Max'].default_value=min(1,rough*1.5);L(n.outputs['Fac'],rr.inputs[0]);L(rr.outputs[0],bs.inputs['Roughness']);return m
PROP=M()
ph=r.random(8)*9
rag=lambda t,i:.5+.5*math.sin(t*.55+ph[i])*math.sin(t*1.3+ph[i+1])
if K=='c':
    COL=[(2.5,-3.55),(3.5,-.05),(-1,-3.05)]
    MT.update(floor=stone('fl',[(.3,(.035,.05,.058)),(.5,(.085,.115,.122)),(.72,(.16,.2,.2))],.5,1.1,.5,((.03,.075,.03),.56)),wall=stone('wl',[(.3,(.04,.05,.06)),(.5,(.1,.125,.14)),(.72,(.2,.23,.24))],.75,1.4,.5,((.03,.08,.035),.6)),pil=stone('pl',[(.3,(.13,.125,.11)),(.5,(.27,.26,.225)),(.72,(.46,.44,.38))],.7,1.8,.4,((.05,.1,.04),.6)),
      mort=mat('mo',[(.3,(.01,.016,.012)),(.7,(.028,.05,.022))],.9,2),wood=mat('wd',[(.3,(.05,.025,.012)),(.7,(.17,.085,.04))],.6,4),iron=mat('ir',[(.3,(.02,.02,.025)),(.7,(.07,.07,.08))],.35,4,spec=.8),wax=mat('wx',[(.3,(.45,.4,.28)),(.7,(.6,.55,.42))],.5,3),cloth=mat('cl',[(.3,(.01,.05,.025)),(.7,(.03,.13,.06))],.9,2.5),gold=mat('go',[(.3,(.3,.2,.06)),(.7,(.55,.4,.14))],.35,4,spec=.9),flame=mat('gf',[(0,(.4,1,.5)),(1,(.6,1,.6))],.5,3,em=(.18,1,.32),ems=5))
    MT['bone']=mat('bn',[(.3,(.2,.16,.1)),(.5,(.42,.35,.23)),(.72,(.62,.54,.38))],.6,4,ao=.9)
    slabs('floor',-HX-.3,HX+.3,-HZ-1.2,HZ+.3,1.75,1.45);slabs('floor',-22,-HX-.8,-HZ,HZ+9,1.9,1.6,jit=.07);slabs('floor',HX+.8,22,-HZ,HZ+9,1.9,1.6,jit=.07);slabs('floor',-10,10,HZ+.9,HZ+12,1.9,1.6,jit=.07)
    block('mort',(0,0,-.2),(60,60,.2),None,.01,0)
    Y=HZ+.45;door=lambda x,z:abs(x)<1.12 and z<1.75+math.sqrt(max(0,1.12**2-x*x));nich=lambda x,z:abs(abs(x)-4.9)<.5 and .75<z<2.
    wallx('wall',-11,11,Y,3.75,.47,1.0,.7,lambda x,z:door(x,z) or nich(x,z),lambda x:3.75 if abs(x)<7.4 else 1.6+2.2*rag(x,0))
    for a in np.linspace(0,math.pi,11):block('pil',(C_(a)*1.33,Y-.2,1.72+S_(a)*1.33),(.42,.7,.36),rot(0,-a,0),.06)
    for s in(-1,1):
        for z in(.25,.75,1.25,1.68):block('pil',(s*1.33,Y-.2,z),(.44,.72,.46),None,.06)
        for x in(2.35,7.1):block('wall',(s*x,Y-.42,1.8),(.62,.55,3.7),None,.08);block('pil',(s*x,Y-.45,3.75),(.85,.8,.28),None,.06);block('pil',(s*x,Y-.45,.18),(.85,.8,.36),None,.06)
        block('wall',(s*4.9,Y+.3,1.4),(1.3,.2,1.6));block('pil',(s*4.9,Y-.35,.72),(1.2,.45,.16),None,.04);hskull((s*4.9,Y-.3,.98),.36,-math.pi/2);candle(s*4.9+.33,Y-.42,.8,1);candle(s*4.9-.33,Y-.42,.8,1);light((s*4.9,Y-.6,1.3),(.35,1,.45),9)
        # 旗幟
        n=14;V=[];
        for i in range(n):
            for j in range(9):u=j/8-.5;z=3.35-2.0*i/(n-1);z+=(.22*abs(u)*2 if i==n-1 else 0)+(.1*math.sin(j*2.7) if i==n-1 else 0);V.append((s*3.62+u*1.05,Y-.5-.05*math.sin(u*9+i*.4)*(i/n),z))
        mk('cloth').add(np.array(V),[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(n-1) for j in range(8)],np.array(V)*1.);tube('iron',[(s*3.62-.65,Y-.52,3.38),(s*3.62,Y-.52,3.38),(s*3.62+.65,Y-.52,3.38)],[.05]*3,8);hskull((s*3.62,Y-.58,2.55),.34,-math.pi/2,k='gold')
        # 門邊火把
        p=(s*2.35,Y-.95,2.35);tube('iron',[(s*2.35,Y-.7,1.75),(s*2.35,Y-.95,1.9),p],[.05,.05,.06],8);tube('iron',[(p[0],p[1],2.3),(p[0],p[1],2.45),(p[0],p[1],2.55)],[.08,.19,.21],10);flame((p[0],p[1],2.45),.75);light((p[0],p[1]-.3,2.9),(.3,1,.42),150,.2)
    for i in range(7):block('wood',(-.93+i*.31,Y+.05,1.25),(.29,.14,2.5+.3*C_((i-3)*.5)),None,.03)
    for z in(.6,1.7):block('iron',(0,Y-.06,z),(2.1,.06,.16),None,.02)
    tube('iron',[(.35+.13*C_(a),Y-.15,1.15+.13*S_(a)) for a in np.linspace(0,TAU,14)],[.03]*14,6)
    for s,i in((-1,2),(1,4)):wally('wall',-HZ-2,HZ,s*(HX+.6),lambda y:.55+2.5*rag(y,i)**1.2)
    # 牆外：黑暗中的柱列與微光
    for x,y,h in[(-10,7,3.4),(10.5,5,2.6),(-10.5,0,3),(10.5,-2,3.6),(-11,-6,2.2),(-4.5,14.6,4.6),(4.2,15,3),(0,18.5,5),(-9,18,5),(9,18,4.5)]:column('pil',x,y,h,.62)
    wallx('wall',-22,22,23,8,.6,1.3,.7,None,lambda x:7.9)
    for p in[(-9,3.4),(9.4,1.2),(9,8),(-9.2,-3.8),(-2.6,14),(2.4,16.6),(6.8,14.5),(-6.6,16.4)]:candle(*p);light((*p,.8),(.3,1,.42),70,.2);pile(p[0]+.9,p[1]-.4,5)
    for x,y,n in[(-5.2,9.5,8),(5.1,9.4,9),(-5.35,3.6,7),(5.35,5.9,7),(5.3,-3.6,8),(-5.3,-5.6,9),(5.2,-9.4,7),(-5.1,-9.6,6)]:pile(x,y,n)
    for x,y in[(-4.5,9.2),(4.4,9.6),(-5.45,1.2),(5.45,2.2),(-5.4,-3),(5.45,-6.4)]:candle(x,y,0,4);light((x*.95,y,.75),(.32,1,.45),24,.1)
    for x,y,s in[(-5.4,6.9,1),(5.45,7.6,-1),(5.45,-1.2,-1),(-5.45,-1.2,1)]:  # 墓碑
        R=rot((r.random()-.5)*.2,(r.random()-.5)*.25,s*.25);block('pil',A(x,y,.62),(.85,.26,1.25),R,.12);block('pil',(x,y,.08),(1.15,.6,.2),R,.05)
    for i in range(130):
        s=r.choice([-1,1]);x=s*(HX-.2-abs(r.normal())*.7);rock('wall',A(x,r.uniform(-HZ,HZ),.05),r.uniform(.04,.17),n=6)
    mainB=dict(B);B.clear()
    column('pil',2.5,3.55,2.5,.5);column('pil',-1,3.05,2.75,.5);R=rot(-.06,.05,-.2);block('pil',A(3.5,.05,.75),(1.15,.34,1.5),R,.14);block('pil',(3.5,.05,.1),(1.6,.8,.24),R,.05);hskull((3.47,-.2,1.),.3,-math.pi/2);candle(3.05,-.4,0,3);candle(4.05,-.35,0,2)
    for x,y in[(2.5,3.55),(-1,3.05)]:
        for i in range(7):a=r.uniform(-2.8,-.2)+(r.random()<.4)*3;q=.85+r.random()*.35;rock('pil',A(x+C_(a)*q,y+S_(a)*q,.12),r.uniform(.1,.27),n=8)
    q=A(3.35,2.95,.3);tube('pil',[q-A(.45,.3,0),q,q+A(.45,.3,0)],[.29]*3,18)
    sun(-125,58,1.15,(.62,.75,1),10);sun(60,35,.35,(.3,.5,1));AMB=((.12,.17,.25),.95)
    for x,y in((-3,-4),(3,-5),(0,2)):light((x,y,7),(.5,.75,.85),330,1.2)
else:
    COL=[(-3.6,-4.55),(3.6,-4.55),(-3.6,3.95),(3.6,3.95)]
    MT.update(floor=stone('fl',[(.3,(.10,.105,.16)),(.5,(.185,.195,.27)),(.72,(.3,.31,.4))],.28,.9,.25),pale=stone('pa',[(.3,(.32,.32,.4)),(.5,(.5,.49,.54)),(.72,(.7,.68,.68))],.4,1.2,.3),wall=stone('wl',[(.3,(.16,.155,.24)),(.5,(.3,.29,.38)),(.72,(.48,.46,.52))],.6,1.3,.45),mort=mat('mo',[(.3,(.02,.05,.13)),(.7,(.05,.16,.34))],.6,1.2,em='ramp',ems=.55),gold=mat('go',[(.3,(.42,.3,.12)),(.7,(.75,.58,.28))],.28,4,spec=.9),rock=stone('rk',[(.3,(.03,.03,.07)),(.5,(.08,.075,.15)),(.72,(.17,.15,.26))],.8,1.2,.6),glowl=mat('gl',[(0,(.4,.75,1)),(1,(.5,.85,1))],.5,3,em=(.22,.6,1),ems=3))
    MT['crystal']=mat('cx',[(0,(.05,.03,.25)),(.4,(.06,.14,.62)),(.75,(.18,.5,1)),(1,(.75,.95,1))],.15,0,em='ramp',ems=.7,spec=.8);MT['pil']=MT['pale']
    n1=lambda x,y:math.sin(y*.9+x*2)*math.sin(y*2.1)
    off=lambda x,y:abs(x)>HX+.1+.55*n1(np.sign(x),y) or y<-HZ-1.6
    skp=lambda x,y:off(x,y) or math.hypot(x,y-1)<3.7
    slabs('floor',-HX-1.6,HX+1.6,-HZ-2,HZ+1.2,1.9,1.7,skp,.035,.07,.35)
    block('mort',(0,0,-.3),(2*HX-.6,2*HZ+1.4,.2),None,.01,0)
    # 中央星盤
    def ring(k,r0,r1,n,z,g=.05,al=0):
        z+=.1
        for i in range(n):
            a0,a1=TAU*i/n+al,TAU*(i+1)/n+al;m=6;V=[];zz=z+(r.random()-.5)*.025
            for h in(zz,zz-.3):
                for q in(r0+g/2,r1-g/2):
                    for j in range(m):a=a0+(a1-a0)*j/(m-1);d=g/2/q;a=min(max(a,a0+d),a1-d);V.append((C_(a)*q,1+S_(a)*q,h))
            F=[(j,j+1,m+j+1,m+j)[::-1] for j in range(m-1)]+[(m+j,m+j+1,3*m+j+1,3*m+j)[::-1] for j in range(m-1)]+[(j,j+1,2*m+j+1,2*m+j) for j in range(m-1)]+[(0,m,3*m,2*m)[::-1],(m-1,2*m-1,4*m-1,3*m-1)]
            mk(k).add(np.array(V,float),F,np.array(V)+r.random()*40)
    ring('floor',0.0001,1.5,8,.0);ring('pale',1.5,1.85,16,.03);ring('floor',1.85,3.7,16,.0,al=.2);ring('gold',3.7,3.85,40,.03,.02);ring('pale',3.85,4.6,24,.02);ring('gold',4.6,4.74,40,.03,.02)
    for i in range(8):
        a=TAU*i/8+math.pi/8*0;L=3.5 if i%2==0 else 2.3;w=.42;V=[(C_(a)*L,1+S_(a)*L,.15),(C_(a+math.pi/2)*w,1+S_(a+math.pi/2)*w,.15),(0,1,.23),(C_(a-math.pi/2)*w,1+S_(a-math.pi/2)*w,.15)];mk('pale' if i%2==0 else 'gold').add(np.array(V),[(0,1,2)],np.array(V)*2);mk('gold').add(np.array(V),[(0,2,3)],np.array(V)*2)
    for a in np.linspace(0,TAU,73)[:-1]:
        if int(a*100)%3==0:block('glowl',(C_(a)*4.22,1+S_(a)*4.22,.14),(.1,.1,.06),rotZ(a),.02,0)
    # 島緣岩石
    for i in range(150):
        s=r.choice([-1,1]);y=r.uniform(-HZ-1.5,HZ+1);rock('rock',A(s*(HX+.35+r.random()*.5),y,-.75-r.random()*1.2),(r.uniform(.4,.8),r.uniform(.5,.9),r.uniform(.4,1)),n=8)
    for i in range(60):rock('rock',A(r.uniform(-7,7),-HZ-1.4-r.random()*.6,-.8-r.random()),r.uniform(.5,1),n=8)
    # 北側柱廊
    Y=HZ+.5
    block('pale',(0,Y,.15),(15,1.3,.3),None,.06)
    for x in(-6.6,-4.4,-2.1,2.1,4.4,6.6):column('pale',x,Y,2.9 if abs(x)<6 else 1.7,.36,abs(x)>6,14);
    for x in(-4.4,-2.1,2.1,4.4):block('pale',(x,Y,2.95),(1.05,1.05,.25),None,.05)
    for c,w in((-3.25,1.15),(3.25,1.15),(0,2.1)):
        for a in np.linspace(0,math.pi,11 if w<2 else 17):block('pale',(c+C_(a)*w,Y,3.1+S_(a)*w*.72),(.42,.85,.4),rot(0,-a,0),.05)
    for x in np.arange(-4.6,4.7,.92):
        h=4.35 if abs(x)>2.1 else 4.95;block('pale',(x,Y,h),(.88,1,.42),rot(0,(r.random()-.5)*.03,0),.05)
    for i in range(8):a=TAU*i/8;crystal((0,Y-.62,4.1),(C_(a),0,S_(a)),.62 if i%2==0 else .36,.1)
    ball('glowl',A(0,Y-.68,4.1),.14)
    n=20;V=[(C_(a)*1.55,Y+.1,2.35+S_(a)*2.0 if S_(a)>0 else 2.35+S_(a)*2.05) for a in np.linspace(0,TAU,40)[:-1]];MT['port']=mat('pt',[(.25,(.02,.05,.3)),(.5,(.1,.25,.9)),(.68,(.4,.25,.9)),(.8,(.8,.95,1))],.5,1.6,em='ramp',ems=.42);mk('port').add(np.array(V),[tuple(range(39))[::-1]],np.array(V));light((0,Y-1.2,2.3),(.35,.6,1),110,.6)
    # 兩側矮欄
    for s in(-1,1):
        for y in np.arange(-HZ,HZ,1.15):
            q=rag(y,3+s)
            if q>.36:block('pale',(s*(HX+.15),y,.13),(.7,1.12,.26),rot(0,0,(r.random()-.5)*.05),.05)
            if q>.42:tube('pale',[(s*(HX+.15),y,z) for z in(.25,.4,.6,.8,.95)],[.12,.19,.13,.17,.13],12)
            if q>.55:block('pale',(s*(HX+.15),y,1.05),(.58,1.12,.2),rot(0,0,(r.random()-.5)*.04),.05)
    def cry(x,y,s,z=0,li=1):
        for i in range(8):a=TAU*i/8+r.random();q=.05 if i==0 else .2*s;crystal((x+C_(a)*q,y+S_(a)*q,z-.05),A(C_(a)*q*2,S_(a)*q*2,.8*s),(1.5 if i==0 else .5+r.random()*.6)*s,(.2 if i==0 else .13)*s)
        if li:light((x,y-.4*s,z+.9*s),(.25,.55,1),60*s*s,.2)
    for x,y,s in[(-5.3,8.9,1),(5.3,8.7,1.15),(-5.5,1.6,.75),(5.5,-.8,.9),(-5.4,-6.5,.9),(5.4,-7.6,.75),(-5.6,5.2,.6),(5.6,4.2,.55)]:cry(x,y,s)
    # 浮島
    for x,y,z,s in[(-10.5,9,-1.5,1.7),(10.8,12,0,2),(-9.6,-3,-3,1.4),(10.2,2,-3,1.5),(-10,21,3,2.3),(9.5,-7,-4,1.6),(2,30,4,3),(-9,-10,-4,1.4)]:
        rock('rock',A(x,y,z-s*.75),(s,s*.9,s*1.05),n=20,am=.3);rock('floor',A(x,y,z+.02),(s*.98,s*.86,.22),n=14,am=.12);cry(x+s*.3,y,s*.55,z,1);column('pale',x-s*.4,y+.2,s*1.1,s*.2,True,10,False)
    for i in range(46):x=r.choice([-1,1])*r.uniform(7.8,15);rock('rock',A(x,r.uniform(-12,26),r.uniform(-7,2)),r.uniform(.1,.42),n=7)
    # 星海
    m=bpy.data.materials.new('sky');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();L=nt.links.new;o=node(nt,'ShaderNodeOutputMaterial');e=node(nt,'ShaderNodeEmission');tc=node(nt,'ShaderNodeTexCoord');n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=11.;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;n.inputs['Distortion'].default_value=1.1;L(tc.outputs['Generated'],n.inputs['Vector']);rp=node(nt,'ShaderNodeValToRGB')
    for i,(p,c) in enumerate([(.3,(.004,.006,.03)),(.46,(.012,.025,.12)),(.56,(.05,.05,.32)),(.65,(.2,.08,.45)),(.76,(.25,.5,.95))]):
        el=rp.color_ramp.elements
        if i>=len(el):el.new(p)
        el[i].position=p;el[i].color=(*c,1)
    L(n.outputs['Fac'],rp.inputs[0]);v=node(nt,'ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=210;L(tc.outputs['Generated'],v.inputs['Vector']);s2=node(nt,'ShaderNodeValToRGB');s2.color_ramp.elements[0].color=(1,1,1,1);s2.color_ramp.elements[0].position=.05;s2.color_ramp.elements[1].color=(0,0,0,1);s2.color_ramp.elements[1].position=.13;L(v.outputs['Distance'],s2.inputs[0]);ad=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='ADD');ad.inputs[0].default_value=.8;L(rp.outputs[0],ad.inputs[6]);L(s2.outputs[0],ad.inputs[7]);L(ad.outputs[2],e.inputs[0]);L(e.outputs[0],o.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=320,location=(0,60,-24));bpy.context.object.data.materials.append(m)
    mainB=dict(B);B.clear()
    for x,z in COL:
        column('pale',x,-z,2.55,.5,True,14)
        for i in range(6):a=TAU*i/6+r.random()*.6;crystal((x+C_(a)*.62,-z+S_(a)*.62,.15),(C_(a)*.8,S_(a)*.8,.9),.7+r.random()*.55,.14)
        for i in range(3):a=-math.pi/2+(i-1)*1.1;crystal((x+C_(a)*.42,-z+S_(a)*.42,1.3+r.random()*.6),(C_(a),S_(a),.7),.6,.12)
        light((x,-z-.9,1.),(.25,.55,1),42,.2)
    sun(-130,50,2.0,(1,.9,.82),5);sun(50,28,1.3,(.45,.45,1));AMB=((.22,.26,.5),.6)
def dump(D_,hold=False):
    for k,m in D_.items():
        V=np.vstack(m.v);me=bpy.data.meshes.new(k);me.from_pydata(V.tolist(),[],m.f);a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.vstack(m.r).astype('f').ravel());me.materials.append(MT[k])
        if k!='crystal':
            me.shade_smooth()
        me.update();o=bpy.data.objects.new(k,me);sc.collection.objects.link(o);yield o
O1=list(dump(mainB));O2=list(dump(B))
c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.angle_y=math.radians(28);co=bpy.data.objects.new('c',c);co.location=(0,-37.424743541532735,29.78595181716534);co.rotation_euler=(math.pi/2-2*math.asin(.30505863644344355),0,0);sc.collection.objects.link(co);sc.camera=co;c.clip_end=300
setup(int(864*SCL),int(1380*SCL),SMP);w=sc.world.node_tree.nodes['Background'];w.inputs[0].default_value=(*AMB[0],1);w.inputs[1].default_value=AMB[1];sc.cycles.max_bounces=4;sc.render.film_transparent=False;sc.view_settings.exposure=.28 if K=='c' else .05
t=__import__('time').time();shot(D+f'bg_{K}.png');print('main',round(__import__('time').time()-t))
if SCL>.9:
    for o in O1:o.is_holdout=True
    sc.render.film_transparent=True;sc.cycles.samples=16;shot(D+f'bg_{K}_m.png')

def kuwa(fn,out,rad=2,mask=False):
    im=Image.open(fn).convert('RGBA');a=np.asarray(im).astype(float)/255;c=a[...,:3];l=c.mean(-1);k=rad+1;M_=[];S__=[]
    for dy in(0,-rad):
        for dx in(0,-rad):
            o=(-(dy+rad//2),-(dx+rad//2));f=lambda q:ndi.uniform_filter(q,k,origin=o,mode='nearest');m=np.stack([f(c[...,i]) for i in range(3)],-1);v=f(l*l)-f(l)**2;M_.append(m);S__.append(v)
    b=np.argmin(np.array(S__),0);q=np.take_along_axis(np.array(M_),b[None,...,None],0)[0];q=c*.35+q*.65;g=q.mean(-1,keepdims=True);q=np.clip(g+(q-g)*1.12,0,1)
    if not mask:
        br=np.clip(q.max(-1)-.62,0,1)[...,None]*q;gl=sum(w*np.stack([ndi.gaussian_filter(br[...,i],s_) for i in range(3)],-1) for s_,w in((6,.8),(18,.8),(45,.7)));q=1-(1-q)*(1-np.clip(gl,0,1))
    Image.fromarray((np.concatenate([q,a[...,3:]],-1)*255).astype('uint8')).save(out)
kuwa(D+f'bg_{K}.png',D+f'bg_{K}_p.png')
if SCL>.9:
    # 遮擋層用同一張成品的顏色，邊緣才不會有色差
    kuwa(D+f'bg_{K}_m.png',D+'t_m.png',mask=True);p=Image.open(D+f'bg_{K}_p.png').convert('RGB');p.putalpha(Image.open(D+f'bg_{K}_m.png').getchannel('A'));p.save(D+f'bg_{K}_o.png')
