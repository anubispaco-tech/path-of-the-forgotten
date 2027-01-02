# 冥影殘跡檢查：深色、淺色、雪地三種地板 → work/trl_*.png；並印出殘跡占總傷害多少（FXL 換特效強度）
import os
ev("()=>{SAVE.lvl=45;SAVE.telOff=true;SAVE.ending=1;SAVE.cbs=0;for(let i=1;i<=13;i++)SAVE.clear['c'+i]=1;SAVE.affSeen=D.AFFIX_SKILL.slice();gainXp=()=>{};hurtP=()=>{};toast=()=>{};SAVE.fxl=%r}"%os.environ.get('FXL','mid'))
ev("()=>{window.__tr=0;window.__all=0;const h0=hitEnemy;hitEnemy=function(e,d,a,c,o){const b=e.hp,r=h0(e,d,a,c,o),l=Math.max(0,b-Math.max(0,e.hp));__all+=l;if(window.__inT)__tr+=l;return r};const u=updPuddles;updPuddles=function(dt){window.__inT=1;u(dt);window.__inT=0}}")
for i,st in enumerate(('c1','c13','c4')):
    ev("s=>{G.paused=false;if(RUN){RUN.ended=true;clearRun();toHub()}startRun(s,{diff:'n'})}",st);pg.wait_for_function("s=>RUN&&RUN.stage.id===s&&RUN.roomN===1&&RUN.state==='fight'",arg=st,timeout=90000);pg.wait_for_timeout(2500)
    ev("""()=>{RUN.perks.trail=2;__tr=__all=0;P.x=-3;P.z=4;for(const e of enemies){e.hp=e.max=4000}let t=0;const d=inputDir;inputDir=()=>{const a=t*1.5;return[Math.cos(a),-Math.sin(a)*.9]};for(let i=0;i<60*6;i++){t+=1/60;RUN.hp=RUN.maxHp;P.dead=false;G.paused=false;G.time+=1/60;step(1/60)}inputDir=d;G.paused=true;$('banner').classList.remove('on')}""")
    pg.wait_for_timeout(120);pg.screenshot(path=f'/home/claude/work/trl_{i}.png');print(st,ev("()=>[puddles.length,Math.round(__tr),Math.round(__all),+(__tr/__all).toFixed(3)]"))
