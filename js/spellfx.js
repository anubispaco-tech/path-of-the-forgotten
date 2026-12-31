/* 被遺忘者之路 · 小怪法術特效（v1.46.0）
 * 起因：Yomi 說的「秘法特效」是指小怪的法術類，v1.43.1 只重畫了秘法光束；這裡補上其他法術詞條與會施法的小怪
 * 圖集 fxspell.webp（tools/build_spellfx.py）：左半四列＝冰刺、熔岩、落雷、魂火；右上九個俯視法陣；八種法球
 * 只負責畫面，傷害、範圍、時間不變；特效「精簡」時省略腳下法陣 */
'use strict';
const SPL={g:{},m:{},Q:[]},spOn=()=>PT.on()&&!!PT.tex.fxspell;
const SP_C={skull:0,holy:1,frost:2,bone:3,vortex:4,lava:5,scream:6,blood:7,horn:8},SP_B={shadow:0,holy:1,frost:2,poison:3,fire:4,scarab:5,ghost:6,volt:7},SP_Y=[.13,.15,.1,.15];
function spGeo(id,x,y,w,h,mode){if(SPL.g[id])return SPL.g[id];const g=new T.PlaneGeometry(1,1);if(mode)g.rotateX(-Math.PI/2);else g.translate(0,.5,0);const u=g.attributes.uv,a=x/2048,b=(x+w)/2048,t=1-y/1024,d=1-(y+h)/1024;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return SPL.g[id]=g}
const spCell=(r,c)=>spGeo('u'+r+c,c*256+2,r*256+2,252,252,0),spCirc=k=>{const i=SP_C[k];return spGeo('c'+k,1024+(i%3)*256+2,Math.floor(i/3)*256+2,252,252,1)},spOrb=k=>{const i=SP_B[k];return i<6?spGeo('b'+k,1794,i*128+2,252,124,1):spGeo('b'+k,1026+(i-6)*256,770,252,124,1)};
const spMat=(col,own)=>{const mk=()=>new T.MeshBasicMaterial({map:PT.tex.fxspell,color:col||'#fff',transparent:true,depthWrite:false,fog:false,side:T.DoubleSide});return own?mk():SPL.m.w||(SPL.m.w=mk())};
const spAdd=q=>{if(SPL.Q.length>30)spDrop(SPL.Q.shift());scene.add(q.m);q.t=0;SPL.Q.push(q);spStep(q,0);return q};
const spDrop=q=>{scene.remove(q.m);q.m.material.dispose()};
/* 直立爆發：row 0 冰刺、1 熔岩、2 落雷、3 魂火 */
function spUp(row,x,z,size,o){if(!spOn())return null;o=o||{};const m=new T.Mesh(o.cell?o.cell(0):spCell(row,o.f0||0),o.mat||spMat(o.tint,true));m.renderOrder=3;return spAdd({up:1,row,x,z,size,o,m,dur:o.dur||.55})}
/* 貼地法陣：w 轉速、s0→1 展開、at 跟著誰、stop() 回傳真就收掉 */
function spFlat(k,x,z,size,o){if(!spOn())return null;o=o||{};const m=new T.Mesh(o.geo||spCirc(k),o.mat||spMat(o.tint,true));m.renderOrder=o.ro==null?.8:o.ro;m.rotation.y=Math.random()*TAU;return spAdd({k,x,z,size,o,m,dur:o.dur||.6})}
function spStep(q,dt){const o=q.o,k=Math.min(1,q.t/q.dur),x=o.at?o.at.x:q.x,z=o.at?o.at.z:q.z;
  if(q.up){const n=o.fr?o.fr(k):k<.13?0:k<.3?1:k<.7?2:3,s=q.size*(o.sc?o.sc(k):1);if(n!==q.n){q.n=n;q.m.geometry=o.cell?o.cell(n):spCell(q.row,n)}q.m.position.set(x,.03,z+(o.by||SP_Y[q.row]||0)*s*1.45);q.m.scale.set(s,s*upK,1);q.m.material.opacity=k>.75?(1-k)/.25:1}
  else{const e=1-Math.pow(1-Math.min(1,k/(o.grow||.35)),3),s=q.size*((o.s0==null?.4:o.s0)+(1-(o.s0==null?.4:o.s0))*e);q.m.position.set(x,o.y||.07,z);q.m.scale.set(s,1,s);q.m.rotation.y+=dt*(o.w==null?1.6:o.w);q.m.material.opacity=(o.al||.95)*Math.min(1,q.t*9)*(k>.68?(1-k)/.32:1)}}
function spUpd(dt){for(let i=SPL.Q.length-1;i>=0;i--){const q=SPL.Q[i],o=q.o;q.t+=dt;if(q.t>=q.dur||o.at&&(o.at.dead||o.stop&&o.stop())){spDrop(q);SPL.Q.splice(i,1)}else spStep(q,dt)}}
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on())L.push('paint:fxspell');return L}}
{const f=updPfx;updPfx=function(dt){f(dt);if(SPL.Q.length)spUpd(dt)}}
{const f=clearCombat;clearCombat=function(){for(const q of SPL.Q)spDrop(q);SPL.Q.length=0;f()}}

/* ================= 會施法的小怪 ================= */
/* 怪：[法球, 法陣, 法陣顏色, 法球長度] */
const SP_K={necro:['shadow','skull','#c06bff',2.5],ghost:['shadow','skull','#b088ff',2.2],priest:['holy','holy','#ffe08a',2.4],frostghost:['frost','frost','#9fe0ff',2.3],hexer:['poison','bone','#c8ff5a',2.3],gshaman:['fire','bone','#ffa05a',2.4],
  sandpriest:['scarab','holy','#ffd06a',2.1],astromancer:[null,'frost','#a8c8ff'],banshee:['ghost','skull','#9dffc8',2.3],courtnec:['ghost','skull','#7dffa8',2.2]};
function spBolt(b,k,len){if(!b||!spOn())return;for(const c of b.m.children)c.visible=false;const m=new T.Mesh(spOrb(k),spMat());m.scale.set(len,1,len*.62);b.m.add(m);b.pm=m;m.renderOrder=4;const a=Math.atan2(-b.vz,b.vx);m.rotation.y=a;m.position.set(-Math.cos(a)*len*.33,0,Math.sin(a)*len*.33)}   // 圖的頭在右邊，往後挪讓判定點落在頭上
{const f=aiCaster;aiCaster=function(e,dt,slow,dist,dx,dz,face){const s0=e.state,n0=ebolts.length,K=SP_K[e.key];f(e,dt,slow,dist,dx,dz,face);if(!K||!spOn())return;
    if(s0==='act'&&e.state==='cast'&&!sxLo())spFlat(K[1],e.x,e.z,(e.elite?3.5:2.6),{at:e,tint:K[2],dur:.72,w:2.6,s0:.3,stop:()=>e.stunT>0});
    if(s0==='cast'&&e.state==='act'&&K[0]){for(let i=n0;i<ebolts.length;i++)spBolt(ebolts[i],K[0],K[3]);emit(e.x+Math.sin(face)*.6,1.1,e.z+Math.cos(face)*.6,K[2],6,2,.35)}}}
/* 女妖尖嘯、死靈師復燃 */
{const f=tele;tele=function(kind,x,z,o,dur,fn){if(kind==='circle'&&o&&o.col==='#a8ffd0'&&spOn()){const g=fn;fn=()=>{const n=RUN&&enemies.some(e=>!e.dead&&e.d.scream&&Math.hypot(e.x-x,e.z-z)<3);if(n)for(let i=0;i<(sxLo()?1:2);i++)later(i*.12,()=>spFlat('scream',x,z,o.r*2.25,{dur:.5,s0:.15,w:.8,grow:.6,ro:1.4,y:.5,al:i?.6:1}));g&&g()}}return f(kind,x,z,o,dur,fn)}}
{const f=spawnEnemy;spawnEnemy=function(k,x,z,o){const e=f(k,x,z,o);if(e&&o&&o.summoned&&k==='bonehound'&&spOn())spUp(3,e.x,e.z,3,{dur:.95});return e}}

/* ================= 法術詞條 ================= */
/* 熔火：走過留下岩漿池 */
{const f=AF_ACT.molten;AF_ACT.molten=function(e){const n=puddles.length,r=f(e),p=puddles[n];if(p&&spOn()){p.g.visible=false;spFlat('lava',p.x,p.z,p.r*2.35,{dur:p.dur,s0:.25,grow:.12,w:0,ro:-1,al:1})}return r}}
/* 磁吸：腳下漩渦，一道紫色能量拉住主角 */
const SP_BP=SX_BF.replace('vec3(.25,.95,.6),vec3(.9,1.,.92)','vec3(.55,.22,1.),vec3(.95,.82,1.)').replace('vec3(.85,1.,.9)','vec3(.9,.75,1.)');
let spPl=[];
{const f=AF_ACT.magnet;AF_ACT.magnet=function(e){const p0=e.pull||0,r=f(e);if(e.pull>0&&e.pull>p0&&spOn()){spFlat('vortex',e.x,e.z,4.2,{at:e,dur:.8,w:-9,s0:.3});spFlat('vortex',P.x,P.z,2.6,{at:P,dur:.6,w:-9,s0:1.4,ro:.9});const m=new T.Mesh(GEO.lineFill,sxShade(SP_BP,{uL:{value:1}}));m.renderOrder=3;scene.add(m);spPl.push({e,m,t:0})}return r}}
/* 號令：金色戰環往外擴，被鼓舞的同伴腳下亮一下 */
{const f=AF_ACT.horn;AF_ACT.horn=function(e){const r=f(e);if(spOn()&&enemies.some(o=>o!==e&&o.hornT>2.5)){spFlat('horn',e.x,e.z,11,{dur:.7,s0:.12,grow:.75,w:.5,al:.5});let n=0;for(const o of enemies)if(o!==e&&o.hornT>2.5&&n++<6)spFlat('horn',o.x,o.z,2,{at:o,dur:1.1,w:2,tint:'#ffe08a',al:.8})}return r}}
const spPull=dt=>{for(let i=spPl.length-1;i>=0;i--){const l=spPl[i],u=l.m.material.uniforms;l.t+=dt;if(l.t>.6||l.e.dead||P.dead){scene.remove(l.m);l.m.material.dispose();spPl.splice(i,1);continue}const dx=P.x-l.e.x,dz=P.z-l.e.z,L=Math.hypot(dx,dz)||.1;l.m.position.set(l.e.x,1,l.e.z);l.m.rotation.y=Math.atan2(dx,dz)+Math.PI;l.m.scale.set(1.1,1,L);u.uL.value=L;u.uT.value-=dt*2;u.uA.value=Math.min(1,l.t*9,(.6-l.t)*7)}};
{const f=updPfx;updPfx=function(dt){f(dt);if(spPl.length)spPull(dt)}}
{const f=clearCombat;clearCombat=function(){for(const l of spPl){scene.remove(l.m);l.m.material.dispose()}spPl=[];f()}}
/* 雷擊：頭上一道落雷，射出的是球狀閃電 */
{const f=hitEnemy;hitEnemy=function(e,b,a,c,o){const t=e&&e.stT,n=ebolts.length;f(e,b,a,c,o);if(e&&e.stT!==t&&spOn()&&e.aff&&e.aff.includes('storm')){for(let i=n;i<ebolts.length;i++)spBolt(ebolts[i],'volt',2);spUp(2,e.x,e.z,4,{dur:.42,at:e});lightFlash(e.x,e.z,'#9fb0ff',2)}}}
/* 嗜血：血印與被吸走的血 */
{const f=hurtP;hurtP=function(d,s,dot){const h0=s&&s.hp;f(d,s,dot);if(s&&s.aff&&!s.dead&&s.hp>h0&&s.aff.includes('vampire')&&spOn()){spFlat('blood',s.x,s.z,3.6,{at:s,dur:.8,w:-3});for(let i=1;i<8;i++){const k=i/8;later(i*.035,()=>emit(lerp(P.x,s.x,k),1,lerp(P.z,s.z,k),'#ff3a4a',2,.5,.4))}}}}
/* 熔火死亡爆炸、冰爆：原本呼叫 ptFx 的地方改叫這兩個 */
const spLava=(x,z)=>spUp(1,x,z,4.6,{dur:.65}),spIce=(x,z)=>spUp(0,x,z,3.7,{dur:.75});
