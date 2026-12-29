/* 被遺忘者之路 · 無盡雪原：法師、死靈法師、遊俠的派別特效（v1.15.0）
 * 做法和 js/holyfx.js 相同：每個職業一張 3×3 圖，只載入目前職業用的那張，共用 hfF／hfW／hfU 三個批次
 * fxmage 火陣 火爆 火球｜冰陣 冰爆 冰槍｜火柱 冰晶 —；fxnecro 魂陣 魂爆 骷髏彗星｜毒池 毒爆 毒彈｜毒雲 爪痕 魂火柱
 * fxrange 風陣 風爆 光箭｜巨箭 靈鷹 落地箭｜影陣 影斬 影爆；fxblade 是單張的迴旋刃 */
'use strict';
/* ring 腳下法陣、burst 命中與爆炸、gl 光色、rim 圖裡外圈的比例、col 柱狀圖 */
const SF={fire:{ring:0,burst:1,gl:[1,.45,.12],rim:.68,up:6},frost:{ring:3,burst:4,gl:[.35,.7,1],rim:.68,up:7},
  summon:{ring:0,burst:1,gl:[.2,.9,.45],rim:.74,up:8},plague:{ring:3,burst:4,gl:[.62,.8,.12],rim:.74},
  arrow:{ring:0,burst:1,gl:[.2,.85,.8],rim:.7,up:5},shade:{ring:6,burst:8,gl:[.55,.25,1],rim:.7}};
const SF_CLS={fire:'mage',frost:'mage',summon:'necro',plague:'necro',arrow:'ranger',shade:'ranger'};
const sfOn=()=>EB.hfU&&EN.sch&&SF_CLS[EN.sch]===HF_CLS?SF[EN.sch]:null;
function sfRing(i,x,z,r,w,a,g,rim){const s=r*2/(rim||.72);if(g)ebFlat(EB.glowF,x,.05,z,s*.9,s*.9,1,0,[0,0,1,1],g,.45*a);ebFlat(EB.hfF,x,.057,z,s,s,Math.cos(w),Math.sin(w),hfUV(i),null,a)}
/* 命中：每一下都炸開對應的圖 */
const SF_HIT={fbolt:0,ring:0,rain:0,comet:0,ibolt:1.7,lance:2.5,nova:2,spikes:2.1,zero:2.6,shatter:1.3,sbolt:2,min:1.35,golemS:2,hands:2.2,bdrag:2.2,pbolt:0,swarm:1.4,spit:1.2,pandemic:2.6,abolt:1.7,split:1.2,barrage:1.5,volley:1.5,hawkS:2,rainall:1.8,pierceall:3,sblade:1.3,boomer:1.8,fan:1.4,clone:1.2,thousand:2.2,sstep:2},_sfHit=ENX.hit;
ENX.hit=(e,o,cr)=>{const F=!o.dot&&sfOn(),s=F&&SF_HIT[o.s];if(s&&!(e.hfT>EN.t)){e.hfT=EN.t+.14;hfAdd(F.burst,e.x,e.z+.1,s*(cr?1.4:1)*(e.boss?1.4:1),{y:.8,rot:rnd(0,TK),dur:.25,a:.92})}return _sfHit(e,o,cr)};
/* 範圍技：中心爆炸，大範圍的再加一圈法陣；直立的火柱、冰晶、魂火沿外圈冒出 */
const SF_UPN={ring:7,nova:9,comet:8,hands:5,zero:10,corpse:1,rain:1,golemS:3},_sfArea=enArea;
enArea=function(x,z,r,m,o){const F=o&&!o.dot&&sfOn();if(F){hfAdd(F.burst,x,z,r*2.35,{y:.6,rot:rnd(0,TK),dur:.4});if(r>2)hfAdd(F.ring,x,z,r*2/F.rim,{y:.12,dur:.65,rot:rnd(0,TK),a:.8});
    const n=F.up!=null&&F.up!==5&&SF_UPN[o.s]||0;if(n&&!hfLo())for(let i=0;i<n;i++){const a=i/n*TK+rnd(-.15,.15),d=n>2?r*rnd(.62,.85):0,s=(n>2?1.7:2.3)*rnd(.85,1.15);hfAdd(F.up,x+Math.sin(a)*d,z+Math.cos(a)*d,s,{up:1,y:-s*.1,dur:.5+(EN.sch==='frost'?.25:0),g:.35,h:EN.sch==='frost'?1:1.35})}}
  return _sfArea(x,z,r,m,o)};
/* 直線技：冰刺、貫日 */
const _sfLine=enLineHit;enLineHit=function(x,z,a,len,w,m,o){const F=sfOn();if(F&&o&&o.s==='spikes'&&!hfLo())for(let d=1.2;d<len;d+=1.25)hfAdd(7,x+Math.sin(a)*d+rnd(-.2,.2),z+Math.cos(a)*d,rnd(1.5,2.1),{up:1,y:-.15,t:-d*.018,dur:.6,g:.4});
  if(F&&o&&o.s==='bdrag')for(let d=1;d<len;d+=1.6)hfAdd(8,x+Math.sin(a)*d,z+Math.cos(a)*d,1.8,{up:1,y:-.15,t:-d*.02,dur:.45,h:1.2});return _sfLine(x,z,a,len,w,m,o)};
/* 飛行物 */
const SF_BOLT={bf:2,bi:5,bg:2,bp:5};
ENX.bolt=(q,a,uv0)=>{const i=sfOn()&&SF_BOLT[q.k];if(i==null||i===false)return false;const s=q.sz*1.22;ebFlat(EB.glow,q.x,.75,q.z,s*.8,s*.55,q.dx,q.dz,uv0,SF[EN.sch].gl,a*.5);ebFlat(EB.hfU,q.x-q.dx*s*.24,.8,q.z-q.dz*s*.24,s,s,q.dx,q.dz,hfUV(i),q.c||null,a);return true};
/* 繞身火球、隕石也用新的火球圖 */
ENX.fireB=()=>sfOn()&&EN.sch==='fire'?[EB.hfU,hfUV(2),1.15]:[EB.fx2,EFX.bf[1],1];
const _sfItem=ENX.item;ENX.item=(q,a,sh,uv0)=>{if(!sfOn())return _sfItem(q,a,sh,uv0);
  if(q.it===2){const big=q.sz>=5,s=q.sz*(big?1.25:1.5);ebFlat(sh,q.x,.03,q.z,s*.6,s*.2,q.dx,q.dz,uv0,[0,0,0],.5*a);ebFlat(EB.glow,q.x,.75,q.z,s*.9,s*.35,q.dx,q.dz,uv0,[.2,.85,.7],a*.5);ebFlat(EB.hfU,q.x-q.dx*s*.2,.82,q.z-q.dz*s*.2,s,s,q.dx,q.dz,hfUV(big?3:2),null,a);return}
  if(q.it===1&&q.s==='boomer'&&EB.hfS){const w=q.life*q.spin,s=q.sz*1.35;ebFlat(sh,q.x,.03,q.z,s*.7,s*.45,1,0,uv0,[0,0,0],.6*a);ebFlat(EB.glowF,q.x,.07,q.z,s*1.3,s*1.3,1,0,uv0,[.55,.25,1],a*.6);ebFlat(EB.hfS,q.x,.85,q.z,s,s,Math.cos(w),Math.sin(w),[0,0,1,1],null,a);return}
  if(q.it===1)ebFlat(EB.hfU,q.x-q.dx*q.sz*.35,.78,q.z-q.dz*q.sz*.35,q.sz*1.3,q.sz*1.3,q.dx,q.dz,hfUV(7),null,a*.75);
  _sfItem(q,a,sh,uv0)};
/* 地上的區域 */
const _sfZd=Object.assign({},ENX.zd);
ENX.zd.fire=(q,a,uv)=>{if(!sfOn())return false;sfRing(0,q.x,q.z,q.r,q.t*.5,a,[1,.42,.1],.68);for(let i=0;i<7;i++){const u=i*2.4,d=q.r*(.2+.62*((i*37%10)/10)),p=(q.t*1.5+i*.37)%1;ebUp(EB.hfU,q.x+Math.sin(u)*d,-.15,q.z+Math.cos(u)*d,1.25+.3*p,1.5+p*.7,hfUV(6),null,a*Math.sin(p*Math.PI))}};
ENX.zd.ice=(q,a,uv)=>{if(!sfOn())return false;sfRing(3,q.x,q.z,q.r,-q.t*.35,a,[.35,.7,1],.68);for(let i=0;i<7;i++){const u=i/7*TK+.3,g=Math.min(1,Math.max(0,q.t*3-i*.12)),s=(1.3+(i*37%10)/16)*g;ebUp(EB.hfU,q.x+Math.sin(u)*q.r*.84,-s*.1,q.z+Math.cos(u)*q.r*.84,s,s,hfUV(7),null,a)}
  if(q.sh)for(const s of q.sh)ebUp(EB.hfU,s.x,Math.max(0,(1-s.t/.3)*4.5),s.z,1.7,1.7,hfUV(5),null,a,0,-Math.PI/2)};
ENX.zd.cloud=(q,a,uv)=>{if(!sfOn())return _sfZd.cloud(q,a,uv);const r=q.r*2;ebFlat(EB.shadow,q.x,.034,q.z,r*1.1,r*1.1,1,0,uv,[.06,.09,0],a*.8);sfRing(3,q.x,q.z,q.r,q.t*.3,a*.7,[.6,.8,.1],.74);for(let i=0;i<2;i++){const w=q.t*(.7+i*.4)*(i?-1:1)+i*2;ebFlat(EB.hfU,q.x,.35+i*.35,q.z,r*(1.12-i*.2),r*(1.12-i*.2),Math.cos(w),Math.sin(w),hfUV(6),null,a*(.72-i*.2))}};
ENX.zd.pool=(q,a,uv)=>{if(!sfOn())return _sfZd.pool(q,a,uv);ebFlat(EB.shadow,q.x,.034,q.z,q.r*2,q.r*2,1,0,uv,[.07,.1,0],a);sfRing(3,q.x,q.z,q.r,q.t*.6,a*.95,[.55,.75,.1],.74)};
ENX.zd.arrows=(q,a,uv)=>{if(!sfOn())return _sfZd.arrows(q,a,uv);sfRing(0,q.x,q.z,q.r,q.t*.5,a*.9,[.2,.8,.75],.7)};
/* 腳下法陣、奧義光環、靈鷹、骷髏召喚 */
const _sfDraw=ENX.draw;ENX.draw=(sh,lit,uv0)=>{const F=sfOn(),S=EN.S,A=EN.area,hk=EN.hawk;if(F){let n=0;for(const k in S)if(ED.skills[k]&&ED.skills[k].s===EN.sch)n+=S[k];const p=.5+.5*Math.sin(EN.t*3);sfRing(F.ring,P.x,P.z,1.1+Math.min(1,n/18)*.6,EN.t*.6,.7+.12*p,F.gl,F.rim);
    if(EN.ult==='avatar'){sfRing(0,P.x,P.z,2.8*A,EN.t*.8,.85,[1,.4,.1],.68);for(let i=0;i<6;i++){const u=i/6*TK+EN.t*.9,k=(EN.t*1.6+i*.3)%1;ebUp(EB.hfU,P.x+Math.sin(u)*2.1*A,-.15,P.z+Math.cos(u)*2.1*A,1.5,1.7+k*.5,hfUV(6),null,.55+.35*Math.sin(k*Math.PI))}}
    if(EN.ult==='pking')sfRing(3,P.x,P.z,3.3*A,EN.t*.5,.6,[.55,.75,.1],.74);if(EN.ult==='night')sfRing(6,P.x,P.z,5.6*A,EN.t*.15,.4,null,.7);
    if(EN.sch==='arrow'){for(const w of hk){const l=Math.sin(w.a)<0,u=hfUV(4),f=1+.12*Math.sin(EN.t*16+w.ph);ebFlat(sh,w.x,.03,w.z,1,.6,1,0,uv0,[0,0,0],.6);ebUp(EB.glow,w.x,w.y-.6,w.z,2,1.6,uv0,[.2,.85,.75],.4);ebUp(EB.hfU,w.x,w.y-1,w.z,2.5,2.2*f,l?[u[2],u[1],u[0],u[3]]:u,null,1)}EN.hawk=[];for(const q of EN.trap)sfRing(0,q.x,q.z,.85,EN.t,.6,null,.7)}
    for(const m of EN.min)if(m.st==='spawn'&&!m.sfx){m.sfx=1;hfAdd(8,m.x,m.z,2.1,{up:1,y:-.2,dur:.5,g:.3,h:1.2})}
    for(const q of EN.arr)if(!q.sfx&&q.t>.22){q.sfx=1;hfAdd(5,q.x,q.z,1.7,{up:1,y:-.25,dur:.4,g:.1,h:1.15})}
    for(const q of EN.sla)if(q.g&&!q.sfx){q.sfx=1;if(q.R)hfAdd(7,q.x,q.z,q.R*1.7,{y:.9,rot:q.a,dur:.28})}}
  _sfDraw(sh,lit,uv0);EN.hawk=hk};
