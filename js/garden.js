/* 被遺忘者之路 · 第十二章「失序的庭園」（v1.51.0）
 * 地形三種：雪牆（擋人擋子彈，打幾下會碎，可以自己挖路）、荊棘（一圈一圈長大又縮回，踩到變慢會痛）、強風（推人，躲到樹籬或雪牆的背風面就沒事）
 * 怪物沿用第十一章的出招名額；首領失時園主：大剪刀、冰柱列、玫瑰、旋風，轉階段換季 */
'use strict';
const GDR=D.RULES.garden,GDN={sea:'',L:[],geo:{},mat:{},amb:null,snow:null},SNW=[],THN=[],GWD={on:false,x:1,z:0,t:0,st:'',L:[]},WHR=[];
const gdOn=()=>!!RUN&&RUN.stage.theme==='garden',gdLo=()=>SAVE&&SAVE.fxl==='lo';
/* 季節：依房間深度；首領依階段 */
const gdSea=(n,tot)=>{const f=(n-1)/Math.max(1,tot-1);return f<.25?'w':f<.49?'s':f<.73?'a':'x'};
const GD_T={w:{fl:'#d4e6ff',amb:'#ffffff',n:'冬'},s:{fl:'#cfe6b8',amb:'#ff9aa8',n:'春'},a:{fl:'#f2d2a0',amb:'#ffa04a',n:'秋'},x:{fl:'#dcd4d0',amb:'#ffe0b0',n:'四季'}};
/* ================= 房型：w5 w3 w1 b 是樹籬；s 雪牆 [x,f,幾塊]；n 荊棘 [x,f,最大半徑] ================= */
const GD_L={
  w:[[['s',-3,.3,3],['s',3,.3,3],['w3',0,.64]],[['s',0,.36,6],['w1',-3.6,.7],['w1',3.6,.7]],[['w3',-4.25,.3],['w3',4.25,.3],['s',0,.5,2],['s',-3,.68,3],['s',3,.68,3]],[['s',-3.7,.24,3],['s',0,.5,3],['s',3.7,.75,3]],[['b',0,.24,2],['s',-3.4,.46,3],['s',3.4,.46,3],['b',0,.7,2]]],
  s:[[['n',0,.28,2.1],['n',-3.5,.62,1.9],['n',3.5,.62,1.9]],[['w5',-3.02,.26],['n',3.3,.42,2],['w5',3.02,.68],['n',-3.3,.52,2]],[['b',-2.7,.3,2],['b',2.7,.3,2],['n',0,.5,2.3],['n',-4.2,.72,1.6],['n',4.2,.72,1.6]],[['w3',0,.24],['n',-3.6,.42,1.9],['n',3.6,.42,1.9],['n',0,.7,2]]],
  a:[[['w1',-3.4,.24],['w1',3.4,.24],['w1',0,.47],['w1',-3.4,.7],['w1',3.4,.7]],[['b',-2.3,.24,2],['b',2.3,.5,2],['b',-2.3,.76,2]],[['w3',-4.25,.28],['b',1.4,.48,2],['w3',4.25,.74]],[['b',-3.4,.34,2],['b',3.4,.34,2],['w3',0,.64]]],
  x:[[['s',0,.28,5],['n',-3.4,.62,1.9],['n',3.4,.62,1.9]],[['b',-2.6,.28,2],['s',2.6,.28,3],['n',0,.52,2],['w3',0,.76]],[['w3',-4.25,.3],['n',2.6,.34,1.9],['s',-2,.6,3],['b',3.6,.66,2]],[['s',-3.6,.26,3],['w1',3,.3],['n',0,.5,2.1],['s',3.6,.74,3],['w1',-3,.72]]]};
function gdClear(){for(const b of SNW)gdOff(b.m);SNW.length=0;for(const t of THN){gdOff(t.m);gdOff(t.s)}THN.length=0;gdWindOff();if(GDN.amb){gdOff(GDN.amb);GDN.amb=null}}
const gdOff=m=>{if(m&&m.parent)m.parent.remove(m)};
{const f=trClear;trClear=function(){gdClear();f()}}
/* 貼地的圖 */
function gdFlat(k){if(GDN.geo[k])return GDN.geo[k];const r=GD_M.f[k],g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),u=g.attributes.uv,a=(r[0]+.5)/GD_M.w,b=(r[0]+r[2]-.5)/GD_M.w,t=1-(r[1]+.5)/GD_M.h,d=1-(r[1]+r[3]-.5)/GD_M.h;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return GDN.geo[k]=g}
const gdMat=(op)=>GDN.mat['p'+op]||(GDN.mat['p'+op]=new T.MeshBasicMaterial({map:PT.tex.gdprops,transparent:true,opacity:op,depthWrite:false,fog:false}));
/* 雪牆 */
const SN_W=1.48;
function gdSnow(g,x,z,o){o=o||{};const m=trSpr(g,'gs1',x,z+.5,{w:1.92,sh:0,flip:Math.random()<.5}),q={x0:x-SN_W/2,x1:x+SN_W/2,z0:z-.52,z1:z+.52,k:'w'},b={x,z,hp:o.hp||GDR.snow,mx:o.hp||GDR.snow,q,m,t:o.life||0,st:1,up:0};m.scale.y*=.05;q.sn=b;TRR.L.push(q);SNW.push(b);TRR.on=true;if(o.life)TRR.gr=null,TRR.key='';return b}
function gdSnHit(b,n){if(b.hp<=0||G.time<(b.ht||0))return;b.ht=G.time+.03;b.hp-=n||1;b.sk=.16;emit(b.x+rnd(-.5,.5),1,b.z+.5,'#f4faff',4,2.2,.4,{up:1.4,gr:6});const k=b.hp/b.mx,s=k>.62?1:k>.28?2:3;if(b.hp<=0)return gdSnBreak(b);if(s!==b.st){b.st=s;b.m.geometry=trGeo('gs'+s);sfx('hit',1.5)}}
function gdSnBreak(b){const i=SNW.indexOf(b);if(i<0)return;SNW.splice(i,1);const j=TRR.L.indexOf(b.q);if(j>=0)TRR.L.splice(j,1);gdOff(b.m);gdFx(0,b.x,b.z,2.6,{y:.7});emit(b.x,.7,b.z,'#eaf6ff',14,3.4,.6,{up:2.6,gr:8});if(typeof sndEl==='function')sndEl('ice',b.x,1.6);if(room.g)trNav(true)}
const gdSnFree=(x,z)=>Math.abs(x)<HX-.6&&z>-HZ+1.6&&z<HZ-1&&!SNW.some(b=>Math.abs(b.x-x)<1.2&&Math.abs(b.z-z)<.9)&&!TRR.L.some(q=>trIn(q,x,z,.6))&&!enemies.some(e=>!e.dead&&e.boss&&Math.hypot(e.x-x,e.z-z)<2);
{const f=wallHit;wallHit=function(x,z,r){const w=f(x,z,r);if(w&&w!=='w'&&SNW.length)for(const b of SNW)if(trIn(b.q,x,z,r+.06)){gdSnHit(b);break}return w}}
{const f=explode;explode=function(x,z,r,...a){if(SNW.length)for(const b of SNW.slice())if(Math.hypot(b.x-x,b.z-z)<r+.5)gdSnHit(b,3);return f(x,z,r,...a)}}
/* 荊棘：r 在 r0~r1 之間慢慢呼吸；life 有值的是臨時長出來的 */
function gdThorn(g,x,z,r1,o){o=o||{};const s=new T.Mesh(gdFlat('gt1'),gdMat(.8)),m=new T.Mesh(gdFlat(Math.random()<.5?'gt2':'gt3'),gdMat(1));s.position.set(x,.05,z);s.scale.set(r1*2.25,1,r1*2.25);s.renderOrder=-2;m.position.set(x,.1,z);m.rotation.y=s.rotation.y=Math.random()*TAU;m.renderOrder=-1;m.scale.setScalar(.01);g.add(s,m);const t={x,z,r0:r1*.38,r1,t:o.ph!=null?o.ph*GDR.vine.per:Math.random()*GDR.vine.per,life:o.life||0,L:o.life||0,m,s,r:0,k:0,a:m.rotation.y};THN.push(t);return t}
function gdThUpd(dt){if(!THN.length)return;const live=RUN&&fighting(),V=GDR.vine;let inn=false;for(let i=THN.length-1;i>=0;i--){const t=THN[i];if(t.L){t.life-=dt;t.r=t.r1*Math.min(1,(t.L-t.life)*3,Math.max(0,t.life)*2);t.s.scale.setScalar(t.r*2.25+.01);if(t.life<=0){gdOff(t.m);gdOff(t.s);THN.splice(i,1);continue}}
    else if(live){t.t+=dt;t.r=t.r0+(t.r1-t.r0)*(.5-.5*Math.cos(t.t/V.per*TAU))}else t.r+=(t.r0*.6-t.r)*Math.min(1,dt*2);
    const w=1+Math.sin(G.time*1.7+t.x)*.015;t.m.scale.set(t.r*2.35*w,1,t.r*2.35/w);t.m.rotation.y=t.a+Math.sin(G.time*.6+t.z)*.05;if(live&&!P.dead&&Math.hypot(P.x-t.x,P.z-t.z)<t.r*.9)inn=true}
  if(inn){P.thn=.15;GDN.tk=(GDN.tk==null?.25:GDN.tk)-dt;if(Math.random()<.35)emit(P.x+rnd(-.3,.3),.3,P.z+rnd(-.2,.2),Math.random()<.5?'#8ac04a':'#c03a40',1,.9,.35,{up:1});if(GDN.tk<=0){GDN.tk=V.tick;const iv=P.inv>0;hurtP(RUN.maxHp*V.dmg,null,true);if(!iv)sfx('hit',.8)}}else GDN.tk=.25}
{const f=updPlayer;updPlayer=function(dt){const r=P.rootT>0;if(!(P.thn>0)&&!r)return f(dt);P.thn=(P.thn||0)-dt;if(r)P.rootT-=dt;const v=RUN.st.spd;RUN.st.spd=r?.001:v*GDR.vine.slow;f(dt);if(RUN&&RUN.st)RUN.st.spd=v}}
function gdRoot(s){if(P.inv>.3||P.rootT>0||G.time<(P.rootX||0))return;P.rootT=s;P.rootX=G.time+s+1.6;floatTxt(P.x,2.5,P.z,'纏住','#a8e06a');if(PT.tex.gdprops){const m=trSpr(scene,'gvine',P.x,P.z+.35,{w:1.7,sh:0});m.renderOrder=3;later(s,()=>gdOff(m));GDN.rm=m}}

/* ================= 強風 ================= */
const gdLee=()=>trSeg(P.x,P.z,P.x-GWD.x*3,P.z-GWD.z*3,.12,true)!=null;
function gdWind(x,z){GWD.on=true;GWD.x=x;GWD.z=z;GWD.st='calm';GWD.t=GDR.wind.calm*.6;GWD.f=0;if(!GWD.L.length&&PT.tex.fxgard){for(let i=0;i<(gdLo()?8:20);i++){const m=new T.Mesh(gdCell(2,i%3?3:0,1),gdFxMat(1));m.visible=false;m.renderOrder=3;scene.add(m);GWD.L.push({m,x:rnd(-HX,HX),z:rnd(-HZ,HZ),s:rnd(1.2,2.6),v:rnd(.8,1.3),y:rnd(.5,2),a:rnd(0,6)})}}}
function gdWindOff(){GWD.on=false;GWD.f=0;for(const l of GWD.L){scene.remove(l.m);l.m.material.dispose()}GWD.L.length=0}
function gdWindUpd(dt){if(!GWD.on&&!(GWD.f>0))return;const C=GDR.wind,live=RUN&&fighting()&&GWD.on;GWD.t-=dt;
  if(live&&GWD.t<=0){if(GWD.st==='calm'){GWD.st='warn';GWD.t=C.warn;if(Math.random()<.5&&!GWD.fix){GWD.x*=-1;GWD.z*=-1}floatTxt(P.x,2.7,P.z,'起風了','#ffd08a','big');if(typeof snd==='function')snd('suck',{v:.9,p:1})}else if(GWD.st==='warn'){GWD.st='on';GWD.t=C.on;if(typeof sndEl==='function')sndEl('sand',P.x,4)}else if(GWD.one){gdWindOff();GWD.one=0;return}else{GWD.st='calm';GWD.t=C.calm}}
  const w=live?(GWD.st==='on'?1:GWD.st==='warn'?.35:0):0;GWD.f+=(w-GWD.f)*Math.min(1,dt*4);const F=GWD.f,ang=Math.atan2(-GWD.z,GWD.x);
  for(const l of GWD.L){l.m.visible=F>.06;if(!l.m.visible)continue;l.x+=GWD.x*dt*15*l.v*(.4+F);l.z+=GWD.z*dt*15*l.v*(.4+F);l.a+=dt*5;if(l.x*GWD.x>HX+1.5||l.z*GWD.z>HZ+1.5){if(GWD.x){l.x=-GWD.x*(HX+1.5);l.z=rnd(-HZ,HZ)}else{l.z=-GWD.z*(HZ+1.5);l.x=rnd(-HX,HX)}}l.m.position.set(l.x,l.y,l.z);l.m.rotation.y=l.a;l.m.scale.set(l.s,1,l.s);l.m.material.opacity=F*.85}
  if(live&&GWD.st==='on'&&!P.dead){const lee=gdLee();if(!lee&&!(P.inv>.3))moveEnt(P,GWD.x*C.pw*F*dt,GWD.z*C.pw*F*dt,.38);if(lee&&!(GWD.lt>G.time)){GWD.lt=G.time+2.2;floatTxt(P.x,2.5,P.z,'避風','#c8ffb0')}for(const b of ebolts){b.x+=GWD.x*1.1*dt;b.z+=GWD.z*1.1*dt}}}

/* ================= 特效 ================= */
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on()&&st.theme==='garden')L.push('paint:fxgard');return L}}
function gdCell(r,c,flat){const id='c'+r+c+(flat?'f':'');if(GDN.geo[id])return GDN.geo[id];const g=new T.PlaneGeometry(1,1);if(flat)g.rotateX(-Math.PI/2);const u=g.attributes.uv,a=(c*256+4)/1024,b=(c*256+252)/1024,t=1-(r*256+4)/1024,d=1-(r*256+252)/1024;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return GDN.geo[id]=g}
const gdFxMat=own=>own?new T.MeshBasicMaterial({map:PT.tex.fxgard,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}):GDN.mat.fx||(GDN.mat.fx=gdFxMat(1));
/* r 0 冰 1 玫瑰 2 落葉；flat 貼地 */
function gdFx(r,x,z,size,o){o=o||{};if(!PT.on()||!PT.tex.fxgard)return null;if(GDN.L.length>24){const q=GDN.L.shift();scene.remove(q.m);q.m.material.dispose()}const m=new T.Mesh(gdCell(r,0,o.flat),gdFxMat(1));m.renderOrder=o.flat?1.2:3;if(o.flat)m.rotation.y=Math.random()*TAU;scene.add(m);const f={r,x,z,size,o,m,t:0,dur:o.dur||.5,n:0};GDN.L.push(f);gdFxStep(f,0);return f}
function gdFxStep(f,dt){f.t+=dt;const k=Math.min(1,f.t/f.dur),o=f.o,n=k<.14?0:k<.32?1:k<.7?2:3,s=f.size*(.75+.35*Math.min(1,k*2.5));if(n!==f.n){f.n=n;f.m.geometry=gdCell(f.r,n,o.flat)}const x=o.at?o.at.x:f.x,z=o.at?o.at.z:f.z;f.m.position.set(x,o.flat?.12:(o.y||.8),z+(o.flat?0:.3));if(o.flat){f.m.scale.set(s,1,s);if(o.w)f.m.rotation.y+=o.w*dt}else f.m.scale.set(s,s*upK,1);f.m.material.opacity=k>.72?(1-k)/.28:1}
/* 直立的大圖（冰刺、藤刺）：從地裡竄出再縮回 */
const GUP=[];function gdUp(k,x,z,w,dur){if(!PT.tex.gdprops)return;const m=trSpr(scene,k,x,z+.3,{w,sh:0,flip:Math.random()<.5});m.renderOrder=2.5;const H=m.scale.y;m.scale.y=.01;GUP.push({m,H,t:0,dur:dur||.6})}
/* 專用飛行物：列 3 的四張圖（冰羽、種子、葉刃、太陽） */
function gdBolt(b,c,s){if(!b||!PT.tex.fxgard)return;for(const q of b.m.children)q.visible=false;const m=new T.Mesh(gdCell(3,c,1),gdFxMat());m.scale.set(s,1,s*1.35);m.rotation.y=Math.atan2(-b.vx,-b.vz);m.renderOrder=4;b.m.add(m)}
function gdIceLine(x,z,a,L){const n=Math.floor(L/1.15);for(let i=0;i<n;i++)later(i*.018,()=>{const X=x+Math.sin(a)*(i+.6)*1.15,Z=z+Math.cos(a)*(i+.6)*1.15;if(Math.abs(X)<HX&&Math.abs(Z)<HZ)gdUp('gice',X,Z,1.5,.55)})}
{const f=updPfx;updPfx=function(dt){f(dt);for(let i=GDN.L.length-1;i>=0;i--){const q=GDN.L[i];gdFxStep(q,dt);if(q.t>=q.dur){scene.remove(q.m);q.m.material.dispose();GDN.L.splice(i,1)}}
    for(let i=GUP.length-1;i>=0;i--){const q=GUP[i];q.t+=dt;const k=q.t/q.dur;if(k>=1){gdOff(q.m);GUP.splice(i,1);continue}q.m.scale.y=q.H*Math.min(1,k*7,(1-k)*4)*(1+Math.max(0,.18-k)*1.2)}}}

/* ================= 季節的樣子 ================= */
const GS_F=`precision highp float;varying vec2 vP;uniform vec3 uC;uniform float uA,uS;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 w=vP+(vec2(ns(vP*.9+uS),ns(vP*.9+uS+9.))-.5)*.5;float n=ns(w*.38+uS)*.62+ns(w*1.15+uS)*.28+ns(w*2.7)*.10,e=smoothstep(4.6,6.3,abs(vP.x))*.2+smoothstep(.0,1.,abs(vP.y)*.06)*.06;n+=e;float a=smoothstep(.49,.56,n+(ns(vP*6.)-.5)*.05);vec3 c=uC*(.94+.08*ns(w*3.1+3.));c*=mix(.8,1.,smoothstep(.5,.58,n));gl_FragColor=vec4(c,a*uA);
  #include <encodings_fragment>
}`;
function gdSeaSet(s){GDN.sea=s;const t=GD_T[s],m=PT_MATS&&PT_MATS.flgarden;if(m)m.color.set(t.fl);if(!room.g)return;if(!GDN.ov||GDN.og!==room.g){GDN.og=room.g;GDN.ov=new T.Mesh(GEO.plane,new T.ShaderMaterial({vertexShader:TR_WV,fragmentShader:GS_F,transparent:true,depthWrite:false,uniforms:{uC:{value:new T.Color()},uA:{value:0},uS:{value:Math.random()*40}}}));GDN.ov.userData.own=1;GDN.ov.rotation.x=-Math.PI/2;GDN.ov.scale.set(RW+1,RD+2,1);GDN.ov.position.set(0,.03,.5);GDN.ov.renderOrder=-3;room.g.add(GDN.ov)}
  const u=GDN.ov.material.uniforms;u.uC.value.set({w:'#eef6ff',s:'#6f9448',a:'#9a6430',x:'#dfe8ee'}[s]).convertSRGBToLinear();u.uA.value={w:.86,s:.42,a:.46,x:.3}[s];
  if(GDN.amb)gdOff(GDN.amb);const N=gdLo()?24:70,pos=new Float32Array(N*3),V=[];for(let i=0;i<N;i++){pos[i*3]=rnd(-HX-1,HX+1);pos[i*3+1]=rnd(0,5);pos[i*3+2]=rnd(-HZ,HZ);V.push([rnd(.5,1.1),rnd(0,6)])}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));GDN.amb=new T.Points(g,new T.PointsMaterial({color:t.amb,size:s==='w'?.11:.14,transparent:true,opacity:.8,depthWrite:false,fog:false}));GDN.amb.userData.V=V;GDN.amb.userData.own=1;GDN.amb.frustumCulled=false;room.g.add(GDN.amb)}
function gdAmb(dt){const a=GDN.amb;if(!a)return;const p=a.geometry.attributes.position,V=a.userData.V,sl=GDN.sea==='w'?1:.7;for(let i=0;i<V.length;i++){const v=V[i];let x=p.getX(i)+Math.sin(G.time*1.3+v[1])*dt*.6+GWD.x*GWD.f*dt*9,y=p.getY(i)-v[0]*sl*dt,z=p.getZ(i)+GWD.z*GWD.f*dt*9;if(y<0){y=5;x=rnd(-HX-1,HX+1);z=rnd(-HZ,HZ)}if(x>HX+2)x=-HX-2;if(x<-HX-2)x=HX+2;if(z>HZ+1)z=-HZ;if(z<-HZ-1)z=HZ;p.setXYZ(i,x,y,z)}p.needsUpdate=true}
/* 進房間 */
function gdRoom(opts){const n=RUN?RUN.roomN:1,tot=RUN&&RUN.total||30,R=seeded((RUN?RUN.seed:1)+n*131),s=opts.boss?'x':opts.sea||gdSea(n,tot);gdSeaSet(s);if(opts.event)return;
  if(opts.boss)return;
  const L=GD_L[s],i=opts.lay!=null?opts.lay%L.length:(Math.floor(R()*L.length)),k=TRR.last===s+i?(i+1)%L.length:i;TRR.last=s+k;TRR.i=k;TRR.px='g';trBuild(room.g,L[k],R);trNav(true);
  if(s==='a'||s==='x'&&R()<.5){const hz=L[k].some(q=>q[0]==='b')||R()<.4;GWD.fix=0;GWD.one=0;if(hz)gdWind(R()<.5?1:-1,0);else gdWind(0,R()<.5?1:-1)}}
function gdPiece(g,q,x,z){if(q[0]==='s'){const n=q[3];for(let i=0;i<n;i++)gdSnow(g,x+(i-(n-1)/2)*SN_W,z)}else gdThorn(g,x,z,q[3])}
{const f=updWorld;updWorld=function(dt){f(dt);if(!GDN.sea||!gdOn())return;gdAmb(dt);gdTick(dt)}}
function gdTick(dt){if(SNW.length&&RUN.state!=='fight'&&!fighting()&&RUN.cleared>=RUN.roomN)gdSnBreak(SNW[0]);   // 打完這間，雪就融了
  gdThUpd(dt);gdWindUpd(dt);
    for(let i=SNW.length-1;i>=0;i--){const b=SNW[i],r=GD_M.f['gs'+b.st],H=1.92*r[3]/r[2]*upK;b.up=Math.min(1,b.up+dt*4);b.sk=Math.max(0,(b.sk||0)-dt);b.m.scale.y=H*b.up;b.m.position.x=b.x+(b.sk>0?Math.sin(G.time*90)*.05:0);if(b.t){b.t-=dt;if(b.t<=0)gdSnBreak(b)}}
    for(let i=WHR.length-1;i>=0;i--)gdWhStep(WHR[i],i,dt)}

/* ================= 旋風 ================= */
function gdWhirl(e,x,z,a,life,sp){const m=PT.tex.gdprops?trSpr(scene,'gwhirl',x,z,{w:2.1,sh:0}):new T.Group();m.renderOrder=2.6;WHR.push({e,x,z,a,t:0,life,sp,m,hd:0})}
function gdWhStep(w,i,dt){w.t+=dt;if(w.t>=w.life||w.e.dead||!RUN||P.dead){gdOff(w.m);gdFx(2,w.x,w.z,2.6,{flat:1});WHR.splice(i,1);return}const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,w.t*3,(w.life-w.t)*3);w.a=angLerp(w.a,Math.atan2(dx,dz),Math.min(1,dt*1.1));w.x=clamp(w.x+Math.sin(w.a)*w.sp*dt,-HX+.5,HX-.5);w.z=clamp(w.z+Math.cos(w.a)*w.sp*dt,-HZ+.6,HZ-.6);w.m.position.set(w.x,0,w.z+.3);w.m.scale.x=Math.abs(w.m.scale.x)*(Math.sin(w.t*22)>0?1:-1);w.m.rotation.z=Math.sin(w.t*7)*.07;if(Math.random()<.4)emit(w.x+rnd(-.8,.8),rnd(.2,1.6),w.z,'#ff9a3a',1,1.6,.4);
  if(d<2.5&&d>.3&&k>=1&&!(P.inv>.3))moveEnt(P,-dx/d*1.7*dt,-dz/d*1.7*dt,.38);w.hd-=dt;if(d<.95&&w.hd<=0&&k>=1){w.hd=.8;hurtP(w.e.dmg*.85,w.e)}}
{const f=clearCombat;clearCombat=function(){for(const w of WHR)gdOff(w.m);WHR.length=0;for(const q of GUP)gdOff(q.m);GUP.length=0;for(const q of GDN.L){scene.remove(q.m);q.m.material.dispose()}GDN.L.length=0;gdOff(GDN.rm);P.rootT=P.thn=0;f()}}

/* ================= 小怪 ================= */
const gdLineHit=(x,z,a,L,w,d,e)=>{if(hitLine(x,z,a,L,w))hurtP(d,e)};
Object.assign(T11,{
  /* 掃雪守衛：鏟起一道雪牆，擋在你身後；站在那條線上會被頂開 */
  gsnow(e,dt,slow,q){const a=e.ai;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<7.5&&tkTake(e)){e.state='dig';e.t=0;e.yaw=q.face;const g=q.face,x=P.x+Math.sin(g)*1.3,z=P.z+Math.cos(g)*1.3,hor=Math.abs(Math.cos(g))>.5,n=e.elite?4:3;a.S=[];for(let i=0;i<n;i++){const k=(i-(n-1)/2)*SN_W,X=hor?x+k:x,Z=hor?z:z+k*.75;a.S.push([X,Z])}play(e.c,'Idle_Combat');const A=a.S[0],B=a.S[n-1];tele('line',hor?A[0]-SN_W/2:A[0],hor?A[1]:A[1]-.55,{a:hor?Math.PI/2:0,w:1.15,len:(hor?n*SN_W:(n-1)*SN_W*.75+1.1),col:'#bfe4ff'},.95*phSpd())}}
    else if(e.t>=.95*phSpd()){once(e.c,'1H_Melee_Attack_Chop',1.3);sfx('land',1);shake=Math.max(shake,.1);let hit=0;for(const[x,z]of a.S){if(Math.abs(P.x-x)<1&&Math.abs(P.z-z)<.85)hit=1;if(gdSnFree(x,z)&&SNW.filter(b=>b.t).length<8){gdSnow(room.g,x,z,{life:8.5,hp:4});gdFx(0,x,z,1.9,{y:.5,dur:.4})}}if(hit)hurtP(e.dmg*1.1,e);trNav(true);trFree(P);k11End(e,4)}},
  /* 冰羽鴉：一直線俯衝，沿路留下霜 */
  gcrow(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,3.6,6);if(e.cd<=0&&q.dist<8.5&&tkTake(e)){e.state='aim';e.t=0;a.ang=q.face;e.yaw=q.face;a.len=Math.min(8.5,q.dist+2.4);play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:a.ang,w:.95,len:a.len,col:'#9fd8ff'},.75*phSpd())}}
    else if(e.state==='aim'){if(e.t>=.75*phSpd()){e.state='dive';e.t=0;a.hit=0;a.x0=e.x;a.z0=e.z;once(e.c,'2H_Melee_Attack_Chop',1.2);sfx('dash',.9)}}
    else if(e.state==='dive'){const v=16*dt;e.x=clamp(e.x+Math.sin(a.ang)*v,-HX+.4,HX-.4);e.z=clamp(e.z+Math.cos(a.ang)*v,-HZ+.5,HZ-.5);a.y=.1;if(Math.random()<.9)emit(e.x,.6,e.z,'#d8f0ff',2,.8,.45,{gr:3});if(!a.hit&&Math.hypot(P.x-e.x,P.z-e.z)<e.r+.5){a.hit=1;const h0=RUN.hp;hurtP(e.dmg*1.1,e);if(RUN&&RUN.hp<h0)P.chill=.8}if(e.t>=a.len/16){a.y=0;e.state='rest';e.t=0;gdFx(0,e.x,e.z,1.8,{y:.7,dur:.4});trFree(e)}}
    else{play(e.c,'Idle_Combat');if(e.t>.6)k11End(e,2.2)}},
  /* 噬人玫瑰：藤蔓從地底一路竄過來，抓到會把你纏住 */
  grose(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,3.4,6.4);if(e.cd<=0&&q.dist<8.5&&tkTake(e)){e.state='vine';e.t=0;e.yaw=q.face;const n=e.elite?3:1;once(e.c,'2H_Melee_Attack_Chop',.7);for(let j=0;j<n;j++){const g=q.face+(j-(n-1)/2)*.42,N=6;for(let i=1;i<=N;i++){const x=e.x+Math.sin(g)*(i*1.35+.3),z=e.z+Math.cos(g)*(i*1.35+.3);if(Math.abs(x)>HX-.3||Math.abs(z)>HZ-.3)break;later(i*.13,()=>{if(e.dead||!RUN)return;tele('circle',x,z,{r:.8,col:'#9fd04a'},.62*phSpd(),()=>{if(e.dead||!RUN)return;gdUp('gvine',x,z,1.7,.6);emit(x,.2,z,'#8a6a3a',4,2,.4,{up:2,gr:7});if(i%2&&typeof sndEl==='function')sndEl('poison',x,1,{v:.6});if(near11(x,z,.8)){const h0=RUN.hp;hurtP(e.dmg*.85,e);if(RUN&&RUN.hp<h0)gdRoot(.75)}})})}}}}
    else if(e.t>1.5)k11End(e,2.9);else play(e.c,'Idle_Combat')},
  /* 花盆蜂：丟種子，落地長出一圈荊棘 */
  gbee(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.4,7.5);if(e.cd<=0&&q.dist<9.5&&tkTake(e)){e.state='lob';e.t=0;a.k=0;e.yaw=q.face;once(e.c,'Spellcast_Shoot',1)}}
    else{const n=e.elite?3:2;if(a.k<n&&e.t>=.15+a.k*.42){const x=clamp(P.x+(a.k?rnd(-1.6,1.6):0),-HX+1,HX-1),z=clamp(P.z+(a.k?rnd(-1.6,1.6):0),-HZ+1,HZ-1),x0=e.x,z0=e.z,T0=.95*phSpd();a.k++;tele('circle',x,z,{r:1.15,col:'#b8ff5a'},T0,()=>{if(!RUN||!fighting())return;gdFx(1,x,z,2.7,{flat:1,dur:.6});if(typeof sndEl==='function')sndEl('poison',x,1.6);if(near11(x,z,1.15))hurtP(e.dmg,e);if(THN.filter(t=>t.L).length<6)gdThorn(room.g,x,z,1.15,{life:5})});
        if(PT.tex.fxgard){const m=new T.Mesh(gdCell(3,1),gdFxMat());m.renderOrder=4;scene.add(m);let t=0;const fly=()=>{t+=.033;const k=Math.min(1,t/T0);m.position.set(lerp(x0,x,k),1+Math.sin(k*Math.PI)*3,lerp(z0,z,k));m.scale.set(1.1,1.1*upK,1);m.rotation.z=k*9;if(k<1&&RUN)later(.033,fly);else scene.remove(m)};fly()}}if(e.t>.2+n*.42)k11End(e,3)}},
  /* 向日葵祭司：陽光掃過一個扇形，樹籬擋得住 */
  gsun(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.4,7);if(e.cd<=0&&!q.los&&q.dist<8.5&&tkTake(e)){e.state='aim';e.t=0;a.dir=Math.random()<.5?1:-1;a.ang=q.face-a.dir*.75;e.yaw=q.face;once(e.c,'Spellcast_Raise',.7);tele('line',e.x,e.z,{a:a.ang,w:.8,len:trRay(e.x,e.z,a.ang,8),col:'#ffd04a'},.95*phSpd());sfx('xp',.7)}}
    else if(e.state==='aim'){if(e.t>=.95*phSpd()){e.state='beam';e.t=0;a.hd=0;gdBeam(e);if(typeof sndEl==='function')sndEl('holy',e.x,2)}}
    else if(e.state==='beam'){const D0=1.25;a.ang+=a.dir*dt*(1.5/D0);a.len=trRay(e.x,e.z,a.ang,8);gdBeamAt(e);a.hd-=dt;if(a.hd<=0&&hitLine(e.x,e.z,a.ang,a.len,.7)){a.hd=.5;hurtP(e.dmg*.95,e)}if(e.t>=D0){gdBeamOff(e);k11End(e,3.2)}}},
  /* 稻草人：化成落葉，出現在你旁邊揮鐮刀 */
  gscare(e,dt,slow,q){const a=e.ai,R=e.elite?2.5:2.05;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<8&&tkTake(e)){if(q.dist<2){e.state='reap';e.t=0;a.s=0}else{e.state='gone';e.t=0;gdFx(2,e.x,e.z,2.6,{flat:1,w:5});sfx('whoosh');e.c.root.visible=false;const g=Math.random()*TAU;let bx=P.x,bz=P.z;for(let i=0;i<8;i++){const h=g+i*.8,x=P.x+Math.sin(h)*1.7,z=P.z+Math.cos(h)*1.7;if(!blocked(x,z,.45)){bx=x;bz=z;break}}a.bx=bx;a.bz=bz;gdFx(2,bx,bz,2.2,{flat:1,w:-6,dur:.7})}}}
    else if(e.state==='gone'){if(e.t>=.55){e.x=a.bx;e.z=a.bz;e.c.root.visible=true;trFree(e);e.state='reap';e.t=0;a.s=0}}
    else{if(!a.s){a.s=1;e.yaw=q.face;play(e.c,'Idle_Combat');const x=e.x,z=e.z;tele('circle',x,z,{r:R,col:'#ff9a3a'},.8*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'2H_Melee_Attack_Chop',1.5);gdFx(2,x,z,R*2.5,{flat:1,w:9,dur:.42});shake=Math.max(shake,.12);if(typeof sndEl==='function')sndEl('w_scy',x,2.4);if(near11(x,z,R))hurtP(e.dmg*1.15,e)})}if(e.t>1.35)k11End(e,2.5)}},
  /* 落葉之靈：放出會追人的旋風 */
  gwind(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4,7);if(e.cd<=0&&q.dist<9&&WHR.length<4&&tkTake(e)){e.state='spin';e.t=0;e.yaw=q.face;once(e.c,'Spellcast_Raise',.8);gdFx(2,e.x,e.z,2.8,{flat:1,at:e,w:7,dur:.8});tele('circle',e.x,e.z,{r:1,col:'#ffb04a'},.8*phSpd())}}
    else if(e.t>=.8*phSpd()){const n=e.elite?2:1;for(let i=0;i<n;i++)gdWhirl(e,e.x,e.z,q.face+(i-(n-1)/2)*1.2,4.2,3.1);if(typeof sndEl==='function')sndEl('sand',e.x,2);k11End(e,4)}},
  /* 樹籬巨熊：直線衝撞，撞碎雪牆；撞到樹籬或牆會暈一下 */
  gbear(e,dt,slow,q){const a=e.ai;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&tkTake(e)){if(q.dist<2.6){e.state='smash';e.t=0;a.s=0}else if(q.dist<8.5&&!q.los||SNW.length&&q.dist<8.5){e.state='aim';e.t=0;a.ang=q.face;e.yaw=q.face;a.len=8.5;play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:a.ang,w:1.9,len:a.len,col:'#ff8a4a'},1*phSpd())}else{e.tok=0;e.cd=.5}}}
    else if(e.state==='aim'){if(e.t>=1*phSpd()){e.state='rush';e.t=0;a.hit=0;once(e.c,'1H_Melee_Attack_Chop',1);sfx('land',1)}}
    else if(e.state==='rush'){const v=12.5*dt;for(const b of SNW.slice())if(trIn(b.q,e.x+Math.sin(a.ang)*.6,e.z+Math.cos(a.ang)*.6,1)){gdSnBreak(b);shake=Math.max(shake,.15)}const x0=e.x,z0=e.z;const nx=e.x+Math.sin(a.ang)*v,nz=e.z+Math.cos(a.ang)*v;if(!blocked(nx,nz,.5)){e.x=nx;e.z=nz}if(Math.random()<.8)emit(e.x,.3,e.z,'#6a9a4a',2,1.6,.5,{up:1.6,gr:4});if(!a.hit&&q.dist<e.r+.75){a.hit=1;hurtP(e.dmg*1.2,e)}const st=Math.hypot(e.x-x0,e.z-z0)<v*.3;if(st||e.t>a.len/12.5){e.state='rest';e.t=0;a.dz=st?1.9:.7;e.tok=0;if(st){shake=Math.max(shake,.25);stxSlam(e.x,e.z,1.6)||ringFx(e.x,e.z,1.8,'#c8b890',.35);floatTxt(e.x,3,e.z,'撞暈了','#ffd98a')}}}
    else if(e.state==='rest'){play(e.c,'Idle_Combat');if(e.t>a.dz)k11End(e,2.6)}
    else{const R=e.elite?2.9:2.4;if(!a.s){a.s=1;e.yaw=q.face;const x=e.x,z=e.z;play(e.c,'Idle_Combat');tele('circle',x,z,{r:R},.95*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'2H_Melee_Attack_Chop',1.5);stxSlam(x,z,R)||ringFx(x,z,R,'#c8b890',.35);shake=Math.max(shake,.2);sfx('boom',1);for(const b of SNW.slice())if(Math.hypot(b.x-x,b.z-z)<R+.5)gdSnBreak(b);if(near11(x,z,R))hurtP(e.dmg*1.3,e)})}if(e.t>1.5)k11End(e,3)}}
});
/* 陽光束 */
const GB_F=`precision highp float;varying vec2 vU;uniform float uT,uL;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float x=abs(vU.x-.5)*2.,s=vU.y*uL,n=ns(vec2(s*2.-uT*16.,x*3.));float c=smoothstep(.34,.05,x),b=smoothstep(.72,.3,x)*(.75+.4*n),h=exp(-x*3.2)*.5,e=smoothstep(0.,.5,s)*smoothstep(uL,uL-.5,s);vec3 k=mix(vec3(.95,.42,.06),vec3(1.,.82,.3),b);k=mix(k,vec3(1.,.98,.86),c);gl_FragColor=vec4(k,clamp(max(b*.9,max(c,h)),0.,.97)*e);
  #include <encodings_fragment>
}`;
function gdBeam(e){gdBeamOff(e);const m=new T.Mesh(GEO.lineFill,new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:GB_F,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uL:{value:1}}}));m.renderOrder=3;scene.add(m);e.ai.bm=m;gdBeamAt(e)}
function gdBeamAt(e){const m=e.ai.bm;if(!m)return;const L=e.ai.len||trRay(e.x,e.z,e.ai.ang,8);m.position.set(e.x,.9,e.z);m.rotation.y=e.ai.ang;m.scale.set(1.5,1,L);m.material.uniforms.uL.value=L;m.material.uniforms.uT.value=G.time;if(Math.random()<.6)emit(e.x+Math.sin(e.ai.ang)*L,.7,e.z+Math.cos(e.ai.ang)*L,'#ffe08a',2,1.6,.3)}
function gdBeamOff(e){const m=e.ai&&e.ai.bm;if(m){scene.remove(m);m.material.dispose();e.ai.bm=null}}
{const f=updEnemies;updEnemies=function(dt){f(dt);if(!gdOn())return;for(const e of enemies){if(e.ai&&e.ai.bm&&(e.dead||e.state!=='beam'))gdBeamOff(e);if(e.key==='gscare'&&e.state!=='gone'&&!e.c.root.visible)e.c.root.visible=true}}}
{const f=clearCombat;clearCombat=function(){for(const e of enemies)gdBeamOff(e);f()}}

/* ================= 首領：失時園主 · 歐蒂莉亞 ================= */
Object.assign(BU.K,{gardenq:['blood',0]});
{const f=aiBoss;aiBoss=function(e,dt,slow,dist,dx,dz,face){const a=e.ai,rage=e.phN>1;
  // 大剪刀：兩片刀刃越合越攏，最後一刀剪在正中間
  if(e.state==='shear'){const S=rage?[.72,.44,.2,0]:[.6,.3,0],gap=.72*phSpd(),wr=.82*phSpd();if(!a.k)a.g=face;if(a.k<S.length&&e.t>=.1+a.k*gap){const s=S[a.k],x=e.x,z=e.z,L=13;if(a.k)a.g=angLerp(a.g,face,.5);e.yaw=a.g;const G0=s?[a.g-s,a.g+s]:[a.g],W=s?1.15:1.9;G0.forEach((g,i)=>tele('line',x,z,{a:g,w:W,len:L,col:'#ff6a5a',hi:1},wr,()=>{if(e.dead||!RUN)return;if(!i){once(e.c,'2H_Melee_Attack_Chop',1.6);shake=Math.max(shake,s?.14:.24);if(typeof snd==='function')snd('w_chop',{v:1.1,p:1,x});sfx('boom',1.2)}burst({segs:[[x,z,x+Math.sin(g)*L,z+Math.cos(g)*L,.01,W*.5]],pal:'blood',st:0,h:s?2.2:3});gdLineHit(x,z,g,L,W,e.dmg*(s?1.05:1.35),e)}));a.k++}
    if(e.t>.1+S.length*gap+.5){e.state='act';e.cd=rage?1:1.5}return}
  // 冰柱列：三排冰刺往前竄，盡頭留下雪牆
  if(e.state==='frostrow'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1.1);const n=rage?5:3,x=e.x,z=e.z;for(let i=0;i<n;i++){const g=face+(i-(n-1)/2)*.36,L=Math.min(11,trRay(x,z,g,11));tele('line',x,z,{a:g,w:1,len:L,col:'#9fe0ff'},1.05*phSpd(),()=>{if(e.dead||!RUN)return;if(!i){sfx('boom',1.1);if(typeof sndEl==='function')sndEl('ice',x,4)}gdIceLine(x,z,g,L);const h0=RUN.hp;gdLineHit(x,z,g,L,1,e.dmg*1.1,e);if(RUN&&RUN.hp<h0)P.chill=1;const X=x+Math.sin(g)*(L-1),Z=z+Math.cos(g)*(L-1);if(SNW.length<9&&gdSnFree(X,Z)&&Math.hypot(P.x-X,P.z-Z)>1.1)gdSnow(room.g,X,Z,{life:9,hp:3})})}}
    if(e.t>1.7){e.state='act';e.cd=rage?.9:1.4}return}
  // 玫瑰：在你四周種下荊棘，留一個開口
  if(e.state==='bloom'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1);const n=rage?8:6,g0=Math.random()*TAU,px=P.x,pz=P.z,mk=(x,z,r)=>{x=clamp(x,-HX+.8,HX-.8);z=clamp(z,-HZ+.8,HZ-.8);tele('circle',x,z,{r,col:'#ff7a6a'},1.05*phSpd(),()=>{if(e.dead||!RUN)return;gdFx(1,x,z,r*2.7,{flat:1,dur:.65});if(near11(x,z,r))hurtP(e.dmg*1.1,e);gdThorn(room.g,x,z,r,{life:5.5})})};mk(px,pz,1.3);for(let i=1;i<n;i++){const g=g0+i/n*TAU;mk(px+Math.sin(g)*3,pz+Math.cos(g)*3,1.2)}later(1.05*phSpd(),()=>{if(!e.dead&&RUN&&typeof sndEl==='function')sndEl('poison',px,4)})}
    if(e.t>1.6){e.state='act';e.cd=rage?1:1.5}return}
  // 旋風：放出會追人的落葉旋風
  if(e.state==='gale'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1);const n=rage?3:2;tele('circle',e.x,e.z,{r:2,col:'#ffb04a'},.9*phSpd(),()=>{if(e.dead||!RUN)return;gdFx(2,e.x,e.z,5.4,{flat:1,w:7,dur:.7});if(typeof sndEl==='function')sndEl('sand',e.x,4);if(near11(e.x,e.z,2))hurtP(e.dmg,e);for(let i=0;i<n;i++)gdWhirl(e,e.x,e.z,face+(i-(n-1)/2)*1.5,5,3.3)})}
    if(e.t>1.5){e.state='act';e.cd=rage?1.1:1.6}return}
  return f(e,dt,slow,dist,dx,dz,face)}}
/* 轉階段：第一次冬、第二次春、第三次秋 */
PH_ACT.seasons=function(e,dt){if(e.t<1)return;if(!phCenter(e,-HZ+4.6,dt)){e.t=1;return}e.yaw=0;const q=e.ai.ph,k=Math.min(3,e.phN||1);if(!q.sea){q.sea=1;gdSeaSet(k===1?'w':k===2?'s':'a');banner&&banner(k===1?'冬':k===2?'春':'秋',k===1?'冰柱之間有空的路':k===2?'荊棘圍成格子，站進空格':'風會把你推走，提早站到空的路上',k===1?'#bfe4ff':k===2?'#c8f08a':'#ffb86a');if(k===3){GWD.one=0;GWD.fix=0;gdWind(Math.random()<.5?1:-1,0);GWD.t=.6}}
  phSeq(e,phWaves(e,3),(k===2?2.15:1.8)*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.1);
    if(k===1){const s=ri(0,4);phLanes(e,'z',5,i%2?[s]:[s,(s+2)%5],1.35*phSpd(),'#4aa8ff',1.1,c=>{for(let z=-HZ+1;z<HZ;z+=1.9)gdUp('gice',c+rnd(-.3,.3),z,1.9,.6)})}
    else if(k===2){const x=ri(0,1),z=ri(0,1);phLanes(e,'z',5,x?[0,2,4]:[1,3],1.6*phSpd(),'#ff9a8a',1,c=>{for(let v=-HZ+1;v<HZ;v+=2.2)gdUp('gvine',c,v,1.9,.6)});phLanes(e,'x',7,z?[0,2,4,6]:[1,3,5],1.6*phSpd(),'#ff9a8a',1,c=>{for(let u=-HX+1;u<HX;u+=2.2)gdUp('gvine',u,c,1.9,.6)})}
    else{const s=q.s==null?ri(1,3):clamp(q.s+pick([-1,1]),0,4);q.s=s;phLanes(e,'z',5,[s],1.5*phSpd(),'#ff5a3a',1.05);tele('line',-RW/2+RW/5*(s+.5),-HZ,{a:0,w:RW/5*.9,len:RD,col:'#7dfff0'},1.5*phSpd())}})};
{const f=phEnd;phEnd=function(e){f(e);if(e.key==='gardenq'&&GWD.on)GWD.one=1}}
