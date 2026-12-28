/* 被遺忘者之路 · 首領大招的爆發演出（v1.10.0）
 * 星座爆發（telefx.js 的 starBurst）的質感推廣到所有首領。一次爆發＝一片光幕＋一片地面光，各一個網格。
 * 只負責畫面：傷害在預警結束的瞬間判定，亮的部分約半秒退掉。
 * 質感 st：0 極光 1 烈焰 2 冰刺 3 聖光 4 魂火 5 風沙 */
'use strict';
const BU={list:[],D:1.2,
  P:{star:['#eaf6ff','#2a99ff','#9e3dff'],holy:['#fffbe6','#ffc23c','#ff7a1c'],soul:['#e6fff0','#25e07a','#0c7f86'],ice:['#f0fbff','#46bdff','#2f5cff'],fire:['#fff0c4','#ff7414','#d01806'],
     toxic:['#faffd2','#bdf01e','#3f9a1a'],tide:['#f8e8ff','#b648ff','#5a18b8'],sand:['#fff4d6','#f2b046','#a85c22'],void:['#f4eaff','#9a5cff','#3a28d8'],blood:['#fff0dc','#ff4a34','#96081c'],spark:['#fff6d8','#ffa42a','#d84a08']},
  // 首領慣用的顏色與質感
  K:{warden:['soul',4],inquis:['holy',3],mushking:['toxic',4],wyrm:['ice',2],demonR:['fire',1],demonB:['ice',2],goblinking:['spark',1],hydra:['toxic',4],pharaoh:['sand',5],stardragon:['void',0],boneking:['soul',4]}};
const buN=SB_NOISE;
const BU_CV='attribute vec4 aS;attribute vec2 aL;varying vec4 vS;varying vec2 vL;void main(){vS=aS;vL=aL;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
/* vS=(沿線距離, 高度, 種子, 延遲) vL=(長度, 是否封閉) */
const BU_CF=st=>`precision highp float;varying vec4 vS;varying vec2 vL;uniform float uT,uA,uW;uniform vec3 uC0,uC1,uC2;
${buN}
void main(){float s=vS.x,h=vS.y,sd=vS.z,t=uT-vS.w-s/vL.x*uW;if(t<0.)discard;float end=mix(smoothstep(0.,.5,s)*smoothstep(0.,.5,vL.x-s),1.,vL.y);
  if(vL.y>.5)s=abs(s-vL.x*.5);float grow=1.-exp(-t*12.),fade=exp(-max(t-.18,0.)*5.4),body=0.,hot=exp(-h*15.)*fade*.45,mixH=h;
  ${[`float top=grow*(.62+.38*ns(vec2(s*.55+sd,t*1.1))),a1=ns(vec2(s*1.5+sd+t*.9,h*.35)),a2=ns(vec2(s*4.6+sd-t*.7,h*.5-t*.8));body=clamp(1.-h/max(top,.01),0.,1.)*(.34+a1*a1+.42*a2*a2)*1.45;`,
  // 烈焰：往上竄的火舌
  `float n=ns(vec2(s*1.25+sd,h*2.2-t*4.2))*.62+ns(vec2(s*3.1+sd,h*4.6-t*7.))*.38,top=grow*(.45+.55*ns(vec2(s*.8+sd,t*2.)));float f=n*1.25+.32-h/max(top,.01);body=smoothstep(.0,.42,f)*1.05;mixH=clamp(h*1.5+.42-f*.75,0.,1.);`,
  // 冰刺：高矮不一的晶柱，左右兩面明暗不同
  `float ice=0.,ed=0.;for(int j=0;j<2;j++){float J=float(j),w=.62+J*.55,q=s*w+sd+J*3.7,c=floor(q),f=fract(q)-.5,r=hs(vec2(c,sd+J)),r2=hs(vec2(c+5.,sd-J)),on=step(.24+J*.12,r2);
     float wd=(.10+.13*r)*(1.+J*.5),tp=grow*(.30+.66*r)*(1.-J*.5),x=f-(r2-.6)*.35-(r-.5)*.5*h,ax=abs(x),e=min(wd-ax,(tp-h)*.62-ax*.55),in_=smoothstep(0.,.014,e)*on;
     float face=x>wd*.25?.34:x>-wd*.35?.95:.6;ice=max(ice,in_*(face+.25*ns(vec2(s*7.,h*5.))));ed=max(ed,in_*smoothstep(.03,.0,min(e,abs(x-wd*.25)*.8)));}
   float brk=smoothstep(t*1.5-.36,t*1.5-.06,ns(vec2(s*5.,h*9.)));body=(ice+ed*.7)*brk;fade=exp(-max(t-.36,0.)*4.6);mixH=h*.95;`,
  // 聖光：從天而降的筆直光束
  `float dn=smoothstep(1.-t*9.,1.-t*9.+.25,h),r1=ns(vec2(s*2.6+sd,1.)),r2=ns(vec2(s*8.+sd,3.+t));body=dn*(.26+.75*r1*r1+.4*r2*r2)*(1.-h*h*.92);hot=exp(-h*9.)*fade*.6;mixH=h*.8;`,
  // 魂火：扭動的幽魂
  `float x=s+sin(h*5.5-t*6.+sd)*.28*h*2.,n=ns(vec2(x*1.35+sd,h*1.6-t*2.6)),n2=ns(vec2(x*3.4-sd,h*2.8-t*4.4)),top=grow*(.5+.5*ns(vec2(x*.7+sd,t)));body=smoothstep(.0,.6,n*.9+n2*.5+.12-h/max(top,.01))*(.5+.9*n2);`,
  // 風沙：橫向拉扯的塵幕
  `float n=ns(vec2(s*.9+sd-t*5.,h*3.+t))*.6+ns(vec2(s*2.8+sd-t*9.,h*8.))*.4,top=grow*(.5+.5*ns(vec2(s*.5+sd-t*2.,2.)));body=smoothstep(1.,.1,h/max(top,.01))*(.12+1.25*n*n)*1.15;`][st]}
  body*=fade*end;
  vec2 g=vec2(s*1.7+sd,h*4.4-t*1.7+sd),c0=floor(g),f0=fract(g)-.5;float r0=hs(c0);vec2 o=(f0-vec2(r0-.5,hs(c0+9.)-.5)*.5)*vec2(1.,1.05);float qd=length(o);
  float sp=${st===0||st===3||st===2?'max(smoothstep(.17,.0,qd),smoothstep(.3,0.,abs(o.x)+abs(o.y)*9.)+smoothstep(.3,0.,abs(o.y)+abs(o.x)*9.))':'smoothstep(.15,.02,qd)'};
  float dust=sp*step(.5,r0)*(.55+.45*sin(t*14.+r0*40.))*smoothstep(1.,.5,h)*smoothstep(1.1,.4,t)*smoothstep(.03,.2,t);
  vec3 col=mix(uC0,mix(uC1,uC2,smoothstep(.16,.62,mixH)),smoothstep(.0,${st===1?'.4':'.14'},mixH));
  gl_FragColor=vec4((col*body+uC0*hot+mix(uC0,uC1,${st===1||st===4?'.6':'.2'})*dust)*uA,1.);
  #include <encodings_fragment>
}`;
/* 地面：vG=(沿線, 橫向, 長度或 0, 半寬或半徑)，vH=(種子, 延遲)；長度 0 代表圓 */
const BU_GV='attribute vec4 aG;attribute vec2 aH;varying vec4 vG;varying vec2 vH,vP;void main(){vG=aG;vH=aH;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const BU_GF=`precision highp float;varying vec4 vG;varying vec2 vH,vP;uniform float uT,uA,uW;uniform vec3 uC0,uC1,uC2;
${buN}
void main(){float L=vG.z,R=vG.w,al=clamp(vG.x,0.,L),t=uT-vH.y-(L>0.?al/L*uW:0.);if(t<0.)discard;vec2 q=vec2(vG.x-al,vG.y);float d=length(q);if(d>R+1.6)discard;
  float n=ns(vP*2.4+vH.x)*.65+ns(vP*5.6+t)*.35,in_=smoothstep(R*1.04,R*.72,d),hold=exp(-max(t-.12,0.)*5.);
  float cw=min(R,.5);float core=L>0.?exp(-d*d/(cw*cw)*9.)*exp(-max(t-.06,0.)*9.)*(R>.8?.55:1.):exp(-d*d/(R*R)*5.)*exp(-max(t-.06,0.)*7.);
  float fill=in_*hold*(.35+.8*n)*(L>0.&&R>.8?.72:1.),rw=mix(R*.35,R+1.15,1.-exp(-t*6.)),wave=smoothstep(.34,0.,abs(d-rw))*exp(-t*4.6)*(.3+.9*n);
  float ray=L>0.?0.:pow(ns(vec2(atan(q.y,q.x+1e-4)*5.+vH.x,d*.5-t*3.)),2.)*smoothstep(R+1.,R*.2,d)*hold*smoothstep(3.14,2.7,abs(atan(q.y,q.x+1e-4)));
  float crack=smoothstep(.055,.0,abs(n-.5))*in_*exp(-max(t-.1,0.)*3.)*.7;
  gl_FragColor=vec4(smoothstep(0.,.05,t)*(uC0*core*.95+uC1*(fill*.72+ray*.8+crack)+mix(uC1,uC2,.6)*wave*.9)*uA,1.);
  #include <encodings_fragment>
}`;
const BU_MAT={};
function buMat(k,v,f){return BU_MAT[k]||(BU_MAT[k]=sbScreen(new T.ShaderMaterial({vertexShader:v,fragmentShader:f,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uA:{value:1},uW:{value:0},uC0:{value:new T.Color()},uC1:{value:new T.Color()},uC2:{value:new T.Color()}}})))}
function buGeo(a){const g=new T.BufferGeometry();for(const k in a)if(k!=='i')g.setAttribute(k,new T.Float32BufferAttribute(a[k][0],a[k][1]));g.setIndex(a.i);return g}
/* o.segs=[[x0,z0,x1,z1,延遲,半寬]]、o.circ=[[x,z,r,延遲]]、o.pal、o.st、o.h 高度、o.w 沿線掃過的秒數、o.noG 不畫地面 */
function burst(o){const lo=SAVE&&SAVE.fxl==='lo',H=(o.h||3.4)*(lo?.62:1),cp=[],cs=[],cl=[],ci=[],gp=[],gg=[],gh=[],gi=[];let sd=Math.random()*40;
  const cur=(x0,z0,x1,z1,s0,s1,L,cz,dl,h)=>{const b=cp.length/3;cp.push(x0,.04,z0,x1,.04,z1,x0,h,z0,x1,h,z1);cs.push(s0,0,sd,dl,s1,0,sd,dl,s0,1,sd,dl,s1,1,sd,dl);for(let i=0;i<4;i++)cl.push(L,cz);ci.push(b,b+1,b+2,b+1,b+3,b+2)};
  const quad=(P4,G4,dl)=>{const b=gp.length/3;P4.forEach((p,i)=>{gp.push(p[0],.07,p[1]);gg.push(...G4[i]);gh.push(sd,dl)});gi.push(b,b+1,b+2,b+1,b+3,b+2)};
  for(const[x0,z0,x1,z1,dl=0,hw=.6]of o.segs||[]){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)||.01,ux=dx/L,uz=dz/L,m=hw+1.7;sd+=7.3;
    // 寬的通道用兩道光幕，窄的一道
    for(const off of o.twin&&hw>.8?[-hw*.55,hw*.55]:[0])cur(x0-uz*off,z0+ux*off,x1-uz*off,z1+ux*off,0,L,L,0,dl,H);
    const pt=(a,p)=>[x0+ux*a-uz*p,z0+uz*a+ux*p];quad([pt(-m,-m),pt(L+m,-m),pt(-m,m),pt(L+m,m)],[[-m,-m,L,hw],[L+m,-m,L,hw],[-m,m,L,hw],[L+m,m,L,hw]],dl)}
  for(const[x,z,r,dl=0]of o.circ||[]){sd+=5.1;const m=r+1.7,rr=r*(o.cr||.72),n=lo?10:22,per=TAU*rr;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;cur(x+Math.sin(a)*rr,z+Math.cos(a)*rr,x+Math.sin(b)*rr,z+Math.cos(b)*rr,i/n*per,(i+1)/n*per,per,1,dl,H)}
    quad([[x-m,z-m],[x+m,z-m],[x-m,z+m],[x+m,z+m]],[[-m,-m,0,r],[m,-m,0,r],[-m,m,0,r],[m,m,0,r]],dl)}
  const st=o.st||0,cm=new T.Mesh(buGeo({position:[cp,3],aS:[cs,4],aL:[cl,2],i:ci}),buMat('c'+st,BU_CV,BU_CF(st)).clone()),gm=new T.Mesh(buGeo({position:[gp,3],aG:[gg,4],aH:[gh,2],i:gi}),buMat('g',BU_GV,BU_GF).clone()),pal=(BU.P[o.pal]||BU.P.star).map(c=>new T.Color(c));
  for(const m of[cm,gm]){const U=m.material.uniforms;U.uC0.value=pal[0];U.uC1.value=pal[1];U.uC2.value=pal[2];U.uW.value=o.w||0;U.uA.value=lo?.65:1;m.frustumCulled=false;scene.add(m)}
  gm.renderOrder=1.1;cm.renderOrder=1.2;BU.last=o;BU.list.push({t:0,m:[cm,gm]});if(BU.list.length>12)buOff(BU.list.shift())}
/* 依首領挑顏色 */
const buBoss=(e,o)=>{const k=BU.K[e&&e.key]||['star',0];burst(Object.assign({pal:k[0],st:k[1]},o))};
function buOff(b){for(const m of b.m){scene.remove(m);m.geometry.dispose();m.material.dispose()}}
/* 線段沿角度 */
const buRay=(x,z,a,len,dl,hw)=>[x,z,x+Math.sin(a)*len,z+Math.cos(a)*len,dl||0,hw||.6];

/* ---------- 王劍陣：巨劍從天而降插進地面 ---------- */
const BU_SW=canvasTex(96,320,x=>{const g=x.createLinearGradient(0,0,96,0);g.addColorStop(0,'#1c8f5a');g.addColorStop(.48,'#c8ffe0');g.addColorStop(.52,'#5fe89a');g.addColorStop(1,'#0c5a3c');
  x.shadowColor='#4dffa0';x.shadowBlur=14;x.fillStyle=g;x.beginPath();x.moveTo(34,92);x.lineTo(62,92);x.lineTo(58,268);x.lineTo(48,306);x.lineTo(38,268);x.closePath();x.fill();
  x.fillStyle='#d8ffe8';x.fillRect(46.5,98,3,180);const q=x.createLinearGradient(0,70,0,96);q.addColorStop(0,'#f4e2a0');q.addColorStop(1,'#8a6a22');x.fillStyle=q;x.beginPath();x.moveTo(12,78);x.quadraticCurveTo(48,92,84,78);x.lineTo(80,96);x.quadraticCurveTo(48,102,16,96);x.closePath();x.fill();
  x.fillStyle='#4a3420';x.fillRect(42,34,12,48);x.fillStyle='#ffe9a0';x.beginPath();x.arc(48,26,11,0,7);x.fill();x.fillStyle='#37e08a';x.beginPath();x.arc(48,26,5.5,0,7);x.fill()});
const swords10=[];
function swordDrop(x,z,dl){const m=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({map:BU_SW,transparent:true,depthWrite:false,fog:false,opacity:0}));m.scale.set(1.35,4.5,1);m.position.set(x,9,z);m.renderOrder=2.5;scene.add(m);swords10.push({m,t:-(dl||0),tilt:rnd(-.12,.12)})}

/* ---------- 橫掃：弧形刀光，由一側掃到另一側 ---------- */
const BU_SF=`precision highp float;varying vec2 vP;uniform vec3 uO;uniform float uT,uD,uA,uH;uniform vec3 uC0,uC1,uC2;
${buN}
void main(){vec2 o=vP-uO.xy;float l=length(o),R=uO.z,a=atan(o.x,o.y)-uD;a=mod(a+9.42478,6.28318)-3.14159;a*=uH;float W=.70,k=-W+2.*W*(1.-exp(-uT*15.))*1.02;if(abs(a)>W+.12||l>R+.5)discard;
  float side=smoothstep(W+.1,W-.04,abs(a)),rim=smoothstep(R+.35,R-.05,l)*smoothstep(.4,1.8,l),beh=k-a,on=smoothstep(-.02,.02,beh),lag=exp(-max(beh,0.)*2.2);
  float fade=exp(-max(uT-.16,0.)*4.8),n=ns(vec2(l*3.2,a*5.-uT*3.)),str=pow(ns(vec2(l*5.5,a*1.5+uT)),2.);
  float edge=smoothstep(.09,0.,abs(beh))*exp(-uT*9.),arc=smoothstep(.55,0.,abs(l-R+.5-.35*n))*on*lag;
  float blade=smoothstep(1.7,0.,abs(l-R+1.1))*on*exp(-max(beh,0.)*1.5);vec3 c=uC0*(edge*1.3+arc*1.1+blade*blade*.45)+uC1*(on*lag*(.55+1.5*str)*l/R+blade*.6)+uC2*(on*.55*n);
  gl_FragColor=vec4(c*side*rim*fade*uA,1.);
  #include <encodings_fragment>
}`;
function slashArc(x,z,dir,R,pal,flip){const p=BU.P[pal]||BU.P.blood,mk=y=>{const m=new T.Mesh(TF_GEO,sbScreen(new T.ShaderMaterial({vertexShader:TF_V,fragmentShader:BU_SF,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uO:{value:new T.Vector3(x,z,R)},uT:{value:0},uD:{value:dir},uA:{value:y>.5?.55:1},uH:{value:flip?-1:1},uW:{value:0},uC0:{value:new T.Color(p[0])},uC1:{value:new T.Color(p[1])},uC2:{value:new T.Color(p[2])}}})));
    m.position.set(x,y,z);m.scale.set(R*2+1,1,R*2+1);m.renderOrder=y>.5?2.6:1.15;m.frustumCulled=false;scene.add(m);return m};
  // 貼地一層，腰的高度再一層，看起來像真的揮過去
  const a=mk(.08),b=mk(.95);a.geometry=TF_GEO.clone();b.geometry=TF_GEO.clone();BU.list.push({t:0,m:[a,b]})}

const _buUpd=updTels;updTels=function(dt){for(let i=BU.list.length-1;i>=0;i--){const b=BU.list[i];b.t+=dt;if(b.t>BU.D){buOff(b);BU.list.splice(i,1);continue}for(const m of b.m)m.material.uniforms.uT.value=b.t}
  for(let i=swords10.length-1;i>=0;i--){const s=swords10[i];s.t+=dt;if(s.t<0)continue;const k=Math.min(1,s.t/.09),f=Math.exp(-Math.max(0,s.t-.42)*6);s.m.position.y=lerp(8,1.75,k*k);s.m.rotation.z=s.tilt+(k>=1?Math.sin(s.t*60)*.03*Math.exp(-s.t*9):0);s.m.material.opacity=Math.min(1,k*2)*f;if(s.t>1){scene.remove(s.m);s.m.material.dispose();swords10.splice(i,1)}}
  _buUpd(dt)};
const _buClr=clearTels;clearTels=function(){_buClr();for(const b of BU.list)buOff(b);BU.list.length=0;for(const s of swords10){scene.remove(s.m);s.m.material.dispose()}swords10.length=0};
/* 換房間時把這個首領要用的著色器先編譯好，大招第一次放才不會頓 */
const _buSpawn=spawnEnemy;spawnEnemy=function(k,x,z,o){const e=_buSpawn(k,x,z,o);if(e&&e.boss&&!window.__noRender){const st=(BU.K[e.key]||[0,0])[1],c=o=>{const m=new T.Mesh(o.g,o.m);m.position.y=-60;m.scale.setScalar(.001);m.frustumCulled=false;scene.add(m);later(.4,()=>scene.remove(m))};c({g:GEO.plane,m:buMat('c'+st,BU_CV,BU_CF(st))});c({g:GEO.plane,m:buMat('g',BU_GV,BU_GF)})}return e};
