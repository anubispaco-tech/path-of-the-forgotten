import os,json
ev("()=>{sfx=()=>{};SAVE.en={wave:20,win:1};window.__noRender=1}")
JS="""async([cls,sch])=>{const zz=t=>new Promise(r=>setTimeout(r,t)),L=[];const N0=window.alert;tkStart(cls);const up=async s=>{for(let i=0;i<900;i++){if(EN&&EN.tk&&EN.tk.s===s&&EN.state==='fight'&&$('enHud')&&EN.wt!=null&&EN.tk.w>0)return 1;await zz(50)}return 0};
for(let s=0;s<4;s++){if(!await up(s)){L.push('no scene '+s);break}const bot=enBot({lag:.14,dash:.45,melee:['guard','shade'].includes(sch)});const h0=[];let lw=-1,n=0;
 while(EN.state==='fight'&&n<30*900){if(EN.tk.w!==lw){lw=EN.tk.w;h0.push(Math.round(EN.hp/EN.max*100))}if(G.paused){if(!enPickCard(!EN.sch?sch:null)){await zz(20)}n++;continue}bot();G.time+=1/30;enStep(1/30);n++;if(n%1200===0)await zz(0)}joy.x=joy.y=0;
 L.push({s,st:EN.state,w:EN.tk.w,t:Math.round(EN.t),lv:EN.lvl,sch:EN.sch,hp:h0.join(' '),max:EN.max,atk:Math.round(EN.atk),g:Object.values(EN.gear).map(g=>g.r).join(''),by:EN.by,rev:EN.tk.rev,em:EN.tk.em,aw:EN.aw});
 if(EN.state==='win'){for(let i=0;i<200&&EN&&EN.state!=='end';i++)await zz(30)}if(s===3||EN.hp<=0){await zz(1800);L.push($('enCh').textContent.slice(0,90));break}
 const tk0=EN.tk;for(let i=0;i<200;i++){await zz(60);if(EN&&EN.tk===tk0&&!$('enCh').hidden&&enPickCard(null))await zz(450);if(EN&&EN.tk&&EN.tk.s===s+1)break}}
 if(EN)enClean();await zz(100);return L}"""
for k in os.environ['L'].split(','):
    cls={'fire':'mage','frost':'mage','holy':'paladin','guard':'paladin','summon':'necro','plague':'necro','arrow':'ranger','shade':'ranger'}[k]
    n={'fire':'火焰派','frost':'寒冰派','holy':'審判派','guard':'守護派','summon':'召喚派','plague':'瘟疫派','arrow':'箭雨派','shade':'影刃派'}[k]
    try:
        for r in ev("([c,n,k])=>("+JS+")([c,n,k])",[cls,n,k]) if False else ev(JS,[cls,n]):print(k,json.dumps(r,ensure_ascii=False),flush=True)
    except Exception as x:print(k,'EXC',str(x)[:500],flush=True)
