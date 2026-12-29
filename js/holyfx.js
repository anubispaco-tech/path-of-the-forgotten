/* 被遺忘者之路 · 無盡雪原：聖騎士的聖光特效（v1.14.0）
 * 圖：assets/paint/fxholy.webp，3×3：法陣、光爆、劍氣／聖劍、聖錘、光柱／羽翼、治療光旋、爆發。由 tools/build_en.py 產生 */
'use strict';
const hfUV=i=>{const c=i%3,r=i/3|0,e=.004;return[c/3+e,1-(r+1)/3+e,(c+1)/3-e,1-r/3-e]};
const HF_RIM=.8;   // 法陣外圈佔圖面的比例，讓畫出來的圈等於真正的範圍
const hfLo=()=>SAVE.fxl==='lo';
/* 短效圖：flat 貼地、up 直立（y 是底部） */
function hfAdd(i,x,z,s,o){if(!EB.hfU)return;const L=EN.hf||(EN.hf=[]);if(L.length>(hfLo()?14:44))return;L.push(Object.assign({i,x,z,s,t:0,dur:.35,y:.1,a:1,g:.5,rot:0},o))}
function hfRing(x,z,r,w,a,c){const s=r*2/HF_RIM;ebFlat(EB.glowF,x,.05,z,s*.95,s*.95,1,0,[0,0,1,1],[1,.62,.18],.5*a);ebFlat(EB.hfF,x,.058,z,s,s,Math.cos(w),Math.sin(w),hfUV(0),c||null,a)}
/* 每個職業一張特效圖，進場時才載入 */
const HF_TEX={paladin:'fxholy',mage:'fxmage',necro:'fxnecro',ranger:'fxrange'};let HF_CLS='';
const _hfScene=ENX.scene;ENX.scene=()=>{_hfScene();const t=PT.tex[HF_TEX[EN.cls]]||PT.tex.fxholy;if(!t)return;ebNew('hfF',t,'mix',70,-.8);ebNew('hfW',t,'mix',4,-.1);ebNew('hfU',t,'mix',150,4.2);if(EN.cls==='ranger'&&PT.tex.fxblade)ebNew('hfS',PT.tex.fxblade,'mix',24,4.3);for(const k of['hfF','hfW','hfU','hfS'])if(EB[k])EB[k].m.depthWrite=false;EB.hfU.m.depthTest=false;HF_CLS=PT.tex[HF_TEX[EN.cls]]?EN.cls:'paladin'};
const hfHoly=()=>HF_CLS==='paladin'&&(EN.sch==='holy'||EN.sch==='guard');
/* 光柱：天譴、印記爆發 */
const _hfDraw=ENX.draw;ENX.draw=(sh,lit,uv0)=>{const dt=G.paused?0:Math.min(.05,EN.dt||.016),S=EN.S;
  if(hfHoly()){let n=0;for(const k in S)if(ED.skills[k]&&ED.skills[k].s===EN.sch)n+=S[k];const R=1.35+Math.min(1,n/18)*.75,p=.5+.5*Math.sin(EN.t*3);   // 腳下聖光：技能越多越大越亮
    ebFlat(EB.hfF,P.x,.045,P.z,R*2.9,R*2.9,Math.cos(-EN.t*.25),Math.sin(-EN.t*.25),hfUV(1),null,.34+.14*p);hfRing(P.x,P.z,R,EN.t*.6,.85)}
  for(let i=EN.pil.length-1;i>=0;i--){const q=EN.pil[i];q.t+=dt;const k=q.t/.5;if(k>=1){EN.pil.splice(i,1);continue}const a=k<.12?k*8:Math.min(1,(1-k)*1.7),w=q.s*(1.15+.2*k);hfRing(q.x,q.z,q.s*.42,q.t*3,a*.8);ebUp(EB.glow,q.x,-.2,q.z,q.s*.5,10,uv0,[1,.8,.4],a*.8);ebUp(EB.hfU,q.x,-w*.12,q.z+.1,w,w*1.7,hfUV(5),null,a)}
  _hfDraw(sh,lit,uv0);
  if(EN.hf)for(let i=EN.hf.length-1;i>=0;i--){const q=EN.hf[i];q.t+=dt;const k=q.t/q.dur;if(k>=1){EN.hf.splice(i,1);continue}if(k<0)continue;const s=q.s*(1-q.g+q.g*(1-(1-k)*(1-k)))*1,a=q.a*(k<.15?k/.15:(1-k)/.85),x=q.me?P.x:q.x,z=q.me?P.z:q.z;
    if(q.gr)ebUp(EB.glow,x,-.5,z+.1,2.6,3.4,uv0,[.2,1,.35],a*.6);if(q.up)ebUp(EB.hfU,x,q.y+(q.v||0)*k,z,s,s*(q.h||1),hfUV(q.i),q.c||null,a);else ebFlat(EB.hfU,x,q.y,z,s,s,Math.cos(q.rot),Math.sin(q.rot),hfUV(q.i),q.c||null,a)}};
/* 飛行物：聖光彈、旋風聖錘、聖光斬 */
const _hfItem=ENX.item;ENX.item=(q,a,sh,uv0)=>{
  if(q.it==='sl'){const s=q.sz*1.25;ebFlat(EB.glowF,q.x,.1,q.z,s*1.1,s*1.1,1,0,uv0,[1,.7,.25],a*.6);ebFlat(EB.hfU,q.x-q.dx*s*.42,.55,q.z-q.dz*s*.42,s*.75,s*.75,q.dx,q.dz,hfUV(2),null,a*.45);ebFlat(EB.hfU,q.x-q.dx*s*.2,.7,q.z-q.dz*s*.2,s,s,q.dx,q.dz,hfUV(2),null,a);return}
  if(q.it===0){const w=q.life*q.spin,s=q.sz*1.55;ebFlat(sh,q.x,.03,q.z,s*.6,s*.4,1,0,uv0,[0,0,0],.6*a);ebFlat(EB.glowF,q.x,.07,q.z,s*1.3,s*1.3,1,0,uv0,[1,.7,.25],a*.7);ebFlat(EB.hfU,q.x,.85,q.z,s,s,Math.cos(w),Math.sin(w),hfUV(4),null,a);return}
  _hfItem(q,a,sh,uv0)};
/* 命中：聖光彈與大招炸開聖光 */
const HF_HIT={hbolt:1.7,hwave:2.3,hammer:2,gslash:2,charge:2.8,spin:1.5},_hfHit=ENX.hit;
ENX.hit=(e,o,cr)=>{const s=HF_HIT[o.s];if(s&&hfHoly()&&!(e.hfT>EN.t)){e.hfT=EN.t+.12;hfAdd(8,e.x,e.z+.1,s*(cr?1.45:1)*(e.boss?1.4:1),{y:.8,rot:rnd(0,TK),dur:.26})}return _hfHit(e,o,cr)};
const HF_AR={smite:[1,2.2],brand:[1.35,2.4],judge:[1.5,2.6],quake:[1.4,2.5],aegis:[1.3,2.4],bulwark:[1.2,2.4],thornA:[0,0]},_hfArea=enArea;
enArea=function(x,z,r,m,o){const H=o&&!o.dot&&HF_AR[o.s];if(H&&H[0]&&hfHoly()){hfAdd(8,x,z,r*H[1],{y:.6,rot:rnd(0,TK),dur:.42});if(r>2.4)hfAdd(1,x,z,r*2.7,{y:.12,dur:.7,rot:rnd(0,TK),a:.85})}return _hfArea(x,z,r,m,o)};
/* 奉獻：範圍圈＝真正的範圍；站在裡面回血時身上有光旋與數字 */
ENX.zd.holy=(q,a,uv)=>{const p=.5+.5*Math.sin(q.t*5),s=q.r*2;hfRing(q.x,q.z,q.r,q.t*.35,a);ebFlat(EB.hfF,q.x,.052,q.z,s*1.05,s*1.05,Math.cos(-q.t*.3),Math.sin(-q.t*.3),hfUV(1),null,a*(.3+.2*p));
  if(!hfLo())for(let i=0;i<6;i++){const u=i/6*TK+q.t*.35,k=(q.t*.8+i*.37)%1;ebUp(EB.glow,q.x+Math.sin(u)*q.r*.93,0,q.z+Math.cos(u)*q.r*.93,.42,1.2+k*1.5,uv,[1,.78,.32],a*Math.sin(k*Math.PI)*.75)}};
ENX.zones.holy=(q,dt)=>{const in_=Math.hypot(P.x-q.x,P.z-q.z)<q.r;if(enZoneHit(q,dt,.4,{dot:1})&&in_){const v=EN.max*.004*(1+enL('cons')*.25),b=EN.hp;EN.hp=Math.min(EN.max,EN.hp+v);EN.hlS=(EN.hlS||0)+EN.hp-b;
    if(EN.t>(EN.hlT||0)){EN.hlT=EN.t+.8;hfAdd(7,P.x,P.z,3.5,{me:1,up:1,y:-.45,v:.35,dur:1,g:.25,c:[.35,1.25,.5],h:1.1,gr:1});for(let i=0;i<6;i++)emit(P.x+rnd(-.6,.6),.3,P.z+rnd(-.2,.3),'#a8ff9a',1,.4,.8,{up:2.6});if(EN.hlS>=1){floatTxt(P.x+.6,2.6,P.z,'+'+Math.round(EN.hlS),'#8dff7a','big');EN.hlS=0}}}
  if(Math.random()<dt*14){const a=rnd(0,TK),d=Math.sqrt(Math.random())*q.r;emit(q.x+Math.sin(a)*d,.1,q.z+Math.cos(a)*d,'#ffe08a',1,.4,.9,{up:2.2})}};
/* 擴散、範圍類效果：已經放在地上的區域也跟著變大 */
const _hfZones=enZones;enZones=function(dt){for(const q of EN.zones){if(!q.r0)q.r0=q.r/EN.area;q.r=q.r0*EN.area}_hfZones(dt)};
