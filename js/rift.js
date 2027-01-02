/* 被遺忘者之路 · 第十四章「虛空祭壇」（v1.59.0）
 * 地形：石牆＋會崩落的石板。石板先裂開發光（1.5 秒）→ 掉下去變成洞（約 4 秒）→ 飄回來
 * 洞沿用第十一章的水坑規則：擋路不擋子彈，會飛的怪（swim）可以過。石板掉落時站在上面：主角扣一段血、拉回最近的石板；怪物受重傷
 * 房型 RV_L：w 石牆（同 terrain.js 的寫法），s 石板 [x,f,寬,深,組]，組 -1 是一開始就有的洞
 * 所有洞、裂縫、洞裡的眼睛都在同一個著色器裡（一次繪製） */
'use strict';
const RVR=D.RULES.rift,RV={S:[],m:null,t:0,gi:-1,F:[],L:[],H:[],B:[],n:0,boss:false,late:false},rvOn=()=>!!RUN&&RUN.stage.theme==='rift',rvLo=()=>SAVE&&SAVE.fxl==='lo';
const RV_L={
  a:[{w:[],s:[[-3.1,.24,3.6,3,0],[3.1,.72,3.6,3,0],[3.1,.24,3.6,3,1],[-3.1,.72,3.6,3,1]]},
     {w:[['w1',-4.4,.36],['w1',4.4,.36],['w1',-4.4,.68],['w1',4.4,.68]],s:[[0,.18,4.4,2.4,0],[0,.5,4.4,2.4,1],[0,.82,4.4,2.4,2]]},
     {w:[],s:[[0,.47,2.9,3,-1],[-3.9,.47,3.5,3.2,0],[3.9,.47,3.5,3.2,1]]}],
  b:[{w:[],s:[[-3.9,.2,3.3,2.7,0],[0,.2,3.3,2.7,1],[3.9,.2,3.3,2.7,0],[-3.9,.7,3.3,2.7,1],[0,.7,3.3,2.7,0],[3.9,.7,3.3,2.7,1]]},
     {w:[],s:[[-4,.28,3.6,2.5,-1],[4,.68,3.6,2.5,-1],[1.3,.28,4.2,2.5,0],[-1.3,.68,4.2,2.5,1]]},
     {w:[['b',0,.47,2]],s:[[-2.4,.2,6.6,2.3,0],[2.4,.76,6.6,2.3,1],[3.9,.47,3,2.4,2],[-3.9,.47,3,2.4,2]]}],
  c:[{w:[],s:[[-4.7,.47,2.5,5,-1],[4.7,.47,2.5,5,-1],[-1.6,.47,2.9,4.2,0],[1.6,.47,2.9,4.2,1]]},
     {w:[],s:[[0,.47,3.1,3.1,-1],[-3.8,.18,3.3,2.7,0],[3.8,.76,3.3,2.7,0],[3.8,.18,3.3,2.7,1],[-3.8,.76,3.3,2.7,1]]},
     {w:[['w1',0,.47]],s:[[-3.4,.14,4,2.2,0],[3.4,.14,4,2.2,1],[-3.9,.48,3.4,2.4,2],[3.9,.48,3.4,2.4,0],[-3.4,.82,4,2.2,1],[3.4,.82,4,2.2,2]]}]};

/* ================= 洞、裂縫、虛空 ================= */
const RV_F=`precision highp float;varying vec2 vP;uniform vec4 uR[10];uniform vec4 uS[10];uniform float uN,uT;uniform vec2 uP;uniform sampler2D uF;uniform float uD;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float bx(vec2 p,vec4 r){vec2 c=(r.xy+r.zw)*.5,h=(r.zw-r.xy)*.5,q=abs(p-c)-h+.22;return length(max(q,0.))+min(max(q.x,q.y),0.)-.22;}
float ed(vec2 p){return (ns(p*2.1)-.5)*.34+(ns(p*5.7)-.5)*.13;}
float hole(vec2 p){float d=1e3;for(int i=0;i<10;i++){if(float(i)>=uN)break;if(uS[i].y<=.001)continue;vec2 h=(uR[i].zw-uR[i].xy)*.5;d=min(d,bx(p,uR[i])+(1.-uS[i].y)*min(h.x,h.y)*1.15);}return d+ed(p);}
vec3 eye(vec2 p,float sd,vec3 base){float a=sin(uT*.55+sd*9.)*.9+.55;a=clamp(a,0.,1.);float bl=smoothstep(.0,.05,abs(fract(uT*.19+sd)-.5)-.0);a*=bl;if(a<.02)return base;float y=abs(p.y)-(1.-p.x*p.x)*.52*a;if(abs(p.x)>1.)return base;
  float in_=smoothstep(.05,-.03,y);vec2 lk=clamp((uP-vP+p)*.03,-.16,.16);vec2 q=p-lk*vec2(1.,1.);float r=length(q);vec3 w=mix(vec3(.10,.05,.16),vec3(.26,.14,.36),ns(p*5.+sd));
  float ir=smoothstep(.44,.40,r),st=ns(vec2(atan(q.y,q.x)*5.,r*3.));vec3 ic=mix(vec3(1.,.62,.12),vec3(.95,.25,.75),step(.5,fract(sd*7.)));ic*=.5+.8*st;ic=mix(ic,ic*.25,smoothstep(.28,.44,r));w=mix(w,ic*1.25,ir);
  float pu=smoothstep(.02,-.02,abs(q.x)-.085*(1.-clamp(abs(q.y)/.34,0.,1.)));w=mix(w,vec3(.01,0.,.02),pu*step(abs(q.y),.34));w+=smoothstep(.07,.0,length(q-vec2(-.1,-.13)))*.9;
  vec3 c=mix(base,w*(.55+.45*a),in_);c+=vec3(.55,.2,.85)*smoothstep(.09,.0,abs(y))*.7*a;return c;}
void main(){float d=hole(vP);vec3 st=texture2D(uF,vP/6.5).rgb;vec3 c=vec3(0.);float al=0.;
  // 石板的縫與裂痕
  for(int i=0;i<10;i++){if(float(i)>=uN)break;if(uS[i].w>.5)continue;float b=bx(vP,uR[i])+ed(vP)*.35;float k=uS[i].x;
    float seam=smoothstep(.055,.015,abs(b));c=mix(c,mix(vec3(.02,.01,.04),vec3(.5,.22,.85),.25+k*.7),seam);al=max(al,seam*(.6+.4*k));
    if(k>0.&&b<0.){float sh=.30+.32*k;c=mix(c,vec3(.05,.015,.11),sh);al=max(al,sh);vec2 w=vP+vec2(ns(vP*1.7+uS[i].z*9.),ns(vP*1.7+uS[i].z*9.+5.))*.9;float r1=1.-abs(ns(w*1.25+uS[i].z*20.)*2.-1.),r2=1.-abs(ns(w*2.9+uS[i].z*7.)*2.-1.);
      float cr=max(smoothstep(1.-.10*k-.02,1.,r1),smoothstep(1.-.09*k,1.,r2)*.8*k),pu=.75+.25*sin(uT*(9.+k*22.));vec3 cc=mix(vec3(.55,.16,1.),vec3(1.,.82,1.),cr*k);float ha=smoothstep(.55,1.,r1)*.30*k+.12*k*pu;
      float A=clamp(max(cr*(.5+.6*k),ha),0.,1.);c=mix(c,cc*pu,clamp(A+.2,0.,1.));al=max(al,A);}}
  if(d<.3){float e=smoothstep(.3,.0,d);
    if(d>0.){vec3 q=st*mix(.9,.35,e)+vec3(.20,.07,.38)*e*e;q+=vec3(.75,.38,1.)*smoothstep(.05,.0,d)*.55;float a2=smoothstep(.3,.08,d);c=mix(c,q,a2);al=max(al,a2);}
    else{vec2 w=vP*.34+vec2(uT*.016,-uT*.011);float n=ns(w*1.6)*.55+ns(w*3.7+4.)*.3+ns(w*8.)*.15,n2=ns(w*2.3+9.+uT*.03);
      c=mix(vec3(.010,.005,.026),vec3(.15,.045,.33),smoothstep(.42,.9,n));c+=vec3(.42,.10,.50)*pow(n2,4.)*.55*smoothstep(.3,.8,n);
      vec2 g=vP*4.3+3.*vec2(uT*.02,0.),ig=floor(g);float s=hs(ig);if(s>.90){vec2 o=fract(g)-.5;c+=vec3(.85,.78,1.)*smoothstep(.11,.0,length(o))*(.5+.5*sin(uT*3.+s*90.))*1.1;}
      for(int i=0;i<10;i++){if(float(i)>=uN)break;if(uS[i].y<.6||uS[i].z<.38)continue;vec2 cc=(uR[i].xy+uR[i].zw)*.5+vec2(.0,.15),h=(uR[i].zw-uR[i].xy)*.5;vec2 p=(vP-cc)/(min(h.x,h.y*1.3)*.62);if(abs(p.x)<1.1&&abs(p.y)<1.)c=eye(p,uS[i].z,c);}
      float up=hole(vP+vec2(0.,-.66));if(up>0.){float k=clamp(up/.66,0.,1.);vec3 wl=texture2D(uF,vec2(vP.x/5.,vP.y/2.2)).rgb*mix(.16,.62,k)+vec3(.10,.03,.20)*(1.-k);c=mix(c,wl,smoothstep(0.,.12,up));c+=vec3(.5,.2,.85)*smoothstep(.05,.0,abs(up-.02))*.5;}
      c+=vec3(.45,.16,.8)*smoothstep(-.22,.0,d)*.35;al=1.;}}
  if(al<.01)discard;gl_FragColor=vec4(c*uD,al);
  #include <encodings_fragment>
}`;
function rvMat0(D){const v=n=>Array.from({length:10},()=>new T.Vector4(0,0,0,n));return new T.ShaderMaterial({vertexShader:TR_WV,fragmentShader:RV_F,transparent:true,depthWrite:false,uniforms:{uR:{value:v(0)},uS:{value:v(0)},uN:{value:0},uT:{value:Math.random()*40},uP:{value:new T.Vector2()},uF:{value:PT.tex.floor_rift},uD:{value:D}}})}
function rvMesh(){const m=new T.Mesh(GEO.plane,rvMat0(1));m.userData.own=1;m.rotation.x=-Math.PI/2;m.scale.set(RW+1,RD+2,1);m.position.set(0,.045,.5);m.renderOrder=-2;m.frustumCulled=false;room.g.add(m);return m}
/* 電腦版場外：避開牆和擺設，挖幾個大洞，看得到底下的虛空和眼睛 */
function rvPits(g,oc,rr){RV.pit=[];if(rvLo()||!PT.tex.floor_rift)return;const L=[];for(let i=0;i<500&&L.length<12;i++){const sd=i%2?1:-1,w=rr(2.4,5.2),d=rr(1.6,3.4),x=sd*rr(HX+2.2+w/2,HX+14),z=rr(-HZ-4,HZ-1.5),r=[x-w/2,x+w/2,z-d/2,z+d/2];if(oc.concat(L).some(q=>q[0]<r[1]+.25&&q[1]>r[0]-.25&&q[2]<r[3]+.3&&q[3]>r[2]-.1))continue;L.push(r);
    const m=new T.Mesh(GEO.plane,rvMat0(.95*Math.exp(-(Math.abs(x)-HX)/13))),u=m.material.uniforms;m.userData.own=1;u.uR.value[0].set(r[0],r[2],r[1],r[3]);u.uS.value[0].set(0,1,rr(.1,1),1);u.uN.value=1;m.rotation.x=-Math.PI/2;m.scale.set(w+1.2,d+1.2,1);m.position.set(x,-.02,z);m.renderOrder=-2.5;g.add(m);RV.pit.push(m)}}
/* st：0 完好 1 裂開 2 洞 3 飄回來 */
function rvSlab(x0,x1,z0,z1,g){const s={x0:Math.max(-HX-.3,x0),x1:Math.min(HX+.3,x1),z0,z1,g,st:0,t:0,k:0,o:0,sd:Math.random(),q:null,perm:false};RV.S.push(s);if(g<0)rvHole(s,true);return s}
function rvHole(s,perm){s.st=2;s.t=0;s.perm=!!perm;s.k=0;if(perm&&!s.o)s.o=1;if(!s.q){s.q={x0:s.x0,x1:s.x1,z0:s.z0,z1:s.z1,k:'p'};TRR.L.push(s.q)}TRR.on=true;TRR.gr=null;TRR.key=''}
function rvFill(s){if(s.q){const i=TRR.L.indexOf(s.q);if(i>=0)TRR.L.splice(i,1);s.q=null}TRR.gr=null;TRR.key=''}
const rvIn=(s,x,z,m)=>x>s.x0+m&&x<s.x1-m&&z>s.z0+m&&z<s.z1-m;
function rvCrack(L,warn,life,by){let n=0;for(const s of L)if(s&&s.st===0){s.st=1;s.t=0;s.w=warn;s.life=life||RVR.life;s.by=by||null;n++}if(n&&typeof snd==='function')snd('suck',{v:.5,p:.7});return n}
function rvDrop(s,perm){rvHole(s,perm);s.o=.02;shake=Math.max(shake,.14);if(typeof sfx==='function')sfx('boom',.8);const cx=(s.x0+s.x1)/2,cz=(s.z0+s.z1)/2;
  if(!rvLo()&&PT.tex.floor_rift){const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),u=g.attributes.uv,w=(s.x1-s.x0)/6.5,d=(s.z1-s.z0)/6.5;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w+s.sd,u.getY(i)*d);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:PT.tex.floor_rift,transparent:true,depthWrite:false,fog:false}));m.renderOrder=-1.9;scene.add(m);RV.F.push({m,s,cx,cz,t:0,r:rnd(-.25,.25)});
    for(let i=0,n=RV.F.length>2?1:3;i<n;i++)rvFx(2,rnd(s.x0,s.x1),rnd(s.z0,s.z1),1.7,{dur:.5,y:.5})}
  emit(cx,.2,cz,'#8a6ad0',12,2.6,.5,{up:1.6,gr:6});
  if(!P.dead&&rvIn(s,P.x,P.z,.08)){const iv=P.inv>0;if(!iv){hurtP(s.by?s.by.dmg*1.15:RUN.maxHp*RVR.dmg,s.by);floatTxt(P.x,2.6,P.z,'踩空','#d4b0ff');P.inv=Math.max(P.inv,.8)}rvFx(0,P.x,P.z,2.4,{dur:.5,y:1.2});trFree(P)}
  for(const e of enemies.slice())if(!e.dead&&!e.boss&&!e.d.swim&&e.state!=='rise'&&rvIn(s,e.x,e.z,.05)){hitEnemy(e,e.max*(e.elite?.25:RVR.edmg),0,'#b45aff',{noCrit:true,src:'aoe'});rvFx(0,e.x,e.z,2.2,{dur:.45,y:1.1});if(!e.dead)trFree(e)}
  trNav(true)}
const rvClearRoom=()=>{for(const s of RV.S){if(s.st===1){s.st=0;s.k=0}else if(s.st===2&&!s.perm){s.st=3;s.t=0}}};
function rvOff(){for(const f of RV.F){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose()}RV.F.length=0}
{const f=trClear;trClear=function(){rvOff();RV.S.length=0;RV.m=null;RV.pit=null;RV.gi=-1;f()}}
function rvRoom(opts){RV.m=rvMesh();RV.S.length=0;RV.boss=!!opts.boss;if(opts.event)return;const n=RUN?RUN.roomN:1,tot=RUN&&RUN.total||30,R=seeded((RUN?RUN.seed:1)+n*191),d=(n-1)/Math.max(1,tot-1);
  if(opts.boss){const X=[-HX-.3,-2.1,2.1,HX+.3],z0=-HZ-.3,dz=(HZ*2+.6)/3;for(let j=0;j<3;j++)for(let i=0;i<3;i++)rvSlab(X[i],X[i+1],z0+j*dz,z0+(j+1)*dz,0)}
  else{const s=opts.set||(d<.25?'a':d<.5?'b':d<.74?'c':pick(['a','b','c'])),A=RV_L[s];let i=opts.lay!=null?opts.lay%A.length:Math.floor(R()*A.length);if(TRR.last===s+i)i=(i+1)%A.length;TRR.last=s+i;const L=A[i],fx=R()<.5?-1:1;TRR.px='r';trBuild(room.g,L.w,()=>fx<0?.1:.9);
    const q=clamp((RD-9.6)/13,.85,1.35);for(const[x,f,w,dd,g]of L.s){const z=trZ(f),h2=dd*q/2;rvSlab(x*fx-w/2,x*fx+w/2,z-h2,z+h2,g)}TRR.on=true;trNav(true)}
  RV.t=2.6;RV.late=d>=.74;RV.n=Math.max(0,...RV.S.map(s=>s.g+1))}
function rvTick(dt){const u=RV.m&&RV.m.material.uniforms,live=RUN&&fighting()&&!P.dead;
  if(!live&&RUN&&RUN.state!=='dead'&&!P.dead)rvClearRoom();
  for(const s of RV.S){s.t+=dt;if(s.st===1){s.k=Math.min(1,s.t/s.w);if(s.t>=s.w)rvDrop(s,s.toPerm)}else if(s.st===2){s.k=0;s.o=Math.min(1,s.o+dt*5);if(!s.perm&&s.t>=s.life){s.st=3;s.t=0}}else if(s.st===3){s.o=Math.max(0,1-s.t/RVR.rise);if(s.t>=RVR.rise){s.st=0;s.o=0;rvFill(s);trNav(true);emit((s.x0+s.x1)/2,.2,(s.z0+s.z1)/2,'#a890d8',6,1.6,.4)}}}
  for(const m of RV.pit||[]){const q=m.material.uniforms;q.uT.value+=dt;q.uP.value.set(P.x,P.z)}
  if(u){u.uT.value+=dt;u.uP.value.set(P.x,P.z);u.uN.value=RV.S.length;RV.S.forEach((s,i)=>{u.uR.value[i].set(s.x0,s.z0,s.x1,s.z1);u.uS.value[i].set(s.k,s.o,s.sd,s.perm?1:0)})}
  if(!live||RV.boss||!RV.n)return;RV.t-=dt;if(RV.t<=0){let g=Math.floor(Math.random()*RV.n);if(g===RV.gi)g=(g+1)%RV.n;RV.gi=g;rvCrack(RV.S.filter(s=>s.g===g),RVR.warn);RV.t=RVR.warn+RVR.calm*(RV.late?RVR.late:1)*rnd(.85,1.2)+(RV.n<3?1.4:0)}}
{const f=updWorld;updWorld=function(dt){f(dt);if(rvOn()){rvTick(dt);rvAnim(dt)}}}

/* ================= 特效 ================= */
BU.P.rift=['#f8e8ff','#a848ff','#4a12b4'];
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on()&&st.theme==='rift')L.push('paint:fxrift','paint:rvbig');return L}}
let rvFM=null;const rvMat=own=>own?new T.MeshBasicMaterial({map:PT.tex.fxrift,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}):rvFM||(rvFM=rvMat(1));
/* r 0 虛空火柱 1 眼睛法陣（貼地） 2 碎石。格子沿用第十三章的 4×4 切法 */
function rvFx(r,x,z,size,o){o=o||{};if(!PT.on()||!PT.tex.fxrift)return null;if(RV.L.length>30)rvFxOff(RV.L.shift());const m=new T.Mesh(ztCell(r,0,o.flat),rvMat(1));m.renderOrder=o.flat?1.2:3;if(o.flat&&!o.up)m.rotation.y=o.a||0;scene.add(m);const f={r,x,z,size,o,m,t:0,dur:o.dur||.5,n:0};RV.L.push(f);ztFxStep(f,0);return f}
const rvFxOff=f=>{scene.remove(f.m);if(f.g)f.m.geometry.dispose();f.m.material.dispose()};
/* 0 眼球 1 彎刃 2 獠牙 3 黑星 */
function rvBolt(b,c,s){if(!b||!PT.tex.fxrift)return;for(const q of b.m.children)q.visible=false;const m=new T.Mesh(ztCell(3,c,1),rvMat());m.scale.set(s,1,s*1.2);m.rotation.y=Math.atan2(-b.vx,-b.vz);m.renderOrder=4;b.m.add(m);b.rv=m}
/* 大圖：dr 龍（俯視） tu 直立觸手 tl 平放觸手（左粗右細） */
const rvG={};function rvBig(k,flat,ax){const id=k+flat+ax;if(rvG[id])return rvG[id];const r=RV_M.big[k],W=RV_M.bw,H=RV_M.bh,g=new T.PlaneGeometry(1,1);if(flat){g.rotateX(-Math.PI/2);if(ax)g.rotateY(-Math.PI/2).translate(0,0,.5)}else g.translate(0,.5,0);const u=g.attributes.uv,a=(r[0]+1)/W,b=(r[0]+r[2]-1)/W,t=1-(r[1]+1)/H,d=1-(r[1]+r[3]-1)/H;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return rvG[id]=g}
const rvBM=()=>new T.MeshBasicMaterial({map:PT.tex.rvbig,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});
/* 觸手拍下：從 (x,z) 沿 a 方向伸出 L 長，快速伸出、停一下、縮回 */
function rvSlap(x,z,a,L,w){if(!PT.tex.rvbig)return;const m=new T.Mesh(rvBig('tl',1,1),rvBM());m.position.set(x,.16,z);m.rotation.y=a;m.renderOrder=2.4;scene.add(m);RV.L.push({sl:1,m,t:0,dur:.62,L:L+.5,w:w||1.7})}
function rvAnim(dt){for(let i=RV.L.length-1;i>=0;i--){const f=RV.L[i];if(f.sl){f.t+=dt;const k=f.t/f.dur,e=k<.16?1-Math.pow(1-k/.16,2):k<.62?1:Math.max(.02,1-(k-.62)/.38);f.m.scale.set(f.w*(k<.2?1.25-k:1),1,f.L*e);f.m.material.opacity=k>.85?(1-k)/.15:1}else if(f.dr){f.t+=dt;const k=f.t/f.dur;f.m.position.x=lerp(f.x0,f.x1,k);f.m.position.z=lerp(f.z0,f.z1,k);f.m.scale.set(f.w*(1+.06*Math.sin(f.t*14)),1,f.w*f.h)}else ztFxStep(f,dt);if(f.t>=f.dur){rvFxOff(f);RV.L.splice(i,1)}}
  for(let i=RV.F.length-1;i>=0;i--){const f=RV.F[i];f.t+=dt;const k=f.t/.55;if(k>=1){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();RV.F.splice(i,1);continue}const s=1-.45*k*k;f.m.position.set(f.cx,.05,f.cz+k*k*.5);f.m.scale.set((f.s.x1-f.s.x0)*.92*s,1,(f.s.z1-f.s.z0)*.92*s);f.m.rotation.y=f.r*k;const c=1-.8*k;f.m.material.color.setRGB(c,c*.9,c);f.m.material.opacity=1-k*k}
  for(let i=RV.H.length-1;i>=0;i--){const q=RV.H[i],b=q.b;q.t-=dt;if(q.t<=0||!ebolts.includes(b)||P.dead){RV.H.splice(i,1);continue}const s=Math.hypot(b.vx,b.vz),a=angLerp(Math.atan2(b.vx,b.vz),Math.atan2(P.x-b.x,P.z-b.z),Math.min(1,dt*q.k));b.vx=Math.sin(a)*s;b.vz=Math.cos(a)*s}
  for(let i=RV.B.length-1;i>=0;i--){const r=RV.B[i];if(rvBeamStep(r,dt)){scene.remove(r.m);r.m.material.dispose();RV.B.splice(i,1)}}}
{const f=clearCombat;clearCombat=function(){for(const q of RV.L)rvFxOff(q);RV.L.length=0;RV.H.length=0;for(const r of RV.B){scene.remove(r.m);r.m.material.dispose()}RV.B.length=0;rvOff();f()}}
/* 凝視光束：慢慢追著你轉 */
const RB_F=GB_F.replace('vec3(.95,.42,.06),vec3(1.,.82,.3)','vec3(.34,.05,.85),vec3(.82,.38,1.)').replace('vec3(1.,.98,.86)','vec3(1.,.93,1.)');
function rvBeam(e,a,life,L,k,w){const m=new T.Mesh(GEO.lineFill,new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:RB_F,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uL:{value:L}}}));m.renderOrder=3;scene.add(m);RV.B.push({e,a,life,L,k,w,t:0,m,hd:0})}
function rvBeamStep(r,dt){r.t+=dt;if(r.t>=r.life||r.e.dead||r.e.phInv||!RUN||P.dead)return true;const c=Math.min(1,r.t*3,(r.life-r.t)*4),q=Math.atan2(P.x-r.e.x,P.z-r.e.z);let d=((q-r.a+Math.PI*3)%TAU)-Math.PI;r.a+=clamp(d,-r.k*dt,r.k*dt);r.hd-=dt;r.m.position.set(r.e.x,1,r.e.z);r.m.rotation.y=r.a;r.m.scale.set(r.w*2.1*c,1,r.L);r.m.material.uniforms.uT.value=G.time;r.e.yaw=r.a;if(c>.9&&r.hd<=0&&hitLine(r.e.x,r.e.z,r.a,r.L,r.w)){r.hd=.5;hurtP(r.e.dmg*.8,r.e)}return false}

/* ================= 小怪 ================= */
const rvShard=(x,z,a,L)=>burst({segs:[[x,z,x+Math.sin(a)*L,z+Math.cos(a)*L,0,.28]],pal:'rift',st:0,h:1.3,w:.05});
Object.assign(T11,{
  /* 深淵信徒：丟出會轉彎的眼球 */
  rcult(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.2,7.4);if(e.cd<=0&&!q.los&&q.dist<10&&tkTake(e)){e.state='cast';e.t=0;e.yaw=q.face;once(e.c,'Spellcast_Raise',.9);rvFx(1,e.x,e.z,2.2,{flat:1,at:e,dur:.9})}}
    else if(e.t>=.65*phSpd()){const n=e.elite?3:2;for(let i=0;i<n;i++){eshoot(e,q.face+(i-(n-1)/2)*.95,4.3*(RUN.diff.spd||1),'#b45aff',e.dmg);const b=ebolts[ebolts.length-1];b.life=3.6;rvBolt(b,0,1.35);RV.H.push({b,t:2.1,k:1.7})}sfx('whoosh');k11End(e,3)}},
  /* 爬行巨口：壓低身體，撲過來咬一口 */
  rmaw(e,dt,slow,q){const a=e.ai,r=1.2;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<5.4&&!q.los&&tkTake(e)){e.state='crouch';e.t=0;a.n=e.elite?2:1;a.s=0}}
    else if(e.state==='crouch'){if(!a.s){a.s=1;a.x0=e.x;a.z0=e.z;a.x1=clamp(P.x,-HX+.6,HX-.6);a.z1=clamp(P.z,-HZ+.6,HZ-.6);e.yaw=q.face;play(e.c,'Idle_Combat');tele('circle',a.x1,a.z1,{r,col:'#c46aff'},.8*phSpd())}if(e.t>=.8*phSpd()-.3){e.state='leap';e.t=0;once(e.c,'2H_Melee_Attack_Chop',1.1);sfx('dash',.9)}}
    else if(e.state==='leap'){const k=Math.min(1,e.t/.3);e.x=a.x0+(a.x1-a.x0)*k;e.z=a.z0+(a.z1-a.z0)*k;a.y=Math.sin(k*Math.PI)*1.5;if(k>=1){a.y=0;rvFx(2,a.x1,a.z1,2.4,{dur:.4,y:.7});sfx('land',1);if(near11(a.x1,a.z1,r))hurtP(e.dmg*1.15,e);trFree(e);if(--a.n>0){e.state='crouch';e.t=0;a.s=0}else{e.state='rest';e.t=0;e.tok=0}}}
    else{play(e.c,'Idle_Combat');if(e.t>.75)k11End(e,2.2)}},
  /* 裂隙觸手：不會走路。近的拍，遠的鑽到你旁邊再冒出來 */
  rtent(e,dt,slow,q){const a=e.ai;e.yaw=q.face;if(e.state==='act'){play(e.c,'Idle_Combat');a.far=q.dist>5.4?(a.far||0)+dt:0;touch(e,dt,q.dist);
      if(a.far>1.6&&tkTake(e)){e.state='dig';e.t=0;a.far=0;rvFx(2,e.x,e.z,2.6,{dur:.45,y:.6});sfx('land',.8)}
      else if(e.cd<=0&&q.dist<5.6&&tkTake(e)){e.state='aim';e.t=0;a.n=e.elite?3:1;a.ang=q.face;for(let i=0;i<a.n;i++)tele('line',e.x,e.z,{a:a.ang+(i-(a.n-1)/2)*.6,w:1.15,len:5.6,col:'#c46aff'},.9*phSpd())}}
    else if(e.state==='aim'){if(e.t>=.9*phSpd()){once(e.c,'2H_Melee_Attack_Chop',1.3);let h0=0;for(let i=0;i<a.n;i++){const g=a.ang+(i-(a.n-1)/2)*.6;rvSlap(e.x,e.z,g,5.4,1.5);if(hitLine(e.x,e.z,g,5.6,1.15))h0=1}shake=Math.max(shake,.14);sfx('boom',1.2);if(h0)hurtP(e.dmg*1.15,e);k11End(e,2.4)}}
    else if(e.state==='dig'){const k=Math.min(1,e.t/.35);e.c.root.scale.setScalar(Math.max(.02,1-k));if(e.t>=.5){const g=Math.random()*TAU,d=rnd(1.2,2);e.x=clamp(P.x+Math.sin(g)*d,-HX+1,HX-1);e.z=clamp(P.z+Math.cos(g)*d,-HZ+1.2,HZ-1);e.state='up';e.t=0;tele('circle',e.x,e.z,{r:1.5,col:'#c46aff'},.85*phSpd())}}
    else{const T0=.85*phSpd();e.c.root.scale.setScalar(e.t<T0?.02:Math.min(1,(e.t-T0)*6+.1));if(!a.pop&&e.t>=T0){a.pop=1;rvFx(2,e.x,e.z,3.4,{dur:.5,y:.8});sfx('boom',1.1);shake=Math.max(shake,.14);if(near11(e.x,e.z,1.5))hurtP(e.dmg*1.1,e)}if(e.t>T0+.25){a.pop=0;e.c.root.scale.setScalar(1);k11End(e,1.6)}}},
  /* 千目球：三隻眼睛輪流瞪你，一瞪一道細光 */
  reye(e,dt,slow,q){const a=e.ai,N=e.elite?5:3;if(e.state==='act'){range11(e,dt,slow,q,4.2,7);if(e.cd<=0&&!q.los&&q.dist<9&&tkTake(e)){e.state='gaze';e.t=0;a.n=0;a.s=0;once(e.c,'Spellcast_Raise',.6)}}
    else if(!a.s){a.s=1;e.t=0;a.ang=q.face;e.yaw=q.face;a.len=trRay(e.x,e.z,a.ang,10);tele('line',e.x,e.z,{a:a.ang,w:.7,len:a.len,col:'#d47aff'},.62*phSpd())}
    else if(e.t>=.62*phSpd()){rvShard(e.x,e.z,a.ang,a.len);if(typeof sndEl==='function')sndEl('arc',e.x,1.4);if(hitLine(e.x,e.z,a.ang,a.len,.7))hurtP(e.dmg*.9,e);a.s=0;e.t=0;if(++a.n>=N)k11End(e,3)}},
  /* 虛空幼龍：低空掠過，沿路噴下虛空火 */
  rdrake(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4,7);if(e.cd<=0&&q.dist<9.5&&tkTake(e)){e.state='aim';e.t=0;a.ang=q.face;e.yaw=q.face;a.len=Math.min(11,q.dist+3.4);play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:a.ang,w:1.5,len:a.len,col:'#c46aff'},.9*phSpd());a.n=e.elite?2:1}}
    else if(e.state==='aim'){if(e.t>=.9*phSpd()){e.state='fly';e.t=0;a.k=0;a.hit=0;a.x0=e.x;a.z0=e.z;once(e.c,'Spellcast_Shoot',.7);sfx('dash',.7)}}
    else if(e.state==='fly'){const v=11.5,d=Math.min(a.len,e.t*v);e.x=clamp(a.x0+Math.sin(a.ang)*d,-HX+.4,HX-.4);e.z=clamp(a.z0+Math.cos(a.ang)*d,-HZ+.5,HZ-.5);while(a.k*1.15<d){const x=e.x,z=e.z,i=a.k++;if(i%2===0){tele('circle',x,z,{r:1,col:'#a84aff'},.7*phSpd(),()=>{if(!RUN||!fighting())return;rvFx(0,x,z,2.7,{dur:.5,y:1.25});if(typeof sndEl==='function')sndEl('fire',x,1,{v:.6});if(near11(x,z,1))hurtP(e.dmg*.85,e)})}}
      if(!a.hit&&q.dist<e.r+.7){a.hit=1;hurtP(e.dmg*1.1,e)}if(d>=a.len){if(--a.n>0){e.state='aim';e.t=0;a.ang=q.face;e.yaw=q.face;a.len=Math.min(11,q.dist+3.4);tele('line',e.x,e.z,{a:a.ang,w:1.5,len:a.len,col:'#c46aff'},.9*phSpd())}else{e.state='rest';e.t=0;e.tok=0}}}
    else{play(e.c,'Idle_Combat');if(e.t>.8)k11End(e,2.9)}},
  /* 縫合巨怪：觸手砸地，順便把你腳下的石板砸裂 */
  rbrute(e,dt,slow,q){const a=e.ai,R=e.elite?2.7:2.2;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<3.6&&tkTake(e)){e.state='smash';e.t=0;a.s=0}}
    else{if(!a.s){a.s=1;e.yaw=q.face;const x=e.x+Math.sin(q.face)*1.2,z=e.z+Math.cos(q.face)*1.2;play(e.c,'Idle_Combat');tele('circle',x,z,{r:R,col:'#ffa04a'},1*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'2H_Melee_Attack_Chop',1.5);stxSlam(x,z,R)||ringFx(x,z,R,'#b45aff',.35);rvFx(2,x,z,R*2.3,{dur:.5,y:.9});shake=Math.max(shake,.22);sfx('boom',.9);if(near11(x,z,R))hurtP(e.dmg*1.3,e);const s=RV.S.filter(s=>s.st===0&&rvIn(s,P.x,P.z,-.3))[0];if(s)rvCrack([s],1.25)})}if(e.t>1.7)k11End(e,3)}},
  /* 無面騎士：消失，從你背後出現斬一圈 */
  rface(e,dt,slow,q){const a=e.ai,R=1.95;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist>1.6&&q.dist<8.5&&tkTake(e)){e.state='fade';e.t=0;a.n=e.elite?2:1;rvFx(1,e.x,e.z,2.4,{flat:1,dur:.5})}}
    else if(e.state==='fade'){const k=Math.min(1,e.t/.28);e.c.root.scale.set(1-k*.95,1+k*.4,1);if(e.t>=.3){const g=q.face+rnd(-.5,.5);let x=P.x+Math.sin(g)*1.35,z=P.z+Math.cos(g)*1.35;e.x=clamp(x,-HX+.7,HX-.7);e.z=clamp(z,-HZ+.9,HZ-.7);trFree(e);e.state='cut';e.t=0;a.s=0;const X=e.x,Z=e.z;tele('circle',X,Z,{r:R,col:'#c46aff'},.72*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'2H_Melee_Attack_Chop',1.9);burst({circ:[[X,Z,R]],pal:'rift',st:0,h:1.5,cr:.3});sfx('crit',.9);if(near11(X,Z,R))hurtP(e.dmg*1.2,e)})}}
    else if(e.state==='cut'){e.c.root.scale.setScalar(Math.min(1,e.t*6+.1));e.yaw=q.face;if(e.t>.72*phSpd()+.35){if(--a.n>0){e.state='fade';e.t=0}else{e.state='rest';e.t=0;e.tok=0}}}
    else{e.c.root.scale.setScalar(1);play(e.c,'Idle_Combat');if(e.t>.6)k11End(e,2.6)}},
  /* 夢魘水母：把你往牠那邊吸，然後炸開 */
  rpod(e,dt,slow,q){const a=e.ai,R=e.elite?2.8:2.3;if(e.state==='act'){range11(e,dt,slow,q,3,5.4);if(e.cd<=0&&q.dist<6.4&&tkTake(e)){e.state='pull';e.t=0;play(e.c,'Idle_Combat');tele('circle',e.x,e.z,{r:R,col:'#d47aff'},1.45*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'Spellcast_Raise',1.4);burst({circ:[[e.x,e.z,R]],pal:'rift',st:0,h:2,cr:.4});sfx('boom',1.3);if(near11(e.x,e.z,R))hurtP(e.dmg*1.15,e)})}}
    else{if(e.t<1.45*phSpd()&&q.dist<7&&q.dist>.5){moveEnt(P,-q.dx/q.dist*2.1*dt,-q.dz/q.dist*2.1*dt,.38);if(Math.random()<.6){const g=Math.random()*TAU,d=rnd(2.5,5);emit(e.x+Math.sin(g)*d,.5,e.z+Math.cos(g)*d,'#d49aff',1,.3,.5)}}if(e.t>1.85*phSpd())k11End(e,3.2)}}
});

/* ================= 首領：無眠祭司 · 伊格索恩 ================= */
Object.assign(BU.K,{sleepless:['rift',0]});
{const f=eshoot;eshoot=function(e,...a){const n=ebolts.length,r=f(e,...a);if(e&&e.key==='sleepless')for(let i=n;i<ebolts.length;i++)rvBolt(ebolts[i],3,1.15);return r}}
/* 虛空巨龍從頭頂飛過，噴出一整條火 */
function rvDragon(e,ax,c,w,t){const L=ax==='z'?RD:RW,from=ax==='z'?-HZ:(Math.random()<.5?-HX:HX),dir=from<0?1:-1,a=ax==='z'?0:(dir>0?Math.PI/2:-Math.PI/2),X=ax==='z'?c:from,Z=ax==='z'?from:c;tele('line',X,Z,{a,w,len:L,col:'#c46aff',hi:1},t);
  later(Math.max(0,t-.35),()=>{if(!RUN||e.dead||!PT.tex.rvbig)return;const r=RV_M.big.dr,m=new T.Mesh(rvBig('dr',1,0),rvBM());m.renderOrder=5;m.position.y=2.6;m.rotation.y=a;scene.add(m);const o=5;RV.L.push({dr:1,m,t:0,dur:1,w:w*1.9,h:r[3]/r[2],x0:X-Math.sin(a)*o,z0:Z-Math.cos(a)*o,x1:X+Math.sin(a)*(L+o),z1:Z+Math.cos(a)*(L+o)});if(typeof snd==='function')snd('roar',{v:.8})});
  later(t,()=>{if(!RUN||e.dead||!fighting())return;burst({segs:[[X,Z,X+Math.sin(a)*L,Z+Math.cos(a)*L,.035,w*.42]],pal:'rift',st:1,h:2.6});shake=Math.max(shake,.24);sfx('boom',.8);if(hitLine(X,Z,a,L,w))hurtP(e.dmg*1.2,e)})}
{const f=aiBoss;aiBoss=function(e,dt,slow,dist,dx,dz,face){if(e.key!=='sleepless')return f(e,dt,slow,dist,dx,dz,face);const a=e.ai,rage=e.phN>1;
  // 觸手：從兩側的虛空伸進來拍
  if(e.state==='tents'){const n=rage?8:5,gp=.36*phSpd(),w=.95*phSpd();if(!a.k){once(e.c,'Spellcast_Raise',1);e.yaw=face}while(a.k<n&&e.t>=.1+a.k*gp){const i=a.k++,s=i%2?1:-1,z=clamp(P.z+(i%3?rnd(-3,3):0),-HZ+1.5,HZ-1),g=Math.atan2(-s*HX*1.2,clamp(P.z+rnd(-1,1),-HZ+1,HZ-1)-z),x=s*(HX+.2),L=RW*.86;tele('line',x,z,{a:g,w:1.4,len:L,col:'#c46aff',hi:1},w,()=>{if(e.dead||!RUN)return;rvSlap(x,z,g,L,2.3);shake=Math.max(shake,.15);sfx('boom',1.15);if(hitLine(x,z,g,L,1.4))hurtP(e.dmg*1.1,e)})}
    if(e.t>.1+n*gp+1.1){e.state='act';e.cd=rage?.9:1.4}return}
  // 眼球雨：螺旋
  if(e.state==='orbs'){const n=rage?30:20,ar=rage?4:3;if(!a.k){once(e.c,'Spellcast_Raise',.8);a.o=Math.random()*TAU;a.sg=Math.random()<.5?1:-1}play(e.c,'Idle_Combat');while(a.k<n&&e.t>=.35+a.k*.1){const i=a.k++;for(let j=0;j<ar;j++){eshoot(e,a.o+a.sg*i*.23+j/ar*TAU,4.6*(RUN.diff.spd||1),'#b45aff',e.dmg*.8);rvBolt(ebolts[ebolts.length-1],i%5?3:0,i%5?1:1.5)}}
    if(e.t>.7+n*.1){e.state='act';e.cd=1.1}return}
  // 崩落：你腳下那塊和另外兩塊
  if(e.state==='collapse'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1);const S=RV.S.filter(s=>s.st===0),u=S.filter(s=>rvIn(s,P.x,P.z,0)),o=S.filter(s=>!u.includes(s)).sort(()=>Math.random()-.5),mx=Math.max(1,S.length-3);rvCrack(u.concat(o).slice(0,Math.min(mx,rage?4:3)),1.35*phSpd(),2.6,e)}
    if(e.t>1.7){e.state='act';e.cd=rage?.7:1.1}return}
  // 凝視：一道光慢慢追著你
  if(e.state==='gaze'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',.7);const w=1.15*phSpd();rvFx(1,e.x,e.z,5,{flat:1,at:e,dur:w+.3});tele('line',e.x,e.z,{a:face,w:1.3,len:15,col:'#d47aff',hi:1},w);a.g=face;later(w,()=>{if(e.dead||!RUN||e.state!=='gaze')return;if(typeof sndEl==='function')sndEl('arc',e.x,4);rvBeam(e,a.g,rage?3.8:3,15,rage?.62:.5,1.25);if(rage)rvBeam(e,a.g+Math.PI,3.8,15,.62,1.25)});a.du=w+(rage?3.9:3.1)}
    play(e.c,'Idle_Combat');if(e.t>a.du){e.state='act';e.cd=1}return}
  // 巨龍掠過
  if(e.state==='drake'){if(!a.k){a.k=1;e.yaw=face;once(e.c,'Spellcast_Raise',1);rvDragon(e,'z',clamp(P.x,-HX+1.8,HX-1.8),3.4,1.25*phSpd());if(rage)later(.8*phSpd(),()=>{if(!e.dead&&RUN)rvDragon(e,'x',clamp(P.z,-HZ+2,HZ-1.8),3.2,1.25*phSpd())})}
    if(e.t>(rage?2.7:1.9)){e.state='act';e.cd=rage?.9:1.4}return}
  return f(e,dt,slow,dist,dx,dz,face)}}
/* 轉階段「閉眼」：除了幾塊石板，其他全部掉下去；每次轉階段永久少兩個角落 */
PH_ACT.sink=function(e,dt){if(e.t<1)return;if(!phCenter(e,-HZ+4.6,dt)){e.t=1;return}e.yaw=0;const q=e.ai.ph,k=Math.min(3,e.phN||1);if(!q.ok){q.ok=1;banner&&banner('不要閉眼',k===1?'石板會整片掉下去，站到沒裂開的那幾塊':'沒裂開的越來越少了','#d4b0ff')}
  phSeq(e,phWaves(e,3),2.65*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.1);const S=RV.S.filter(s=>!s.perm);for(const s of S)if(s.st===2){s.st=3;s.t=0}
    const ns=[3,2,1][k-1],d=s=>Math.hypot((s.x0+s.x1)/2-P.x,(s.z0+s.z1)/2-P.z),near=S.filter(s=>!rvIn(s,P.x,P.z,0)).sort((a,b)=>d(a)-d(b)).slice(0,4),sf=[];while(sf.length<ns&&near.length)sf.push(near.splice(Math.floor(Math.random()*Math.min(near.length,sf.length?near.length:2)),1)[0]);
    const go=()=>{if(!e.dead&&RUN)rvCrack(S.filter(s=>!sf.includes(s)),1.45*phSpd(),.55,e)};S.some(s=>s.st===3)?later(RVR.rise*.95,go):go()})};
{const f=phEnd;phEnd=function(e){const r=f(e);if(e.key==='sleepless'&&RV.boss){const S=RV.S,C=e.phN<=1?[6,2]:e.phN<=2?[0,8]:[];for(const i of C){const s=S[i];if(s&&!s.perm){if(s.st===0){s.toPerm=1;rvCrack([s],1.6,9,e)}else{s.toPerm=1;s.perm=s.st===2}}}}return r}}
