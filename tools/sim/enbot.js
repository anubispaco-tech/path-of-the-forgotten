/* 無邊際模式的自動玩家：看預警、彈道、怪群走位，會衝刺；選技能隨機但偏好派別 */
window.enBot=function(o){o=o||{};let tx=0;return function(){const E=__en.EN;if(!E||E.state!=='fight')return;
  const tb=E.t;let best=-1e9,bx=0,bz=0;const D=[[0,0]];for(let i=0;i<12;i++)D.push([Math.sin(i/12*6.283),Math.cos(i/12*6.283)]);
  if(!o.noUlt&&E.sch&&!(E.dp>0)&&E.hp<E.max*.35&&__en.ult)__en.ult();const near=E.drops.filter(d=>d.k!=='xp'||Math.hypot(d.x-P.x,d.z-P.z)<8),ch=near.find(d=>d.k==='chest')||(E.hp<E.max*.6&&near.find(d=>d.k==='heart'));
  const inT=(x,z,t,pad)=>{const g=t.g.position;if(t.kind==='circle')return Math.hypot(x-g.x,z-g.z)<t.o.r+pad;const s=Math.sin(t.o.a),c=Math.cos(t.o.a),dx=x-g.x,dz=z-g.z,al=dx*s+dz*c;return al>-.5&&al<t.o.len+.5&&Math.abs(dx*c-dz*s)<t.o.w/2+pad};
  for(const[dx,dz]of D){let s=0;for(const k of[.18,.42,.75]){const x=P.x+dx*E.spd*k,z=P.z+dz*E.spd*k;
      for(const e of E.en){if(e.st==='dead')continue;const ex=e.x+(P.x-e.x)*.12*k,ez=e.z+(P.z-e.z)*.12*k,d=Math.hypot(ex-x,ez-z)-e.r;if(d<.55)s-=9;else if(d<3)s-=(3-d)*(e.boss?1.4:o.melee&&E.sch?.28:.85)}
      if(E.safe&&E.safe.dur-E.safe.t>k-.1&&!E.safe.L.some(q=>Math.hypot(x-q.x,z-q.z)<q.r-.1))s-=6+2*Math.min(...E.safe.L.map(q=>Math.hypot(x-q.x,z-q.z)));if(E.bm){const m=E.bm,dx=x-m.e.x,dz=z-m.e.z;for(let i=0;i<m.n;i++){const a=m.a+i/m.n*6.283+(m.t>m.w?m.d*m.s*k:0),S=Math.sin(a),C=Math.cos(a);if(dx*S+dz*C>0&&Math.abs(dx*C-dz*S)<1.1)s-=11}}
      for(const t of tels){if(t.o.all||t.o.safe)continue;const left=t.dur-t.t;if(left<k+.45&&left>k-.4&&inT(x,z,t,.45))s-=left<.35?14:8}
      for(const q of E.lp||[])if(q.dur-q.t>k&&Math.hypot(q.x-x,q.z-z)<q.r*.95)s-=5;
      for(const q of E.qs||[])if(q.dur-q.t>k){const d=Math.hypot(q.x-x,q.z-z);if(d<q.r)s-=3+3*(1-d/q.r)}
      for(const b of E.eb){const bx2=b.x+b.dx*b.sp*k,bz2=b.z+b.dz*b.sp*k;if(Math.hypot(bx2-x,bz2-z)<1)s-=6}}
    const x=P.x+dx*2.5,z=P.z+dz*2.5;if(ch)s-=Math.hypot(ch.x-x,ch.z-z)*.55;for(const d of near.slice(0,26))if(d.k==='xp')s+=.55/(1+Math.hypot(d.x-x,d.z-z));if(o.melee&&E.sch){let q=99;for(const e of E.en)if(e.st!=='dead')q=Math.min(q,Math.hypot(e.x-x,e.z-z));s-=Math.max(0,q-1.7)*1.1}else if(E.boss)s-=Math.abs(Math.hypot(E.boss.x-x,E.boss.z-z)-6)*.35;
    if(s>best){best=s;bx=dx;bz=dz}}
  const lag=o.lag==null?.12:o.lag;if(tb>tx){tx=tb+lag*(.5+Math.random());E.bx=bx;E.bz=bz}joy.x=E.bx||0;joy.y=E.bz||0;
  if(E.dash<=0&&Math.random()<(o.dash==null?.5:o.dash)){const dan=tels.some(t=>!t.o.all&&!t.o.safe&&t.dur-t.t<.22&&inT(P.x,P.z,t,.2))||E.en.filter(e=>e.st!=='dead'&&Math.hypot(e.x-P.x,e.z-P.z)<1.35+e.r).length>=2;if(dan&&(bx||bz)){E.dx=bx;E.dz=bz;__en.dash()}}}};
/* 選卡：直接點按鈕 */
window.enPickCard=function(pref){const E=__en.EN,o=document.getElementById('enCh');if(!E||o.hidden)return false;E.ck=0;const c=[...o.querySelectorAll('.pc')];if(!c.length)return false;let b=c[Math.floor(Math.random()*c.length)];if(pref){const q=c.find(x=>x.textContent.includes(pref));if(q)b=q}else{const q=c.filter(x=>x.className.includes('r-')||x.textContent.includes('→'));if(q.length&&Math.random()<.6)b=q[Math.floor(Math.random()*q.length)]}b.click();return true};
window.enSim=function(sec,o){const bot=enBot(o),L=[];let lw=0,h0=0;const dt=1/30,E0=__en.EN;for(let i=0;i<sec*30;i++){const E=__en.EN;if(!E)break;if(E.wave!==lw){if(lw)L.push({w:lw,hp:+(E.hp/E.max).toFixed(2),lv:E.lvl,n:E.en.length,hurt:Math.round((E.hurtN||0)-h0),t:Math.round(E.t)});lw=E.wave;h0=E.hurtN||0}
    if(E.state!=='fight')break;if(G.paused){if(!enPickCard(o.sch&&!E.sch?o.sch:null))break;continue}bot();G.time+=dt;__en.step(dt);window.__mx=Math.max(window.__mx||0,E.en.length)}joy.x=joy.y=0;const E=__en.EN;return{win:E.state==='win',w:E.wave,t:Math.round(E.t),lv:E.lvl,kills:E.kills,hp:Math.round(E.hp),max:E.max,by:E.by,sch:E.sch,ult:E.ult,S:JSON.stringify(E.S),gear:Object.values(E.gear).map(g=>g.r).join(''),L,dmg:Object.entries(E.rec.dmg).sort((a,b)=>b[1]-a[1]).slice(0,7).map(([k,v])=>k+':'+Math.round(v)).join(' '),mx:window.__mx}};
