/* 被遺忘者之路 · 光翼（v1.55）
 * 起因：Yomi 想要像大天使背後那種光線流動的翅膀，看過概念圖後說「特效加強光線」
 * 翅膀不畫進主角那張貼圖（會被描邊、被透明裁切），另外一張畫布疊在身後：
 *   底圖兩層錯開飄動 → 從背部往外推的亮波 → 一條條光束（亮點沿著光束流出去）→ 光暈 → 背後光源 → 飄散的光點
 * 新光翼：tools/build_lightwing.py 切圖，LW_T 加一筆 */
'use strict';
/* fan：光束角度（度，0 是正右、負的往上）；len 長度；wob 搖擺；th 粗細；sp 流速；ext 背後光源的樣子 */
const LW_T={
  lgold:{n:'天啟聖翼',c:['#fffdf0','#ffe08a','#ffb02e'],fan:[-68,-52,-37,-21,-3,18,40],wob:.10,th:5,lv:.62,sp:1,ext:'rays',how:'通關第十二章'},
  lsoul:{n:'渡魂光翼',c:['#f0fff4','#7dffb0','#1fae6a'],fan:[-66,-46,-26,-8,14,38,58],wob:.24,th:5.5,sp:.8,ext:'orb',how:'骨塔通過第 100 層'},
  lvoid:{n:'虛空星翼',c:['#fbf4ff','#c79aff','#7a3cff'],fan:[-68,-50,-30,-12,10,32,56],wob:.18,th:3.6,sp:1.15,ext:'star',how:'解鎖夢魘 10 階'},
  lblood:{n:'血刃光翼',c:['#fff0ee','#ff6a5a','#e01426'],fan:[-64,-50,-36,-20,-2,20,46],wob:.05,th:6,sp:1.7,ext:'orb',how:'羊魔牧場生存 3 分 30 秒'},
  laur:{n:'極光之翼',c:['#f2ffff','#8ff0ff','#2aa8e0'],fan:[-60,-44,-28,-10,12,36,58],wob:.2,th:9,sp:.6,ext:'veil',how:'通關無盡雪原的「試煉 3」'},
  lmagma:{n:'熔流光翼',c:['#fffbe0','#ffb04a','#ff5a10'],fan:[-66,-50,-32,-14,6,28,54],wob:.26,th:5.5,sp:1.3,ext:'orb',how:'通關熔岩火山的「試煉 3」'}};
const lwK=k=>LOOK_LW[k]&&PT.tex.look_lw?LW_T[k.slice(6)]:null;
if(PT.meta.doll){const M=PT.meta.doll,S=k=>SAVE[k]||{};
  const ok={lgold:()=>SAVE.clear&&SAVE.clear.c12,lsoul:()=>(S('tower').best||0)>=10,lvoid:()=>(S('nm').max||0)>=10,lblood:()=>((S('goat').sv||{}).t||0)>=210,laur:()=>(S('en').tr||0)>=4,lmagma:()=>(S('enL').tr||0)>=4};
  for(const k in LW_T){const key='backx_'+k,f=M.f[key]=LOOK_LW[key],w=4.9;M.back[key]={w,h:w*f[3]/f[2],y:1.46,a:.585};LOOK_SP[key]={sl:'neck',n:LW_T[k].n,how:LW_T[k].how};LOOK_AR['lw_'+k]=[key];RG_UNL['lw_'+k]=ok[k]}}
{const f=partThumb;partThumb=function(k){const q=LOOK_LW[k];if(!q||!PT.tex.look_lw)return f(k);const cv=document.createElement('canvas');cv.width=cv.height=96;const r=Math.min(92/q[2],92/q[3]);cv.getContext('2d').drawImage(PT.tex.look_lw.image,...q,48-q[2]*r/2,48-q[3]*r/2,q[2]*r,q[3]*r);return cv.toDataURL()}}

const LW_Q=.62;   // 光翼畫布的解析度（光本來就柔，不必和身體一樣細）
const lwCan=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* 右半邊畫一次、左邊鏡射。P：rgDraw 算好的位置 {m,w,hh,cx,cy,a,sp,run,bk} */
function lwDraw(R,P){const T0=lwK(P.k);if(!T0)return;const S=RG_S,lo=SAVE.fxl==='lo',t=R.t,f=LOOK_LW[P.k],im=PT.tex.look_lw.image,q=LW_Q;
  const L=R.lw||(R.lw={cv:lwCan(S.W*q,S.H*q)}),x=L.cv.getContext('2d'),W=P.w/2*1.14,H=P.hh*1.1,w=Math.ceil(W*q),h=Math.ceil(H*q);
  if(!L.h||L.h.width!==w||L.h.height!==h){L.h=lwCan(w,h);L.f=lwCan(w,h);L.b=lwCan(w/5,h/5);L.h.X=L.h.getContext('2d');L.f.X=L.f.getContext('2d');L.b.X=L.b.getContext('2d')}
  const a=L.h.X,y0=H*.045+P.hh*P.a,wp=R.wp,A=.05+.10*P.run+.06*P.sp,hw=f[2]/2,n=18,cw=hw/n,C=T0.c;a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,w,h);a.setTransform(q,0,0,q,0,0);
  const layer=(ph,k,al,op)=>{a.globalCompositeOperation=op;a.globalAlpha=al;for(let i=0;i<n;i++){const d=i/n,e=Math.pow(d,1.3),fl=Math.sin(wp-d*2.1+ph),dy=-P.hh*(A*fl+.07*P.sp)*e,ww=P.w/2/n*k*(1+.05*Math.sin(wp-.6+ph)),sy=k*(1+.05*Math.sin(t*1.9*T0.sp-d*5+ph)*d);a.drawImage(im,f[0]+hw+i*cw,f[1],cw,f[3],d*n*ww,y0-P.hh*P.a*sy+dy,ww+.8,P.hh*sy)}};
  layer(0,1,.86*(T0.lv?.88:1),'source-over');if(!lo)layer(1.5,1.07,.22*(T0.lv||1),'lighter');
  /* 亮波：從背部往翼尖推，只亮在翅膀上 */
  const F=L.f.X,RM=Math.hypot(W,Math.max(y0,H-y0))*.95,g=F.createRadialGradient(0,y0*q,0,0,y0*q,RM*q),B=[];for(let i=0;i<3;i++){const r=(t*.42*T0.sp+i/3)%1;B.push([r-.13,0],[r,Math.sin(r*Math.PI)*.95+.05],[r+.05,0])}
  B.sort((u,v)=>u[0]-v[0]);for(const[r,v]of B)if(r>=0&&r<=1)g.addColorStop(r,C[1]+Math.round(v*255).toString(16).padStart(2,'0'));F.globalCompositeOperation='copy';F.drawImage(L.h,0,0);F.globalCompositeOperation='source-in';F.fillStyle=g;F.fillRect(0,0,w,h);a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='lighter';a.globalAlpha=.62*(T0.lv||1);a.drawImage(L.f,0,0);a.setTransform(q,0,0,q,0,0);
  /* 光束 */
  a.lineCap='round';const J=[];T0.fan.forEach((d0,i)=>{const s=i*1.7,len=W*(.80+.16*Math.sin(i*2.3+1))*(d0>25?.74:1)*(1+.05*Math.sin(t*1.3+s)),an=d0*Math.PI/180-A*.9*Math.sin(wp-1.2)-P.sp*.16,wb=T0.wob*Math.sin(t*2.1*T0.sp+s),w2=T0.wob*Math.sin(t*2.1*T0.sp+s-1.5),c1=[Math.cos(an-.28+wb)*len*.38,Math.sin(an-.28+wb)*len*.38],c2=[Math.cos(an+.10-w2)*len*.74,Math.sin(an+.10-w2)*len*.74],e=[Math.cos(an+w2*1.3)*len,Math.sin(an+w2*1.3)*len];J.push([c1,c2,e,len]);
    const path=()=>{a.beginPath();a.moveTo(W*.1*Math.cos(an),y0+W*.1*Math.sin(an));a.bezierCurveTo(c1[0],y0+c1[1],c2[0],y0+c2[1],e[0],y0+e[1])},G=(c,al)=>{const r=a.createLinearGradient(0,y0,e[0],y0+e[1]);r.addColorStop(0,c+al);r.addColorStop(.55,c+al);r.addColorStop(1,c+'00');return r};
    a.globalAlpha=1;if(!lo){path();a.strokeStyle=G(C[2],'26');a.lineWidth=T0.th*2.4;a.stroke()}path();a.strokeStyle=G(C[1],'38');a.lineWidth=T0.th*.7;a.stroke();
    // 沿著光束流出去的亮段
    const on=len*.15,off=len*.42;a.setLineDash([on,off]);a.lineDashOffset=-(t*260*T0.sp+i*53)%(on+off);path();a.strokeStyle=G(C[0],'d0');a.lineWidth=T0.th*.42;a.stroke();a.setLineDash([])});
  /* 飄散的光點：沿光束跑，到尖端散開 */
  if(!lo)for(let i=0;i<14;i++){const j=J[i%J.length],u=(t*.38*T0.sp+i*.271)%1,v=1-u,X=3*v*v*u*j[0][0]+3*v*u*u*j[1][0]+u*u*u*j[2][0]*1.06,Y=3*v*v*u*j[0][1]+3*v*u*u*j[1][1]+u*u*u*j[2][1]*1.06+Math.sin(t*3+i*2)*9*u-14*u*u,z=(2.2+(i*7%5)*.8)*Math.sin(u*Math.PI);a.globalAlpha=Math.sin(u*Math.PI);a.fillStyle=i%3?C[1]:C[0];a.beginPath();a.arc(X,y0+Y,z,0,7);a.fill()}
  a.globalAlpha=1;
  /* 組合：光暈（縮小再放大）＋本體，左右鏡射 */
  const b=L.b.X;b.globalCompositeOperation='copy';b.imageSmoothingEnabled=true;b.drawImage(L.h,0,0,L.b.width,L.b.height);
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,L.cv.width,L.cv.height);const m=P.m,r=q/S.K;x.setTransform(m.a*r,m.b*r,m.c*r,m.d*r,m.e*r,m.f*r);x.translate(P.cx,P.cy);
  lwCore(x,T0,t,P,lo);
  for(const sd of[1,-1]){x.save();x.scale(sd,1);if(!lo){x.globalCompositeOperation='lighter';x.globalAlpha=.26;x.drawImage(L.b,-6,-y0-6,W+12,H+12)}x.globalCompositeOperation='lighter';x.globalAlpha=1;x.drawImage(L.h,0,-y0,W,H);x.restore()}
  L.n=(L.n||0)+1}
/* 背後的光源：聖光放射、星芒、光幕、光球 */
function lwCore(x,T0,t,P,lo){const C=T0.c,rg=(r,al,c)=>{const g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,c+al);g.addColorStop(.35,c+'48');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2)},pu=1+.07*Math.sin(t*2.4)+.15*P.sp;x.globalCompositeOperation='lighter';x.globalAlpha=(P.bk?.5:.9)*(T0.lv||1);rg(135*pu,'60',C[1]);rg(34*pu,'90',C[0]);if(lo)return;
  if(T0.ext==='rays'||T0.ext==='star'){const n=T0.ext==='rays'?14:8,R0=T0.ext==='rays'?215:180;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+t*(T0.ext==='rays'?.16:-.3),l=R0*(.62+.38*Math.abs(Math.sin(t*.9+i*2.4)))*pu;x.save();x.rotate(a);const g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,C[1]+'00');g.addColorStop(.22,C[1]+'58');g.addColorStop(1,C[1]+'00');x.fillStyle=g;x.beginPath();x.moveTo(0,-2);x.lineTo(l,-(T0.ext==='rays'?13:5));x.lineTo(l,T0.ext==='rays'?13:5);x.lineTo(0,2);x.fill();x.restore()}}
  if(T0.ext==='rays'&&!P.bk){x.globalAlpha=.9;x.strokeStyle=C[1];x.lineWidth=3;x.beginPath();x.arc(0,-34,92,0,7);x.stroke();x.strokeStyle=C[0];x.lineWidth=1.4;x.setLineDash([16,10]);x.lineDashOffset=-t*26;x.beginPath();x.arc(0,-34,102,0,7);x.stroke();x.setLineDash([])}
  if(T0.ext==='veil')for(let i=0;i<5;i++){const X=(i-2)*46+Math.sin(t*.8+i)*14,hh=190+30*Math.sin(t*1.1+i*2),g=x.createLinearGradient(0,20,0,-hh);g.addColorStop(0,C[1]+'00');g.addColorStop(.3,C[1]+'50');g.addColorStop(1,(i%2?'#b48aff':C[1])+'00');x.globalAlpha=.8;x.fillStyle=g;x.fillRect(X-22,-hh,44,hh+20)}
  x.globalAlpha=1}

/* ================= 接到主角 ================= */
/* 光翼畫布疊在身體後面（背對鏡頭時在前面）；深色地板發光、雪地也看得清楚：預乘透明度，蓋一點、加很多 */
function lwMesh(c){const R=c.rig,T1=new T.Texture(R.lw.cv);T1.minFilter=T1.magFilter=T.LinearFilter;T1.generateMipmaps=false;T1.premultiplyAlpha=true;
  const m=new T.MeshBasicMaterial({map:T1,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide});m.blending=T.CustomBlending;m.blendEquation=T.AddEquation;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcAlphaFactor;
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.a*=.72;')};m.customProgramCacheKey=()=>'lw';const o=R.lwM=new T.Mesh(R.geo,m);o.renderOrder=c.m.renderOrder+.05;c.m.add(o);R.lwT=T1;return o}
{const f=rgDraw;rgDraw=function(c){const R=c.rig;R.lwP=null;f(c);const P=R.lwP;if(P){lwDraw(R,P);if(R.lw){const o=R.lwM||lwMesh(c);R.lwT.needsUpdate=true;o.position.z=c.back?.05:-.05}}R.lwOn=!!(P&&R.lw);if(R.lw&&!R.lwOn)R.lw.cv.getContext('2d').clearRect(0,0,R.lw.cv.width,R.lw.cv.height)}}
{const f=rgUpd;rgUpd=function(c,dt){f(c,dt);const o=c.rig.lwM;if(o){const dead=c.one==='Death_A'?Math.max(0,1-c.ot*2.4):1;o.visible=c.rig.lwOn&&c.rig.on&&dead>0;o.material.opacity=dead*(c.mat.opacity==null?1:c.mat.opacity)}}}
{const f=rgOff;rgOff=function(c){f(c);if(c.rig.lwM)c.rig.lwM.visible=false}}
{const f=disposeChar;disposeChar=function(c){const R=c&&c.rig;if(R&&R.lwM){c.m.remove(R.lwM);R.lwM.material.dispose();R.lwT.dispose();R.lwM=null}return f(c)}}
/* 直接把主角畫布畫在 2D 場景的地方（電腦版營地）：先畫光翼再畫人；背對時相反 */
const lwCv=R=>R&&R.lwOn?R.lw.cv:null;
/* 出征頁：畫布直接放進頁面，光翼墊在下面 */
{const f=scHero;scHero=function(){f();const w=document.querySelector('.scHero'),R=hubChar&&hubChar.rig;if(!w||!R||!R.cv||R.cv.parentNode!==w)return;if(R.lw&&R.lw.cv.parentNode!==w){R.lw.cv.className='lwC';w.append(R.lw.cv)}if(R.lw)R.lw.cv.style.zIndex=hubChar.back?1:0}}
