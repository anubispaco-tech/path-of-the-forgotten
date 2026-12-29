/* 被遺忘者之路 · Blender 算圖的技能特效（v1.12.0）
 * 圖：assets/paint/bx_*.webp（每格 320，一列 6 格；bx_c 是 12 格 × 3 款水晶），由 tools/blender/ 產生
 * 用到才載入：主動技看 RUN.acts，黑洞與水晶只有賽勒斯用。還沒載完、或特效設「精簡」時，自動用原本的手繪特效 */
'use strict';
/* w 圖面對應的寬度（世界單位）、n 格數、y 圖中心高度、ro 圖層（1.2 在角色腳下） */
const BX={K:{m:{w:7.4,n:20,y:1.15,ro:898},i:{w:9.4,n:20,y:.2,ro:1.2},h:{w:6.2,n:22,y:1,ro:1.3},v:{w:9.4,n:16,y:.55,ro:1.2}},list:[],cr:[],D:.85};
const bxOn=k=>PT.on()&&SAVE.fxl!=='lo'&&!!PT.tex['bx_'+k];
const bxUV=(k,f)=>{const n=6,r=Math.ceil(BX.K[k].n/n),a=f%n/n,v=1-(Math.floor(f/n)+1)/r,e=.0015;return[a+e,v+e,a+1/n-e,v+1/r-e]};
function bxGeo(k,f){const K=BX.K[k];K.g=K.g||[];if(K.g[f])return K.g[f];const g=new T.PlaneGeometry(K.w,K.w),u=g.attributes.uv,[a,b,c,d]=bxUV(k,f);u.setXY(0,a,d);u.setXY(1,c,d);u.setXY(2,a,b);u.setXY(3,c,b);return K.g[f]=g}
function bxAdd(k,x,z,dur,o){if(!bxOn(k))return null;o=o||{};const K=BX.K[k],s=o.s||1,m=new T.Mesh(bxGeo(k,0),new T.MeshBasicMaterial({map:PT.tex['bx_'+k],transparent:true,depthTest:false,depthWrite:false,fog:false}));
  m.position.set(x,K.y*s,z);m.scale.setScalar(s);m.quaternion.copy(camera.quaternion);m.renderOrder=K.ro;scene.add(m);const q={m,k,t:0,dur,src:o.src};BX.list.push(q);return q}
const bxOff=q=>{scene.remove(q.m);q.m.material.dispose()};
/* 星座水晶：沿連線與星點破土，一次爆發合併成一個網格 */
function bxCrystals(L,S){if(!bxOn('c'))return;const Q=[];let n=0;const add=(x,z,s,d)=>Q.push({x,z,s:n%2?s:-s,v:n%3,d,f:-1,n:n++});
  for(const[p,q]of L){const l=Math.hypot(q[0]-p[0],q[1]-p[1]),c=Math.max(2,Math.round(l/1.08));for(let i=1;i<c;i++){const k=i/c;add(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,.86+.2*((n*7)%5)/5,.02+k*.12)}}
  for(const s of S)add(s[0],s[1],1.4,0);Q.sort((a,b)=>a.z-b.z);
  const N=Q.length,pos=new Float32Array(N*12),uv=new Float32Array(N*8),ix=[],ct=Math.cos(camPitch-.1),st=Math.sin(camPitch-.1);
  Q.forEach((q,i)=>{const w=1.3*q.s,s=Math.abs(q.s),h1=2.95*(1-.17)*s,h0=-2.95*.17*s;[[-w,h1],[w,h1],[-w,h0],[w,h0]].forEach(([a,b],j)=>{pos[i*12+j*3]=q.x+a;pos[i*12+j*3+1]=b*ct;pos[i*12+j*3+2]=q.z-b*st});ix.push(i*4,i*4+2,i*4+1,i*4+2,i*4+3,i*4+1)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({map:PT.tex.bx_c,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,alphaTest:.02}));m.frustumCulled=false;m.renderOrder=1.9;scene.add(m);BX.cr.push({m,Q,uv,t:0})}
function bxCrStep(c){let live=false;c.Q.forEach((q,i)=>{const f=Math.floor((c.t-q.d)/BX.D*12);if(f<12)live=true;if(f===q.f)return;q.f=f;const on=f>=0&&f<12,a=on?f/12:0,b=on?(f+1)/12:0,v1=on?1-q.v/3:0,v0=on?1-(q.v+1)/3:0;c.uv.set([a,v1,b,v1,a,v0,b,v0],i*8)});c.m.geometry.attributes.uv.needsUpdate=true;return live}
let bxT=0;
const _bxUpd=updPfx;updPfx=function(dt){_bxUpd(dt);if((bxT-=dt)<0){bxT=1;if(G.mode==='run')bxNeed()}for(let i=BX.list.length-1;i>=0;i--){const q=BX.list[i],n=BX.K[q.k].n;q.t+=dt;const f=Math.floor(q.t/q.dur*n);if(f>=n||q.src&&q.src.dead){bxOff(q);BX.list.splice(i,1)}else q.m.geometry=bxGeo(q.k,f)}
  for(let i=BX.cr.length-1;i>=0;i--){const c=BX.cr[i];c.t+=dt;if(!bxCrStep(c)){scene.remove(c.m);c.m.geometry.dispose();c.m.material.dispose();BX.cr.splice(i,1)}}};
const _bxClr=clearPfx;clearPfx=function(){_bxClr();BX.list.forEach(bxOff);BX.list.length=0;for(const c of BX.cr){scene.remove(c.m);c.m.geometry.dispose();c.m.material.dispose()}BX.cr.length=0};
const _bxSB=starBurst;starBurst=function(L,S){_bxSB(L,S);bxCrystals(L,S)};
/* 載入與釋放 */
const BX_ACT={meteor:'m',blizzard:'i',march:'h'};
function bxNeed(){if(!PT.on()||!RUN||SAVE.fxl==='lo')return;const k=new Set((RUN.acts||[]).map(a=>a&&BX_ACT[a.id]).filter(Boolean));if(RUN.stage&&RUN.stage.theme==='sky'||enemies.some(e=>e.c&&e.c.id==='stardragon')){k.add('v');k.add('c')}for(const n of k)ptLoad('bx_'+n)}
const _bxRoom=enterRoom;enterRoom=function(...a){const r=_bxRoom(...a);bxNeed();return r};
const _bxHub=toHub;toHub=function(...a){for(const n of'mihvc')if(PT.tex['bx_'+n])PT.tex['bx_'+n].dispose();return _bxHub(...a)};
