import sys;sys.path.insert(0,'/home/claude/work/bl')
from dragon import *
from PIL import Image,ImageDraw,ImageFilter
def startex(fn):
    W=1400;H=1200;r=np.random.default_rng(3);S=lambda x,y:(int((x+.8)/4.4*W),int((2.4-y)/3.6*H))
    def nois(sc):a=r.random((H//sc+2,W//sc+2));return np.array(Image.fromarray((a*255).astype('uint8')).resize((W,H),3))/255.
    n=.5*nois(200)+.3*nois(90)+.2*nois(36);m=.6*nois(260)+.4*nois(110);n=(n-n.min())/np.ptp(n);m=(m-m.min())/np.ptp(m)
    c=np.zeros((H,W,3));a,b,cc=np.array([.035,.045,.2]),np.array([.09,.16,.55]),np.array([.36,.1,.5])
    c=a+(b-a)*np.clip(n*1.5-.3,0,1)[...,None];c=c+(cc-c)*np.clip(m*2.4-.95,0,1)[...,None]*.8;c+=np.array([.1,.35,.6])*np.clip(n*3-2.2,0,1)[...,None]*.5
    im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8'));em=Image.new('RGB',(W,H));d=ImageDraw.Draw(em)
    for _ in range(420):x,y=r.random(2)*(W,H);s=r.random()**3*3+.8;d.ellipse((x-s,y-s,x+s,y+s),fill=(190,220,255))
    pts=[S(*q) for q in [(1.0,1.6),(1.45,1.35),(1.95,1.55),(2.35,1.3),(2.2,.85),(1.6,.75),(1.15,.95),(1.35,.3),(1.8,.15),(.75,.35),(.35,.1),(2.65,1.55),(.95,.7)]]
    for i,j in[(0,1),(1,2),(2,3),(3,4),(4,5),(5,1),(5,7),(7,8),(6,9),(9,10),(3,11),(6,12),(12,5)]:d.line(pts[i]+pts[j],fill=(90,140,220),width=5)
    g=em.filter(ImageFilter.GaussianBlur(7))
    for p in pts:
        for l,w in((30,3),(16,7)):d.line((p[0]-l,p[1],p[0]+l,p[1]),fill=(220,240,255),width=w);d.line((p[0],p[1]-l,p[0],p[1]+l),fill=(220,240,255),width=w)
        d.ellipse((p[0]-9,p[1]-9,p[0]+9,p[1]+9),fill=(255,255,255))
    e=np.clip(np.array(em)*1.+np.array(g)*1.3+np.array(em.filter(ImageFilter.GaussianBlur(20)))*1.2,0,255).astype('uint8')
    im.save(fn+'c.png');Image.fromarray(e).save(fn+'e.png')
D='/home/claude/work/bl/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def node(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():setattr(n,a,b)
    return n
def mat(name,cols,rough=.6,noise=5,ao=.0,em=None,ems=0,edge=.0,flatc=None,spec=.3):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;L=nt.links.new;bs=nt.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=rough;bs.inputs['Specular IOR Level'].default_value=spec
    at=node(nt,'ShaderNodeAttribute',attribute_name='rest');r=node(nt,'ShaderNodeValToRGB')
    if noise:
        n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=noise;n.inputs['Detail'].default_value=5;n.inputs['Roughness'].default_value=.65;L(at.outputs['Vector'],n.inputs['Vector']);L(n.outputs['Fac'],r.inputs[0])
    else:
        x=node(nt,'ShaderNodeSeparateXYZ');L(at.outputs['Vector'],x.inputs[0]);L(x.outputs[0],r.inputs[0])
    el=r.color_ramp.elements
    while len(el)<len(cols):el.new(.5)
    for e,(p,c) in zip(el,cols):e.position=p;e.color=(*c,1)
    out=r.outputs[0]
    if edge:
        ge=node(nt,'ShaderNodeNewGeometry');rr=node(nt,'ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.42;rr.color_ramp.elements[1].position=.6;rr.color_ramp.elements[0].color=(.3,.22,.2,1);rr.color_ramp.elements[1].color=(1.6,1.55,1.4,1);L(ge.outputs['Pointiness'],rr.inputs[0])
        mx=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mx.inputs[0].default_value=edge;L(out,mx.inputs[6]);L(rr.outputs[0],mx.inputs[7]);out=mx.outputs[2]
    if ao:
        a=node(nt,'ShaderNodeAmbientOcclusion',only_local=True,samples=6);a.inputs['Distance'].default_value=.6;rr=node(nt,'ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.3;rr.color_ramp.elements[1].position=.92;rr.color_ramp.elements[0].color=(.13,.09,.2,1);L(a.outputs['AO'],rr.inputs[0])
        mx=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mx.inputs[0].default_value=ao;L(out,mx.inputs[6]);L(rr.outputs[0],mx.inputs[7]);out=mx.outputs[2]
    L(out,bs.inputs['Base Color'])
    if em:
        if em=='ramp':L(r.outputs[0],bs.inputs['Emission Color'])
        else:bs.inputs['Emission Color'].default_value=(*em,1)
        bs.inputs['Emission Strength'].default_value=ems
    return m
startex(D+'star_')
MT={'bone':mat('bone',[(.3,(.17,.1,.065)),(.48,(.5,.36,.21)),(.7,(.92,.79,.56))],.55,5.5,ao=1,edge=.85),
 'tooth':mat('tooth',[(.3,(.8,.7,.5)),(.7,(.98,.93,.8))],.35,3),'claw':mat('claw',[(.3,(.2,.15,.13)),(.7,(.55,.45,.36))],.3,3),
 'crystal':mat('crystal',[(0,(.03,.015,.11)),(.4,(.07,.05,.34)),(.78,(.12,.2,.72)),(1,(.4,.75,1))],.34,0,em='ramp',ems=.24,spec=.8),
 'scale':mat('scale',[(0,(.008,.015,.08)),(.5,(.025,.07,.33)),(1,(.12,.36,.8))],.3,0,ao=.6,em='ramp',ems=.12,spec=.6),
 'eye':mat('eye',[(0,(.5,.85,1)),(1,(.5,.85,1))],.5,3,em=(.12,.5,1),ems=1.9),'flame':mat('flame',[(0,(.2,.6,1)),(1,(.4,.8,1))],.5,3,em=(.03,.24,1),ems=2.0),
 'core':mat('core',[(.3,(.02,.05,.3)),(.5,(.06,.25,.85)),(.64,(.35,.15,.8)),(.75,(.6,.95,1))],.5,3.2,em='ramp',ems=.95)}
def membmat():
    m=bpy.data.materials.new('memb');m.use_nodes=True;nt=m.node_tree;L=nt.links.new;bs=nt.nodes['Principled BSDF'];at=node(nt,'ShaderNodeAttribute',attribute_name='rest');mp=node(nt,'ShaderNodeMapping');mp.inputs['Location'].default_value=(.8/4.4,1.2/3.6,0);mp.inputs['Scale'].default_value=(1/4.4,1/3.6,0);L(at.outputs['Vector'],mp.inputs['Vector'])
    tx=[]
    for s in'ce':
        t=node(nt,'ShaderNodeTexImage');t.image=bpy.data.images.load(D+f'star_{s}.png');L(mp.outputs[0],t.inputs[0]);tx.append(t)
    L(tx[0].outputs[0],bs.inputs['Base Color']);ad=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='ADD');ad.inputs[0].default_value=1;sc_=node(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');sc_.inputs[0].default_value=1;L(tx[0].outputs[0],sc_.inputs[6]);sc_.inputs[7].default_value=(.75,.75,.75,1);L(sc_.outputs[2],ad.inputs[6]);L(tx[1].outputs[0],ad.inputs[7]);L(ad.outputs[2],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.95;bs.inputs['Roughness'].default_value=.55
    # 邊緣破損
    x=node(nt,'ShaderNodeSeparateXYZ');L(at.outputs['Vector'],x.inputs[0]);n=node(nt,'ShaderNodeTexNoise');n.inputs['Scale'].default_value=5;n.inputs['Detail'].default_value=4;sx=node(nt,'ShaderNodeVectorMath',operation='MULTIPLY');sx.inputs[1].default_value=(1,1,0);L(at.outputs['Vector'],sx.inputs[0]);L(sx.outputs[0],n.inputs['Vector'])
    a=node(nt,'ShaderNodeMath',operation='MULTIPLY');a.inputs[1].default_value=.55;L(n.outputs['Fac'],a.inputs[0]);b=node(nt,'ShaderNodeMath',operation='ADD');L(a.outputs[0],b.inputs[0]);L(x.outputs[2],b.inputs[1]);c=node(nt,'ShaderNodeMath',operation='LESS_THAN');c.inputs[1].default_value=1.21;L(b.outputs[0],c.inputs[0]);L(c.outputs[0],bs.inputs['Alpha']);return m
MT['memb']=membmat()
def outmat():
    m=bpy.data.materials.new('out');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();L=nt.links.new;o=node(nt,'ShaderNodeOutputMaterial');e=node(nt,'ShaderNodeEmission');e.inputs[0].default_value=(.012,.008,.03,1);t=node(nt,'ShaderNodeBsdfTransparent');g=node(nt,'ShaderNodeNewGeometry');lp=node(nt,'ShaderNodeLightPath');mx=node(nt,'ShaderNodeMixShader')
    iv=node(nt,'ShaderNodeMath',operation='MULTIPLY');L(g.outputs['Backfacing'],iv.inputs[0]);L(lp.outputs['Is Camera Ray'],iv.inputs[1]);L(iv.outputs[0],mx.inputs[0]);L(t.outputs[0],mx.inputs[1]);L(e.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return m
OM=outmat();OB=[]
def push(outline=.022):
    for o in OB:me=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    OB.clear()
    for k,m in B.items():
        V=np.vstack(m.v);me=bpy.data.meshes.new(k);me.from_pydata(V.tolist(),[],m.f)
        a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.vstack(m.r).astype('f').ravel());me.materials.append(MT[k])
        if k not in('crystal','scale'):me.shade_smooth()
        me.update();o=bpy.data.objects.new(k,me);sc.collection.objects.link(o);OB.append(o)
        if k in('bone','crystal','scale','claw','tooth'):
            N=np.empty(len(V)*3,'f');me.vertex_normals.foreach_get('vector',N);w=outline*(.55 if k in('tooth','scale') else 1)
            h=bpy.data.meshes.new(k+'o');h.from_pydata((V+N.reshape(-1,3)*w).tolist(),[],m.f);h.materials.append(OM);h.update();q=bpy.data.objects.new(k+'o',h);sc.collection.objects.link(q);OB.append(q)
from mathutils import Vector
def cam(az=-52,el=13,scale=8.4,at=(-.75,0,2.15)):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);a,e=math.radians(az),math.radians(el);d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));o.location=Vector(at)+d*20;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.camera=o;return d
def sun(az,el,s,c,ang=8):
    l=bpy.data.lights.new('s','SUN');l.energy=s;l.color=c;l.angle=math.radians(ang);o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);a,e=math.radians(az),math.radians(el);d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)));o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
def setup(w,h,smp):
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=smp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.cycles.transparent_max_bounces=16;r.film_transparent=True;r.resolution_x=w;r.resolution_y=h;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';sc.view_settings.view_transform='Standard';r.threads_mode='AUTO';r.use_persistent_data=False
    wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.32,.36,.62,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.34
def lights():sun(-120,55,3.3,(1,.92,.8),4);sun(55,30,3.4,(.35,.4,1));sun(150,15,2.2,(.6,.3,1));sun(-15,5,.35,(.4,.6,1))
def shot(fn):sc.render.filepath=fn;bpy.ops.render.render(write_still=True)

def post(im):
    # 發光暈、對比、飽和
    im=im.convert('RGBA');a=np.asarray(im).astype(float)/255;c=a[...,:3];al=a[...,3:];pm=c*al
    br=np.clip(c[...,2:3]-c[...,0:1]*.75-.42,0,1)*np.clip(c[...,1:2]-.35,0,1)*4*al;g=np.zeros_like(pm)
    for r_,w in((3,.7),(9,.6),(20,.4)):g+=w*np.stack([np.asarray(Image.fromarray((np.clip(pm*br,0,1)[...,i]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r_*im.width/900)))/255. for i in range(3)],-1)
    l=pm.mean(-1,keepdims=True);pm2=np.clip(l+(pm-l)*1.14,0,1);out=1-(1-pm2)*(1-g*.9);na=np.maximum(al,np.clip(g.max(-1,keepdims=True)*1.1,0,1));rgb=np.where(na>.003,out/np.maximum(na,.003),0);return Image.fromarray((np.clip(np.concatenate([rgb,na],-1),0,1)*255).astype('uint8'))
S_=math.sin;C_=math.cos;TAU=2*math.pi
def sm(x):x=min(1,max(0,x));return x*x*(3-2*x)
def pose(kind,i,n):
    t=i/n*TAU
    if kind=='idle':return dict(pitch=.2,br=S_(t),flap=.09*S_(t),lag=.12*S_(t-1.2),tph=t,tamp=.16,bz=.035*S_(t),head=(1.02,0,1.62+.05*S_(t-.6)),hp=.22+.04*S_(t-1),jaw=.2+.05*S_(t-.5),glow=S_(t),tail=.08*S_(t))
    if kind=='walk':
        F=lambda ph:(lambda q:(.42*C_(q),max(0,S_(q))*.34,max(0,S_(q))*.6,0))(t+ph)
        return dict(ff=[F(0),F(math.pi)],hf=[F(math.pi*1.2),F(.2*math.pi)],bz=.05*S_(2*t),pitch=.18+.03*S_(2*t+.6),flap=.12+.13*S_(t),lag=.3*C_(t),tph=t,tamp=.3,head=(1.1,.05*S_(t),1.5+.06*S_(2*t-.8)),hp=.26+.04*S_(2*t),jaw=.14+.05*S_(t))
    K=[(0,dict(pitch=.2,bz=0,flap=0,lag=0,hx=1.02,hz=1.62,hp=.22,jaw=.2,glow=0,rear=0,spread=0,tail=0,tamp=.16)),
       (.2,dict(pitch=-.03,bz=-.2,flap=-.28,lag=-.3,hx=1.2,hz=1.1,hp=.42,jaw=.05,glow=1,rear=0,spread=-.6,tail=.2,tamp=.1)),
       (.42,dict(pitch=.72,bz=.12,flap=.36,lag=.35,hx=.72,hz=1.62,hp=-.62,jaw=.62,glow=2,rear=1,spread=1.2,tail=-.15,tamp=.3)),
       (.64,dict(pitch=.76,bz=.14,flap=.3,lag=.05,hx=.68,hz=1.66,hp=-.7,jaw=.7,glow=3,rear=1,spread=1.3,tail=-.1,tamp=.35)),
       (.78,dict(pitch=-.02,bz=-.16,flap=-.34,lag=-.7,hx=1.35,hz=1.12,hp=.3,jaw=.72,glow=3,rear=0,spread=.8,tail=.45,tamp=.2)),
       (1,None)];K[-1]=(1,K[0][1]);x=i/n
    for (a,p),(b,q) in zip(K,K[1:]):
        if a<=x<=b:
            f=sm((x-a)/(b-a));o={k:p[k]+(q[k]-p[k])*f for k in p};break
    o['head']=(o.pop('hx'),0,o.pop('hz'));o['tph']=t;return o
