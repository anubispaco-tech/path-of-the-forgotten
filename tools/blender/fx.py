from scene import *
cam(az=-90,el=24,scale=4.6,at=(0,0,1.75));lights();setup(300,340,24)
MT['crystal']=mat('cx',[(0,(.12,.03,.4)),(.4,(.09,.12,.75)),(.75,(.2,.5,1)),(1,(.9,1,1))],.25,0,em='ramp',ems=.85,spec=.8)
MT['core']=mat('cg',[(0,(.3,.7,1)),(1,(.5,.8,1))],.5,3,em=(.2,.55,1),ems=2.5)
os.makedirs(D+'fx',exist_ok=True);N=14
def eo(x):x=min(1,max(0,x));return 1+2.2*(x-1)**3+1.2*(x-1)**2
for v in range(3):
    r=np.random.default_rng(20+v);C=[]
    for k in range(9):
        a=k/9*TAU+r.random()*.5;R0=0 if k==0 else .16+r.random()*.3;ln=2.5+r.random()*.5 if k==0 else 1.0+r.random()*1.15;C.append((A(math.cos(a)*R0,math.sin(a)*R0*.7,-.1),nz(A(math.cos(a)*(R0*1.25),math.sin(a)*R0*.8,1)),ln,.2 if k==0 else .1+r.random()*.08,r.random()*.06))
    SH=[(A(*(r.random(3)-.5)*A(1.2,.8,0))+A(0,0,.5+r.random()*1.5),A((r.random()-.5)*2.6,(r.random()-.5)*1.5,1.2+r.random()*2.2),.16+r.random()*.3,r.random(3)-.5) for _ in range(26)]
    for i in range(N):
        B.clear();t=i/(N-1)
        g=1.0
        for c,d,l,w,dl in C:
            gr=eo((t-dl)/.2) if t<.5 else 1
            if t>.5:gr*=max(0,1-((t-.5-dl)/.28)) if t>.5+dl else 1
            if gr>.03:crystal(c,d,l*gr,w*(.5+.5*min(1,gr)))
        if t>.08:
            q=(t-.08)/.92
            for p,vv,s,ax in SH:
                z=p+vv*A(.9,.9,1)*(1-(1-q)**2.2)*.9-A(0,0,.7)*q*q;s2=s*(1-q)**.7*(1 if t>.45 else .55)
                if s2>.03 and z[2]>0:crystal(z,nz(ax+A(S_(q*5+s*20)*.5,0,C_(q*5)*.5)),s2,s2*.3)
        if not B:crystal(A(0,0,-.1),A(0,0,1),.3,.1)
        if 0:ball('core',A(0,0,.02),A(.62,.45,.05)*(min(1,t/.1+.3))*(1-max(0,t-.45)/.3),n=10)
        push(.016);f=D+f'fx/{v}_{i:02d}.png';shot(f+'.t.png');im=post(Image.open(f+'.t.png'))
        if t>.72:
            a=np.asarray(im).copy();a[...,3]=(a[...,3]*max(0,1-(t-.72)/.3)).astype('uint8');im=Image.fromarray(a)
        im.save(f)
S=Image.new('RGBA',(300*N,340*3),(0,0,0,0))
for v in range(3):
    for i in range(N):S.paste(Image.open(D+f'fx/{v}_{i:02d}.png'),(300*i,340*v))
S.save(D+'fx.png');b=Image.new('RGBA',S.size,(120,130,160,255));b.alpha_composite(S);b.convert('RGB').resize((2100,510)).save(D+'fxb.png')
