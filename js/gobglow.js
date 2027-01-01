/* 被遺忘者之路 · 寶藏怪的金光（v1.54.1）
 * 起因：Yomi 覺得哥布林在怪堆裡不明顯。所有無邊際地區的哥布林與羊魔牧場的金羊共用
 * 腳下金環＋轉動光芒、細光柱、身上閃星，跑過掉金粉；頭上血條。牠快逃走（剩 7 秒）時閃爍 */
'use strict';
{const f=enMob;enMob=function(e,sh,lit,uv0){if(e.id!=='goblin'||e.st==='dead'||e.st==='spawn')return f(e,sh,lit,uv0);
  const lo=SAVE.fxl==='lo',t=EN.t,G=[1,.74,.2],a=e.life<7?.55+.45*Math.sin(t*11):1,p=.5+.5*Math.sin(t*4),x=e.x,z=e.z,H=(PT.cfg.chars[gtOn()?'goldgoat':'goblin']||{h:2}).h*e.sc;
  ebFlat(sh,x,.02,z,6.4,5.4,1,0,uv0,[.16,.07,0],.85);ebUp(EB.shadow,x,-.9,z-.14,H*1.9,H*1.9,uv0,[.16,.07,0],.5);   // 雪地太亮，先壓暗金光才顯得出來
  ebFlat(EB.glowF,x,.04,z,4.6+p*.5,4.6+p*.5,1,0,uv0,G,.8*a);
  ebUp(EB.glow,x,-.5,z-.1,H*1.75,H*1.75,uv0,G,(.62+p*.2)*a);ebUp(EB.glow,x,0,z-.12,1.0,9,uv0,[1,.8,.32],.6*a);ebUp(EB.glow,x,0,z-.11,.4,9,uv0,[1,.95,.7],.55*a);
  if(!lo)for(let i=0;i<6;i++){const w=t*1.3+i*TAU/6,r=1.5+.15*Math.sin(t*3+i);ebFlat(EB.glowF,x+Math.cos(w)*r,.05,z+Math.sin(w)*r,1.7,.34,Math.cos(w),Math.sin(w),uv0,[1,.86,.4],.9*a)}
  const b0=e.burnT,s0=e.slowT;e.burnT=e.slowT=0;try{f(e,sh,[1.22,1.14,.86],uv0)}finally{e.burnT=b0;e.slowT=s0}   // 不被燃燒、緩速染色，永遠是金色
  if(!lo)for(let i=0;i<5;i++){const k=(t*.9+i*.37)%1,w=i*2.4+Math.floor(t*.9+i*.37)*1.7,s=Math.sin(k*Math.PI),X=x+Math.sin(w)*H*.34,Y=H*(.25+.6*((i*.31+Math.floor(t*.9+i*.37)*.43)%1));ebUp(EB.glow,X,Y-.32*s,z+.12,.1+.07*s,.66*s,uv0,[1,.97,.75],1);ebUp(EB.glow,X,Y-.06,z+.12,.62*s,.12,uv0,[1,.97,.75],1)}
  if(gtOn()){const k=Math.max(0,e.hp/e.max),w=1.7,x0=x-w/2;ebUp(EB.shadow,x,H+.25,z,w+.7,.5,[.3,.3,.7,.7],[0,0,0],1);ebUp(EB.glow,x0+w*k/2,H+.38,z+.05,w*k,.22,[.45,.45,.55,.55],[1,.66,.2],1)}}}
{const f=enStep;enStep=function(dt){f(dt);const g=EN&&EN.gob;if(!g||g.st==='dead'||g.st==='spawn'||window.__noRender)return;if((g.gd=(g.gd||0)-dt)<=0){g.gd=.11;emit(g.x+rnd(-.3,.3),.5,g.z,Math.random()<.5?'#ffd04a':'#fff0b0',1,1.6,.8,{up:2.6,gr:7})}};__en.step=enStep}
/* 哥布林放大，怪堆裡看得到頭（金羊本來就大隻） */
{const f=enGoblin;enGoblin=function(){f();const g=EN.gob;if(g&&!gtOn()){g.sc=1.5;g.r=.62}}}
