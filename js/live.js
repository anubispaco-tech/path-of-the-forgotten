/* 被遺忘者之路 · 武器動態（v1.34.0）
 * 從武器圖自動挑出「本來就在發光」的部位（色相＋彩度＋亮度），讓那一層自己動：火焰扭動、流光掃過、電光跳動、毒液滴落…
 * 營地、裝備、外觀頁完整播放；戰鬥中只留微微明滅與少量粒子；精簡關閉
 * LV：k 種類、c [主色, 亮色]、h 色相範圍、y 高度範圍（0 頂端 1 底部） */
'use strict';
const LV={
  staff2:{k:'flame',c:['#4a63ff','#a9dcff'],h:[185,305],y:[0,.34]},staff1:{k:'flame',c:['#2fd86a','#d6ffd0'],h:[85,175],y:[0,.4]},
  blade2:{k:'flow',c:['#ff3422','#ffc09a'],h:[338,22],y:[.1,.64]},axe2:{k:'flame',c:['#ff5a14','#ffe08a'],h:[4,52],y:[0,.5],s:.62,n:.7},
  blade1:{k:'bolt',c:['#58c8ff','#eaffff'],h:[170,290],y:[0,.86]},crossbow2:{k:'flame',c:['#3a8cff','#c8f0ff'],h:[185,250],y:[0,.2],n:.6},crossbow1:{k:'flame',c:['#30d8a0','#d8ffe8'],h:[125,190],y:[0,.24],n:.6},
  trident:{k:'water',c:['#2f9cf0','#c8f0ff'],h:[0,360],y:[0,.36],s:0},
  whammer:{k:'holy',c:['#ffc84a','#fff6d0'],h:[28,62],y:[0,.27]},dhammer:{k:'holy',c:['#ffd860','#fffbe0'],h:[28,66],y:[0,.27]},vhammer:{k:'flame',c:['#ff5a14','#ffd27a'],h:[4,54],y:[0,.27],n:.7},thammer:{k:'holy',c:['#ff5ac0','#ffe4f6'],h:[290,350],y:[0,.27]},
  wfrost:{k:'frost',c:['#6fc8ff','#f0fcff'],h:[175,240],y:[0,.3]},vfrost:{k:'flame',c:['#ff6a1e','#ffe08a'],h:[4,56],y:[0,.28]},dfrost:{k:'holy',c:['#ffe070','#fffce0'],h:[30,75],y:[0,.28]},tfrost:{k:'flame',c:['#ff4aa8','#ffd8f0'],h:[290,360],y:[0,.28]},
  wscythe:{k:'drip',c:['#7cf03a','#e6ffb0'],h:[70,165],y:[0,.24]},vscythe:{k:'drip',c:['#ff6a1a','#ffe08a'],h:[4,54],y:[0,.24]},dscythe:{k:'holy',c:['#ffd050','#fff6c8'],h:[30,64],y:[0,.24]},tscythe:{k:'drip',c:['#ff4ac8','#ffd8f4'],h:[290,350],y:[0,.24]},
  wbow:{k:'holy',c:['#46d8e8','#e8ffff'],h:[165,215],y:[0,1]},vbow:{k:'flame',c:['#ff5a14','#ffd27a'],h:[4,54],y:[0,1],n:.6},dbow:{k:'holy',c:['#ffd050','#fffbe0'],h:[30,64],y:[0,1]},tbow:{k:'holy',c:['#ff5ac8','#ffe4f8'],h:[290,350],y:[0,1]},
  x_void:{k:'void',c:['#6a6cff','#d8e0ff'],h:[190,300],y:[0,.3]},x_dragon:{k:'flame',c:['#ff5410','#ffe08a'],h:[2,56],y:[0,.38],n:1.2},x_seraph:{k:'flow',c:['#ffd060','#fffdf0'],h:[28,66],y:[0,.78],m:1},x_thunder:{k:'bolt',c:['#4ac4ff','#f0ffff'],h:[170,240],y:[0,.42],n:1.5},
  x_soul:{k:'flame',c:['#38e0a8','#dcfff0'],h:[120,195],y:[0,.42]},x_moon:{k:'drip',c:['#ff2020','#ff9a8a'],h:[345,14],y:[0,.3]},x_phoenix:{k:'flame',c:['#ff5a10','#ffe080'],h:[4,56],y:[0,1],n:1.3},x_eclipse:{k:'flow',c:['#7cc0ff','#f4fcff'],h:[185,250],y:[0,1],m:1}};
/* 翅膀只灑粒子：[種類, 主色, 亮色, 每秒幾顆] */
const LV_B={backx_phoenix:['up','#ff6a18','#ffe080',9],backx_ghost:['up','#34d884','#d8ffe4',7],backx_frost:['dn','#8fd4ff','#ffffff',6],backx_night:['tw','#8f8cff','#ffffff',7],backx_seraph:['tw','#ffd878','#ffffff',5],backx_drake:['up','#ff3a1e','#ffb07a',3]};
const lvHub=()=>G.mode==='hub'||G.mode==='title';
/* 挑出發光層與發射點 */
function lvPrep(R,L){R.lv=null;R.lq=[];const q=LV[L.weap];if(!q)return;const f=PT.meta.doll.f['w_'+L.weap],im=lxImg('w_'+L.weap),wi=R.wi,K=RG_S.K,p=26;if(!im||!wi)return;
  const cv=document.createElement('canvas');cv.width=R.wc.width;cv.height=R.wc.height;const x=cv.getContext('2d',{willReadFrequently:true});x.setTransform(K,0,0,K,0,0);x.drawImage(im,f[0],f[1],f[2],f[3],p,p,wi.w-p*2,wi.h-p*2);
  let d;try{d=x.getImageData(0,0,cv.width,cv.height)}catch(e){return}const D=d.data,W=cv.width,H=cv.height,y0=p*K,yh=(wi.h-p*2)*K,E=[],s0=q.s==null?.34:q.s,h0=q.h[0],h1=q.h[1];
  for(let j=0;j<H;j++){const v=(j-y0)/yh,inY=v>=q.y[0]-.01&&v<=q.y[1],fy=Math.min(1,Math.max(0,(q.y[1]-v)*14));for(let i=0;i<W;i++){const k=(j*W+i)*4,al=D[k+3];if(!al)continue;let m=0;if(inY){const r=D[k],g=D[k+1],b=D[k+2],M=Math.max(r,g,b),n=Math.min(r,g,b),c=M-n;let hu=0;if(c)hu=M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4;hu*=60;
      const S=M?c/M:0,ok=h0<=h1?hu>=h0&&hu<=h1:hu>=h0||hu<=h1,V=M/255;m=ok?Math.min(1,Math.max(0,(S-s0)*5))*Math.min(1,Math.max(0,(V-.34)*3)):0;if(V>.86&&S<.34&&q.k!=='water')m=Math.max(m,.75*Math.min(1,(V-.86)*12));if(q.k==='water')m=.5*V;m*=fy}
      D[k+3]=al*m;if(m>.24&&al>140&&(i*7+j*13)%23===0)E.push([i/K,j/K])}}
  if(E.length<4)return;x.putImageData(d,0,0);const ys=E.map(e=>e[1]),xs=E.map(e=>e[0]),avg=a=>a.reduce((s,v)=>s+v,0)/a.length,by=E.slice().sort((a,b)=>b[1]-a[1]);
  R.lv={q,cv,E,lo:by.slice(0,Math.max(4,by.length>>2)),t0:Math.min(...ys),t1:Math.max(...ys),cx:avg(xs),cy:avg(ys),x0:Math.min(...xs),x1:Math.max(...xs)}}
{const f=rgWeap;rgWeap=function(c,L){const R=c.rig,k=R.wk,r=f(c,L);if(R.wk!==k)lvPrep(R,L);return r}}
const lvS=document.createElement('canvas');
function lvAdd(Q,o){if(Q.length<90){o.t=0;Q.push(o)}}
/* 發光層自己動：q 設定、V 發光層、w hh 尺寸、K 圖的倍率 */
function lvBody(x,q,V,w,hh,K,t,full){const puls=.5+.5*Math.sin(t*3.1)*Math.sin(t*1.7+1);
    if(q.k==='flame'&&full){const y0=Math.max(0,V.t0-26),y1=V.t1+8,h=5;for(let y=y0;y<y1;y+=h){const u=(y1-y)/(y1-y0),a=u*u*5.5,o=Math.sin(y*.085+t*8.5)*a+Math.sin(y*.19+t*13)*a*.45,up=u*(3+3*Math.sin(t*6+y*.05));x.globalAlpha=.27+.15*Math.sin(t*9+y*.12);x.drawImage(V.cv,0,y*K,V.cv.width,h*K,o,y-up,w,h+.6)}}
    else if(q.k==='flow'||q.k==='water'){lvS.width=V.cv.width;lvS.height=V.cv.height;const s=lvS.getContext('2d'),H=V.cv.height,sp=((t*.62)%1.5-.25),yb=(1-sp)*H,g=s.createLinearGradient(0,yb-H*.17,0,yb+H*.17);g.addColorStop(0,q.c[0]+'00');g.addColorStop(.5,q.c[1]);g.addColorStop(1,q.c[0]+'00');s.drawImage(V.cv,0,0);s.globalCompositeOperation='source-in';s.fillStyle=g;s.fillRect(0,0,lvS.width,H);x.globalAlpha=.95;x.drawImage(lvS,0,0,w,hh);x.globalAlpha=.16+.16*puls;x.drawImage(V.cv,0,0,w,hh)}
    else{const fl=q.k==='bolt'?(Math.sin(t*31)*Math.sin(t*17.3)>.35?.75:.16):.18+.34*puls;x.globalAlpha=fl;x.drawImage(V.cv,0,0,w,hh)}}
/* 從發光點噴粒子 */
function lvSpawn(x,q,V,T){const{Q,at,pk,hit,z,full}=T,rnd1=Math.random;
    const[c0,c1]=q.c;
    if(q.k==='flame'){if(hit(30)){const p=pk(V.E);lvAdd(Q,{k:'f',x:p[0],y:p[1],vx:(rnd1()-.5)*22,vy:-50-rnd1()*70,l:.35+rnd1()*.4,s:(13+rnd1()*15)*z,c:c0,h:c1})}if(hit(7)){const p=pk(V.E);lvAdd(Q,{k:'e',x:p[0],y:p[1],vx:(rnd1()-.5)*46,vy:-70-rnd1()*80,l:.6+rnd1()*.6,s:(4+rnd1()*4)*z,c:c0,h:c1})}}
    if(q.k==='holy'||q.m){if(hit(q.m?5:8)){const p=pk(V.E);lvAdd(Q,{k:'e',x:p[0]+(rnd1()-.5)*16,y:p[1],vx:(rnd1()-.5)*16,vy:-18-rnd1()*34,l:.8+rnd1()*.8,s:(5+rnd1()*6)*z,c:c0,h:c1,w:1})}}
    if(q.k==='frost'){if(hit(9)){const p=pk(V.E);lvAdd(Q,{k:'f',x:p[0]+(rnd1()-.5)*20,y:p[1],vx:(rnd1()-.5)*18,vy:14+rnd1()*22,l:.8+rnd1()*.5,s:(18+rnd1()*20)*z,c:c0,h:c0,a:.34})}if(hit(6)){const p=pk(V.E);lvAdd(Q,{k:'s',x:p[0]+(rnd1()-.5)*36,y:p[1]+(rnd1()-.5)*20,vx:0,vy:16,l:.5+rnd1()*.5,s:(9+rnd1()*9)*z,c:c0,h:c1})}}
    if(q.k==='drip'){if(hit(3.4)){const p=pk(V.lo);lvAdd(Q,{k:'d',x:p[0],y:p[1]+4,vx:0,vy:0,g:520,l:.95,s:(5+rnd1()*3)*z,c:c0,h:c1})}if(hit(4)){const p=pk(V.E);lvAdd(Q,{k:'e',x:p[0],y:p[1],vx:(rnd1()-.5)*10,vy:-12-rnd1()*14,l:.7,s:(4+rnd1()*4)*z,c:c0,h:c1})}}
    if(q.k==='bolt'){if(hit(8)){const a=pk(V.E),b=pk(V.E),D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(D>26&&D<190){const P=[a];for(let i=1;i<6;i++){const u=i/6,j=D*.13;P.push([a[0]+(b[0]-a[0])*u+(rnd1()-.5)*j*2,a[1]+(b[1]-a[1])*u+(rnd1()-.5)*j*2])}P.push(b);lvAdd(Q,{k:'z',P,l:.13,s:(3.4+rnd1()*2)*z,c:c0,h:c1,x:0,y:0,vx:0,vy:0})}}if(hit(6)){const p=pk(V.E);lvAdd(Q,{k:'e',x:p[0],y:p[1],vx:(rnd1()-.5)*130,vy:(rnd1()-.6)*120,g:160,l:.35,s:(4+rnd1()*3)*z,c:c0,h:c1})}}
    if(q.k==='void'){if(hit(15)){const o=at([V.cx,V.cy]),a=rnd1()*6.28;lvAdd(Q,{k:'v',o,a,r:46+rnd1()*34,x:0,y:0,vx:0,vy:0,l:.9+rnd1()*.4,s:(5+rnd1()*5)*z,c:c0,h:c1})}}
    if(q.k==='water'){                                      // 兩股水繞著戟頭往上轉
      if(full)for(let k=0;k<2;k++){let P=null;const y0=V.t1+30,y1=V.t0+6,N=22;for(let i=0;i<=N;i++){const u=i/N,ph=u*8.4-T.t*4.6+k*Math.PI,A=(7+17*u)*(1-.45*Math.pow(u,6)),p=at([V.cx+Math.sin(ph)*A,y0+(y1-y0)*u]),fr=Math.cos(ph);if(P){x.globalCompositeOperation='source-over';x.globalAlpha=Math.min(1,Math.min(u,1-u)*7)*(fr>0?.88:.3);x.lineCap='round';x.strokeStyle=c0;x.lineWidth=7;x.beginPath();x.moveTo(P[0],P[1]);x.lineTo(p[0],p[1]);x.stroke();if(fr>0){x.strokeStyle=c1;x.lineWidth=1.8;x.stroke()}}P=p}}
      if(hit(5)){const p=pk(V.E);lvAdd(Q,{k:'d',x:p[0]+(rnd1()-.5)*20,y:p[1],vx:(rnd1()-.5)*30,vy:-30,g:420,l:.8,s:(3.5+rnd1()*3)*z,c:c0,h:c1})}}}
/* 畫粒子 */
function lvDraw(x,Q,dt){
  x.globalCompositeOperation='lighter';
  for(let i=Q.length-1;i>=0;i--){const p=Q[i];p.t+=dt;const u=p.t/p.l;if(u>=1){Q.splice(i,1);continue}if(p.g)p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='f'){const s=p.s*(1-.72*u),a=(p.a||.85)*Math.min(1,u*7)*(1-u);x.globalAlpha=a;x.drawImage(gfSpr(u<.32?p.h:p.c),p.x-s/2,p.y-s*.85,s,s*1.7)}
    else if(p.k==='e'){const s=p.s*(1-.4*u);x.globalAlpha=Math.sin(Math.min(1,u*1.15)*Math.PI*.87)*(p.w?.6+.4*Math.sin(p.t*14):1);x.drawImage(gfSpr(p.c),p.x-s,p.y-s,s*2,s*2);x.globalAlpha*=.9;x.drawImage(gfSpr(p.h),p.x-s*.45,p.y-s*.45,s*.9,s*.9)}
    else if(p.k==='s'){const a=Math.sin(u*Math.PI),s=p.s*a;x.globalAlpha=a;x.strokeStyle=p.h;x.lineWidth=1.6;x.beginPath();x.moveTo(p.x-s*.5,p.y);x.lineTo(p.x+s*.5,p.y);x.moveTo(p.x,p.y-s*.75);x.lineTo(p.x,p.y+s*.75);x.stroke();x.drawImage(gfSpr(p.c),p.x-s*.6,p.y-s*.6,s*1.2,s*1.2)}
    else if(p.k==='d'){const st=Math.min(2.6,1+Math.abs(p.vy)/170),s=p.s;x.globalCompositeOperation='source-over';x.globalAlpha=Math.min(1,(1-u)*3);x.fillStyle=p.c;x.beginPath();x.ellipse(p.x,p.y,s*.55,s*.62*st,0,0,7);x.fill();x.fillStyle=p.h;x.beginPath();x.ellipse(p.x-s*.12,p.y+s*.1*st,s*.2,s*.28*st,0,0,7);x.fill();x.globalCompositeOperation='lighter'}
    else if(p.k==='z'){x.globalAlpha=1-u*.7;x.lineJoin='round';for(const[c,w]of[[p.c,p.s*2.2],[p.h,p.s*.7]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();p.P.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()}}
    else if(p.k==='v'){const r=p.r*(1-u*u),a=p.a+p.t*4.2+u*3,X=p.o[0]+Math.cos(a)*r,Y=p.o[1]+Math.sin(a)*r*.62,s=p.s*(1-.4*u);x.globalAlpha=Math.min(1,u*5)*.95;x.drawImage(gfSpr(p.c),X-s,Y-s,s*2,s*2);x.drawImage(gfSpr(p.h),X-s*.4,Y-s*.4,s*.8,s*.8)}}}
/* 每次重畫角色後疊上去（描邊之後，所以不會被描到） */
function rgLive(x,R,L){const now=R.t,dt=Math.min(.08,Math.max(0,now-(R.lt1==null?now:R.lt1)));R.lt1=now;if(SAVE.fxl==='lo'||!R.lq)return;const S=RG_S,hub=lvHub(),full=hub&&(S.ms||3)<11,V=R.lv,W=R.wm,Q=R.lq,rnd1=Math.random,z=hub?1:1.35;
  x.save();x.setTransform(S.K,0,0,S.K,0,0);x.translate(S.X,S.Y);
  if(V&&W){const q=V.q,wi=R.wi,co=Math.cos(W[2]),si=Math.sin(W[2]),at=e=>{const a=(e[0]-wi.gx)*W[3],b=e[1]-wi.gy;return[W[0]+a*co-b*si,W[1]+a*si+b*co]},pk=A=>at(A[rnd1()*A.length|0]),n=(q.n||1)*(full?1:.32),hit=r=>rnd1()<r*n*dt;
    x.save();x.translate(W[0],W[1]);x.rotate(W[2]);x.scale(W[3],1);x.translate(-wi.gx,-wi.gy);x.globalCompositeOperation='lighter';lvBody(x,q,V,wi.w,wi.h,S.K,now,full);x.restore();
    lvSpawn(x,q,V,{Q,at,pk,hit,z,full,t:now})}
  const B=LV_B[L.back];if(B&&rnd1()<B[3]*(full?1:.35)*dt){const sd=rnd1()<.5?-1:1,px=300+sd*(70+rnd1()*125),py=70+rnd1()*150;if(B[0]==='up')lvAdd(Q,{k:'e',x:px,y:py,vx:sd*rnd1()*14,vy:-30-rnd1()*40,l:.9+rnd1()*.6,s:(6+rnd1()*7)*z,c:B[1],h:B[2]});else if(B[0]==='dn')lvAdd(Q,{k:'s',x:px,y:py,vx:sd*6,vy:26+rnd1()*20,l:1+rnd1()*.6,s:(8+rnd1()*8)*z,c:B[1],h:B[2]});else lvAdd(Q,{k:'s',x:px,y:py,vx:0,vy:-6,l:.6+rnd1()*.5,s:(11+rnd1()*12)*z,c:B[1],h:B[2]})}
  lvDraw(x,Q,dt)
  x.restore()}
