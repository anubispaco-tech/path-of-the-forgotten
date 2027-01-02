/* 被遺忘者之路 · 電腦版省力繪製（v1.42.0）
 * 起因：Yomi 用公司電腦（沒有獨立顯卡）玩，營地一走動就鈍
 * 營地：地面、建築、樹、打光先烤成一張大圖，每格只貼圖再畫會動的東西；特效「華麗」才用 camp.js 的完整畫法
 * 戰鬥：連續幾秒低於 50 幀就自動降低 3D 解析度（AQ），沒有改善就還原 */
'use strict';
const LT={k:'',fr:null,skip:0},_cpFull=cpDraw;
function ltBake(){const z=CP.z*CP.d,k=[z.toFixed(4),CP.W,CP.H].join();if(LT.k===k)return;LT.k=k;const W=Math.ceil(CP.W*z),H=Math.ceil(CP.H*z),b=cpCv(W,H),c=b.getContext('2d',{alpha:false});c.fillStyle='#070b0b';c.fillRect(0,0,W,H);c.setTransform(z,0,0,z,0,0);c.imageSmoothingQuality='high';c.drawImage(CP.im.ground,0,0);
  for(const e of CP.E){const w=e.w*1.18,h2=(e.f?e.f[1]*3.4:26)+16;c.globalAlpha=.85;c.drawImage(cpDot('0,0,0'),e.x-w/2,e.y-(e.f?e.f[1]*.7:6)-h2/2,w,h2);e.lit=null}c.globalAlpha=1;
  for(const e of CP.E){c.save();c.translate(e.x,e.y);if(e.fl)c.scale(-1,1);c.drawImage(CP.im[e.n],-e.w/2,-e.h,e.w,e.h);c.restore()}
  // 打光（整個營地一次算好）
  const q=.2,l=LT.l=cpCv(Math.ceil(CP.W*q),Math.ceil(CP.H*q)),L=l.getContext('2d',{willReadFrequently:true});L.fillStyle='rgb(128,146,174)';L.fillRect(0,0,l.width,l.height);L.setTransform(q,0,0,q,0,0);L.globalCompositeOperation='lighter';
  const each=f=>{for(const e of CP.E)for(const g of CP_G[e.n]||[])f(e,g,e.x+(e.fl?.5-g[0]:g[0]-.5)*e.w,e.y-e.h*(1-g[1]))};
  each((e,g,x,y)=>{const r=g[2]*1.25,a=g[4]*.8;y+=e.n==='lamp'?60:40;for(const v of[Math.min(1,a),a-1])if(v>0){L.globalAlpha=v;L.drawImage(cpDot(g[3]),x-r,y-r*.72,r*2,r*1.44)}});
  LT.px=L.getImageData(0,0,l.width,l.height).data;LT.lw=l.width;LT.lh=l.height;c.globalCompositeOperation='multiply';c.drawImage(l,0,0,CP.W,CP.H);
  c.globalCompositeOperation='lighter';each((e,g,x,y)=>{const r=g[2]*.62;c.globalAlpha=.25*g[4];c.drawImage(cpDot(g[3]),x-r,y-r,r*2,r*2)});
  c.globalAlpha=.11;const m=c.createLinearGradient(1500,200,1500,900);m.addColorStop(0,'rgba(150,190,255,1)');m.addColorStop(1,'rgba(120,170,255,0)');c.fillStyle=m;for(const[a,d]of[[-70,-330],[-5,-60],[60,250]]){c.beginPath();c.moveTo(1500+a-38,150);c.lineTo(1500+a+38,150);c.lineTo(1500+d+130,930);c.lineTo(1500+d-130,930);c.fill()}
  LT.b=b;LT.z=z;LT.hc=cpCv(Math.ceil(306*z),Math.ceil(242*z));LT.hx=LT.hc.getContext('2d')}
/* 單棟建築打好光的樣子：蓋在主角前面用 */
function ltLit(e){if(e.lit)return e.lit;const z=LT.z,x0=Math.floor((e.x-e.w/2)*z),y0=Math.floor((e.y-e.h)*z),w=Math.ceil(e.w*z)+1,h2=Math.ceil(e.h*z)+1,c=cpCv(w,h2),x=c.getContext('2d');x.drawImage(LT.b,-x0,-y0);x.globalCompositeOperation='destination-in';x.translate(e.x*z-x0,e.y*z-y0);if(e.fl)x.scale(-1,1);x.drawImage(CP.im[e.n],-e.w/2*z,-e.h*z,e.w*z,e.h*z);return e.lit={c,x:x0,y:y0}}
/* 霧和暗角畫在小圖上，一次貼滿 */
function ltAir(W,H,vx0,vx1){const w=Math.ceil(innerWidth/7),h2=Math.ceil(innerHeight/7);if(!LT.a||LT.a.width!==w||LT.a.height!==h2){LT.a=cpCv(w,h2);LT.ax=LT.a.getContext('2d');const v=LT.v=cpCv(w,h2),x=v.getContext('2d'),g=x.createRadialGradient(w/2,h2*.52,h2*.38,w/2,h2*.52,Math.hypot(w,h2)*.56);g.addColorStop(0,'rgba(3,6,8,0)');g.addColorStop(1,'rgba(3,6,8,.82)');x.fillStyle=g;x.fillRect(0,0,w,h2);LT.at=0}
  LT.at=(LT.at||0)-1;if(LT.at>0&&LT.ac===CP.cx+CP.cy)return LT.a;LT.at=4;LT.ac=CP.cx+CP.cy;const x=LT.ax,z=CP.z/7;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h2);if(SAVE.fxl!=='lo'){x.setTransform(z,0,0,z,w/2-CP.cx*z,h2/2-CP.cy*z);x.globalAlpha=.105;for(const f of CP.fog){const X=(f.x+CP.t*f.v)%(CP.W+900)-450,Y=f.y+Math.sin(CP.t*.2+f.p)*30;if(X+f.r*1.6<vx0||X-f.r*1.6>vx1)continue;x.drawImage(cpDot('150,180,190'),X-f.r*1.6,Y-f.r*.42,f.r*3.2,f.r*.84)}x.setTransform(1,0,0,1,0,0);x.globalAlpha=1}x.drawImage(LT.v,0,0);return LT.a}
function ltDraw(){
  // 視窗蓋住時畫面停住，省下後面的模糊運算
  if(CP.win||!$('modal').hidden){if(LT.skip++>20)return}else LT.skip=0;
  ltBake();const c=CP.c,z=LT.z,W=CP.cv.width,H=CP.cv.height,ox=Math.round(W/2-CP.cx*z),oy=Math.round(H/2-CP.cy*z),t=CP.t,lo=SAVE.fxl==='lo',vx0=-ox/z,vx1=(W-ox)/z,vy0=-oy/z,vy1=(H-oy)/z,see=(x,y,r)=>x+r>vx0&&x-r<vx1&&y+r>vy0&&y-r<vy1;
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingQuality='low';c.drawImage(LT.b,ox,oy);const world=()=>c.setTransform(z,0,0,z,ox,oy);world();
  const hl=CP.hov||CP.near;for(const e of CP.E){const g=CP.em[e.n];if(!g||e.x+e.w/2<vx0||e.x-e.w/2>vx1||e.y<vy0||e.y-e.h>vy1)continue;c.save();c.translate(e.x,e.y);if(e.fl)c.scale(-1,1);
    if(e.n==='gate'){const im=CP.im.gate,px=-.01*e.w,py=-e.h*.5,rx=e.w*.152,ry=e.h*.262;c.save();c.beginPath();c.ellipse(px,py,rx,ry,0,0,TAU);c.clip();c.translate(px,py);c.scale(1,ry/rx);for(const[sp,al]of[[-.42,.85],[.27,.35]]){c.save();c.globalAlpha=al;if(al<.5)c.globalCompositeOperation='lighter';c.rotate(t*sp);const s=1.42;c.drawImage(im,im.width*.325,im.height*.215,im.width*.33,im.height*.57,-rx*s,-rx*s,rx*2*s,rx*2*s);c.restore()}c.restore()}
    const on=hl&&hl.im===e.n?.35:0,p=.5+.5*Math.sin(t*1.7+e.x);c.globalCompositeOperation='lighter';c.globalAlpha=.25+.4*p+on;c.drawImage(g.c,-e.w/2,-e.h,e.w,e.h);if(!lo){c.globalAlpha=.4+.35*p+on;c.drawImage(g.s,-e.w/2,-e.h,e.w,e.h)}c.restore()}
  c.globalAlpha=.9;c.drawImage(cpDot('0,0,0'),CP.x-43,CP.y-16,86,32);if(CP.ping){const k=CP.ping.t/.5;c.globalAlpha=1-k;c.strokeStyle='#d8ffe0';c.lineWidth=2.5;c.beginPath();c.ellipse(CP.ping.x,CP.ping.y,8+26*k,4+12*k,0,0,TAU);c.stroke()}
  // 主角：依腳下的亮度調暗
  const lum=(X,Y)=>{const i=(clamp(Y*.2|0,0,LT.lh-1)*LT.lw+clamp(X*.2|0,0,LT.lw-1))*4,P=LT.px;return Math.min(1,(P[i]+P[i+1]+P[i+2])/765+.16)},R=hubChar&&hubChar.rig,hero=()=>{if(!R||!R.on)return;const x=LT.hx,hw=LT.hc.width,hh=LT.hc.height,i=(clamp(CP.y*.2|0,0,LT.lh-1)*LT.lw+clamp(CP.x*.2|0,0,LT.lw-1))*4,P=LT.px,li=Math.min(1,(P[i]+P[i+1]+P[i+2])/765+.16);x.globalCompositeOperation='source-over';x.clearRect(0,0,hw,hh);x.drawImage(R.cv,0,0,hw,hh);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(6,12,24,${((1-li)*.85).toFixed(3)})`;x.fillRect(0,0,hw,hh);
    const f=hubChar.back?hubChar.face:-hubChar.face,b=CP.mv*Math.abs(Math.sin(t*11))*3;c.globalAlpha=1;c.save();c.translate(CP.x,CP.y-b);c.scale(f,1);const lw=lwCv(R),LD=()=>{if(lw){c.globalCompositeOperation='lighter';c.drawImage(lw,-162,-217.8,306,241.2);c.globalCompositeOperation='source-over'}};if(!hubChar.back)LD();c.drawImage(LT.hc,-162,-217.8,306,241.2);if(hubChar.back)LD();c.restore()};
  // 人和擋在前面的建築，依腳底位置一起排
  const AC=cfActs(hero,lum);
  const AL=AC.slice();for(const e of CP.E){let hit=0;for(const q of AL)if(e.y>q.y&&Math.abs(e.x-q.x)<e.w/2+80&&e.y-e.h<q.y+20)hit=1;const mine=e.y>CP.y&&Math.abs(e.x-CP.x)<e.w*.42&&CP.y-20>e.y-e.h&&e.h>120;if(!hit)continue;
    while(AC.length&&e.y>AC[0].y)AC.shift().d(c);c.setTransform(1,0,0,1,0,0);e.a+=((mine?.42:1)-e.a)*.12;const q=ltLit(e);c.globalAlpha=e.a;c.drawImage(q.c,ox+q.x,oy+q.y);c.globalAlpha=1;world()}for(const q of AC)q.d(c);c.globalAlpha=1;c.setTransform(1,0,0,1,0,0);world();
  for(const p of CP.pt)if(!p.m&&see(p.x,p.y-(p.z||0),p.s*2)){const k=p.t/p.l,s=p.s*(p.g?1+k*1.8:1);c.globalAlpha=p.a*Math.sin(Math.PI*Math.min(1,k*1.05));c.drawImage(cpDot(p.c),p.x-s/2,p.y-(p.z||0)-s/2,s,s)}
  c.globalCompositeOperation='lighter';for(const e of CP.E)if((e.n==='fire'||e.n==='forge')&&see(e.x,e.y,260)){const q=CP_G[e.n][0],r=e.n==='fire'?210:140;c.globalAlpha=.34*Math.max(0,cpFl(e.x,q[5])-.55);c.drawImage(cpDot(q[3]),e.x+(q[0]-.5)*e.w-r,e.y-e.h*(1-q[1])-r,r*2,r*2)}
  for(const p of CP.pt)if(p.m&&see(p.x,p.y-p.z,p.s*2)){const k=p.t/p.l,s=p.s*(p.sh?1-k*.75:1);c.globalAlpha=p.a*(p.sh?.62:1)*Math.min(1,(1-k)*2.4,k*9);c.drawImage(cpDot(p.f&&k>.55?'220,50,15':p.c),p.x-s/2,p.y-p.z-s*(p.f?.75:.5),s,s*(p.f?1.5:1))}
  if(!lo)for(const f of CP.fly){const x=f.x+Math.sin(t*.31+f.p)*90,y=f.y+Math.cos(t*.23+f.p*2)*50-f.z,a=Math.sin(t*1.1+f.p*5);if(a<=0||!see(x,y,24))continue;c.globalAlpha=a*.85;c.drawImage(cpDot(f.c),x-6,y-6,12,12);c.globalAlpha=a*.2;c.drawImage(cpDot(f.c),x-24,y-24,48,48)}
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(ltAir(W,H,vx0,vx1),0,0,W,H);
  for(const s of CP_S){const e=s.__e||(s.__e=CP.E.find(q=>q.n===s.im)),x=(e.x-CP.cx)*CP.z+innerWidth/2,y0=(e.y-e.h-14-CP.cy)*CP.z+innerHeight/2,up=y0>(x<430||x>innerWidth-340?150:96),y=up?y0:(e.y+44-CP.cy)*CP.z+innerHeight/2,q=s.el,vis=x>40&&x<innerWidth-40&&y>110&&y<innerHeight-150,k=vis?Math.round(x)+','+Math.round(y):'';if(s.__k!==k||s.__q!==q){s.__k=k;s.__q=q;q.style.visibility=vis?'':'hidden';if(vis)q.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`}const o=hl===s;if(s.__o!==o){s.__o=o;q.classList.toggle('on',o)}}}
/* v1.42.1：「華麗」但跑不到 50 幀的電腦也改用省力畫法，依顯示卡記住（Yomi 公司電腦 Intel UHD 開華麗只有 42 幀） */
cpDraw=function(){if(SAVE.fxl==='hi'&&!ltWeak())return _cpFull();ltDraw()};
function ltWeak(){if(LT.weak==null){LT.weak=false;try{const v=localStorage.getItem('pof_lite');LT.weak=!!v&&v===aqGpu()}catch(e){}}return LT.weak}
{const f=cpSync;cpSync=function(){const w=CP.on;f();if(CP.on&&!w)for(const s of CP_S)s.__k=s.__o=null}}

/* ================= 自動降載：只在電腦版 ================= */
const AQ={lv:0,S:[1,.8,.65],n:0,t:0,w:0,b:0,off:0,sent:{}};
const aqGpu=()=>{try{const g=renderer.getContext(),d=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER)).slice(0,90)}catch(e){return''}};
function aqSet(l){AQ.lv=l;const q=QUAL[SAVE.q]||QUAL.mid;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q.pr)*AQ.S[l])}
{const f=applyQuality;applyQuality=function(){f();if(AQ.lv&&SAVE)aqSet(AQ.lv)}}
(()=>{let last=0;const f=t=>{requestAnimationFrame(f);const d=t-last;last=t;if(!DK.on||!SAVE||d>400||document.hidden)return;const m=CP.on&&!CP.win&&$('modal').hidden?'camp':G.mode==='run'&&RUN&&!G.paused?'run':G.mode==='endless'&&EN&&!G.paused?'endless':'';if(m!==AQ.m){AQ.m=m;AQ.n=AQ.t=0;AQ.w=1500;return}if(!m)return;if(AQ.w>0){AQ.w-=d;return}
    if(m==='camp'&&CP.mv<.5)return;AQ.n++;AQ.t+=d;if(AQ.t<3500)return;const fps=AQ.n/AQ.t*1000;AQ.n=AQ.t=0;
    if(!AQ.sent[m]){AQ.sent[m]=1;tel('perf',{m,fps:Math.round(fps),lv:AQ.lv,lite:m==='camp'?+(SAVE.fxl!=='hi'||ltWeak()):undefined,fx:SAVE.fxl||'mid',gpu:aqGpu()})}
    if(m==='camp'&&SAVE.fxl==='hi'&&fps<50&&!ltWeak()){LT.weak=true;try{localStorage.setItem('pof_lite',aqGpu())}catch(e){}AQ.sent.camp=0}
    if(m==='camp'||AQ.off||window.__noRender)return;if(AQ.b){if(fps<AQ.b*1.06){aqSet(AQ.lv-1);AQ.off=1;AQ.b=0;return}AQ.b=0}if(fps<50&&AQ.lv<2){AQ.b=fps;aqSet(AQ.lv+1);AQ.w=800}};requestAnimationFrame(f)})();
