/* 被遺忘者之路 · 地形（v1.44.0，第十一章起）
 * 起因：Yomi 希望新章節有「挖空的地圖」，用牆、水坑、火柱限制走位
 * 牆：擋人也擋子彈；水坑：擋人不擋子彈（d.swim 的怪可以過）；魂火柱：定時噴發，噴發時會燙到所有人也會擋子彈
 * 房型是手工設計（TR_L），x 是世界座標、f 是房間前後比例，隨機左右翻轉；怪物用流場找路，不會卡牆
 * 其他章節沒有地形時 TRR.on=false，行為和以前完全一樣 */
'use strict';
const TRR={on:false,L:[],V:[],swim:false,nav:null,navT:0,key:'',water:null};
const TR_W={w5:5.95,w3:3.5,w1:1.62},TR_D=1.2,TR_B=1.32;
/* w5、w3、w1 橫牆 [x,f]；b 直牆 [x,f,幾塊]；p 水坑 [x,f,寬,深]；v 魂火柱 [x,f,相位 0~1] */
const TR_L=[
  [['p',0,.46,5.2,4.4]],
  [['w3',-4.25,.27],['w3',4.25,.27],['w3',-4.25,.68],['w3',4.25,.68],['b',0,.47,1]],
  [['v',-3.2,.2,0],['v',0,.2,.33],['v',3.2,.2,.66],['v',-3.2,.6,.5],['v',0,.6,.83],['v',3.2,.6,.16]],
  [['w5',-3.02,.24],['w5',3.02,.64]],
  [['p',-4.1,.46,3.9,2.6],['p',4.1,.46,3.9,2.6],['v',0,.46,0]],
  [['p',0,.2,6.6,2.2],['p',0,.74,6.6,2.2]],
  [['b',-3.1,.24,1],['b',3.1,.24,1],['b',-3.1,.7,1],['b',3.1,.7,1],['p',0,.47,3,3]],
  [['w3',-4.25,.44],['w3',4.25,.44],['v',0,.4,0]],
  [['b',-2.3,.22,3],['b',2.3,.66,3]],
  [['w3',1.9,.22],['b',-3,.5,3],['p',2.9,.68,3.6,2.4]],
  [['p',-3.8,.24,4.5,2.8],['p',3.8,.7,4.5,2.8]],
  [['w1',-3.5,.26],['w1',3.5,.26],['w1',-3.5,.66],['w1',3.5,.66],['v',0,.26,0],['v',0,.66,.5]],
  [['p',-3.75,.38,4.7,1.9],['p',3.75,.38,4.7,1.9],['w3',0,.74]],
  [['w5',0,.26],['p',0,.7,4.4,2.2]]];
const TR_BOSS=[['p',-4.6,.86,2.7,1.8],['p',4.6,.86,2.7,1.8]];
const trZ=f=>-HZ+4.3+(RD-9.6)*f;

/* ================= 物件與水面 ================= */
const TR_G={},trPM={};
/* 圖集：第十一章 dkprops、第十二章 gdprops，依圖名自動判斷 */
const trAt=k=>k&&GD_M.f[k]?GD_M:k&&ZT_M.f[k]?ZT_M:k&&RV_M.f[k]?RV_M:DK_M;
function trMat(k){const A=trAt(k),g=A===GD_M?'gdprops':A===ZT_M?'tmprops':A===RV_M?'rvprops':'dkprops';return trPM[g]||(trPM[g]=new T.MeshBasicMaterial({map:PT.tex[g],transparent:true,alphaTest:.35,fog:false}))}
function trGeo(k,flip){const id=k+(flip?'-':'');if(TR_G[id])return TR_G[id];const M=trAt(k),r=M.f[k],g=new T.PlaneGeometry(1,1).translate(0,.5,0),uv=g.attributes.uv;let a=(r[0]+.5)/M.w,b=(r[0]+r[2]-.5)/M.w;const v1=1-(r[1]+.5)/M.h,v0=1-(r[1]+r[3]-.5)/M.h;if(flip)[a,b]=[b,a];uv.setXY(0,a,v1);uv.setXY(1,b,v1);uv.setXY(2,a,v0);uv.setXY(3,b,v0);return TR_G[id]=g}
/* 直立圖：w 或 h 給一個 */
function trSpr(g,k,x,z,o){const r=trAt(k).f[k],hh=o.h||o.w*r[3]/r[2],w=o.w||hh*r[2]/r[3],m=new T.Mesh(trGeo(k,o.flip),o.mat||trMat(k));m.position.set(x,(o.y||0)-.03*hh,z);m.scale.set(w,hh*upK,1);g.add(m);if(o.sh!==0){const s=new T.Mesh(shadowGeo,shadowMat);s.position.set(x,.035,z-.25);s.scale.set(w*1.25,1,o.sh||1.5);g.add(s)}return m}
const TR_WV='varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}';
const TR_WF=`precision highp float;varying vec2 vP;uniform vec4 uR[4];uniform float uN,uT;uniform sampler2D uF;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sd(vec2 p){float d=1e3;for(int i=0;i<4;i++){if(float(i)>=uN)break;vec4 r=uR[i];vec2 c=(r.xy+r.zw)*.5,h=(r.zw-r.xy)*.5,q=abs(p-c)-h+.35;d=min(d,length(max(q,0.))+min(max(q.x,q.y),0.)-.35);}return d+(ns(p*1.9)-.5)*.3+(ns(p*5.3)-.5)*.09;}
void main(){float d=sd(vP);if(d>.34)discard;vec3 st=texture2D(uF,vP/6.5).rgb;vec3 c;float a=1.;
  if(d>0.){ // 缺口邊緣：受潮的石頭
    float e=smoothstep(.34,.0,d);c=st*mix(1.,.42,e)+vec3(.02,.06,.07)*e;c+=vec3(.16,.22,.22)*smoothstep(.05,.0,abs(d-.06));a=smoothstep(.34,.12,d);
  }else{float up=sd(vP+vec2(0.,-.62)); // 往北 0.62 還是岸上＝看得到石壁
    float t=uT;vec2 w=vP+vec2(ns(vP*1.3+t*.25),ns(vP*1.3-t*.21+7.))*.7;
    float ca=pow(1.-abs(ns(w*2.1+vec2(t*.32,-t*.2))*2.-1.),7.)+.6*pow(1.-abs(ns(w*3.7-vec2(t*.25,t*.3))*2.-1.),8.);
    float dp=smoothstep(0.,-1.5,d);c=mix(vec3(.055,.21,.235),vec3(.008,.045,.07),dp);c+=vec3(.2,.62,.6)*ca*mix(.34,.13,dp);
    c+=vec3(.5,.95,.9)*smoothstep(.93,1.,ns(vP*6.+vec2(t*.6,t*.35)))*.5;
    float fo=smoothstep(-.26,-.03,d+.06*sin(t*1.6+vP.x*2.+vP.y))*(.35+.65*ns(vP*7.+t*.5));c=mix(c,vec3(.62,.86,.84),fo*.5);
    if(up>0.){float k=clamp(up/.62,0.,1.);vec3 wl=texture2D(uF,vec2(vP.x/5.,vP.y/2.2)).rgb*mix(.3,.62,k);float ln=smoothstep(.0,.1,up);c=mix(c,wl+vec3(.0,.03,.035),ln);c+=vec3(.3,.55,.53)*smoothstep(.07,.0,abs(up-.03));}
  }
  gl_FragColor=vec4(c,a);
  #include <encodings_fragment>
}`;
const TR_FV='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const TR_FF=`precision highp float;varying vec2 vU;uniform float uT,uK,uS;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float y=vU.y/max(uK,.02),x=(vU.x-.5)*2.;if(y>1.)discard;float n=ns(vec2(x*2.4+uS,y*2.6-uT*4.6))*.62+ns(vec2(x*5.+uS,y*6.-uT*8.))*.38;
  float w=mix(.62,.2,y)*(1.+.25*sin(uT*17.+uS));x+=(n-.5)*(.35+.7*y);float b=smoothstep(w,w*.25,abs(x)),e=b*smoothstep(1.,.45,y+(n-.5)*.9)*smoothstep(0.,.05,vU.y+.02);
  float core=smoothstep(w*.55,.0,abs(x))*smoothstep(.95,.1,y+(n-.5)*.7);vec3 c=mix(vec3(.02,.3,.42),vec3(.16,.9,.85),b);c=mix(c,vec3(.86,1.,.97),core);
  gl_FragColor=vec4(c,clamp(e*1.15,0.,.96));
  #include <encodings_fragment>
}`;
function trClear(){TRR.on=false;TRR.L.length=0;TRR.V.length=0;TRR.nav=TRR.navS=null;TRR.water=null}
function trWall(g,x0,x1,z0,z1){TRR.L.push({x0,x1,z0,z1,k:'w'})}
function trBuild(g,L,R){const fx=R()<.5?-1:1,flip=()=>R()<.5,rects=[];
  for(const q of L){const k=q[0],x=q[1]*fx,z=trZ(q[2]);
    if(TR_W[k]){const w=TR_W[k];trSpr(g,(TRR.px||'k')+k,x,z+TR_D/2,{w,h:1.62,flip:flip(),sh:2.2});trWall(g,x-w/2,x+w/2,z-TR_D/2,z+TR_D/2)}
    else if(k==='b'){const n=q[3],s=1.22,z0=z-(n-1)*s/2;for(let i=0;i<n;i++)trSpr(g,(TRR.px||'k')+['b1','b3','b2'][Math.floor(R()*3)],x,z0+i*s+TR_D/2,{w:TR_B,h:1.62,flip:flip(),sh:2});trWall(g,x-TR_B/2,x+TR_B/2,z0-TR_D/2,z0+(n-1)*s+TR_D/2)}
    else if(k==='p'){const w=q[3],d=q[4]*clamp((RD-9.6)/13,.85,1.35),r={x0:Math.max(-HX-.3,x-w/2),x1:Math.min(HX+.3,x+w/2),z0:z-d/2,z1:z+d/2,k:'p'};TRR.L.push(r);rects.push(new T.Vector4(r.x0,r.z0,r.x1,r.z1))}
    else if(k==='s'||k==='n')gdPiece(g,q,x,z);
    else if(k==='v'){const m=trSpr(g,'kvent',x,z+.62,{w:2.05,sh:0,y:.02});m.material=trVM||(trVM=Object.assign(trMat().clone(),{depthWrite:false}));m.renderOrder=-1;
      const f=new T.Mesh(GEO.plane,new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:TR_FF,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:R()*9},uK:{value:0},uS:{value:R()*20}}}));f.userData.own=1;f.scale.set(2.1,3.9*upK,1);f.position.set(x,1.95*upK-.1,z+.1);f.visible=false;f.renderOrder=2;g.add(f);const gl=glow('#5affe6',2.6,g,.8);gl.position.set(x,.5,z);gl.visible=false;TRR.V.push({x,z,f,gl,t:q[3]*TRV.per,r:TRV.r})}}
  if(rects.length){while(rects.length<4)rects.push(new T.Vector4());const m=new T.Mesh(GEO.plane,new T.ShaderMaterial({vertexShader:TR_WV,fragmentShader:TR_WF,transparent:true,depthWrite:false,uniforms:{uR:{value:rects},uN:{value:TRR.L.filter(r=>r.k==='p').length},uT:{value:R()*20},uF:{value:PT.tex.floor_drown}}}));m.userData.own=1;m.rotation.x=-Math.PI/2;m.scale.set(RW+1,RD+2,1);m.position.set(0,.045,.5);m.renderOrder=-2;m.frustumCulled=false;g.add(m);TRR.water=m}
  TRR.on=TRR.L.length>0||TRR.V.length>0;TRR.key='';trNav(true)}
let trVM=null;
/* 魂火柱：每輪 per 秒；最後 on 秒噴發，之前 warn 秒預告 */
const TRV={per:4.2,warn:.95,on:1.25,r:.98,dmg:.09,edmg:.05};
function trVents(dt){if(!TRR.V.length)return;const live=RUN&&fighting();for(const v of TRR.V){if(!live&&!(v.k>0)){v.f.visible=v.gl.visible=false;v.w=0;continue}v.t=(v.t+dt)%TRV.per;const a=TRV.per-TRV.on,w=a-TRV.warn,on=live&&v.t>=a;
    if(live&&v.t>=w&&v.t<a){if(!v.w){v.w=1;tele('circle',v.x,v.z,{r:v.r,col:'#5affe6'},TRV.warn)}v.gl.visible=true;v.gl.scale.setScalar(1.6+2.2*(v.t-w)/TRV.warn);if(Math.random()<.35)emit(v.x+rnd(-.5,.5),.2,v.z+rnd(-.4,.4),'#8ffff0',1,.6,.5,{up:2.2})}
    if(on&&v.w){v.w=0;shake=Math.max(shake,.08);sfx('boom',1.5);emit(v.x,.4,v.z,'#8ffff0',10,3,.5,{up:3})}
    v.k=clamp((v.k||0)+(on?dt*7:-dt*4),0,1);v.on=on&&v.k>.5;v.f.visible=v.k>.02;v.f.material.uniforms.uK.value=v.k;v.f.material.uniforms.uT.value+=dt;if(!v.w)v.gl.visible=v.k>.02;if(v.k>.02)v.gl.scale.setScalar(3+Math.sin(G.time*23)*.4);
    if(v.on){v.d=(v.d||0)-dt;if(!P.dead&&Math.hypot(P.x-v.x,P.z-v.z)<v.r+.12)hurtP(RUN.maxHp*TRV.dmg,null);if(v.d<=0){v.d=.4;for(const e of enemies)if(!e.dead&&!e.boss&&e.state!=='rise'&&Math.hypot(e.x-v.x,e.z-v.z)<v.r+e.r*.6)hitEnemy(e,e.max*TRV.edmg,0,'#5affe6',{noCrit:true,src:'aoe'})}}else v.d=0}}

/* ================= 碰撞與視線 ================= */
const trIn=(q,x,z,r)=>{const nx=clamp(x,q.x0,q.x1),nz=clamp(z,q.z0,q.z1);return(x-nx)*(x-nx)+(z-nz)*(z-nz)<r*r};
const trHit=(x,z,r,solid)=>{for(const q of TRR.L)if((q.k==='w'||!solid&&!TRR.swim)&&trIn(q,x,z,q.k==='p'?Math.max(.05,r-.22):r))return q;return null};
{const f=blocked;blocked=function(x,z,r){return f(x,z,r)||TRR.on&&!!trHit(x,z,r)}}
/* 靠近牆角時往外滑，走起來才不會卡 */
{const f=nearestColl;nearestColl=function(x,z,r){const c=f(x,z,r);if(c||!TRR.on)return c;const q=trHit(x,z,r);if(!q)return null;const m=.55,ix=x>q.x0&&x<q.x1,iz=z>q.z0&&z<q.z1;return{x:ix?(x-q.x0<m?x+9:q.x1-x<m?x-9:x):clamp(x,q.x0,q.x1),z:iz?(z-q.z0<m?z+9:q.z1-z<m?z-9:z):clamp(z,q.z0,q.z1),r:0,flat:ix&&x-q.x0>=m&&q.x1-x>=m||iz&&z-q.z0>=m&&q.z1-z>=m}}}
{const f=moveEnt;moveEnt=function(o,dx,dz,r){if(!TRR.on)return f(o,dx,dz,r);const s=TRR.swim;TRR.swim=!!(o.d&&o.d.swim);
    if(!blocked(o.x+dx,o.z,r))o.x+=dx;else{const c=nearestColl(o.x+dx,o.z,r);if(c&&!c.flat){const g=Math.sign((o.z-c.z)||1)*Math.abs(dx)*.7;if(!blocked(o.x,o.z+g,r))o.z+=g}}
    if(!blocked(o.x,o.z+dz,r))o.z+=dz;else{const c=nearestColl(o.x,o.z+dz,r);if(c&&!c.flat){const g=Math.sign((o.x-c.x)||1)*Math.abs(dz)*.7;if(!blocked(o.x+g,o.z,r))o.x+=g}}TRR.swim=s}}
/* 子彈：牆與噴發中的火柱會擋；回傳的點用來算反彈方向 */
{const f=wallHit;wallHit=function(x,z,r){const w=f(x,z,r);if(w||!TRR.on)return w;for(const v of TRR.V)if(v.on&&(x-v.x)*(x-v.x)+(z-v.z)*(z-v.z)<.75*.75)return{x:v.x,z:v.z,r:.75};const q=trHit(x,z,r,true);if(!q)return null;
    let nx=clamp(x,q.x0,q.x1),nz=clamp(z,q.z0,q.z1);if(nx===x&&nz===z){const D=[x-q.x0,q.x1-x,z-q.z0,q.z1-z],i=D.indexOf(Math.min(...D));if(i===0)nx=x+1;else if(i===1)nx=x-1;else if(i===2)nz=z+1;else nz=z-1}return{x:nx,z:nz,r:0}}}
function trSeg(x1,z1,x2,z2,pad,solid){const dx=x2-x1,dz=z2-z1;for(const q of TRR.L){if(q.k==='p'&&(solid||TRR.swim))continue;let a=0,b=1;const p=q.k==='p'?Math.max(0,pad-.22):pad;for(const[o,d,lo,hi]of[[x1,dx,q.x0-p,q.x1+p],[z1,dz,q.z0-p,q.z1+p]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi){a=2;break}}else{let s=(lo-o)/d,t=(hi-o)/d;if(s>t)[s,t]=[t,s];a=Math.max(a,s);b=Math.min(b,t)}}if(a<=b)return a}return null}
{const f=losBlocked;losBlocked=function(x1,z1,x2,z2){return f(x1,z1,x2,z2)||TRR.on&&trSeg(x1,z1,x2,z2,.05,true)!=null}}
/* 往某方向最遠能到哪（畫瞄準線用） */
const trRay=(x,z,a,L)=>{const k=TRR.on?trSeg(x,z,x+Math.sin(a)*L,z+Math.cos(a)*L,.02,true):null;let m=k==null?L:Math.max(.6,k*L);for(;m>1&&(Math.abs(x+Math.sin(a)*m)>HX||Math.abs(z+Math.cos(a)*m)>HZ);)m-=.25;return m};
/* 主角優先打沒被牆擋住的目標 */
{const f=nearestEnemy;nearestEnemy=function(){if(!TRR.on)return f();const H=[];for(const e of enemies)if(!e.dead&&losBlocked(P.x,P.z,e.x,e.z)){H.push(e);e.dead=true}let r=f();for(const e of H)e.dead=false;return r||f()}}

/* ================= 找路：以主角為終點的流場 ================= */
const TN={s:.5};
function trNav(force){const nx=Math.round(RW/TN.s),nz=Math.round(RD/TN.s),ci=clamp(Math.floor((P.x+HX)/TN.s),0,nx-1),cj=clamp(Math.floor((P.z+HZ)/TN.s),0,nz-1),key=ci+','+cj;if(!force&&key===TRR.key)return;TRR.key=key;
  if(force||!TRR.gr||TRR.gr.nx!==nx||TRR.gr.nz!==nz){const mk=sw=>{const a=new Uint8Array(nx*nz),s=TRR.swim;TRR.swim=sw;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a[j*nx+i]=blocked(-HX+(i+.5)*TN.s,-HZ+(j+.5)*TN.s,.48)?1:0;TRR.swim=s;return a};TRR.gr={nx,nz,w:mk(false),s:mk(true)}}
  const go=g=>{const D=new Int16Array(nx*nz).fill(-1),Q=[];const push=(i,j,d)=>{const k=j*nx+i;if(i<0||j<0||i>=nx||j>=nz||D[k]>=0||g[k]&&d>2)return;D[k]=d;Q.push(k)};push(ci,cj,0);for(let h0=0;h0<Q.length;h0++){const k=Q[h0],i=k%nx,j=(k-i)/nx,d=D[k]+1;push(i+1,j,d);push(i-1,j,d);push(i,j+1,d);push(i,j-1,d)}return D};
  TRR.nav=go(TRR.gr.w);TRR.navS=go(TRR.gr.s)}
function trDir(e){const D=e.d.swim?TRR.navS:TRR.nav,{nx,nz}=TRR.gr;let i=clamp(Math.floor((e.x+HX)/TN.s),0,nx-1),j=clamp(Math.floor((e.z+HZ)/TN.s),0,nz-1),tx=null,tz=null;const s=TRR.swim;TRR.swim=!!e.d.swim;
  for(let n=0;n<9;n++){let b=null,bd=D[j*nx+i];if(bd<0)bd=1e4;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const I=i+a,J=j+c;if(I<0||J<0||I>=nx||J>=nz)continue;const d=D[J*nx+I];if(d<0||a&&c&&(D[j*nx+I]<0||D[J*nx+i]<0))continue;if(d+(a&&c?.4:0)<bd){bd=d+(a&&c?.4:0);b=[I,J]}}
    if(!b)break;[i,j]=b;const X=-HX+(i+.5)*TN.s,Z=-HZ+(j+.5)*TN.s;if(tx!=null&&trSeg(e.x,e.z,X,Z,Math.min(.5,e.r),false)!=null)break;tx=X;tz=Z}
  TRR.swim=s;return tx==null?null:[tx-e.x,tz-e.z]}
/* 照著路線走：不做牆角側滑（會和路線互相抵消），走不動就先回到格子中央 */
function trStep(e,dx,dz,r){const x=e.x,z=e.z,D=Math.hypot(dx,dz);if(!blocked(x+dx,z,r))e.x+=dx;if(!blocked(e.x,z+dz,r))e.z+=dz;if(Math.hypot(e.x-x,e.z-z)>D*.35)return;
  const cx=-HX+(Math.floor((x+HX)/TN.s)+.5)*TN.s-x,cz=-HZ+(Math.floor((z+HZ)/TN.s)+.5)*TN.s-z,l=Math.hypot(cx,cz);if(l>.02){const k=Math.min(1,D/l),r2=Math.min(r,.4);if(!blocked(x+cx*k,z,r2))e.x=x+cx*k;if(!blocked(e.x,z+cz*k,r2))e.z=z+cz*k}}
{const f=walkTo;walkTo=function(e,dx,dz,dist,sp,dt){if(!TRR.on)return f(e,dx,dz,dist,sp,dt);const s=TRR.swim;TRR.swim=!!e.d.swim;
    if(dx*(P.x-e.x)+dz*(P.z-e.z)>0&&trSeg(e.x,e.z,P.x,P.z,Math.min(.5,e.r),false)!=null&&!e.boss){const q=trDir(e);if(q){const l=Math.hypot(q[0],q[1])||1,a=Math.atan2(q[0],q[1]);trStep(e,q[0]/l*sp*dt,q[1]/l*sp*dt,Math.min(e.r,.48));e.yaw=angLerp(e.yaw,a,.5);play(e.c,'Running_A',.2,sp/3);TRR.swim=s;return}}
    const r0=e.r;if(!e.boss)e.r=Math.min(r0,.46);f(e,dx,dz,dist,sp,dt);e.r=r0;TRR.swim=s}}
/* 萬一被推進牆或水裡：移到最近的空地 */
function trFree(o){const sw=!!(o.d&&o.d.swim),s=TRR.swim;TRR.swim=sw;if(trHit(o.x,o.z,.12)){for(let r=.3;r<5;r+=.3)for(let a=0;a<12;a++){const x=o.x+Math.sin(a/12*TAU)*r,z=o.z+Math.cos(a/12*TAU)*r;if(!blocked(x,z,.42)){o.x=x;o.z=z;r=9;break}}}TRR.swim=s}
{const f=updEnemies;updEnemies=function(dt){if(TRR.on){TRR.navT-=dt;if(TRR.navT<=0){TRR.navT=.18;trNav()}trFree(P);for(const e of enemies)if(!e.dead&&!e.phInv)trFree(e)}f(dt)}}
{const f=spawnEnemy;spawnEnemy=function(k,x,z,o){const e=f(k,x,z,o);if(e&&TRR.on)trFree(e);return e}}
{const f=updWorld;updWorld=function(dt){f(dt);if(!TRR.on)return;if(TRR.water)TRR.water.material.uniforms.uT.value+=dt;trVents(dt)}}

/* ================= 進房間時套用房型 ================= */
{const f=buildRoom;buildRoom=function(key,seed,opts){trClear();f(key,seed,opts);opts=opts||{};if(!D.THEMES[key].terr||!PT.on()||!room.g)return;if(key==='garden'){if(PT.tex.gdprops)gdRoom(opts);return}if(key==='temple'){if(PT.tex.tmprops)ztRoom(opts);return}if(key==='rift'){if(PT.tex.rvprops&&PT.tex.floor_rift)rvRoom(opts);return}TRR.px='k';if(!PT.tex.dkprops)return;const R=seeded(seed+77);if(opts.event)return;
    if(opts.boss){trBuild(room.g,TR_BOSS,R);return}const n=RUN?RUN.roomN:1;TRR.i=opts.lay!=null?opts.lay:n===1?0:Math.floor(R()*TR_L.length);if(TRR.i===TRR.last)TRR.i=(TRR.i+1)%TR_L.length;TRR.last=TRR.i;trBuild(room.g,TR_L[TRR.i],R)}}
{const f=clearGroup;clearGroup=function(g){f(g);if(g&&g===room.g)trClear()}}
