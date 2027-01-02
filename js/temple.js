/* 被遺忘者之路 · 第十三章「金紋神殿」（v1.58.0）
 * 地形：白石牆＋地板金紋。金紋分組，一組一組亮：光從線頭流到線尾（1.25 秒）→ 整條線射出光柱。主角和怪物站在線上都會被燒
 * 持燈主教會提前點亮離你最近的一組；首領會連續點亮
 * 房型 ZT_L：w 石牆（同 terrain.js 的寫法，x 世界座標、f 前後比例），g 金紋分組：[x1,f1,x2,f2] 線段、['o',x,f,半徑] 圓
 * 怪物沿用第十一章的出招名額 */
'use strict';
const ZTR=D.RULES.temple,ZT={P:null,t:0,st:'',i:-1,Q:[],m:null,L:[],RB:[],own:0},ztOn=()=>!!RUN&&RUN.stage.theme==='temple',ztLo=()=>SAVE&&SAVE.fxl==='lo';
const ztZ=f=>lerp(-HZ+.7,HZ-.7,f);
const V_=x=>[x,0,x,1],H_=f=>[-6,f,6,f],DA=[-6,.08,6,.92],DB=[6,.08,-6,.92];
const ZT_L={
  a:[{w:[['w3',-4.25,.5],['w3',4.25,.5]],g:[[V_(-2.2),V_(2.2)],[V_(0),H_(.5)],[H_(.22),H_(.78)]]},
     {w:[['b',0,.3,2],['b',0,.74,2]],g:[[V_(-4),V_(4)],[H_(.5),H_(.12),H_(.9)],[V_(-1.8),V_(1.8)]]},
     {w:[['w1',-3.4,.3],['w1',3.4,.3],['w1',0,.66]],g:[[H_(.14),H_(.48),H_(.84)],[V_(-1.8),V_(1.8)],[V_(-5),V_(0),V_(5)]]}],
  b:[{w:[['b',-3.9,.5,2],['b',3.9,.5,2]],g:[[DA,DB],[V_(0),H_(.24),H_(.76)],[V_(-2.2),V_(2.2)]]},
     {w:[['w3',0,.5]],g:[[[0,.06,5.6,.5],[5.6,.5,0,.94],[0,.94,-5.6,.5],[-5.6,.5,0,.06]],[DA,DB],[H_(.12),H_(.88),V_(-3.6),V_(3.6)]]},
     {w:[['w1',-3.6,.26],['w1',3.6,.26],['w1',-3.6,.74],['w1',3.6,.74]],g:[[[-6,.06,6,.32],[6,.32,-6,.62],[-6,.62,6,.92]],[[6,.06,-6,.32],[-6,.32,6,.62],[6,.62,-6,.92]],[V_(0),H_(.5)]]}],
  c:[{w:[['b',-4.2,.24,1],['b',4.2,.24,1],['b',-4.2,.78,1],['b',4.2,.78,1]],g:[[['o',0,.5,2]],[['o',0,.5,4.4]],[V_(0),H_(.5)]]},
     {w:[['b',0,.5,2]],g:[[['o',-3.2,.26,2.1],['o',3.2,.74,2.1]],[['o',3.2,.26,2.1],['o',-3.2,.74,2.1]],[H_(.5),V_(-1.6),V_(1.6)]]},
     {w:[['w5',-3.02,.24],['w5',3.02,.78]],g:[[['o',0,.5,2.7]],[DA,DB],[V_(-4.2),V_(4.2),H_(.5)]]}]};
/* 首領房：三圈光環＋十字＋斜線 */
const ZT_BOSS={w:[],g:[[['o',0,.52,2.6]],[['o',0,.52,5]],[V_(0),H_(.52)],[DA,DB],[V_(-3.6),V_(3.6)],[H_(.2),H_(.84)]]};
/* 分組 → 世界座標 */
function ztGroups(L,fx){return L.g.map(G=>({on:0,k:0,fl:0,S:G.map(q=>q[0]==='o'?{o:1,x:q[1]*fx,z:ztZ(q[2]),r:q[3]}:{x1:q[0]*fx,z1:ztZ(q[1]),x2:q[2]*fx,z2:ztZ(q[3])})}))}
const ztDist=(s,x,z)=>{if(s.o)return Math.abs(Math.hypot(x-s.x,z-s.z)-s.r);const dx=s.x2-s.x1,dz=s.z2-s.z1,l=dx*dx+dz*dz,t=clamp(((x-s.x1)*dx+(z-s.z1)*dz)/l,0,1);return Math.hypot(x-s.x1-dx*t,z-s.z1-dz*t)};
const ztNear=(g,x,z)=>Math.min(...g.S.map(s=>ztDist(s,x,z)));
/* 圓拆成短線，給預警與光幕用 */
const ztRing=(x,z,r,n,w)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;o.push([x+Math.sin(a)*r,z+Math.cos(a)*r,x+Math.sin(b)*r,z+Math.cos(b)*r])}return o};
const ztSegs=s=>s.o?ztRing(s.x,s.z,s.r,s.r>3?16:12):[[s.x1,s.z1,s.x2,s.z2]];

/* 環狀預警：乾淨的一圈（半徑 r、寬 w），放進 tels 一起更新，自動玩家也看得懂（kind 'ring'） */
const ZR_F=`precision highp float;varying vec2 vP;uniform vec2 uO;uniform vec2 uR;uniform vec3 uC;uniform float uK,uT,uA;
void main(){vec2 p=vP-uO;float l=length(p),d=abs(l-uR.x)-uR.y*.5;if(d>.5)discard;float a=atan(p.y,p.x),n=max(12.,floor(uR.x*5.)),t=abs(fract(a/6.28318*n)-.5)*2.;
  float in_=smoothstep(.03,-.03,d),e=smoothstep(.07,.02,abs(d+.03)),e2=smoothstep(.04,.01,abs(d+.17))*.55,ray=smoothstep(.16,.04,abs(t-.0)*uR.x*.35)*in_*.35,f=abs(l-uR.x)/(uR.y*.5),g=smoothstep(uK+.05,uK-.05,f);
  float al=in_*(.16+.22*g*uK)+e*.95+e2+ray+exp(-max(d,0.)*9.)*.25;al*=.85+.15*sin(uT*(7.+uK*14.));vec3 c=mix(uC,vec3(1.,.97,.82),clamp(e*.5+uK*uK*.35,0.,1.));
  gl_FragColor=vec4(c,clamp(al,0.,.95)*uA);
  #include <encodings_fragment>
}`;
function ztTele(x,z,r,w,dur,fn,col){const R0=r+w/2+.6,m=new T.Mesh(GEO.plane,new T.ShaderMaterial({vertexShader:TR_WV,fragmentShader:ZR_F,transparent:true,depthWrite:false,uniforms:{uO:{value:new T.Vector2(x,z)},uR:{value:new T.Vector2(r,w)},uC:{value:new T.Color(col||'#ffb82a').convertSRGBToLinear()},uK:{value:0},uT:{value:0},uA:{value:0}}}));m.rotation.x=-Math.PI/2;m.position.set(x,.07,z);m.scale.set(R0*2,R0*2,1);m.renderOrder=1;m.frustumCulled=false;scene.add(m);const t={kind:'ring',g:new T.Group(),G:{m,n:1},o:{r,w,x,z},dur,t:0,fn};t.g.position.set(x,.06,z);tels.push(t);return t}

/* ================= 地板上的金紋 ================= */
const ZT_V='attribute vec3 aL;attribute vec3 aG;varying vec3 vL;varying vec3 vG;void main(){vL=aL;vG=aG;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/* vL=(沿線距離, 橫向 -1~1, 全長)，vG=(蓄光 0~1, 閃光, 固定亮度) */
const ZT_F=`precision highp float;varying vec3 vL;varying vec3 vG;uniform float uT;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float s=vL.x,v=vL.y,a=abs(v),k=vG.x,F=vG.y;
  float rail=smoothstep(.075,.03,abs(a-.34)),mid=smoothstep(.05,.015,abs(v+.1*sin(s*3.1)))*.9,u=abs(fract(s/1.2)-.5)*1.2,dia=smoothstep(.17,.13,u+a*.62)*step(a,.3);
  float edge=smoothstep(.02,0.,abs(a-.44))*.5,m=max(max(rail,dia),max(mid,edge)),wear=.62+.5*ns(vec2(s*1.7,v*3.+7.));
  float lit=k>0.?smoothstep(0.,.9,k*(vL.z+1.4)-s):0.,head=k>0.&&k<1.?exp(-abs(k*(vL.z+1.4)-s-.4)*2.2):0.;
  vec3 dim=vec3(.78,.56,.2)*(.8+.35*ns(vec2(s*5.,v*5.))),hot=mix(vec3(1.,.66,.16),vec3(1.,.95,.72),clamp(k*k+F,0.,1.));
  float pulse=.8+.2*sin(uT*(8.+k*16.)-s*2.5),halo=exp(-a*a*5.)*(lit*(.16+.5*k*k)+F*.9)+head*exp(-a*a*3.)*.9;
  vec3 c=mix(dim,hot,clamp(lit*(.55+.45*k)+F,0.,1.));float al=m*mix(.95*wear,1.,clamp(lit+F,0.,1.))+halo*pulse*.8;
  c=mix(c,hot,clamp(halo*1.4,0.,1.));float end=smoothstep(0.,.25,s)*smoothstep(0.,.25,vL.z-s);gl_FragColor=vec4(c*(1.+lit*.25*pulse+F*.5),clamp(al,0.,1.)*mix(end,1.,step(900.,vL.z)));
  #include <encodings_fragment>
}`;
function ztMesh(G,w){const P0=[],A=[],I=[],R0=[];let n=0;G.forEach((g,gi)=>{const v0=n;for(const s of g.S){let Q,c=false;if(s.o){const N=40;Q=[];for(let i=0;i<=N;i++){const a=i/N*TAU;Q.push([s.x+Math.sin(a)*s.r,s.z+Math.cos(a)*s.r,Math.sin(a),Math.cos(a)])}c=true}else{const dx=s.x2-s.x1,dz=s.z2-s.z1,l=Math.hypot(dx,dz);Q=[[s.x1,s.z1,-dz/l,dx/l],[s.x2,s.z2,-dz/l,dx/l]]}
    const L=c?TAU*s.r:Math.hypot(s.x2-s.x1,s.z2-s.z1);Q.forEach((q,i)=>{const d=c?i/(Q.length-1)*L:i*L;for(const e of[-1,1]){P0.push(q[0]+q[2]*e*w,0,q[1]+q[3]*e*w);A.push(d,e,L)}if(i){I.push(n-2,n-1,n,n-1,n+1,n)}n+=2})}g.v=[v0,n]});
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P0,3));b.setAttribute('aL',new T.Float32BufferAttribute(A,3));b.setAttribute('aG',new T.Float32BufferAttribute(new Float32Array(n*3),3));b.setIndex(I);
  const m=new T.Mesh(b,new T.ShaderMaterial({vertexShader:ZT_V,fragmentShader:ZT_F,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0}}}));m.position.y=.045;m.renderOrder=-2.5;m.frustumCulled=false;m.userData.own=1;return m}
function ztPaint(g){const a=ZT.m&&ZT.m.geometry.attributes.aG;if(!a)return;const[k,f]=[g.k,g.fl];if(g.pk===k&&g.pf===f)return;g.pk=k;g.pf=f;for(let i=g.v[0];i<g.v[1];i++)a.setXYZ(i,k,f,0);a.needsUpdate=true}
function ztClear(){ZT.P=null;ZT.m=null;ZT.Q.length=0;ZT.st='';ZT.i=-1;for(const r of ZT.RB)ztRbOff(r);ZT.RB.length=0}
{const f=trClear;trClear=function(){ztClear();f()}}
function ztRoom(opts){if(opts.event)return;const n=RUN?RUN.roomN:1,tot=RUN&&RUN.total||30,R=seeded((RUN?RUN.seed:1)+n*173),d=(n-1)/Math.max(1,tot-1);let L;
  if(opts.boss)L=ZT_BOSS;else{const s=opts.set||(d<.25?'a':d<.5?'b':d<.74?'c':pick(['a','b','c'])),A=ZT_L[s];let i=opts.lay!=null?opts.lay%A.length:Math.floor(R()*A.length);if(TRR.last===s+i)i=(i+1)%A.length;TRR.last=s+i;L=A[i];TRR.px='z';trBuild(room.g,L.w,R);trNav(true)}
  const fx=R()<.5?-1:1;ZT.P=ztGroups(L,fx);ZT.boss=!!opts.boss;ZT.m=ztMesh(ZT.P,.62);room.g.add(ZT.m);ZT.st='calm';ZT.t=2.2;ZT.late=d>=.74}
/* 點亮第 i 組：warn 秒後發射。by 是出手的怪（主教、首領），沒有就是神殿自己 */
function ztFire(i,warn,by,mul){const g=ZT.P&&ZT.P[i];if(!g||g.on)return false;g.on=1;g.w=warn;g.t=0;g.by=by||null;g.mul=mul||1;const T0=[];
  for(const s of g.S){if(s.o){T0.push(ztTele(s.x,s.z,s.r,ZTR.w,warn));continue}const dx=s.x2-s.x1,dz=s.z2-s.z1;T0.push(tele('line',s.x1,s.z1,{a:Math.atan2(dx,dz),w:ZTR.w,len:Math.hypot(dx,dz),col:'#ffc83a'},warn))}g.T=T0;
  if(typeof snd==='function')snd('suck',{v:.55,p:1.35});return true}
function ztBlast(g){g.on=0;g.k=1;g.fl=1;const segs=[],W=ZTR.w*.42;let j=0;for(const s of g.S)for(const q of ztSegs(s))segs.push([q[0],q[1],q[2],q[3],(s.o?0:.01)*j++,W]);
  burst({segs,pal:'holy',st:3,h:ztLo()?1.6:2.7,w:.05});shake=Math.max(shake,.1);if(typeof sndEl==='function')sndEl('holy',P.x,2.6);
  if(!ztLo())for(const s of g.S){const n=s.o?5:4;for(let i=0;i<n;i++){const u=(i+.5)/n,x=s.o?s.x+Math.sin(u*TAU)*s.r:lerp(s.x1,s.x2,u),z=s.o?s.z+Math.cos(u*TAU)*s.r:lerp(s.z1,s.z2,u);ztFx(0,x,z,2.5,{dur:.5,y:1.2})}}
  const R0=ZTR.w/2+.2;if(!P.dead&&ztNear(g,P.x,P.z)<R0)hurtP(g.by?g.by.dmg*g.mul:RUN.maxHp*ZTR.dmg,g.by);
  for(const e of enemies)if(!e.dead&&!e.boss&&e.state!=='rise'&&ztNear(g,e.x,e.z)<R0+e.r*.4)hitEnemy(e,e.max*ZTR.edmg,0,'#ffd86a',{noCrit:true,src:'aoe'})}
function ztStop(){if(!ZT.P)return;for(const g of ZT.P){if(g.on&&g.T)for(const t of g.T)if(tels.includes(t)){t.fn=null;t.t=t.dur}g.on=0;g.k=0}}
function ztTick(dt){if(!ZT.P)return;const live=RUN&&fighting()&&!P.dead,C=ZTR;if(ZT.m)ZT.m.material.uniforms.uT.value+=dt;
  for(const g of ZT.P){if(g.on){g.t+=dt;g.k=Math.min(.999,g.t/g.w);if(!live){ztStop()}else if(g.by&&g.by.dead){g.by=null}if(g.on&&g.t>=g.w)ztBlast(g)}else{g.k=Math.max(0,g.k-dt*2.4);if(g.k<.02)g.k=0}g.fl=Math.max(0,g.fl-dt*2.6);ztPaint(g)}
  if(!live||ZT.boss)return;ZT.t-=dt;if(ZT.t<=0){let i=Math.floor(Math.random()*ZT.P.length);if(i===ZT.i)i=(i+1)%ZT.P.length;ZT.i=i;const sp=ZT.late?C.late:1;ztFire(i,C.warn);ZT.t=C.warn+C.calm*sp*rnd(.85,1.15);if(ZT.late&&Math.random()<.35)later(.55,()=>{if(RUN&&fighting()&&ZT.P)ztFire((i+1)%ZT.P.length,C.warn)})}}
{const f=updWorld;updWorld=function(dt){f(dt);if(ztOn()){ztTick(dt);ztAnim(dt)}}}

/* ================= 特效 ================= */
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on()&&st.theme==='temple')L.push('paint:fxtemp');return L}}
const ztGeo={};function ztCell(r,c,flat){const id=r+'_'+c+(flat?'f':'');if(ztGeo[id])return ztGeo[id];const g=new T.PlaneGeometry(1,1);if(flat)g.rotateX(-Math.PI/2);const u=g.attributes.uv,a=(c*256+4)/1024,b=(c*256+252)/1024,t=1-(r*256+4)/1024,d=1-(r*256+252)/1024;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return ztGeo[id]=g}
let ztFM=null;const ztMat=own=>own?new T.MeshBasicMaterial({map:PT.tex.fxtemp,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}):ztFM||(ztFM=ztMat(1));
/* r 0 光柱 1 日輪（貼地） 2 碎石 */
function ztFx(r,x,z,size,o){o=o||{};if(!PT.on()||!PT.tex.fxtemp)return null;if(ZT.L.length>30)ztFxOff(ZT.L.shift());const m=new T.Mesh(ztCell(r,0,o.flat),ztMat(1));m.renderOrder=o.flat?1.2:3;if(o.flat)m.rotation.y=Math.random()*TAU;scene.add(m);const f={r,x,z,size,o,m,t:0,dur:o.dur||.5,n:0};ZT.L.push(f);ztFxStep(f,0);return f}
const ztFxOff=f=>{scene.remove(f.m);f.m.material.dispose()};
function ztFxStep(f,dt){f.t+=dt;const k=Math.min(1,f.t/f.dur),o=f.o,n=o.fr!=null?o.fr:k<.12?0:k<.3?1:k<.7?2:3,s=f.size*(f.r===0?1:.7+.4*Math.min(1,k*2.5));if(n!==f.n){f.n=n;f.m.geometry=ztCell(f.r,n,o.flat)}const x=o.at?o.at.x:f.x,z=o.at?o.at.z:f.z;f.m.position.set(x,o.flat?.12:(o.y||.8)*upK,z+(o.flat?0:.3));if(o.flat){f.m.scale.set(s,1,s);if(o.w)f.m.rotation.y+=o.w*dt}else f.m.scale.set(s*(o.sx||1),s*upK,1);f.m.material.opacity=(k>.7?(1-k)/.3:1)*(o.al||1)}
/* 專用飛行物：0 羽毛 1 日輪 2 光矛 3 金字 */
function ztBolt(b,c,s){if(!b||!PT.tex.fxtemp)return;for(const q of b.m.children)q.visible=false;const m=new T.Mesh(ztCell(3,c,1),ztMat());m.scale.set(s,1,s*1.3);m.rotation.y=Math.atan2(-b.vx,-b.vz);m.renderOrder=4;b.m.add(m)}
function ztAnim(dt){for(let i=ZT.L.length-1;i>=0;i--){const f=ZT.L[i];ztFxStep(f,dt);if(f.t>=f.dur){ztFxOff(f);ZT.L.splice(i,1)}}
  for(let i=ZT.RB.length-1;i>=0;i--){const r=ZT.RB[i];if(ztRbStep(r,dt)){ztRbOff(r);ZT.RB.splice(i,1)}}}
{const f=clearCombat;clearCombat=function(){for(const q of ZT.L)ztFxOff(q);ZT.L.length=0;for(const r of ZT.RB)ztRbOff(r);ZT.RB.length=0;if(ZT.P)for(const g of ZT.P)g.on=g.k=0;f()}}

/* ================= 旋轉光束（首領的十字聖光） ================= */
function ztBeams(e,n,a0,sp,life,L){const M=[];for(let i=0;i<n;i++){const m=new T.Mesh(GEO.lineFill,new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:GB_F,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uL:{value:L}}}));m.renderOrder=3;scene.add(m);M.push(m)}ZT.RB.push({e,n,a:a0,sp,life,L,t:0,M,hd:0})}
const ztRbOff=r=>{for(const m of r.M){scene.remove(m);m.material.dispose()}};
function ztRbStep(r,dt){r.t+=dt;if(r.t>=r.life||r.e.dead||r.e.phInv||!RUN||P.dead)return true;const k=Math.min(1,r.t*3,(r.life-r.t)*4);r.a+=r.sp*dt*Math.min(1,r.t*1.5);r.hd-=dt;for(let i=0;i<r.n;i++){const g=r.a+i/r.n*TAU,m=r.M[i];m.position.set(r.e.x,.9,r.e.z);m.rotation.y=g;m.scale.set(1.7*k,1,r.L);m.material.uniforms.uT.value=G.time;if(k>.9&&r.hd<=0&&hitLine(r.e.x,r.e.z,g,r.L,.75)&&Math.hypot(P.x-r.e.x,P.z-r.e.z)>.9){r.hd=.55;hurtP(r.e.dmg*.85,r.e)}}return false}

/* ================= 小怪 ================= */
/* 光線碰牆反射：回傳一段一段的線 */
function ztBounce(x,z,a,n){const o=[];let sx=Math.sin(a),cz=Math.cos(a);for(let i=0;i<=n;i++){let t=99,ax=0;if(sx>1e-4&&(HX-x)/sx<t){t=(HX-x)/sx;ax=1}if(sx<-1e-4&&(-HX-x)/sx<t){t=(-HX-x)/sx;ax=1}if(cz>1e-4&&(HZ-z)/cz<t){t=(HZ-z)/cz;ax=2}if(cz<-1e-4&&(-HZ-z)/cz<t){t=(-HZ-z)/cz;ax=2}const L=Math.min(t,i?9:14);o.push([x,z,x+sx*L,z+cz*L]);if(L<t)break;x+=sx*(t-.02);z+=cz*(t-.02);if(ax===1)sx=-sx;else cz=-cz}return o}
const ztSegHit=(S,w)=>S.some(q=>ztDist({x1:q[0],z1:q[1],x2:q[2],z2:q[3]},P.x,P.z)<w/2+.22);
const ztLine=(q,w,col,t,fn)=>{const dx=q[2]-q[0],dz=q[3]-q[1];return tele('line',q[0],q[1],{a:Math.atan2(dx,dz),w,len:Math.hypot(dx,dz),col},t,fn)};
Object.assign(T11,{
  /* 金面衛士：長矛突刺，菁英連刺三次 */
  zguard(e,dt,slow,q){const a=e.ai;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<4.6&&!q.los&&tkTake(e)){e.state='aim';e.t=0;a.n=0;a.mx=e.elite?3:1;a.s=0}}
    else{if(!a.s){a.s=1;e.t=0;a.ang=q.face;e.yaw=q.face;a.len=trRay(e.x,e.z,q.face,5.2);play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:a.ang,w:1,len:a.len,col:'#ffb04a'},(a.n?.5:.78)*phSpd())}
      else if(a.s===1&&e.t>=(a.n?.5:.78)*phSpd()){a.s=2;e.t=0;once(e.c,'2H_Melee_Attack_Chop',1.7);sfx('dash',1.1);burst({segs:[[e.x,e.z,e.x+Math.sin(a.ang)*a.len,e.z+Math.cos(a.ang)*a.len,0,.3]],pal:'holy',st:0,h:1.1,w:.05});const v=Math.min(1.1,a.len-.8);moveEnt(e,Math.sin(a.ang)*v,Math.cos(a.ang)*v,e.r);if(hitLine(e.x-Math.sin(a.ang)*v,e.z-Math.cos(a.ang)*v,a.ang,a.len,1))hurtP(e.dmg*1.15,e)}
      else if(a.s===2&&e.t>.34){if(++a.n<a.mx)a.s=0;else k11End(e,2.6)}}},
  /* 石鴞：灑出三根金羽，射完往旁邊滑開 */
  zowl(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,3.8,6.6);if(e.cd<=0&&!q.los&&q.dist<9.5&&tkTake(e)){e.state='flap';e.t=0;e.yaw=q.face;a.s=0;play(e.c,'Idle_Combat')}}
    else if(!a.s){if(Math.random()<.4)emit(e.x+rnd(-.5,.5),1.3,e.z,'#ffe08a',1,.5,.3);if(e.t>=.6*phSpd()){a.s=1;e.t=0;once(e.c,'Spellcast_Shoot',1.3);const n=e.elite?5:3;for(let i=0;i<n;i++){eshoot(e,q.face+(i-(n-1)/2)*.24,7.4*(RUN.diff.spd||1),'#ffe08a',e.dmg*.95);ztBolt(ebolts[ebolts.length-1],0,1.5)}sfx('whoosh');a.sd=Math.random()<.5?1:-1}}
    else{const v=5.5*dt*Math.max(0,1-e.t*2.2);moveEnt(e,Math.cos(q.face)*v*a.sd,-Math.sin(q.face)*v*a.sd,e.r);if(e.t>.55)k11End(e,2.5)}},
  /* 鎮殿石獅：撲擊，落地震碎地板；菁英連撲兩次 */
  zlion(e,dt,slow,q){const a=e.ai,r=e.elite?2:1.7;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<7.5&&tkTake(e)){e.state='crouch';e.t=0;a.n=e.elite?2:1;a.s=0}}
    else if(e.state==='crouch'){if(!a.s){a.s=1;a.x0=e.x;a.z0=e.z;a.x1=clamp(P.x,-HX+.8,HX-.8);a.z1=clamp(P.z,-HZ+.8,HZ-.8);e.yaw=q.face;play(e.c,'Idle_Combat');tele('circle',a.x1,a.z1,{r,col:'#ffb04a'},.95*phSpd())}if(e.t>=.95*phSpd()-.36){e.state='leap';e.t=0;once(e.c,'2H_Melee_Attack_Chop',1);sfx('dash',.7)}}
    else if(e.state==='leap'){const k=Math.min(1,e.t/.36);e.x=a.x0+(a.x1-a.x0)*k;e.z=a.z0+(a.z1-a.z0)*k;a.y=Math.sin(k*Math.PI)*2;if(k>=1){a.y=0;trFree(e);ztFx(2,a.x1,a.z1,r*2.7,{dur:.5,y:.9});stxSlam(a.x1,a.z1,r)||ringFx(a.x1,a.z1,r,'#ffe08a',.35);shake=Math.max(shake,.2);sfx('boom',1);if(near11(a.x1,a.z1,r))hurtP(e.dmg*1.25,e);if(--a.n>0){e.state='crouch';e.t=0;a.s=0}else{e.state='rest';e.t=0;e.tok=0}}}
    else{play(e.c,'Idle_Combat');if(e.t>.95)k11End(e,2.6)}},
  /* 懸空之眼：盯住你，光束慢慢掃過去；石牆擋得住 */
  zeye(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.4,7);if(e.cd<=0&&!q.los&&q.dist<8.5&&tkTake(e)){e.state='aim';e.t=0;a.dir=Math.random()<.5?1:-1;a.ang=q.face-a.dir*.7;e.yaw=q.face;play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:a.ang,w:.8,len:trRay(e.x,e.z,a.ang,8.5),col:'#ffd04a'},1*phSpd())}}
    else if(e.state==='aim'){if(e.t>=1*phSpd()){e.state='beam';e.t=0;a.hd=0;once(e.c,'Spellcast_Raise',.7);gdBeam(e);if(typeof sndEl==='function')sndEl('holy',e.x,2)}}
    else if(e.state==='beam'){const D0=e.elite?2.4:1.5;a.ang+=a.dir*dt*1.05;if(e.elite&&e.t>1.2&&!a.rv){a.rv=1;a.dir*=-1}a.len=trRay(e.x,e.z,a.ang,8.5);gdBeamAt(e);a.hd-=dt;if(a.hd<=0&&hitLine(e.x,e.z,a.ang,a.len,.7)){a.hd=.5;hurtP(e.dmg*.95,e)}if(e.t>=D0){a.rv=0;gdBeamOff(e);k11End(e,3.2)}}},
  /* 持燈主教：舉燈，點亮離你最近的那組金紋；沒有金紋可點就落三道光柱 */
  zpriest(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,5.4,8.6);if(e.cd<=0&&q.dist<11&&tkTake(e)){e.state='pray';e.t=0;a.s=0;e.yaw=q.face;once(e.c,'Spellcast_Raise',.6);ztFx(1,e.x,e.z,2.6,{flat:1,at:e,w:1.6,dur:1.3})}}
    else{if(!a.s&&e.t>=.25){a.s=1;let b=-1,bd=2.6;if(ZT.P&&!ZT.boss)ZT.P.forEach((g,i)=>{if(g.on)return;const d=ztNear(g,P.x,P.z);if(d<bd){bd=d;b=i}});if(b>=0){ztFire(b,1.15*phSpd(),e,1.05);ZT.t=Math.max(ZT.t,2)}else for(let i=0;i<3;i++)later(i*.34,()=>{if(e.dead||!RUN)return;const x=clamp(P.x+(i?rnd(-1,1):0),-HX+.6,HX-.6),z=clamp(P.z+(i?rnd(-1,1):0),-HZ+.6,HZ-.6);ztPillar(e,x,z,1.15,.9*phSpd(),1)})}if(e.t>1.5)k11End(e,3.6)}},
  /* 背鐘人：敲鐘，一圈音波往外推，中間有缺口 */
  zbell(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,3.4,6);if(e.cd<=0&&q.dist<8&&tkTake(e)){e.state='ring';e.t=0;a.k=0;e.yaw=q.face;play(e.c,'Idle_Combat');tele('circle',e.x,e.z,{r:1.2,col:'#ffc83a'},.85*phSpd())}}
    else{const N=e.elite?3:2;if(a.k<N&&e.t>=.85*phSpd()+a.k*.75){once(e.c,'1H_Melee_Attack_Chop',1.5);const n=18,gp=q.face+rnd(-.9,.9),o=Math.random();for(let i=0;i<n;i++){const g=(i+o)/n*TAU,d=Math.abs(((g-gp)%TAU+TAU*1.5)%TAU-Math.PI);if(d<.44)continue;eshoot(e,g,4.4*(RUN.diff.spd||1),'#ffc83a',e.dmg*.85);ztBolt(ebolts[ebolts.length-1],1,1.15)}ringFx(e.x,e.z,2.2,'#ffd86a',.4);if(typeof snd==='function')snd('bell',{v:.9,p:1,x:e.x})||sfx('crit',.6);a.k++}if(e.t>.95*phSpd()+N*.75)k11End(e,3.4)}},
  /* 鏡盾騎士：正面減傷；鏡子射出的光會在牆上反彈 */
  zmirror(e,dt,slow,q){const a=e.ai;if(a.sh==null)a.sh=q.face;if(e.state==='act'){a.sh=angLerp(a.sh,q.face,Math.min(1,dt*1.7));a.up=1;range11(e,dt,slow,q,3,5.6);if(e.cd<=0&&q.dist<10&&tkTake(e)){e.state='aim';e.t=0;e.yaw=a.sh=q.face;play(e.c,'Idle_Combat');const n=e.elite?2:1;a.S=[];for(let i=0;i<n;i++)a.S.push(ztBounce(e.x,e.z,q.face+(n>1?(i?.5:-.1):0),2));for(const S of a.S)for(const s of S)ztLine(s,.8,'#fff0b0',1.05*phSpd())}}
    else if(e.state==='aim'){if(e.t>=1.05*phSpd()){e.state='rest';e.t=0;a.up=0;once(e.c,'Spellcast_Shoot',1.2);let h0=0;for(const S of a.S){let j=0;burst({segs:S.map(s=>[...s,.05*j++,.26]),pal:'holy',st:0,h:1.3,w:.06});if(ztSegHit(S,.8))h0=1}if(typeof sndEl==='function')sndEl('holy',e.x,2);if(h0)hurtP(e.dmg*1.15,e)}}
    else{play(e.c,'Idle_Combat');if(e.t>.9)k11End(e,2.9)}shMark(e)},
  /* 抄經人：在你走的路上一個字一個字寫，寫完就炸 */
  zscribe(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.6,7.6);if(e.cd<=0&&q.dist<10&&tkTake(e)){e.state='write';e.t=0;a.k=0;a.px=P.x;a.pz=P.z;e.yaw=q.face;once(e.c,'2H_Melee_Attack_Chop',.8)}}
    else{const n=e.elite?7:5;if(a.k<n&&e.t>=.1+a.k*.26){const vx=(P.x-a.px)*1.5,vz=(P.z-a.pz)*1.5,x=clamp(P.x+clamp(vx,-1.5,1.5),-HX+.5,HX-.5),z=clamp(P.z+clamp(vz,-1.5,1.5),-HZ+.5,HZ-.5);a.px=P.x;a.pz=P.z;a.k++;ztPillar(e,x,z,.95,.82*phSpd(),.9,1)}if(e.t>.5+n*.26)k11End(e,3)}}
});
/* 光柱：圓圈預警後從地面竄起 */
function ztPillar(e,x,z,r,w,mul,rune){if(rune&&PT.tex.fxtemp){const m=new T.Mesh(ztCell(3,3,1),ztMat());m.position.set(x,.13,z);m.scale.set(1.5,1,1.5);m.renderOrder=1.3;scene.add(m);later(w,()=>scene.remove(m))}
  tele('circle',x,z,{r,col:'#ffc83a'},w,()=>{if(!RUN||!fighting())return;ztFx(0,x,z,r*3.1,{dur:.5,y:1.45});emit(x,.4,z,'#ffe8a8',6,2.6,.45,{up:3});if(!ztLo())lightFlash(x,z,'#ffd86a',1.6);if(typeof sndEl==='function')sndEl('holy',x,1.3,{v:.7});if(near11(x,z,r))hurtP(e.dmg*mul,e)})}
{const f=updEnemies;updEnemies=function(dt){f(dt);if(!ztOn())return;for(const e of enemies)if(e.ai&&e.ai.bm&&(e.dead||e.state!=='beam'))gdBeamOff(e)}}

/* ================= 首領：修補天使 · 瑟拉芬 ================= */
Object.assign(BU.K,{seraph:['holy',3]});
/* 一圈環狀區域：半徑 r、寬 w */
function ztBand(e,x,z,r,w,t,mul,lead){ztTele(x,z,r,w,t,()=>{if(e.dead||!RUN||!fighting())return;burst({segs:ztRing(x,z,r,r>3?16:12).map(q=>[...q,0,w*.4]),pal:'holy',st:3,h:2,w:.05});if(lead){shake=Math.max(shake,.22);sfx('boom',1)}if(Math.abs(Math.hypot(P.x-x,P.z-z)-r)<w/2+.15)hurtP(e.dmg*mul,e)})}
{const f=aiBoss;aiBoss=function(e,dt,slow,dist,dx,dz,face){if(e.key!=='seraph')return f(e,dt,slow,dist,dx,dz,face);const a=e.ai,rage=e.phN>1;
  // 大劍衝刺：鎖定你，直線衝過去，連續 2～3 次
  if(e.state==='glaive'){const N=rage?3:2;if(!a.k||a.k===-1){if(!a.k)a.c=0;a.k=1;a.u=e.t;a.g=face;a.L=Math.min(12,Math.max(4,dist+2));e.yaw=face;play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:face,w:2,len:a.L,col:'#ffb04a',hi:1},(a.c?.62:.9)*phSpd())}
    else if(a.k===1&&e.t-a.u>=(a.c?.62:.9)*phSpd()){a.k=2;a.u=e.t;a.x0=e.x;a.z0=e.z;a.hit=0;once(e.c,'2H_Melee_Attack_Chop',1.4);sfx('dash',.7);burst({segs:[[e.x,e.z,e.x+Math.sin(a.g)*a.L,e.z+Math.cos(a.g)*a.L,.02,.8]],pal:'holy',st:3,h:2.8});shake=Math.max(shake,.2)}
    else if(a.k===2){const k=Math.min(1,(e.t-a.u)/.24);e.x=clamp(a.x0+Math.sin(a.g)*a.L*k,-HX+1,HX-1);e.z=clamp(a.z0+Math.cos(a.g)*a.L*k,-HZ+1.4,HZ-1);if(!a.hit&&hitLine(a.x0,a.z0,a.g,a.L*k,2)){a.hit=1;hurtP(e.dmg*1.2,e)}if(k>=1){a.k=3;a.u=e.t}}
    else if(e.t-a.u>.28){if(++a.c<N)a.k=-1;else{e.state='act';e.cd=rage?1:1.5}}return}
  // 光環：先炸腳下、再炸外圈；第二次反過來
  if(e.state==='halo'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1);const x=e.x,z=e.z,o=Math.random()<.5,w=1*phSpd(),S=rage?[o,!o,o]:[o,!o];a.du=w+S.length*.95;S.forEach((inn,i)=>later(i*.95*phSpd(),()=>{if(e.dead||!RUN)return;if(inn)tele('circle',x,z,{r:3.1,col:'#ffb03a',hi:1},w,()=>{if(e.dead||!RUN)return;burst({circ:[[x,z,2.7]],pal:'holy',st:3,h:2.4,cr:.3});ztFx(1,x,z,7,{flat:1,dur:.6});shake=Math.max(shake,.22);sfx('boom',1);if(near11(x,z,3.1))hurtP(e.dmg*1.2,e)});else{ztBand(e,x,z,4.8,2.7,w,1.15,1);if(rage)ztBand(e,x,z,8.2,2.4,w,1.15)}}))}
    if(e.t>a.du){e.state='act';e.cd=rage?.9:1.4}return}
  // 落日：日輪一顆一顆落在你四周
  if(e.state==='suns'){const n=rage?13:9;if(!a.k){once(e.c,'Spellcast_Raise',1);e.yaw=face}while(a.k<n&&e.t>=.15+a.k*.15){const i=a.k++,near=i%3===0,x=clamp(P.x+(near?0:rnd(-3.4,3.4)),-HX+.8,HX-.8),z=clamp(P.z+(near?0:rnd(-3.4,3.4)),-HZ+.8,HZ-.8);ztFx(1,x,z,2.9,{flat:1,fr:1,dur:1*phSpd(),al:.55,w:2});ztPillar(e,x,z,1.25,1*phSpd(),1.05)}
    if(e.t>1.5+n*.15){e.state='act';e.cd=rage?1:1.5}return}
  // 十字聖光：四道光束繞著祂轉
  if(e.state==='cross'){if(!a.k){a.k=1;e.yaw=0;once(e.c,'Spellcast_Raise',.8);const g=face+Math.PI/4,n=4,w=1.15*phSpd();for(let i=0;i<n;i++)tele('line',e.x,e.z,{a:g+i/n*TAU,w:.9,len:14,col:'#ffd04a'},w);later(w,()=>{if(e.dead||!RUN||e.state!=='cross')return;if(typeof sndEl==='function')sndEl('holy',e.x,4);ztBeams(e,n,g,(Math.random()<.5?1:-1)*(rage?.62:.5),rage?4.2:3.4,14)});a.du=w+(rage?4.3:3.5)}
    play(e.c,'Idle_Combat');if(e.t>a.du){e.state='act';e.cd=1.1}return}
  // 點燈：神殿的金紋一組接一組亮
  if(e.state==='inlay'){const N=rage?5:4,gap=.72*phSpd();if(!a.k){e.yaw=face;once(e.c,'Spellcast_Raise',1);a.L2=ZT.P?ZT.P.map((g,i)=>i).sort(()=>Math.random()-.5):[]}if(ZT.P&&a.k<N&&e.t>=.1+a.k*gap){ztFire(a.L2[a.k%a.L2.length],1.1*phSpd(),e,1.1);a.k++}if(!ZT.P||e.t>1.3+N*gap){e.state='act';e.cd=rage?.8:1.3}return}
  return f(e,dt,slow,dist,dx,dz,face)}}
/* 轉階段「補金」：一次直的、一次格子、一次圓環，找沒有亮的地方站 */
PH_ACT.repair=function(e,dt){if(e.t<1)return;if(!phCenter(e,-HZ+4.6,dt)){e.t=1;return}e.yaw=0;const q=e.ai.ph,k=Math.min(3,e.phN||1);if(!q.ok){q.ok=1;ztStop();banner&&banner('補金',k===1?'有一條路沒有亮，站過去':k===2?'直的橫的都會亮，站進暗的格子':'一圈一圈亮，跟著暗的那圈移動','#ffe08a')}
  phSeq(e,phWaves(e,3),(k===2?2.05:1.75)*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.1);
    if(k===1){const s=ri(0,4);phLanes(e,'z',5,i%2?[s]:[s,(s+2)%5],1.35*phSpd(),'#ffc83a',1.1)}
    else if(k===2){const x=ri(0,1),z=ri(0,1);phLanes(e,'z',5,x?[0,2,4]:[1,3],1.55*phSpd(),'#ffc83a',1);phLanes(e,'x',7,z?[0,2,4,6]:[1,3,5],1.55*phSpd(),'#ffc83a',1)}
    else{const n=5,w=HZ*1.15/n,s=q.sf==null?ri(1,3):clamp(q.sf+pick([-1,1]),0,n-1);q.sf=s;let ld=1;for(let j=0;j<n;j++)if(j!==s){if(!j)tele('circle',0,0,{r:w,col:'#ffb03a',hi:1},1.45*phSpd(),()=>{if(e.dead||!RUN)return;burst({circ:[[0,0,w*.8]],pal:'holy',st:3,h:2,cr:.3});if(Math.hypot(P.x,P.z)<w+.1)hurtP(e.dmg*1.05,e)});else ztBand(e,0,0,(j+.5)*w,w*.96,1.45*phSpd(),1.05,ld);ld=0}}})};
