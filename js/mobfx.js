/* 被遺忘者之路 · 第十一章小怪技能特效（v1.45.0）
 * 起因：Yomi 覺得小怪技能特效可以再優化。原本多半共用首領的光幕與通用彈丸，看不出是誰出的招
 * 素材 fxsea.webp（tools/build_seafx.py）：上面 4 列各 4 格＝水柱、電圈、水花、浪刃；下面是箭、錨、鎖鏈、尖刺、水晶、珍珠
 * 只負責畫面；特效「精簡」時省略拖尾與次要的水花 */
'use strict';
const SEA={L:[],C:[],g:{},m:{}},sxOn=()=>PT.on()&&!!PT.tex.fxsea,sxLo=()=>SAVE&&SAVE.fxl==='lo';
const SX_W=1024,SX_H=1280;
function sxRect(id,x,y,w,h,flat){if(SEA.g[id])return SEA.g[id];const g=new T.PlaneGeometry(1,1);if(flat)g.rotateX(-Math.PI/2);else g.translate(0,.5,0);const u=g.attributes.uv,a=x/SX_W,b=(x+w)/SX_W,t=1-y/SX_H,d=1-(y+h)/SX_H;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return SEA.g[id]=g}
const sxCell=(r,c,flat)=>sxRect('c'+r+c+(flat?'f':''),c*256+3,r*256+3,250,250,flat),sxItem=k=>{const q=SX_M[k];return sxRect('i'+k,q[0]+.5,q[1]+.5,q[2]-1,q[3]-1,true)};
const sxMat=(col,own)=>{const mk=()=>new T.MeshBasicMaterial({map:PT.tex.fxsea,color:col||'#fff',transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});return own?mk():SEA.m[col||'w']||(SEA.m[col||'w']=mk())};
/* 播放一列四格。flat 貼地（橢圓拉回正圓）、a 朝向、dur 秒、fr(k) 指定格、sc(k) 縮放、at 跟著誰 */
const SX_BASE=[.17,0,.39,0],SX_ROW=[1,2.12,1,1.25];
function sxPlay(r,x,z,size,o){o=o||{};if(!sxOn())return null;if(SEA.L.length>22){const q=SEA.L.shift();sxDrop(q)}const m=new T.Mesh(sxCell(r,0,o.flat),sxMat(o.tint,true));m.renderOrder=o.flat?1.2:3;if(o.a!=null)m.rotation.y=o.a-Math.PI/2;scene.add(m);const f={r,x,z,size,o,m,t:0,dur:o.dur||.5};SEA.L.push(f);sxStep(f);return f}
function sxStep(f){const o=f.o,k=Math.min(1,f.t/f.dur),n=o.fr?o.fr(k,f.t):Math.min(3,Math.floor((k<.12?0:k<.3?1:k<.68?2:3))),s=f.size*(o.sc?o.sc(k):1);if(n!==f.n){f.n=n;f.m.geometry=sxCell(f.r,n,o.flat)}const x=o.at?o.at.x:f.x,z=o.at?o.at.z:f.z;
  if(o.flat){f.m.position.set(x,o.y||.09,z);f.m.scale.set(s,1,s*SX_ROW[f.r])}else{f.m.position.set(x,.03+(o.y||0),z+SX_BASE[f.r]*s*1.45);f.m.scale.set(s,s*upK,1)}f.m.material.opacity=(o.al||1)*(k>.72?(1-k)/.28:1)}
function sxDrop(f){scene.remove(f.m);f.m.material.dispose()}
/* 飛行物：換成專用圖，後面拖一道淡光 */
let SX_TR=null;
function sxTrail(){return SX_TR||(SX_TR=canvasTex(128,32,x=>{const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,.9)');x.fillStyle=g;x.beginPath();x.moveTo(0,16);x.quadraticCurveTo(90,2,128,9);x.lineTo(128,23);x.quadraticCurveTo(90,30,0,16);x.fill()}))}
const sxFlat=()=>SEA.g.fl||(SEA.g.fl=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2));
function sxBolt(b,k,len,col,tl){if(!b||!sxOn())return;for(const c of b.m.children)c.visible=false;const q=SX_M[k],m=new T.Mesh(sxItem(k),sxMat());m.scale.set(len,1,len*q[3]/q[2]*1.5);m.rotation.y=Math.atan2(-b.vz,b.vx);m.renderOrder=4;b.m.add(m);
  if(tl&&!sxLo()){const id='t'+col,t=new T.Mesh(sxFlat(),SEA.m[id]||(SEA.m[id]=new T.MeshBasicMaterial({map:sxTrail(),color:col,transparent:true,opacity:.75,depthWrite:false,fog:false,side:T.DoubleSide})));t.scale.set(tl,1,len*.2);const a=m.rotation.y,d=-(tl/2+len*.28);t.position.set(Math.cos(a)*d,-.02,-Math.sin(a)*d);t.rotation.y=a;t.renderOrder=3.9;b.m.add(t)}}
/* 錨與鎖鏈：spin 頭上甩、fly 拋出去再收回、drag 勾著主角 */
const SX_P=.46;
function sxChainGeo(){if(SEA.g.ch)return SEA.g.ch;const q=SX_M.chain,N=26,p=[],u=[],ix=[],a=(q[0]+.5)/SX_W,b=(q[0]+q[2]-.5)/SX_W,t=1-(q[1]+.5)/SX_H,d=1-(q[1]+q[3]-.5)/SX_H,h=SX_P*q[3]/q[2]/2*1.2;for(let i=0;i<N;i++){const x=i*SX_P,v=i*4;p.push(x,0,-h,x+SX_P*1.01,0,-h,x,0,h,x+SX_P*1.01,0,h);u.push(a,t,b,t,a,d,b,d);ix.push(v,v+2,v+1,v+1,v+2,v+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return SEA.g.ch=g}
function sxAnchor(e,mode,ang,len){if(!sxOn())return null;let c=SEA.C.find(q=>q.e===e);if(!c){const g=new T.Group(),mt=SEA.m.ch||(SEA.m.ch=Object.assign(sxMat(0,true),{depthTest:false})),ch=new T.Mesh(sxChainGeo().clone(),mt),an=new T.Mesh(sxItem('anchor'),mt),q=SX_M.anchor,w=1.45;ch.frustumCulled=false;an.scale.set(w,1,w*q[3]/q[2]*1.15);ch.renderOrder=3.4;an.renderOrder=3.5;g.add(ch,an);scene.add(g);c={e,g,ch,an,w,t:0,s:Math.random()*6};SEA.C.push(c)}c.mode=mode;c.t=0;c.ang=ang;c.len=len;return c}
function sxChainAt(c,x,y,z,a,L){L=Math.max(.5,L);c.g.position.set(x,y,z);c.g.rotation.y=a-Math.PI/2;c.an.position.x=L-c.w*.5;c.ch.geometry.setDrawRange(0,Math.max(0,Math.ceil((L-c.w*.93)/SX_P))*6)}
function sxChainOff(i){const c=SEA.C[i];scene.remove(c.g);c.ch.geometry.dispose();SEA.C.splice(i,1)}
/* 治療光帶、水窪 */
const SX_BF=`precision highp float;varying vec2 vU;uniform float uT,uL,uA;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float s=vU.y*uL,x=(vU.x-.5)*2.,e=smoothstep(0.,.12,vU.y)*smoothstep(1.,.88,vU.y);float a=0.;vec3 c=vec3(0.);
  for(int i=0;i<3;i++){float p=float(i)*2.09,y=sin(s*3.4-uT*7.+p)*.42*e,w=.10+.05*sin(s*5.+p-uT*5.);float g=smoothstep(w,0.,abs(x-y)),h=smoothstep(w*4.5,0.,abs(x-y))*.38;a+=g+h;c+=mix(vec3(.25,.95,.6),vec3(.9,1.,.92),g)*(g+h);}
  float d=step(.86,hs(floor(vec2(s*5.-uT*9.,x*4.))))*smoothstep(.9,.2,abs(x))*.7;a+=d;c+=vec3(.85,1.,.9)*d;
  gl_FragColor=vec4(c/max(a,.001),clamp(a,0.,.95)*uA*smoothstep(1.,.7,abs(x)));
  #include <encodings_fragment>
}`;
const SX_PF=`precision highp float;varying vec2 vU;uniform float uT,uA,uS;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(vU-.5)*2.6;float a=atan(p.y,p.x),r=length(p),R=.92+.16*(ns(vec2(cos(a),sin(a))*1.7+uS)-.5)*2.;R*=.55+.45*min(1.,uA*1.6);float d=r-R;if(d>.06)discard;
  float n=ns(p*3.2+uS+uT*.3),ca=pow(1.-abs(ns(p*3.6+uS-uT*.4+n)*2.-1.),6.);vec3 c=mix(vec3(.05,.27,.31),vec3(.02,.13,.17),smoothstep(0.,-.8,d))+vec3(.25,.7,.66)*ca*.55;
  float rp=0.;for(int i=0;i<2;i++){float k=fract(uT*.55+float(i)*.5);rp+=smoothstep(.05,0.,abs(r-k*R))*(1.-k);}c+=vec3(.5,.9,.86)*rp*.5;
  float fo=smoothstep(-.15,-.02,d)*(.5+.6*ns(p*8.+uS));c=mix(c,vec3(.75,.97,.94),clamp(fo,0.,1.)*.75);
  gl_FragColor=vec4(c,.86*smoothstep(.06,-.04,d)*min(1.,uA*2.));
  #include <encodings_fragment>
}`;
const sxShade=(f,u)=>new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:f,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:Object.assign({uT:{value:Math.random()*9},uA:{value:0}},u)});
function sxUpd(dt){for(let i=SEA.L.length-1;i>=0;i--){const f=SEA.L[i];f.t+=dt;if(f.t>=f.dur||f.o.at&&f.o.at.dead){sxDrop(f);SEA.L.splice(i,1)}else sxStep(f)}
  for(let i=SEA.C.length-1;i>=0;i--){const c=SEA.C[i],e=c.e;c.t+=dt;if(e.dead||!RUN){sxChainOff(i);continue}
    if(c.mode==='spin'){if(e.state!=='throw'){sxChainOff(i);continue}c.s+=dt*(5+c.t*9);const k=Math.min(1,c.t*4);sxChainAt(c,e.x,2.5,e.z,c.s,(1.9+.6*c.t)*k+.3)}
    else if(c.mode==='fly'){const T0=.13,k=c.t<T0?c.t/T0:c.t<T0+.2?1:1-(c.t-T0-.2)/.24;if(k<=0){sxChainOff(i);continue}sxChainAt(c,e.x+Math.sin(c.ang)*.5,1,e.z+Math.cos(c.ang)*.5,c.ang,(c.len-.4)*k+.4)}
    else{const dx=P.x-e.x,dz=P.z-e.z;if(e.state!=='drag'){c.off=(c.off||0)+dt;if(c.off>.25){sxChainOff(i);continue}}sxChainAt(c,e.x,1,e.z,Math.atan2(dx,dz),Math.hypot(dx,dz)+.55)}}}
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on()&&(D.THEMES[st.theme]||{}).terr)L.push('paint:fxsea');return L}}
{const f=clearCombat;clearCombat=function(){for(const q of SEA.L)sxDrop(q);SEA.L.length=0;while(SEA.C.length)sxChainOff(0);f()}}
{const f=updPfx;updPfx=function(dt){f(dt);if(SEA.L.length||SEA.C.length)sxUpd(dt)}}
