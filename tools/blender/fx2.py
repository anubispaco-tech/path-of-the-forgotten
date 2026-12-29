# 四招技能：m 隕石、i 冰霜新星、h 亡者之手、v 黑洞。鏡頭角度與遊戲相同，圖面直接正對鏡頭貼上
from scene import *
from scipy import ndimage as ndi
w=sys.argv[1];only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
EL=35.5;W_,H_=480,480;CF=dict(m=(7.4,20,1.15),i=(9.4,20,.2),h=(6.2,22,1.0),v=(9.4,16,.55))[w]   # 視野寬、格數、中心高度
cam(az=-90,el=EL,scale=CF[0],at=(0,0,CF[2]));lights();setup(W_,H_,20);N=CF[1];os.makedirs(D+'f2',exist_ok=True)
def emi(name,stops,s,fres=False,noise=2.2,alpha=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();L=nt.links.new;o=node(nt,'ShaderNodeOutputMaterial');e=node(nt,'ShaderNodeEmission');at=node(nt,'ShaderNodeAttribute',attribute_name='rest');n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=noise;n.inputs['Detail'].default_value=6;L(at.outputs['Vector'],n.inputs['Vector']);src=n.outputs['Fac']
    if fres:
        lw=node(nt,'ShaderNodeLayerWeight');lw.inputs[0].default_value=.45;a=node(nt,'ShaderNodeMath',operation='MULTIPLY_ADD');a.inputs[1].default_value=-.62;L(lw.outputs['Facing'],a.inputs[0]);b=node(nt,'ShaderNodeMath',operation='ADD');b.inputs[1].default_value=.42;L(src,b.inputs[0]);L(b.outputs[0],a.inputs[2]);src=a.outputs[0]
    r=node(nt,'ShaderNodeValToRGB');el=r.color_ramp.elements
    while len(el)<len(stops):el.new(.5)
    for q,(p,c) in zip(el,stops):q.position=p;q.color=(*c,1)
    L(src,r.inputs[0]);L(r.outputs[0],e.inputs[0]);e.inputs[1].default_value=s
    if alpha:
        # 地面光：靠雜訊與內外緣漸淡
        x=node(nt,'ShaderNodeSeparateXYZ');L(at.outputs['Vector'],x.inputs[0]);ed=node(nt,'ShaderNodeValToRGB');q=ed.color_ramp.elements;q[0].position=0;q[0].color=(alpha[0],)*3+(1,);q[1].position=1;q[1].color=(0,0,0,1);mid=q.new(alpha[1]);mid.color=(1,1,1,1);L(x.outputs[2],ed.inputs[0])
        nr=node(nt,'ShaderNodeMapRange');nr.inputs[1].default_value=.34;nr.inputs[2].default_value=.62;L(n.outputs['Fac'],nr.inputs[0]);mu=node(nt,'ShaderNodeMath',operation='MULTIPLY');L(nr.outputs[0],mu.inputs[0]);L(ed.outputs[0],mu.inputs[1]);t=node(nt,'ShaderNodeBsdfTransparent');mx=node(nt,'ShaderNodeMixShader');L(mu.outputs[0],mx.inputs[0]);L(t.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0])
    else:L(e.outputs[0],o.inputs[0])
    return m
FIRE=[(.12,(.02,.004,.004)),(.3,(.2,.012,.004)),(.46,(.75,.075,.005)),(.62,(1,.3,.02)),(.78,(1,.72,.18)),(.95,(1,.95,.7))]
MT['fire']=emi('fire',FIRE,.95,True);MT['smoke']=mat('smoke',[(.3,(.025,.018,.02)),(.7,(.11,.075,.07))],.95,1.6,ao=.7)
MT['rock']=mat('rock',[(.3,(.05,.03,.025)),(.7,(.2,.13,.1))],.8,3,ao=.6);MT['lava']=emi('lava',[(.4,(.02,.008,.008)),(.5,(.35,.02,.004)),(.57,(1,.2,.012)),(.68,(1,.7,.2))],1.,noise=3);MT['lavag']=emi('lavag',[(.36,(.12,.008,.004)),(.5,(.6,.05,.005)),(.62,(1,.28,.02)),(.74,(1,.75,.25))],.95,noise=2.4,alpha=(1,.5));MT['wave']=emi('wave',[(.35,(.6,.06,.005)),(.55,(1,.3,.03)),(.72,(1,.8,.35))],.9,noise=2.2,alpha=(0,.75))
MT['ice']=mat('ice',[(0,(.01,.05,.25)),(.4,(.03,.22,.6)),(.75,(.16,.6,.95)),(1,(.9,1,1))],.12,0,em='ramp',ems=.3,spec=.9);MT['snow']=emi('snow',[(.15,(.06,.25,.6)),(.45,(.25,.6,.95)),(.75,(.85,.97,1))],.9,True);MT['frost']=emi('frost',[(.34,(.02,.12,.4)),(.5,(.08,.4,.8)),(.62,(.4,.8,1)),(.72,(.95,1,1))],.85,noise=2.6,alpha=(1,.6));MT['snowb']=emi('snowb',[(.3,(.15,.45,.85)),(.6,(.7,.92,1))],.9,noise=2.4,alpha=(0,.7))
MT['soul']=emi('soul',[(.15,(.005,.06,.02)),(.42,(.02,.35,.08)),(.65,(.15,.85,.2)),(.88,(.8,1,.6))],.95,True);MT['soulg']=emi('soulg',[(.34,(.004,.08,.03)),(.5,(.015,.28,.08)),(.62,(.08,.7,.18)),(.74,(.6,1,.5))],.9,noise=1.8,alpha=(1,.45));MT['void']=emi('void',[(0,(0,0,0)),(1,(0,0,.004))],1);MT['disk']=emi('disk',[(.32,(.02,.004,.12)),(.47,(.12,.02,.5)),(.58,(.42,.12,1)),(.7,(1,.75,1))],1.0,noise=1.9);DS=[(.34,(.015,.003,.1)),(.48,(.1,.015,.45)),(.59,(.4,.1,1)),(.7,(1,.7,1))];MT['d0']=emi('d0',DS,1.25,noise=1.9,alpha=(.9,.45));MT['d1']=emi('d1',DS,.95,noise=2,alpha=(.1,.5));MT['d2']=emi('d2',DS,.8,noise=2,alpha=(.05,.4))
def nz3(P,f,s=0):x,y,z=(P*f+s).T;return (np.sin(x*1.7+np.sin(y*1.3+1))*np.sin(y*1.9+np.sin(z*1.1))+np.sin(z*2.3+np.sin(x*1.7+2)))*.5
def blob(k,c,s,o=0,am=.3,n=13,T_=0,hemi=False):
    if s<.03:return
    m=n*2;V=np.array([(S_(math.pi*i/n)*C_(TAU*j/m),S_(math.pi*i/n)*S_(TAU*j/m),C_(math.pi*i/n)) for i in range(n+1) for j in range(m)]);U=V*(1+am*nz3(V,2.1,o+T_)+am*.55*nz3(V,4.8,o+T_*2))[:,None]
    mk(k).add(U*s+np.array(c,float),[(i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)],V*1.6+A(o,0,-T_*1.2))
def band(k,r0,r1,z,ph=0,n=72,wob=.0,f=None,op=1):
    V=[];q=[]
    for j in range(n):
        a=TAU*j/n
        for t in np.linspace(0,1,6):
            R=r0+(r1-r0)*t+wob*math.sin(a*7+ph*3)*t;V.append((C_(a)*R,S_(a)*R,z+(f(t) if f else 0)));q.append((C_(a+ph+t*1.4)*2.2,S_(a+ph+t*1.4)*2.2,t*1.2))
    mk(k).add(np.array(V),[(j*6+i,((j+1)%n)*6+i,((j+1)%n)*6+i+1,j*6+i+1) for j in range(n) for i in range(5)],np.array(q))
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.012));bpy.context.object.is_holdout=True
eo=lambda x:1-(1-min(1,max(0,x)))**3
def back(x):x=min(1,max(0,x));return 1+2.4*(x-1)**3+1.4*(x-1)**2
r=np.random.default_rng(11)
# ---- 隨機參數先抽好，每格才連續 ----
PF=[(r.random()*TAU,r.uniform(.3,1),r.uniform(.45,1),r.random()*40,r.uniform(.3,1.5)) for _ in range(16)];RK=[(r.random()*TAU,r.uniform(1.4,3.4),r.uniform(2.2,5.2),r.uniform(.07,.2),r.random()*40) for _ in range(20)]
IC=[]
for ring_,(R,n,h) in enumerate([(.75,9,1.0),(1.75,15,1.35),(2.85,21,1.75),(3.75,26,1.25)]):
    for i in range(n):a=TAU*i/n+r.random()*.25;IC.append((a,R+r.uniform(-.2,.2),h*r.uniform(.6,1.15),r.uniform(.1,.19),ring_))
IC2=[]
for R_,n,h in((.0,1,1.9),(1.55,6,1.5),(2.75,10,1.7),(3.75,13,1.25)):
    for i in range(n):
        a0=TAU*i/n+r.random()*.35;cx,cy=C_(a0)*R_,S_(a0)*R_
        for j in range(6):
            b=TAU*j/6+r.random();q=0 if j==0 else .26;x,y=cx+C_(b)*q,cy+S_(b)*q;IC2.append((x,y,h*(r.uniform(.85,1.15) if j==0 else r.uniform(.35,.72)),(.23 if j==0 else .15)*r.uniform(.85,1.2),(C_(b)*.5*(j>0)+C_(a0)*.32*(R_>0),S_(b)*.5*(j>0)+S_(a0)*.32*(R_>0))))
SN=[(r.random()*TAU,r.uniform(.4,4),r.uniform(.4,2.4),r.uniform(.03,.08)) for _ in range(60)]
VK=[(r.random()*TAU,r.uniform(1.6,4.1),r.uniform(.05,.2),r.uniform(-.25,.7),r.random()*40) for _ in range(46)]
def hand(x,y,yaw,s,rise,curl,k='bone'):
    # 骷髏巨手：腕、掌骨、五指三節
    R=rotZ(yaw);O=A(x,y,-2.6*s+rise*2.6*s);W=lambda p:O+R@(np.array(p,float)*s)
    for q in(-.16,.16):bone(W((q,0,-.6)),W((q*.9,0,1.15)),.14*s)
    for i in range(5):ball(k,W((-.26+.13*i,.02*(i%2),1.22+.05*S_(i*2))),.13*s,n=6)
    for i,(bx,ln) in enumerate([(-.42,.8),(-.2,1.),(.02,1.06),(.24,.96)]):
        p=A(bx,0,1.3);e=A(bx*1.75,-.06,1.3+.72*ln);bone(W(p),W(e),.105*s);a=.15+curl*.55;sp=bx*.75
        for L_ in(.5,.38,.3):
            d=A(sp*C_(a)*.6,-S_(a),C_(a));n_=e+nz(d)*L_*ln;bone(W(e),W(n_),.088*s)
            if L_==.3:u=np.linspace(0,1,7);tube('claw',[W(n_+nz(d+A(0,-.4*t,-.25*t))*.3*t) for t in u],.07*s*(1-u*.95),8)
            e=n_;a+=.25+curl*.75
    e=A(.36,0,1.25)
    for i,L_ in enumerate((.5,.42,.32)):d=A(.85-.35*i-curl*.4,-.25-curl*.45*i,.55+.1*i);n_=e+nz(d)*L_;bone(W(e),W(n_),.1*s);e=n_
    u=np.linspace(0,1,7);tube('claw',[W(e+nz(A(.1-curl*.4,-.6,.7))*.28*t) for t in u],.075*s*(1-u*.95),8)
HD=[(0,.1,0.05,1.2,0),(-1.55,.45,.5,.8,.1),(1.6,.35,-.5,.85,.07),(-.9,-1.0,.2,.6,.16),(1.05,-1.05,-.25,.62,.2)];DB=[(r.random()*TAU,r.uniform(.5,1.4),r.uniform(.06,.2),r.random()*30) for _ in range(34)]
fr_=lambda t:t
for i in(only or range(N)):
    B.clear();t=i/(N-1);ol=.016
    if w=='m':
        if t<.24:                                    # 落下
            q=t/.24;p=A(-1.9*(1-q),.0,4.6*(1-q)+.35);blob('lava',p,.62,3,.22,T_=0);d=A(-.38,0,.92)
            for j in range(9):u=(j+1)/9;blob('fire',p+d*(.35+u*2.1)+A(S_(j*2+i)*.1,0,0),.62*(1-u)**.8+.06,j*3,.28,T_=i*.5)
        else:
            q=(t-.24)/.76
            band('lavag',0,2.3*eo(q*4)*(1-.35*q),.02,.0,wob=.16)
            if q<.42:band('wave',2.2*eo(q*2.6)-.1,2.2*eo(q*2.6)+.42*(1-q/.42)+.05,.06,i*.1,f=lambda t:.35*S_(t*3.1)*(1-q/.42))
            for a,ra,s,o,h in PF:
                g=eo(q*3.2);z=h*g*1.15+q*1.5+.2;ra2=ra*1.05*g*(1+.25*q);c=(C_(a)*ra2,S_(a)*ra2*.8,z);fs=s*1.02*g*max(0,1-(q*1.75)**1.7)
                if q<.62:blob('fire',c,fs,o,.3,T_=q*2)
                if q>.12:blob('smoke',A(*c)*A(1.12,1.12,1.12)+A(0,.35,.3),s*.8*eo((q-.12)*2.4)*max(0,1-max(0,q-.4)/.6)**.8,o+5,.26,T_=q*1.2)
            blob('fire',(0,0,.4),1.35*eo(q*5)*max(0,1-q*2.1),9,.18,T_=q*3)
            for a,v,vz,s,o in RK:
                z=.2+vz*q*1.35-5.2*q*q;
                if z>-.05:blob('lava' if o>22 else 'rock',(C_(a)*v*q*1.25,S_(a)*v*q,z),s*(1-q*.4),o,.3,n=6)
    if w=='i':
        q=t;front=4.3*eo(q*2.2)
        band('frost',0,min(4.4,front+.2)*(1 if q<.7 else 1),.0,0,wob=.12) if q<.99 else None
        for a,R,h,wd,rg in IC2:
            rr_=math.hypot(a,R);dl=rr_/4.3*.22;g=back((q-dl)/.14);f=1-max(0,(q-.62-dl*.6)/.25)
            if q>dl and f>.02:crystal((a,R,-.08),(rg[0],rg[1],1),h*g*f,wd*(.4+.6*f),'ice')
        if q<.45:
            k=1-q/.45;band('snowb',front-.5,front+.7*k,.05,i*.2,wob=.1,f=lambda t:.75*k*S_(t*3.1))
            for j in range(26):a=TAU*j/26+j;blob('snow',(C_(a)*(front+.25),S_(a)*(front+.25),.25+.25*S_(j*3)),.42*k*(.6+.4*S_(j*5)**2),j*2,.3,n=8,T_=q*3)
        for a,R,h,s in SN:
            if front>R:g=(q-R/12);crystal((C_(a)*R*(1+.12*g),S_(a)*R*(1+.12*g),h*g*1.5+.2),(S_(a+q*4),C_(a*3+q*5),.6),s*3.2*max(0,1-g),s*max(0,1-g),'ice')
        ol=.013
    if w=='h':
        for j,(x,y,yaw,s,dl) in enumerate(HD):
            g=back((t-dl*.5-.04)/.2);dn=max(0,(t-.72-dl*.3)/.25);rs=g*(1-min(1,dn)**2);cu=max(0,min(1,(t-dl*.5-.3)/.16));cu=cu*cu*(3-2*cu)
            if rs>.03:hand(x,y,yaw+.08*S_(t*20+j)*(1-cu),s,rs,cu)
            q=min(1,max(0,(t-dl*.5)/.12))
            if q>0:
                f=1-max(0,(t-.8)/.2);blob('soul',(x,y,-.05),.62*s*q*f,j*7,.12,T_=t*3) if 0 else band_at(x,y,.75*s*q*f,i) if 0 else None
                for a,ra,sz,o in DB[j*6:j*6+7]:blob('rock',(x+C_(a)*(.55*s+ra*.25*q),y+S_(a)*(.5*s+ra*.2*q)*.9,.03+.0*q),sz*(1.2*s)*f,o,.3,n=6)
                for a,ra,sz,o in DB[:9]:
                    u=((t*1.5+o)%1);blob('soul',(x+C_(a)*.5*s*(1-u*.4),y+S_(a)*.45*s,u*1.7*s),.17*s*S_(u*3.1)*f*q,o,.35,n=7,T_=t*4)
        band('soulg',0,2.9*eo(t*5)*(1-max(0,(t-.8)/.2)),.01,t*2,wob=.18)
    if w=='v':
        g=eo(t*3.2);f=1-max(0,(t-.84)/.16);s=g*f*(1+.05*S_(i*1.6));cz=.75
        
        for kk,z0,a,b,ph in(('d2',0,2.2,4.1,t*4.5),('d1',.03,1.3,2.9,t*6.5),('d0',.06,.8,1.75,t*9)):band(kk,a*s,b*s,.12+z0,ph,wob=.1,f=lambda q:-.1*q)
        ball('void',A(0,0,cz),.86*s,n=18);n=60;P=[(C_(a)*1.02*s,0-.0,cz+S_(a)*1.02*s) for a in np.linspace(0,TAU,n)];Rm=rotY(0);ax=rot_=np.array([[1,0,0],[0,S_(math.radians(EL)),C_(math.radians(EL))],[0,-C_(math.radians(EL)),S_(math.radians(EL))]])
        P=[A(0,0,cz)+(A(1,0,0)*C_(a)+A(0,S_(math.radians(EL)),C_(math.radians(EL)))*S_(a))*1.0*s for a in np.linspace(0,TAU,n)];tube('disk',P,[.075*s*(1+.3*S_(a*3+t*14)) for a in np.linspace(0,TAU,n)],8,cap=False,off=t*8)
        for a,R,sz,h,o in VK:
            u=(t*1.25+o)%1;ra=R*(1-u)**.8+.75;an=a+3.2*u*u+t*2.5;blob('rock' if o<26 else 'disk',(C_(an)*ra,S_(an)*ra,.35+h*(1-u)+.4*u),sz*min(1,u*5)*(1-u*.75)*f*g*1.3,o,.3,n=6)
        if t>.84:q=(t-.84)/.16;band('wave' if 0 else 'd1',3.6*eo(q),3.6*eo(q)+1.1*(1-q)+.05,.1,i*.3,f=lambda t:.5*(1-q)*S_(t*3.1))
    for o in list(OB):pass
    push2=push;
    # push() 只替特定材質描邊，這裡補上岩石與冰
    for o in OB:me=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    OB.clear()
    for k,m in B.items():
        if not m.v:continue
        V=np.vstack(m.v);me=bpy.data.meshes.new(k);me.from_pydata(V.tolist(),[],m.f);a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.vstack(m.r).astype('f').ravel());me.materials.append(MT[k])
        if k not in('crystal','ice'):me.shade_smooth()
        me.update();o=bpy.data.objects.new(k,me);sc.collection.objects.link(o);OB.append(o)
        if k in('bone','claw','rock','ice'):
            nn=np.empty(len(V)*3,'f');me.vertex_normals.foreach_get('vector',nn);h=bpy.data.meshes.new(k+'o');h.from_pydata((V+nn.reshape(-1,3)*ol).tolist(),[],m.f);h.materials.append(OM);h.update();q_=bpy.data.objects.new(k+'o',h);sc.collection.objects.link(q_);OB.append(q_)
    fn=D+f'f2/{w}{i:02d}.png';shot(fn+'.t.png');im=Image.open(fn+'.t.png').convert('RGBA');a=np.asarray(im).astype(float)/255;al=a[...,3:];pm=a[...,:3]*al
    # 光暈：取各自顏色的亮部
    br=np.clip(pm.max(-1)-.62,0,1)[...,None]*pm*.75;gl=sum(wt*np.stack([ndi.gaussian_filter(br[...,c],s_) for c in range(3)],-1) for s_,wt in((4,.9),(12,1.1),(26,1.)))
    if w=='v':gl=gl*(1-.0*al)
    out=1-(1-pm)*(1-np.clip(gl,0,1));na=np.maximum(al,np.clip(gl.max(-1,keepdims=True)*1.15,0,1));out=np.minimum(out,na)
    fade=1
    if t>.8 and w in'mi':fade=1-(t-.8)/.24
    rgb=np.where(na>.004,out/np.maximum(na,.004),0);Image.fromarray((np.clip(np.concatenate([rgb,na*fade],-1),0,1)*255).astype('uint8')).save(fn)
