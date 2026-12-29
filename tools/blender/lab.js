/* 只給對照用：把賽勒斯和星座爆發換成 Blender 算出來的圖 */
window.__lab=async()=>{const J=await(await fetch('/__lab/meta.json')).json(),ld=u=>new Promise(r=>new T.TextureLoader().load(u,t=>{t.encoding=PT.tex.c_stardragon.encoding;r(t)}));
const td=await ld('/__lab/dragon.png'),tf=await ld('/__lab/fx.png');for(const t of[td,tf]){t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4}
const D0=J.dragon,F0=J.fx,ACT={idle:[0,12],walk:[12,12],cast:[24,20]};
const _on=once;once=function(c,n,s){_on(c,n,s);if(c.id==='stardragon'&&/Spellcast|Melee/.test(n)){const e=enemies.find(e=>e.c===c);c.bl={t:0,d:e&&/ph/.test(String(e.state))?2.32:1.25}}};
const _u=ptUpd;ptUpd=function(c,dt){_u(c,dt);if(c.id!=='stardragon')return;
 if(!c.blG){const u=c.H*1.1/D0.body,g=new T.PlaneGeometry(D0.w*u,D0.h*u).translate(-(D0.ax-D0.w/2)*u,D0.h*u/2-(D0.h-D0.ay)*u,0);c.blG=g;c.m.geometry=g;c.mat.map=td;c.blT=0}
 c.blT+=dt;let a='idle',k=c.blT*.55%1;if(c.bl){c.bl.t+=dt;k=c.bl.t/c.bl.d;if(k>=1)c.bl=null;else a='cast'}
 if(a!=='cast'){if(/Running|Walking/.test(c.cur)){a='walk';k=c.blT*.95%1}else k=c.blT*.55%1}
 const A=ACT[a],f=A[0]+Math.min(A[1]-1,Math.floor(k*A[1])),x=f%D0.cols,y=Math.floor(f/D0.cols),uv=c.blG.attributes.uv,W=D0.cols*D0.w,H=D0.rows*D0.h;let l=x*D0.w/W,r=(x+1)*D0.w/W;const v1=1-y*D0.h/H,v0=1-(y+1)*D0.h/H;if(c.face<0)[l,r]=[r,l];
 if(c.face!==c.blF){c.blF=c.face;const u=c.H*1.1/D0.body,p=c.blG.attributes.position,L=-D0.ax*u,R=(D0.w-D0.ax)*u,[q,w]=c.face<0?[-R,-L]:[L,R];p.setX(0,q);p.setX(1,w);p.setX(2,q);p.setX(3,w);p.needsUpdate=true}
 uv.setXY(0,l,v1);uv.setXY(1,r,v1);uv.setXY(2,l,v0);uv.setXY(3,r,v0);uv.needsUpdate=true;c.m.scale.set(1,1,1);c.m.position.set(0,0,0)};
const fm=new T.MeshBasicMaterial({map:tf,transparent:true,depthWrite:false,alphaTest:.02,fog:false}),FG=[];for(let v=0;v<3;v++)for(let i=0;i<F0.n;i++){const g=new T.PlaneGeometry(2.6,2.6*F0.h/F0.w).translate(0,2.6*F0.h/F0.w*(.5-F0.base),0),uv=g.attributes.uv,l=i/F0.n,r=(i+1)/F0.n,a=1-v/3,b=1-(v+1)/3;uv.setXY(0,l,a);uv.setXY(1,r,a);uv.setXY(2,l,b);uv.setXY(3,r,b);FG.push(g)}
const X=[];const _sb=starBurst;starBurst=function(L,S){_sb(L,S);if(!window.__mix)SB.list[SB.list.length-1].cm.visible=false;let n=0;const add=(x,z,s,d)=>{const m=new T.Mesh(FG[0],fm);m.position.set(x,0,z);m.rotation.x=-.5;m.scale.set(s*(n%2?1:-1),s,1);m.renderOrder=2;m.visible=false;scene.add(m);X.push({m,v:n%3,t:-d});n++};
 for(const[p,q]of L){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),c=Math.max(2,Math.round(l/1.02));for(let i=1;i<c;i++){const k=i/c;add(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,.9+.2*((n*7)%5)/5,.02+k*.12)}}for(const s of S)add(s[0],s[1],1.45,0)};
fm.side=T.DoubleSide;const _ut=updTels;updTels=function(dt){_ut(dt);for(let i=X.length-1;i>=0;i--){const x=X[i];x.t+=dt;if(x.t<0)continue;const f=Math.floor(x.t/.8*F0.n);if(f>=F0.n){scene.remove(x.m);X.splice(i,1);continue}x.m.visible=true;x.m.geometry=FG[x.v*F0.n+f]}}};
