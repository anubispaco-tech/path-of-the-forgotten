# 雪原物件與飛行武器：python3 snow.py props|items [名稱]
import sys;MODE=sys.argv[1];ONLY=sys.argv[2:] ;sys.argv=['bg.py','c','1','32']
src=open('/home/claude/work/bl/bg.py').read();exec(src[:src.index('PROP=M()')])
from scipy import ndimage as ndi
def snowy(m,lo=.35,hi=.62):
    nt=m.node_tree;L=nt.links.new;bs=nt.nodes['Principled BSDF'];src=bs.inputs['Base Color'].links[0].from_socket;g=node(nt,'ShaderNodeNewGeometry');x=node(nt,'ShaderNodeSeparateXYZ');L(g.outputs['Normal'],x.inputs[0]);n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=3.2;L(g.outputs['Position'],n.inputs['Vector'])
    a=node(nt,'ShaderNodeMath',operation='MULTIPLY_ADD');a.inputs[1].default_value=.5;L(n.outputs['Fac'],a.inputs[0]);L(x.outputs[2],a.inputs[2]);r_=node(nt,'ShaderNodeMapRange');r_.inputs[1].default_value=lo+.25;r_.inputs[2].default_value=hi+.25;L(a.outputs[0],r_.inputs[0]);mx=node(nt,'ShaderNodeMix',data_type='RGBA');L(r_.outputs[0],mx.inputs[0]);L(src,mx.inputs[6]);mx.inputs[7].default_value=(.78,.88,1,1);L(mx.outputs[2],bs.inputs['Base Color']);return m
MT.update(rock=snowy(stone('rk',[(.3,(.07,.085,.12)),(.5,(.16,.19,.25)),(.72,(.3,.34,.42))],.8,1.2,.6)),pil=snowy(stone('pl',[(.3,(.13,.15,.2)),(.5,(.27,.31,.39)),(.72,(.45,.5,.58))],.7,1.8,.4)),snow=mat('sn',[(.3,(.6,.72,.92)),(.7,(.88,.94,1))],.75,2.4,ao=.55),
 leaf=snowy(mat('lf',[(.3,(.012,.04,.045)),(.5,(.03,.1,.09)),(.72,(.08,.19,.15))],.7,6,ao=.8),.42,.72),wood=snowy(mat('wd',[(.3,(.05,.032,.03)),(.7,(.18,.125,.1))],.8,5,ao=.7),.5,.75),iron=mat('ir',[(.3,(.05,.06,.08)),(.7,(.25,.28,.34))],.35,4,ao=.6,spec=.9),cloth=mat('cl',[(.3,(.12,.02,.03)),(.7,(.35,.06,.07))],.9,2.5),gold=mat('go',[(.3,(.4,.25,.05)),(.7,(.85,.6,.2))],.28,4,ao=.4,spec=.9),
 crystal=mat('ice',[(0,(.02,.08,.3)),(.45,(.05,.35,.75)),(.8,(.3,.75,1)),(1,(.95,1,1))],.12,0,em='ramp',ems=.32,spec=.9),flame=mat('bf',[(0,(.4,.8,1)),(1,(.6,.9,1))],.5,3,em=(.12,.5,1),ems=4),
 steel=mat('st',[(.3,(.35,.4,.5)),(.7,(.8,.86,.95))],.2,4,ao=.3,spec=1),dark=mat('dk',[(.3,(.03,.01,.07)),(.7,(.16,.07,.32))],.25,4,ao=.3,spec=1),edge=mat('ed',[(0,(.6,.3,1)),(1,(.7,.4,1))],.5,3,em=(.4,.12,1),ems=3),holy=mat('hl',[(0,(1,.8,.3)),(1,(1,.9,.5))],.5,3,em=(1,.55,.1),ems=2.2),teal=mat('tl',[(.3,(.02,.2,.2)),(.7,(.1,.6,.5))],.4,4,em=(.05,.8,.6),ems=.5),feath=mat('ft',[(.3,(.05,.18,.2)),(.7,(.5,.9,.85))],.5,5,em=(.1,.6,.55),ems=.5))
MT['wax']=mat('wx',[(.3,(.45,.4,.28)),(.7,(.6,.55,.42))],.5,3)
if MODE!='props':MT['wood']=mat('wd2',[(.3,(.08,.04,.02)),(.7,(.28,.15,.07))],.6,5,ao=.5);MT['steel']=mat('st2',[(.3,(.2,.24,.33)),(.7,(.55,.62,.74))],.2,4,ao=.3,spec=1)
MT['bone']=snowy(mat('bn',[(.3,(.25,.2,.14)),(.5,(.5,.42,.3)),(.72,(.72,.64,.48))],.6,4,ao=.9),.55,.8)
def mound(x,y,s,h=.3):rock('snow',A(x,y,0),(s,s*.8,h),n=14,am=.12)
def pine(H,W,seed):
    q=np.random.default_rng(seed);tube('wood',[(0,0,0),(.03,0,H*.4),(0,0,H*.9)],[.17,.12,.04],9);n=7
    for i in range(n):
        k=i/(n-1);z=H*(.2+.72*k);R=W*(1-k)**.85+.16;m=11 if k<.7 else 8
        for j in range(m):
            a=TAU*j/m+i*.6+q.random()*.25;d=A(C_(a),S_(a),0);L=R*q.uniform(.82,1.15);u=np.linspace(0,1,6);P=np.array([A(0,0,z)+d*L*t+A(0,0,.16*H*.3*(1-t)-.42*L*t*t) for t in u]);tube('leaf',P,[.05+.3*L*.62*math.sin(math.pi*min(1,.18+t*.86)) for t in u],8,flat=1.0 if False else .55,up=(0,0,1))
    crystal((0,0,H*.9),(0,0,1),H*.13,.09,'leaf');mound(0,0,W*.75,.22)
def dead(seed):
    q=np.random.default_rng(seed)
    def br(p,d,l,r_,lv):
        n=6;P=[p];
        for i in range(n):d=nz(d+A(*(q.random(3)-.5))*.42+A(0,0,.06));P.append(P[-1]+d*l/n)
        tube('wood',P,np.linspace(r_,r_*.45,n+1),8)
        if lv<3:
            for i in range(3 if lv<2 else 2):k=q.integers(2,n+1);a=q.random()*TAU;br(P[k],nz(d*.6+A(C_(a),S_(a)*.7,.45)),l*.62,r_*.5,lv+1)
    br(A(0,0,-.1),A(.08,0,1),1.9,.2,0);mound(0,0,.8,.24)
def sword(k1,k2,L=1.,w=.09):
    # 劍尖朝 +x
    V=[(0,-w,0),(0,w,0),(0,0,.03),(L*.86,-w*.8,0),(L*.86,w*.8,0),(L*.86,0,.03),(L,0,0),(0,0,-.03),(L*.86,0,-.03)];F=[(0,3,5,2),(2,5,4,1),(3,6,5),(5,6,4),(0,7,8,3),(7,1,4,8),(3,8,6),(8,4,6)];return np.array(V,float),F
def swordAt(p,R,L,w,blade='steel',grip='gold'):
    V,F=sword(0,0,L,w);mk(blade).add(V@R.T+p,F,V*3);block(grip,p+R@A(-.03*L,0,0),(.07*L,.42*L,.07*L),R,.02,0);tube('wood' if grip!='edge' else 'dark',[p+R@A(-.05*L,0,0),p+R@A(-.3*L,0,0)],[.035*L]*2,8);ball(grip,p+R@A(-.33*L,0,0),.055*L,n=8)
def P_pine1():pine(4.4,1.5,1)
def P_pine2():pine(3.3,1.25,5)
def P_dead():dead(4)
def P_ice():
    for i in range(11):a=TAU*i/11+r.random()*.4;q=0 if i==0 else .22+.4*r.random();crystal((C_(a)*q,S_(a)*q*.8,-.05),(C_(a)*q*1.3,S_(a)*q,1),2.6 if i==0 else r.uniform(.8,1.8),.32 if i==0 else r.uniform(.14,.24))
    mound(0,0,.95,.2)
def P_spire():
    for i in range(16):a=TAU*i/16*2.4;q=.12*i**.75;crystal((C_(a)*q,S_(a)*q*.7,-.1),(.35+C_(a)*.25*q,S_(a)*.2,1),max(.6,4.2-.26*i)*r.uniform(.85,1.1),max(.12,.42-.018*i))
    mound(.1,0,1.3,.25)
    for i in range(4):rock('rock',A(r.uniform(-1.2,1.2),-.5-r.random()*.3,.05),r.uniform(.14,.3),n=8)
def P_grave():
    R=rot(-.05,.07,-.15);block('pil',A(0,0,.75),(1.05,.32,1.5),R,.13);block('pil',(0,0,.08),(1.5,.8,.22),R,.05);hskull((0,-.2,.95),.3,-math.pi/2);mound(.3,-.35,.75,.2);mound(-.6,-.2,.45,.16);candle(.62,-.42,.1,2)
def P_sword():
    swordAt(A(0,0,.95),rot(0,math.pi/2+.14,0),1.25,.12);mound(0,0,.7,.32);hskull((.42,-.42,.18),.24,-math.pi/2+.5,.15);tube('cloth',[(0,-.02,1.05),(.18,-.06,.9),(.32,-.04,.95),(.5,-.05,.78)],[.03,.09,.11,.03],8,flat=.25)
def P_arch():
    for s in(-1,1):
        for i in range(5 if s<0 else 3):block('pil',(s*1.35,0,.3+i*.52),(.62,.62,.5),rot(0,0,(r.random()-.5)*.1),.07)
        block('pil',(s*1.35,0,.02),(.9,.85,.2))
    for a in np.linspace(math.pi,math.pi*.42,7):block('pil',(C_(a)*1.35,0,2.75+S_(a)*1.2),(.5,.6,.46),rot(0,-a,0),.06)
    rock('pil',A(.5,-.5,.15),.28,n=9);block('pil',(.9,-.75,.2),(.5,.5,.42),rot(.3,.4,.5),.07);mound(-1.3,-.4,.8,.24);mound(1.2,-.3,.9,.28);mound(.2,-.7,.6,.14)
def P_col():column('pil',0,0,2.6,.46);rock('pil',A(.7,-.4,.13),.24,n=8);rock('pil',A(-.75,-.25,.1),.18,n=8);mound(.1,-.35,.85,.22);mound(0,0,.42,2.5) if 0 else None
def P_rock():
    rock('rock',A(0,0,.35),(1.05,.8,.75),n=20,am=.3);rock('rock',A(.95,-.25,.2),(.5,.42,.42),n=14);rock('rock',A(-.85,-.3,.12),(.34,.3,.3),n=12);mound(0,-.35,1.3,.2)
def P_camp():
    for i in range(6):a=TAU*i/6;tube('wood',[(C_(a)*.5,S_(a)*.42,.05),(C_(a)*.05,S_(a)*.05,.5)],[.08,.06],8)
    for i in range(9):a=TAU*i/9;rock('rock',A(C_(a)*.72,S_(a)*.6,.06),.16,n=7)
    for x,y,s in((0,0,.95),(-.16,-.05,.6),(.17,-.06,.65)):flame((x,y,.28),s)
    light((0,-.4,1.),(.25,.6,1),70,.2);mound(0,.1,1.0,.1)
def P_totem():
    tube('wood',[(0,0,-.1),(.05,0,1.2),(0,0,2.5)],[.12,.1,.08],9);tube('wood',[(-.75,0,1.95),(0,-.03,2.05),(.75,0,1.92)],[.05,.07,.05],8);hskull((0,-.14,2.45),.42,-math.pi/2,.1)
    for s in(-1,1):crystal((s*.14,0,2.62),(s*.9,0,.55),.6,.08,'bone',curve=A(0,0,.35));hskull((s*.68,-.05,1.62),.2,-math.pi/2+s*.2)
    V=np.array([(u*.62,-.12-.05*S_(u*8),1.95-1.05*v-(.12*S_(u*13) if v>.9 else 0)) for v in np.linspace(0,1,8) for u in np.linspace(-.5,.5,7)]);mk('cloth').add(V,[(i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j) for i in range(7) for j in range(6)],V);mound(0,0,.7,.3)
# 飛行武器：俯視、朝 +x
def I_hammer():
    block('steel',(.42,0,0),(.42,.86,.42),None,.08,.01);block('gold',(.42,0,0),(.5,.24,.5),None,.05,0)
    for s in(-1,1):block('gold',(.42,s*.38,0),(.47,.1,.47),None,.04,0)
    ball('holy',A(.42,0,.26),(.13,.13,.05));tube('wood',[(.2,0,0),(-.85,0,0)],[.07,.075],10);ball('gold',A(-.88,0,0),.11,n=8)
def I_blade():
    swordAt(A(-.3,0,0),np.eye(3),1.25,.17,'dark','dark');tube('edge',[(-.3,-.17,.02),(.77,-.136,.02),(.95,0,.02),(.77,.136,.02),(-.3,.17,.02)],[.03]*5,6);tube('edge',[(-.25,0,.045),(.7,0,.045)],[.028,.01],6);ball('edge',A(-.71,0,.03),.08)
def I_arrow():
    tube('wood',[(-.85,0,0),(.6,0,0)],[.035,.035],8);crystal((.55,0,0),(1,0,0),.42,.13,'teal')
    for s in(-1,1):
        for x in(-.85,-.72,-.59):V=[(x,0,.01),(x+.2,0,.01),(x+.08,s*.17,.01),(x-.1,s*.17,.01)];mk('feath').add(np.array(V,float),[(0,1,2,3) if s>0 else (3,2,1,0)],np.array(V)*3)
def I_shield():
    V=[(0,0,.16)];m=28;pts=[]
    for i in range(m):a=TAU*i/m;x=C_(a);y=S_(a);x2=x*.78 if x>0 else x*.98;pts.append((x2,y*(.72 if x>-.2 else .72*(1-(abs(x)-.2)*.75)),0))
    V+=pts;mk('steel').add(np.array(V,float),[(0,1+i,1+(i+1)%m) for i in range(m)],np.array(V)*2);tube('gold',[(*p[:2],.02) for p in pts+[pts[0]]],[.065]*(m+1),8);block('gold',(0,0,.14),(1.2,.12,.08),None,.03,0);block('gold',(.12,0,.14),(.12,1.0,.08),None,.03,0);ball('holy',A(.12,0,.2),(.13,.13,.06))
def I_hsword():swordAt(A(-.25,0,0),np.eye(3),1.2,.13,'steel','gold');tube('holy',[(-.2,0,.045),(.75,0,.045)],[.025,.012],6)
def I_trap():
    m=16
    for i in range(m):a=TAU*i/m;crystal((C_(a)*.62,S_(a)*.62,0),(-C_(a)*.45,-S_(a)*.45,.5),.32,.08,'iron')
    tube('iron',[(C_(a)*.66,S_(a)*.66,0) for a in np.linspace(0,TAU,30)],[.07]*30,8);ball('teal',A(0,0,0),(.24,.24,.12))
def I_hawk():
    ball('feath',A(0,0,0),(.4,.15,.13));ball('feath',A(.42,0,.04),(.17,.11,.11));crystal((.55,0,.03),(1,0,-.1),.16,.05,'gold')
    for s in(-1,1):
        for j in range(7):k=j/6;p=A(.16-.12*k,s*(.12+.62*k),.05);d=A(-.55-.2*k+.5*(k>.8),s*(.25+.9*k),0);u=np.linspace(0,1,6);L_=.55-.12*abs(k-.6);tube('feath',[p+nz(d)*L_*t for t in u],[.075*math.sin(math.pi*min(1,.25+.75*t))+.004 for t in u],6,flat=.35,up=(0,0,1))
        tube('feath',[(.2,s*.1,.06),(.2,s*.45,.09),(.04,s*.8,.06)],[.09,.07,.04],8)
    for j in(-1,0,1):tube('feath',[(-.3,0,0),(-.78,j*.2,0)],[.05,.05],6,flat=.3,up=(0,0,1))
def I_axe():
    tube('wood',[(-.85,0,0),(.62,0,0)],[.06,.055],9)
    for s in(-1,1):
        V=[(.2,s*.05,0),(.6,s*.05,0),(.78,s*.6,0),(.4,s*.74,0),(.02,s*.6,0),(.4,s*.3,.09),(.4,s*.3,-.09)];F=[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)];mk('steel').add(np.array(V,float),F if s<0 else [f[::-1] for f in F],np.array(V)*2)
SMP=40;os.makedirs(D+'sn',exist_ok=True)
def render(name,fn,el,scale,at,px):
    global OB
    for o in [o for o in bpy.data.objects]:bpy.data.objects.remove(o)
    B.clear();fn();cam(az=-90,el=min(el,89.9),scale=scale,at=at)
    if MODE=='props':sun(-135,48,2.7,(.95,.96,1),6);sun(40,28,2.0,(.35,.5,1));sun(160,18,.8,(.6,.5,1));bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.01));bpy.context.object.is_holdout=True
    else:sun(-120,55,3.2,(1,.96,.88),6);sun(50,40,1.6,(.6,.65,1))
    OB.clear();ol=scale*.0045
    for k,m in B.items():
        V=np.vstack(m.v);me=bpy.data.meshes.new(k);me.from_pydata(V.tolist(),[],m.f);a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.vstack(m.r).astype('f').ravel());me.materials.append(MT[k])
        if k not in('crystal','steel','teal','dark'):me.shade_smooth()
        me.update();o=bpy.data.objects.new(k,me);sc.collection.objects.link(o)
        if k not in('snow','flame','holy','edge'):
            nn=np.empty(len(V)*3,'f');me.vertex_normals.foreach_get('vector',nn);h=bpy.data.meshes.new(k+'o');h.from_pydata((V+nn.reshape(-1,3)*ol).tolist(),[],m.f);h.materials.append(OM);h.update();sc.collection.objects.link(bpy.data.objects.new(k+'o',h))
    setup(px,px,SMP);w=sc.world.node_tree.nodes['Background'];w.inputs[0].default_value=(.3,.38,.62,1);w.inputs[1].default_value=.75;sc.view_settings.exposure=.15;fn_=D+f'sn/{name}.png';shot(fn_);post(Image.open(fn_)).save(fn_)
if MODE=='props':
    for n in ['pine1','pine2','dead','ice','spire','grave','sword','arch','col','rock','camp','totem']:
        if ONLY and n not in ONLY:continue
        s={'pine1':5.6,'pine2':4.6,'dead':4.6,'ice':3.8,'spire':5.6,'arch':5.4,'rock':3.6}.get(n,4.);render(n,globals()['P_'+n],38,s,(0,0,s*.32),440)
elif MODE=='items':
    for n in ['hammer','blade','arrow','shield','hsword','trap','hawk','axe']:
        if ONLY and n not in ONLY:continue
        render(n,globals()['I_'+n],90 if n not in('trap',) else 70,2.5,(0,0,0),256)
def L_whammer():I_hammer()
def L_wfrost():
    tube('wood',[(-1.25,0,0),(-.4,.03,0),(.5,0,0)],[.05,.055,.06],10);tube('steel',[(.4,0,0),(.62,0,0)],[.1,.085],10)
    for s in(-1,1):tube('steel',[(.55,0,0),(.72,s*.26,0),(1.,s*.3,0),(1.18,s*.14,0)],[.06,.055,.045,.01],8)
    crystal((.6,0,0),(1,0,0),.62,.15)
    for s in(-1,1):crystal((.62,s*.08,.02),(1,s*.75,0),.3,.07);crystal((.45,s*.02,.05),(.3,s,.2),.2,.05)
    for x in(-.9,-.3):tube('gold',[(x,0,0),(x+.07,0,0)],[.075,.075],10)
def L_wscythe():
    tube('dark',[(-1.3,0,0),(-.3,.05,0),(1.05,0,0)],[.045,.05,.05],10);n=16;V=[]
    for i in range(n):t=i/(n-1);a=t*1.75;cx=1.02-.75*(1-math.cos(a))*.72;cy=.05+.95*math.sin(a*.9);w=.17*(1-t)**.7+.004;d=nz(A(.5+.5*t,-.35*(1-t)+.25*t,0));V+=[(cx+d[0]*w,cy+d[1]*w,0),(cx,cy,.05),(cx-d[0]*w*.7,cy-d[1]*w*.7,0)]
    F=[(i*3+j,i*3+j+1,(i+1)*3+j+1,(i+1)*3+j) for i in range(n-1) for j in range(2)];V=np.array(V,float);mk('steel').add(V,F,V*2);mk('steel').add(V-A(0,0,.04),[f[::-1] for f in F],V*2);tube('soulg',[(V[i*3+2][0],V[i*3+2][1],.03) for i in range(n)],[.022]*n,6);hskull((1.02,0,.06),.2,0,-math.pi/2);ball('soulg',A(1.12,.03,.2),.045)
def L_wbow():
    P=catm([(-1.05,-.28,0),(-.75,.02,0),(-.3,.2,0),(0,.13,0),(.3,.2,0),(.75,.02,0),(1.05,-.28,0)],40);u=np.linspace(-1,1,40);tube('dark',P,.03+.05*(1-abs(u))**.6,10)
    for s in(-1,1):
        tube('gold',[(s*.12,.15,0),(s*.17,.17,0)],[.09,.09],10);crystal((s*.45,.2,.0),(s*.5,1,0),.24,.06,'teal');crystal((s*.7,.08,0),(s*.8,1,0),.18,.05,'teal')
    tube('feath',[(-1.03,-.27,0),(1.03,-.27,0)],[.012,.012],6);ball('teal',A(0,.16,.05),.07)
MT['soulg']=mat('sg',[(0,(.4,1,.5)),(1,(.6,1,.6))],.5,3,em=(.15,1,.35),ems=2.5)
if MODE=='looks':
    for n in ['whammer','wfrost','wscythe','wbow']:render(n,globals()['L_'+n],90,2.9,(0,0,0),420)
