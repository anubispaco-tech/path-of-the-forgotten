import sys;sys.path.insert(0,'/tmp/bl/t')
import bpy,math,random,os,time
from math import sin,cos,pi,radians as rd
from mathutils import Vector as V,Matrix
random.seed(4);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=bpy.context
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=int(os.environ.get('SP','20'));S.cycles.use_denoising=True;S.cycles.max_bounces=4;S.render.film_transparent=True;S.render.resolution_x=460;S.render.resolution_y=560;S.view_settings.view_transform='Standard'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.20,.17,.30,1);W.node_tree.nodes['Background'].inputs[1].default_value=.8
def mat(n,c,c2=None,rough=.75,em=0,scale=6,bump=.25,metal=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    tc=t.nodes.new('ShaderNodeTexCoord');nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=6;t.links.new(tc.outputs['Object'],nz.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.34;r.color_ramp.elements[1].position=.62;r.color_ramp.elements[0].color=(*(c2 or [x*.45 for x in c]),1);r.color_ramp.elements[1].color=(*c,1);t.links.new(nz.outputs[0],r.inputs[0]);ao=t.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.3;ao.only_local=True;mx=t.nodes.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.8;t.links.new(r.outputs[0],mx.inputs[1]);t.links.new(ao.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],b.inputs['Base Color'])
    bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;t.links.new(nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal']);return m
OUT=bpy.data.materials.new('outline');OUT.use_nodes=True;t=OUT.node_tree;t.nodes.clear();g=t.nodes.new('ShaderNodeNewGeometry');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(.012,.006,.012,1);tr=t.nodes.new('ShaderNodeBsdfTransparent');mx=t.nodes.new('ShaderNodeMixShader');o=t.nodes.new('ShaderNodeOutputMaterial');lp=t.nodes.new('ShaderNodeLightPath');iv=t.nodes.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=1;t.links.new(lp.outputs['Is Camera Ray'],iv.inputs[1]);mm=t.nodes.new('ShaderNodeMath');mm.operation='MAXIMUM';t.links.new(g.outputs['Backfacing'],mm.inputs[0]);t.links.new(iv.outputs[0],mm.inputs[1]);t.links.new(mm.outputs[0],mx.inputs[0]);t.links.new(e.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o.inputs[0])
BONE=mat('bone',(.92,.83,.64),(.62,.52,.36),.55,scale=3.5);RED=mat('red',(.62,.03,.025),(.34,.012,.02),.85,scale=5);GOLD=mat('gold',(.85,.55,.16),(.5,.28,.06),.35,metal=.7);PUR=mat('pur',(.20,.07,.33),(.09,.03,.17),.85,scale=5);BR=mat('br',(.22,.11,.05),None,.7);DK=mat('dk',(.012,.01,.014),None,.9);GR=mat('gr',(.05,.24,.10),(.02,.11,.05),.85);EYE=mat('eye',(.01,.75,.12),(.01,.75,.12),em=1.6);ORB=mat('orb',(.02,.7,.13),(.02,.7,.13),em=1.5)
def E(n,p=None,loc=(0,0,0)):o=bpy.data.objects.new(n,None);S.collection.objects.link(o);o.parent=p;o.location=loc;return o
def fin(o,m,p,ol=.022,sm=True,sub=0,ref=None):
    o.data.materials.clear();o.data.materials.append(m);o.parent=p
    if sm:
        for f in o.data.polygons:f.use_smooth=True
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    if ol:o.data.materials.append(OUT);s=o.modifiers.new('o','SOLIDIFY');s.thickness=-ol;s.offset=-1;s.use_flip_normals=True;s.material_offset=1;s.use_rim=False
    return o
def sph(m,p,loc,sc,rot=(0,0,0),ol=.022,seg=32):bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot);o=C.object;o.scale=sc;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,p,ol)
def tube(m,p,pts,rs,ol=.018,seg=14,cap=True):   # 沿路徑的圓管
    me=bpy.data.meshes.new('t');vs=[];fs=[];n=len(pts)
    for i,(q,r) in enumerate(zip(pts,rs)):
        q=V(q);d=(V(pts[min(n-1,i+1)])-V(pts[max(0,i-1)])).normalized();a=d.orthogonal().normalized() if abs(d.z)<.99 else V((1,0,0));a=(V((0,1,0))-d*d.y).normalized() if abs(d.y)<.95 else V((1,0,0));b=d.cross(a)
        for k in range(seg):th=2*pi*k/seg;vs.append(q+(a*cos(th)+b*sin(th))*r)
    for i in range(n-1):
        for k in range(seg):k2=(k+1)%seg;fs.append((i*seg+k,i*seg+k2,(i+1)*seg+k2,(i+1)*seg+k))
    if cap:fs+= [tuple(range(seg))[::-1],tuple((n-1)*seg+k for k in range(seg))]
    me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('t',me);S.collection.objects.link(o);bpy.context.view_layer.objects.active=o;import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);return fin(o,m,p,ol)
def bone(p,a,b,r=.055):
    a,b=V(a),V(b);d=b-a;tube(BONE,p,[a,a+d*.12,a+d*.3,a+d*.7,a+d*.88,b],[r*1.25,r*1.1,r*.72,r*.72,r*1.1,r*1.25]);n=d.orthogonal().normalized()
    for q in(a,b):
        for s in(-1,1):sph(BONE,p,q+n*r*.55*s,(r*.95,)*3,seg=16)
# 座標：前方 -Y，角色高約 3
ROOT=E('root');BODY=E('body',ROOT,(0,0,.62))
def lathe(m,p,prof,seg=48,ell=.82,fold=0,rag=0,ol=.022,open_=False):
    vs=[];fs=[]
    for i,(z,r) in enumerate(prof):
        for k in range(seg):
            th=2*pi*k/seg;f=1+fold*(1-i/(len(prof)-1))*(.5*sin(th*9)+.35*sin(th*5+1));zz=z+(rag*(.5-abs(((k*7)%11)/11-.5)*2+random.uniform(-.2,.2)) if i==0 else 0);vs.append((r*f*cos(th),r*f*sin(th)*ell,zz))
    for i in range(len(prof)-1):
        for k in range(seg):k2=(k+1)%seg;fs.append((i*seg+k,i*seg+k2,(i+1)*seg+k2,(i+1)*seg+k))
    me=bpy.data.meshes.new('l');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('l',me);S.collection.objects.link(o);return fin(o,m,p,ol)
SK=lathe(RED,BODY,[(-.28,.56),(-.1,.50),(.12,.42),(.34,.34)],fold=.12,rag=.16);SKG=lathe(GOLD,BODY,[(-.17,.545),(-.13,.53)],fold=.12,ol=0)
lathe(RED,BODY,[(.30,.33),(.5,.37),(.72,.40),(.92,.34),(1.0,.2)]);lathe(BR,BODY,[(.29,.365),(.33,.385),(.40,.385),(.44,.365)]);bk=sph(GOLD,BODY,(0,-.33,.365),(.085,.03,.075),seg=20)
CP=lathe(RED,BODY,[(.64,.55),(.78,.50),(.92,.38),(1.03,.24)],fold=.05);lathe(GOLD,BODY,[(.635,.565),(.675,.552)],fold=.05,ol=0);tube(RED,BODY,[(.30*cos(a),.26*sin(a)+.03,1.0+.05*sin(a)) for a in [i*2*pi/20 for i in range(21)]],[.085]*21)
for s in(-1,1):sph(GOLD,BODY,(.09*s,-.33,.93),(.035,)*3,seg=12);tube(GOLD,BODY,[(.07*s,-.335,.86),(.075*s,-.335,.62),(.07*s,-.32,.45)],[.017]*3,ol=0,seg=8)
# 頭
HD=E('head',BODY,(0,-.02,1.05));sph(BONE,HD,(0,.06,.62),(.60,.62,.55));fc=sph(BONE,HD,(0,-.16,.36),(.42,.40,.32));sph(BONE,HD,(0,-.18,.13),(.29,.30,.17))
for s in(-1,1):
    sph(BONE,HD,(.33*s,-.30,.33),(.14,.16,.10));sph(DK,HD,(.205*s,-.475,.47),(.155,.10,.15),ol=0);sph(EYE,HD,(.20*s,-.565,.45),(.055,.03,.075),ol=0,seg=16);tube(BONE,HD,[(.05*s,-.56,.585),(.2*s,-.56,.64),(.36*s,-.46,.62)],[.05,.06,.045])
    sph(DK,HD,(.035*s,-.565,.29),(.028,.03,.055),(0,.3*s,0),ol=0,seg=12)
for r,z in((0,.165),(1,.075)):
    for i in range(-3,4):sph(BONE,HD,(i*.068,-.50+abs(i)**2*.012,z),(.036,.03,.05),ol=.012,seg=12)
sph(DK,HD,(0,-.44,.12),(.23,.09,.03),ol=0)
# 帽子
HT=E('hat',HD,(0,.05,.84));HT.scale=(.95,.95,.88);n=64;vs=[];fs=[]
for i,(r,z) in enumerate(((.55,.05),(.75,.0),(.98,-.03),(1.0,-.05),(.75,-.045),(.55,-.02))):
    for k in range(n):th=2*pi*k/n;vs.append((r*cos(th),r*sin(th)*.9,z+(.13*cos(th*2)+.05*sin(th*3))*max(0,(r-.5)*2)))
for i in range(5):
    for k in range(n):fs.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
me=bpy.data.meshes.new('b');me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new('b',me);S.collection.objects.link(o);import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);fin(o,PUR,HT)
tube(PUR,HT,[(0,0,.0),(0,0,.25),(.02,.0,.5),(-.03,0,.75),(-.14,0,.95),(-.30,0,1.03),(-.44,0,.96),(-.50,0,.84)],[.57,.50,.40,.29,.19,.12,.075,.02],seg=28);tube(BR,HT,[(0,0,.07),(0,0,.11),(0,0,.17),(0,0,.2)],[.56,.585,.565,.54],seg=36)
for s in(-1,1):tube(BONE,HT,[(.10*s-.12,-.555,.04),(.10*s-.10,-.56,.22)],[.022]*2,seg=10);[sph(BONE,HT,(.10*s-.12+d,-.555,z),(.032,)*3,seg=10) for d in(-.02,.03) for z in(.04,.23)]
# 手臂
def hand(p,loc,fist=True):
    h=E('h',p,loc);sph(BONE,h,(0,0,0),(.09,.075,.09),seg=16)
    for i in range(4):
        x=-.06+i*.042
        if fist:tube(BONE,h,[(x,-.05,.05),(x,-.13,.03),(x,-.12,-.05),(x,-.05,-.06)],[.026,.028,.026,.022],ol=.012,seg=8)
        else:tube(BONE,h,[(x,-.02,-.05),(x*1.2,-.04,-.14),(x*1.2,-.02,-.23)],[.026,.024,.016],ol=.012,seg=8)
    return h
AW=E('aw',BODY,(-.36,0,.80));tube(RED,AW,[(0,0,0),(-.10,-.07,-.12),(-.2,-.2,-.22),(-.27,-.33,-.22)],[.15,.15,.15,.18]);tube(GOLD,AW,[(-.255,-.305,-.22),(-.275,-.34,-.22)],[.187,.19],ol=0);bone(AW,(-.24,-.28,-.22),(-.36,-.50,-.18),.05);HW=hand(AW,(-.40,-.56,-.17))
AF=E('af',BODY,(.36,0,.80));tube(RED,AF,[(0,0,0),(.08,0,-.15),(.12,-.02,-.33),(.13,-.04,-.44)],[.15,.14,.15,.18]);tube(GOLD,AF,[(.13,-.035,-.415),(.13,-.04,-.45)],[.186,.19],ol=0);bone(AF,(.13,-.03,-.4),(.13,-.05,-.58),.05);hand(AF,(.13,-.05,-.62),False)
ST=E('st',AW,(-.40,-.62,-.17));tube(BR,ST,[(0,0,-.95),(.02,0,-.5),(-.02,0,0),(.03,0,.4),(0,0,.72)],[.045,.05,.05,.055,.07],seg=12);sph(ORB,ST,(0,0,.98),(.17,)*3,ol=0)
for k in range(5):a=k*2*pi/5+.3;tube(BONE,ST,[(.05*cos(a),.05*sin(a),.68),(.22*cos(a),.22*sin(a),.86),(.25*cos(a),.25*sin(a),1.05),(.12*cos(a),.12*sin(a),1.22)],[.05,.045,.035,.01],seg=8)
OL=bpy.data.lights.new('ol','POINT');OL.color=(.2,1,.45);OL.energy=22;OL.shadow_soft_size=.2;oo=bpy.data.objects.new('ol',OL);S.collection.objects.link(oo);oo.parent=ST;oo.location=(0,-.15,.98)
# 腳
LG=[]
for s in(-1,1):
    h=E('hip',ROOT);bone(h,(0,0,0),(0,0,-.33),.06);k=E('kn',h,(0,0,-.33));sph(BONE,k,(0,-.03,0),(.085,.075,.085),seg=16);bone(k,(0,0,0),(0,0,-.32),.052);f=E('ft',k,(0,0,-.34));sph(BONE,f,(0,.03,-.02),(.07,.08,.06),seg=16)
    for i in range(4):x=-.06+i*.04;tube(BONE,f,[(x*.7,0,-.01),(x,-.12,-.04),(x*1.2,-.23,-.055)],[.032,.028,.02],ol=.012,seg=8)
    LG.append((h,k,f,s))
# 披風
cn,cm=18,16;vs=[((i/(cn-1)-.5)*(1+.35*j/(cm-1))*.85,.30+.06*j/(cm-1)*4,.93-1.12*j/(cm-1)) for j in range(cm) for i in range(cn)];me=bpy.data.meshes.new('cl');me.from_pydata(vs,[],[(j*cn+i,j*cn+i+1,(j+1)*cn+i+1,(j+1)*cn+i) for j in range(cm-1) for i in range(cn-1)]);me.update();CL=bpy.data.objects.new('cl',me);S.collection.objects.link(CL);CL0=[V(v) for v in vs];CL.data.materials.append(GR);CL.parent=BODY;so=CL.modifiers.new('t','SOLIDIFY');so.thickness=.03;[setattr(f,'use_smooth',True) for f in me.polygons]
SK0=[v.co.copy() for v in SK.data.vertices];SG0=[v.co.copy() for v in SKG.data.vertices]
for o in HT.children:o.visible_shadow=False
# 燈與鏡頭
def sun(rot,en,col,ang=6):l=bpy.data.lights.new('s','SUN');l.energy=en;l.color=col;l.angle=rd(ang);o=bpy.data.objects.new('s',l);S.collection.objects.link(o);o.rotation_euler=[rd(x) for x in rot]
sun((44,0,-34),6.2,(1,.93,.80));sun((60,0,150),3.6,(.55,.6,1));sun((70,0,60),1.6,(1,.6,.5));sun((82,0,-20),2.2,(1,.95,.88),20)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=4.35;co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);el=rd(16);co.location=(-.15,-10*cos(el),1.62+10*sin(el));co.rotation_euler=(pi/2-el,0,0);S.camera=co
ROOT.rotation_euler=(0,0,rd(-24))
ss=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def pose(mode,t):
    wk=mode=='walk';w=2*pi*t/.72 if wk else 0;i2=2*pi*t/2.4;br=sin(i2);u=v=0
    if mode=='atk':u=ss(t/.30)*(1-ss((t-.34)/.10));v=ss((t-.34)/.10)*(1-ss((t-.62)/.36))
    bob=.05*abs(sin(w)) if wk else .012*br;BODY.location=(0,-.02*wk+.06*u-.16*v,.66+bob-.05*(u+v));BODY.rotation_euler=((.10 if wk else 0)-.16*u+.28*v,0,.10*sin(w)-.30*u+.35*v);HD.rotation_euler=(-.05*wk+.05*sin(2*w-.8)+.02*sin(i2-.6)+.10*u-.16*v,.03*sin(w),-.08*sin(w)+.2*u-.25*v);HT.rotation_euler=(rd(-7)+.04*sin(2*w-1.6)-.08*u+.09*v,rd(8),0)
    AW.rotation_euler=(.16*sin(w)+.03*br-1.55*u+.75*v,0,-.1*v);AF.rotation_euler=(-.55*sin(w)*wk+.03*sin(i2)+.5*u-.8*v,.08,0);ST.rotation_euler=(-.10-.16*sin(w)*wk+1.05*u+.75*v,rd(4),0);OL.energy=22+40*u+150*v;ORB.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.5+1*u+3*v
    for h,k,f,s in LG:
        a=w+(pi if s>0 else 0);h.location=(.17*s,0,.70+bob*.8)
        if wk:th=.62*sin(a);kb=max(0,cos(a))*1.05+.10;h.rotation_euler=(-th-.12,0,0);k.rotation_euler=(kb,0,0);f.rotation_euler=(-kb*.45+th*.55+.05,0,0)
        else:sp=.10*s*(1+u+v);h.rotation_euler=(-.10-.35*v*(s<0)+.3*v*(s>0),sp,0);k.rotation_euler=(.20+.15*(u+v),0,0);f.rotation_euler=(-.10-(.15*(u+v))+.35*v*(s<0)-.3*v*(s>0),0,0)
    sw=1 if wk else .25+1.5*(u+v);ph=w if wk else i2
    for vt,c in zip(CL.data.vertices,CL0):q=(.93-c.z)/1.12;vt.co=(c.x+.05*sin(ph-q*2)*q*sw,c.y+q*q*(.34*wk+.55*v+.06)+.09*sin(2*ph-q*4+c.x*2)*q*sw,c.z+.10*q*q*(wk+v))
    for O,Z in((SK,SK0),(SKG,SG0)):
        for vt,c in zip(O.data.vertices,Z):q=max(0,min(1,(.34-c.z)/.62))**1.4;vt.co=(c.x*(1+.04*sin(2*ph)*q*sw)+.05*sin(ph)*q*sw,c.y+(.07*sin(ph*2+c.x*3)*sw+.10*wk)*q,c.z+.03*q*sin(2*ph+c.x*5)*sw)
    C.view_layer.update()
if __name__=='__main__':
    a=sys.argv[1]
    J=[('idle',.6),('walk',.10),('walk',.28),('atk',.31),('atk',.47)] if a=='t' else [(m,i*d) for m,n_,d in(('idle',24,.1),('walk',18,.04),('atk',28,1.1/28)) for i in range(n_)]
    if a!='t':J=[(i,j) for i,j in enumerate(J) if i%2==int(a)]
    else:J=list(enumerate(J))
    S.render.threads_mode='FIXED';S.render.threads=2 if a=='t' else 1
    for i,(m,tt) in J:pose(m,tt);S.render.filepath=f'/home/claude/work/rig/{"t" if a=="t" else "b"}{i:03d}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('F',i,round(time.time()-t0,1),flush=True)
