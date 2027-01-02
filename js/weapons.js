/* 被遺忘者之路 · 五把有自己打法的武器（v1.56）
 * 起因：原本 4 把武器只差外觀；Yomi 擔心改打法會變奇怪，所以全部維持「停下自動遠程攻擊」，只換打出去的東西
 * 只用在一般關卡（主線、骨塔、競技場）；無邊際看職業派別，這裡只提供造型
 * WP：as 攻速倍率、m 每發傷害倍率、d 說明。新武器：data/gear.js 的 weapon 加名字、tools/build_weap2.py 切圖、這裡加一筆與 WP_MV 動作 */
'use strict';
const WP={
  qhammer:{t:'震地',d:'震波貼著地面推出去，穿過整排敵人和障礙物。出手慢，一下很痛。',as:.62,m:1.3,c:'#ff8a3a',sz:4.4,f:0},
  qtwin:{t:'迴旋',d:'飛出去再飛回手上，來回各打一次。',as:1,m:.74,c:'#ff4a4a',sz:3.3,f:1},
  qsickle:{t:'鎖魂',d:'勾中後把附近的敵人拉成一團，再炸開一次。',as:.85,m:.95,c:'#4affa0',sz:3.5,f:2},
  qcrossbow:{t:'貫穿',d:'飛得最快最遠，一箭穿過一直線上所有敵人。出手慢。',as:.85,m:1.45,c:'#9fd0ff',sz:4.4,f:3},
  qlamp:{t:'引魂',d:'一次放出兩團鬼火，會自己轉彎追敵人。',as:.95,m:.53,c:'#4affe0',sz:2.7,f:4}};
const WPB=[],WPX={dec:[],cur:null,mat:{},geo:{}};
/* 造型：三個階級，接進紙娃娃與拆件 */
if(PT.meta.doll){const M=PT.meta.doll,G0={qhammer:{h:1.12,g:.6,x:.5,a:[20,26,52]},qtwin:{h:1.2,g:.5,x:.5,a:[16,22,50]},qsickle:{h:1.24,g:.58,x:.5,a:[4,10,40]},qcrossbow:{h:.86,g:.76,x:.5,a:[30,34,58]},qlamp:{h:1.22,g:.56,x:.5,a:[8,12,28]}},X={qsickle0:.59,qsickle1:.53,qsickle2:.42,qlamp0:.2,qlamp2:.45,qtwin2:.5};
  for(const k in G0)for(let t=0;t<3;t++){const n=k+t,f=M.f['w_'+n]=LOOK_W2['w_'+n],q=G0[k],h=q.h*(t===2?1.14:t?1:.94);M.weap[n]={h,g:q.g,x:X[n]||q.x,a:q.a,s:260*h/f[3]}}
  Object.assign(LV,{qhammer2:{k:'flame',c:['#ff6a14','#ffe08a'],h:[6,54],y:[0,.34],n:1.1},qtwin2:{k:'flow',c:['#ff3a3a','#ffd0c8'],h:[340,16],y:[0,1],m:1},qsickle2:{k:'flame',c:['#2fe08a','#d8ffea'],h:[110,190],y:[0,.9],n:.9},qcrossbow2:{k:'bolt',c:['#58b8ff','#f0fbff'],h:[185,240],y:[0,.66],n:1.1},qlamp2:{k:'flame',c:['#2fe0d0','#d8fffa'],h:[150,205],y:[0,.4],n:1.3},
    qhammer1:{k:'holy',c:['#ff8a5a','#ffe0c8'],h:[0,40],y:[0,.24],n:.5},qlamp1:{k:'flame',c:['#3ac8e8','#d8f8ff'],h:[165,230],y:[0,.3],n:.7}})}
const WP_GL={qhammer2:'#ff8a3a',qtwin2:'#ff5a5a',qsickle2:'#4affa0',qcrossbow2:'#8fd0ff',qlamp2:'#4affe0',qlamp1:'#5ad0e8'};
for(const t of['','_0','_2'])for(let i=4;i<9;i++)PT_IC.add('g_weapon'+i+t);
/* 手上那把的打法；一局中不會換裝，記在 RUN 上 */
function wpNow(){if(!RUN)return null;if(RUN._wp===undefined){const it=SAVE.inv.find(i=>i.id===SAVE.eq.weapon),g=it&&D.GEAR.weapon[it.base];RUN._wp=g&&WP[g.look]?g.look:null;if(RUN._wp&&PT.on()&&!PT.tex.fxwp)ptLoad('fxwp')}return RUN._wp}
const wpOf=it=>it&&it.slot==='weapon'?WP[(D.GEAR.weapon[it.base]||{}).look]:null;

/* ================= 出手 ================= */
{const f=attack;attack=function(t,mv){const k=wpNow();WPX.d=Math.hypot(t.x-P.x,t.z-P.z);f(t,mv);if(k)P.atkT/=WP[k].as}}
{const f=fireVolley;fireVolley=function(a,amb){WPX.cur=wpNow();try{f(a,amb)}finally{WPX.cur=null}}}
{const f=shoot;shoot=function(x,z,a,dmg,col,o){if(!WPX.cur||col)return f(x,z,a,dmg,col,o);wpFire(WPX.cur,x,z,a,dmg)}}
function wpMesh(fr,size,flat){const id='g'+fr;let g=WPX.geo[id];if(!g){g=WPX.geo[id]=new T.PlaneGeometry(1,1);const u=g.attributes.uv,c=fr%3,r=fr/3|0,e=.004;for(let i=0;i<4;i++)u.setXY(i,(c+(u.getX(i)?1-e:e))/3,1-(r+(u.getY(i)?e:1-e))/2);g.rotateX(-Math.PI/2)}
  if(!PT.tex.fxwp)return null;const m=new T.Mesh(g,new T.MeshBasicMaterial({map:PT.tex.fxwp,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}));m.scale.setScalar(size);m.renderOrder=flat?.5:0;return m}
/* 彈射、穿透、反彈牆壁對這些武器多半用不到，改成每級傷害 +12%（鬼火、鎖鏈的穿透照算） */
function wpFire(k,x,z,a,dmg){const W=WP[k],st=perk('bounce')+perk('wall')+(k==='qlamp'||k==='qsickle'?0:perk('pierce')),D0=dmg*W.m*(1+st*.12),big=perk('big')?1.25:1,n=k==='qlamp'?2:1;
  for(let i=0;i<n;i++){const A=a+(n>1?(i?.5:-.5):0),g=new T.Group(),sz=W.sz*big;g.position.set(x,k==='qhammer'?.12:1.0,z);scene.add(g);const m=wpMesh(W.f,sz);if(m){g.add(m);if(SAVE.fxl!=='lo'){const u=new T.Mesh(m.geometry,new T.MeshBasicMaterial({map:PT.tex.fxwp,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,opacity:.55}));u.position.y=.01;u.renderOrder=.1;m.add(u);m.up=u}}if(k!=='qhammer'&&SAVE.fxl!=='lo')glow(W.c,sz*.6,g,.6);
    /* 一定飛得到目標：房間很深，射程不夠的話站遠的敵人永遠打不到 */
    const far=(WPX.d||8)+1.5,L0={qhammer:Math.max(1.0,far/11),qtwin:9,qsickle:Math.max(.8,far/17),qcrossbow:Math.max(.95,far/25),qlamp:Math.max(2.4,far/8)}[k];
    WPB.push({k,m:g,pm:m,x,z,a:A,out:Math.max(.46,far/12),t:0,dmg:D0,hit:new Set(),n:0,sz,big,sp:{qhammer:11,qtwin:17,qsickle:17,qcrossbow:25,qlamp:9.5}[k],life:L0,pi:perk('pierce')+(perk('barrage')?1:0)});if(WPB.length>90)wpKill(0)}
  if(k==='qhammer')wpCrack(x+Math.sin(a)*.8,z+Math.cos(a)*.8,2.6)}
function wpKill(i){const b=WPB[i];scene.remove(b.m);b.m.traverse(o=>{if(o.material&&o.material.map===PT.tex.fxwp)o.material.dispose()});WPB.splice(i,1)}
function wpCrack(x,z,s){if(SAVE.fxl==='lo'||window.__noRender||WPX.dec.length>7)return;const m=wpMesh(5,s);if(!m)return;m.position.set(x,.05,z);m.rotation.y=Math.random()*6;scene.add(m);WPX.dec.push({m,t:0})}
function wpHit(b,e,mul){b.hit.add(e);b.n++;hitEnemy(e,b.dmg*mul,b.a,WP[b.k].c,{src:'bolt'})}
/* 鎖魂：把附近的敵人拉向被勾中的那隻（不會拉向自己），再炸一次。首領、轉階段、衝鋒中的拉不動 */
function wpPull(b,e){const x=e.x,z=e.z;ringFx(x,z,2.6,'#4affa0',.35);for(const o of enemies){if(o===e||o.dead||o.boss||o.phInv||o.state==='charge'||o.state==='rise')continue;const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d>3.6||d<.9)continue;const k=Math.min(d-.8,2.6)*(o.elite?.5:1)*2;o.kx+=dx/d*k;o.kz+=dz/d*k;if(SAVE.fxl!=='lo')zap(x,1,z,o.x,1,o.z,'#6affb0')}
  const dm=b.dmg*.45;later(.16,()=>{if(!RUN||!fighting())return;for(const o of enemies.slice())if(!o.dead&&Math.hypot(o.x-x,o.z-z)<1.9+o.r)hitEnemy(o,dm,Math.atan2(o.x-x,o.z-z),'#4affa0',{noCrit:true,src:'aoe'})})}
function wpUpd(dt){const V=clv(),al=lerp(V.a[1],V.a[0],CL.k);
  for(let i=WPB.length-1;i>=0;i--){const b=WPB[i],W=WP[b.k];b.t+=dt;let dead=b.t>=b.life,sp=b.sp,r=.3*b.big;
    if(b.k==='qtwin'){const T0=b.out;if(!b.back){sp*=Math.max(.15,1-Math.pow(b.t/T0,2)*.85);if(b.t>=T0)wpBack(b)}if(b.back){const dx=P.x-b.x,dz=P.z-b.z;b.a=Math.atan2(dx,dz);sp=Math.min(26,5+(b.t-b.bt)*46);if(Math.hypot(dx,dz)<.6)dead=true}r=.72*b.big}
    else if(b.k==='qlamp'){let q=null,bd=12;for(const e of enemies){if(e.dead||e.phInv||b.hit.has(e)||e.state==='rise'&&e.t<.6)continue;const d=Math.hypot(e.x-b.x,e.z-b.z);if(d<bd){bd=d;q=e}}if(q){let d=Math.atan2(q.x-b.x,q.z-b.z)-b.a;d=Math.atan2(Math.sin(d),Math.cos(d));const m=(4+b.t*5)*dt;b.a+=Math.max(-m,Math.min(m,d))}b.a+=Math.sin(b.t*9+i)*.02;r=.34*b.big}
    else if(b.k==='qhammer')r=(1.0+b.t*.5)*b.big;
    const N=sp*dt>.3?2:1;for(let s=0;s<N&&!dead;s++){b.x+=Math.sin(b.a)*sp*dt/N;b.z+=Math.cos(b.a)*sp*dt/N;
      if(b.k==='qhammer'){if(b.x<-HX||b.x>HX||b.z<-HZ||b.z>HZ)dead=true}
      else if(!b.back&&wallHit(b.x,b.z,.12)){emit(b.x,1,b.z,W.c,6,2.5,.25);if(b.k==='qtwin')wpBack(b);else dead=true}
      if(dead)break;
      for(const e of enemies){if(e.dead||b.hit.has(e))continue;const rr=e.r+r,dx=e.x-b.x,dz=e.z-b.z;if(dx*dx+dz*dz>=rr*rr)continue;
        // 震波只有前緣會打到人
        if(b.k==='qhammer'&&dx*Math.sin(b.a)+dz*Math.cos(b.a)<-.5-e.r*.4)continue;
        wpHit(b,e,b.k==='qhammer'||b.k==='qcrossbow'?Math.pow(.94,b.n):1);if(b.k==='qsickle')wpPull(b,e);if((b.k==='qsickle'||b.k==='qlamp')&&b.pi--<=0){dead=true;break}}}
    if(dead){wpKill(i);continue}
    b.m.position.x=b.x;b.m.position.z=b.z;if(b.pm){const m=b.pm;m.rotation.y=b.k==='qtwin'?b.t*-22:b.a-Math.PI/2;const u=b.t/b.life;if(b.k==='qhammer')m.scale.setScalar(b.sz*(.55+.55*Math.min(1,b.t*3)));m.material.opacity=al*Math.min(1,b.t*14+.35)*(b.k==='qtwin'?1:Math.min(1,(1-u)*5));if(m.up)m.up.material.opacity=m.material.opacity*(.5+.2*Math.sin(b.t*30))}
    if(!window.__noRender&&Math.random()<dt*(SAVE.fxl==='lo'?8:26))emit(b.x+rnd(-.3,.3)*(b.k==='qhammer'?3:1),b.k==='qhammer'?.3:1,b.z+rnd(-.3,.3),W.c,1,1,.4,{up:b.k==='qhammer'?3:.6,gr:b.k==='qhammer'?6:0});
    if(b.k==='qhammer'&&(b.ck=(b.ck||0)-dt)<=0){b.ck=.13;wpCrack(b.x,b.z,2)}}
  for(let i=WPX.dec.length-1;i>=0;i--){const d=WPX.dec[i];d.t+=dt;const u=d.t/.7;if(u>=1){scene.remove(d.m);d.m.material.dispose();WPX.dec.splice(i,1)}else d.m.material.opacity=.75*al*(1-u*u)}}
function wpBack(b){if(b.back)return;b.back=1;b.bt=b.t;b.hit.clear()}
{const f=updBolts;updBolts=function(dt){f(dt);if(WPB.length||WPX.dec.length)wpUpd(dt)}}
{const f=clearCombat;clearCombat=function(){f();while(WPB.length)wpKill(0);for(const d of WPX.dec){scene.remove(d.m);d.m.material.dispose()}WPX.dec.length=0}}

/* ================= 說明 ================= */
{const f=itemModal;itemModal=function(it){f(it);const w=wpOf(it);if(!w)return;const c=document.querySelector('#modal .itemCard .st')||document.querySelector('.itemCard .st');if(c)c.before(h('div',{cls:'wpD',style:'--wc:'+w.c},h('b',null,w.t),w.d))}}
{const f=tpCard;tpCard=function(it,tag){const e=f(it,tag),w=wpOf(it);if(w)e.append(h('div',{cls:'wpD',style:'--wc:'+w.c},h('b',null,w.t),w.d));return e}}
/* 第一次帶著新武器進關卡時說明一次 */
{const f=beginRun;beginRun=function(...a){const r=f.apply(this,a);const go=()=>{const k=wpNow();if(!k)return;const S=SAVE.tipWp||(SAVE.tipWp={});if(!S[k]){S[k]=1;later(1.6,()=>toast(WP[k].t+'：'+WP[k].d))}};if(r&&r.then)r.then(go);else go();return r}}
{const f=partThumb;partThumb=function(k){const q=LOOK_W2['w_'+k];if(!q||!PT.tex.look_w2)return f(k);const cv=document.createElement('canvas');cv.width=cv.height=96;const r=Math.min(90/q[2],90/q[3]);cv.getContext('2d').drawImage(PT.tex.look_w2.image,...q,48-q[2]*r/2,48-q[3]*r/2,q[2]*r,q[3]*r);return cv.toDataURL()}}
