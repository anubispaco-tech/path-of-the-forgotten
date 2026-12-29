/* 被遺忘者之路 · 一般關卡的打擊回饋（v1.15.0）：把無盡雪原的手感搬過來
 * 爆擊與範圍技打中會彈起、火花更密；爆炸有衝擊波；一次打中越多，停頓與震動越明顯。首領與衝鋒中的怪不受影響 */
'use strict';
const IM={n:0,t:0,sp:0,on:()=>G.mode==='run'&&SAVE.fxl!=='lo'};
const _imHit=hitEnemy;hitEnemy=function(e,base,a,col,o){const was=e&&!e.dead,hp=e&&e.hp,r=_imHit(e,base,a,col,o),src=o&&o.src;if(!was||src==='dot'||hp-e.hp<=0)return r;IM.n++;
  const aoe=src==='aoe'||src==='corpse',big=aoe||hp-e.hp>e.max*.22;
  if(!e.dead&&!e.boss&&big&&!e.d.fly&&e.state!=='charge'&&e.state!=='rise'&&!(e.hopV||e.hopY)){e.hopV=(e.elite?2.8:4.8)*(e.d.scale>1.4?.6:1)}
  if(big&&PT.on()&&IM.on()&&G.time>IM.sp&&PT.fx.length<13){IM.sp=G.time+.07;ptFx('hit',e.x-Math.sin(a||0)*.15,e.z+.2,(e.boss?2.8:1.9)*(e.dead?1.2:1),{y:1.1+(e.d.fly||0)*.4,rot:rnd(-1,1),dur:.2})}return r};
const _imEx=explode;explode=function(x,z,r,dmg,col,kind,skip){const n0=IM.n,q=_imEx(x,z,r,dmg,col,kind,skip),n=IM.n-n0;
  if(n&&G.time>IM.t){IM.t=G.time+.24;if(IM.on()){ringFx(x,z,r*1.35,col||'#ffffff',.28);emit(x,.3,z,col||'#ffffff',Math.min(14,4+n*2),5,.35,{up:2.4,gr:9})}if(n>1){hitStop(Math.min(.07,.02+n*.007));shake=Math.max(shake,Math.min(.36,.08+n*.02+(r>3?.08:0)))}}return q};
/* 彈起：只動畫面高度，不改位置與行動 */
const _imUpd=updEnemies;updEnemies=function(dt){_imUpd(dt);for(const e of enemies){if(!e.hopV&&!e.hopY)continue;if(e.dead){e.hopV=e.hopY=0;continue}e.hopV-=24*dt;e.hopY=(e.hopY||0)+e.hopV*dt;if(e.hopY<=0)e.hopV=e.hopY=0;e.c.root.position.y=e.hopY}};
