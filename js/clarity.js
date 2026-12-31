/* 被遺忘者之路 · 畫面清晰度（v1.7.1）
 * 1. 發光改用「取最亮」混色（MaxEquation）：疊再多層也不會過曝成白色
 * 2. 圖層：地板 → 自己的飛行物 → 敵人預警 → 角色 → 敵人彈幕
 * 3. 飛行物越多，自己的特效越小越淡；傷害數字依敵人合併；技能列只留最重要的幾個
 * 特效強度 SAVE.fxl：lo 精簡 / mid 標準 / hi 華麗（暫停選單） */
'use strict';
const CL={k:1,ally:0,num:[],ring:null,cur:null,
  L:{lo:{a:[.7,.44],s:[.8,.45],fx:.5,num:.5,cap:7,max:5},mid:{a:[.95,.66],s:[1,.66],fx:.7,num:.3,cap:12,max:9},hi:{a:[1,.88],s:[1,.92],fx:1,num:.16,cap:24,max:16}}};
const clv=()=>CL.L[SAVE&&SAVE.fxl]||CL.L.mid;
const CL_MAX=renderer.capabilities.isWebGL2||!!renderer.getContext().getExtension('EXT_blend_minmax');
function clSoft(m){if(m&&!m.userData.cl){m.userData.cl=1;if(CL_MAX){m.blending=T.CustomBlending;m.blendEquation=T.MaxEquation;m.blendSrc=T.OneFactor;m.blendDst=T.OneFactor;m.premultipliedAlpha=true;
    if(m.isSpriteMaterial)m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\ngl_FragColor.rgb*=gl_FragColor.a;')}; // r128 的 Sprite 沒有預乘
    m.needsUpdate=true}}return m}
for(const k in SPR_MAT)clSoft(SPR_MAT[k]);const _clGlow=glowMat;glowMat=function(c,o){return clSoft(_clGlow(c,o))};
clSoft(pts.material);
const _clFxMat=ptFxMat;ptFxMat=function(s){return clSoft(_clFxMat(s))};
const _clStep=ptFxStep;ptFxStep=function(f){_clStep(f);f.m.material.opacity*=clv().fx*(f.o.flat?1:.55+.45*CL.k)};
const _clPtFx=ptFx;ptFx=function(k,x,z,s,o){if((k==='soul'||k==='shadow'||k==='frost'||k==='hit')&&s<6&&PT.fx.length>=clv().max)return null;return _clPtFx(k,x,z,s,o)};

/* ---------- 自己的飛行物：每種顏色共用一個材質，亮度每幀統一調整 ---------- */
const CL_TINT={bg:'#86f79a',bv:'#c79cff',bi:'#9fdcff',bf:'#ffb070',bt:'#a8f060'},CL_BM={};
function clBoltMat(k,sub){const id=k+(sub?'-':'');if(!CL_BM[id]){const m=ptFxMat('fx2').clone();m.userData={cl:1};m.color.set(CL_TINT[k]||'#ffffff');CL_BM[id]=m}return CL_BM[id]}
const _clShoot=shoot;
shoot=function(x,z,a,dmg,col,o){const n=bolts.length;_clShoot(x,z,a,dmg,col,o);if(bolts.length===n)return;const b=bolts[bolts.length-1],V=clv();
  for(const c of b.m.children)if(c.isSprite)c.visible=!PT.on();if(!b.pm)return;
  const k=o&&o.spike?'spear':PT.cfg.bolts[b.col]||'bv',sub=!!col;b.pm.material=clBoltMat(k,sub);b.pm.scale.multiplyScalar(lerp(V.s[1],V.s[0],CL.k)*(sub?.75:1));b.pm.renderOrder=0};
const _clEs=eshoot;
eshoot=function(e,a,sp,col,dmg,big){const n=ebolts.length;_clEs(e,a,sp,col,dmg,big);for(let i=n;i<ebolts.length;i++)ebolts[i].m.traverse(o=>{o.renderOrder=4})};
const _clTele=tele;tele=function(...a){const t=_clTele(...a);t.edge.renderOrder=t.fill.renderOrder=1;return t};
const _clBolts=updBolts;
updBolts=function(dt){_clBolts(dt);const t=1-clamp((bolts.length-30)/110,0,1);CL.k+=(t-CL.k)*Math.min(1,dt*4);const V=clv(),a=lerp(V.a[1],V.a[0],CL.k);
  for(const id in CL_BM)CL_BM[id].opacity=a*(id.endsWith('-')?.8:1);
  if(PT.on()){if(!CL.ring){CL.ring=new T.Mesh(GEO.ring,new T.MeshBasicMaterial({color:'#ffe9a0',transparent:true,depthWrite:false,side:T.DoubleSide}));CL.ring.renderOrder=1;CL.ring.scale.setScalar(.72);scene.add(CL.ring)}
    CL.ring.visible=!P.dead;CL.ring.position.set(P.x,.07,P.z);CL.ring.material.opacity=.75*(1-CL.k)}};
const _clClr=clearCombat;clearCombat=function(){_clClr();if(CL.ring)CL.ring.visible=false;CL.num.length=0;CL.k=1};

/* ---------- 角色永遠在火焰上面；受擊閃白有間隔；召喚物半透明 ---------- */
const _clMk=makePaint;makePaint=function(id,o){const c=_clMk(id,o);c.m.renderOrder=2;return c};
const _clFlash=flash;
flash=function(c,col,k){if(k>0&&c.pt){const n=G.time;if(n<(c.flA||0)){}else if(n<(c.flB||0))return _clFlash(c,col,0);else{c.flA=n+.1;c.flB=n+.45}}return _clFlash(c,col,k)};
const _clAlly=spawnAlly;spawnAlly=function(...a){const r=_clAlly(...a);if(r&&r.c.pt){r.c.mat.opacity=.62;r.c.m.renderOrder=1.5}return r};

/* ---------- 粒子、光環、爆點：人多時減量 ---------- */
const _clEmit=emit;emit=function(x,y,z,c,n,s,l,o){return _clEmit(x,y,z,c,Math.max(1,Math.round(n*(.3+.7*CL.k)*(clv().fx+.15))),s,l,o)};
const _clPop=pop;pop=function(x,y,z,c,s,d){if(pops.length>=clv().max&&s<3)return;return _clPop(x,y,z,c,s,d)};
const _clRing=ringFx;ringFx=function(x,z,r,c,d,y){if(rings.length>=clv().max+3&&r<3)return;return _clRing(x,z,r,c,d,y)};

/* ---------- 傷害數字：同一隻怪合併成一個 ---------- */
const clN=n=>n>=1e8?(n/1e8).toFixed(1)+'億':n>=1e4?(n/1e4).toFixed(n>=1e6?0:1)+'萬':String(Math.round(n));
const _clHit=hitEnemy;hitEnemy=function(e,b,a,c,o){const old=CL.cur;CL.cur=e;try{return _clHit(e,b,a,c,o)}finally{CL.cur=old}};
const _clFt=floatTxt;
floatTxt=function(x,y,z,txt,col,cls){if(typeof txt==='number'&&CL.cur){const e=CL.cur;let q=e.clQ;if(!q){q=e.clQ={e,v:0,t:0,crit:false,col};CL.num.push(q)}q.v+=txt;if(cls==='crit')q.crit=true;else if(!q.crit)q.col=col;q.x=x;q.y=y;q.z=z;return}
  if(typeof txt==='string'&&/^(收割|粉碎|護盾破碎|閃避)/.test(txt)){const m=CL.tx||(CL.tx={}),n=performance.now();if(n<(m[txt]||0))return;m[txt]=n+(CL.k>.8?150:900)}
  return _clFt(x,y,z,typeof txt==='number'?clN(txt):txt,col,cls)};
const _clUf=updFloats;
updFloats=function(dt){const V=clv();let on=0;for(const f of floats)if(f.on)on++;
  for(let i=CL.num.length-1;i>=0;i--){const q=CL.num[i];q.t+=dt;if(q.t<V.num&&!q.e.dead)continue;CL.num.splice(i,1);q.e.clQ=null;if(on>=V.cap&&!q.e.boss)continue;on++;_clFt(q.x,q.y,q.z,clN(q.v),q.crit?'#ffd04a':q.col,q.crit?'crit':'')}
  _clUf(dt)};

/* ---------- 技能列：最多一排，稀有的優先；點「＋N」看全部 ---------- */
const _clHud=updHud;
updHud=function(){_clHud();const row=$('perkRow');if(!RUN||row.dataset.c===row.dataset.k)return;row.dataset.c=row.dataset.k;const L=[...row.children],M=document.body.classList.contains('dkhud')?10:7;if(L.length<=M+1)return;
  const w=e=>e.classList.contains('curse')?5:e.classList.contains('r-l')?4:e.classList.contains('r-e')?3:e.classList.contains('r-r')?2:1;
  const S=L.map((e,i)=>[e,i]).sort((a,b)=>w(b[0])-w(a[0])||b[1]-a[1]).slice(0,M).map(x=>x[0]);
  row.replaceChildren(...S,h('button',{type:'button',cls:'pk pkMore','aria-label':'看全部技能',on:{pointerdown:e=>{e.stopPropagation();e.preventDefault();openPause()}}},'+'+(L.length-M)))};

/* ---------- 暫停選單：特效強度 ---------- */
(()=>{const q=$('qSeg');if(!q)return;const row=h('div',{cls:'qrow'},h('span',null,'特效'),h('div',{cls:'seg',id:'fxSeg'},...[['lo','精簡'],['mid','標準'],['hi','華麗']].map(([k,t])=>h('button',{type:'button','data-f':k,on:{click:()=>{SAVE.fxl=k;save();sync()}}},t))));
  q.parentNode.after(row);const sync=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.f===((SAVE&&SAVE.fxl)||'mid')));
  const o=openPause;openPause=function(){o();sync()}})();
