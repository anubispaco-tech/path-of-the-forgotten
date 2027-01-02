// 自動玩家：10Hz 決策、0.25 秒反應、看預警與彈道走位；技能照遙測的選擇率加權
const hitLineAt=(X,Z,x,z,a,L,w)=>{const dx=X-x,dz=Z-z,al=dx*Math.sin(a)+dz*Math.cos(a);return al>-.3&&al<L&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2+.3};
window.BOT=(()=>{
 const W={big:9,barrage:9,thunder:9,fortress:9,multi:8.6,chain:7.5,bounce:7.2,diag:7.1,side:6.7,back:6.7,steam:6.7,front:6.5,minion:5.8,wall:5.8,atk:5.4,orbit:5.4,spd:5,phantom:5,xpup:4.3,move:3.4,fire:3.3,armor:2.9,leech:2.7,frost:2.7,mcast:2.5,bshield:2.5,dodge:2.4,hp:2.2,elem:2.2,pierce:2,raise:2,nova:2,crit:1.9,trail:1.9,thorns:1.7,ambush:1.4,regen:1.2,command:1.2,plague:.9,corpse:.9,heal:4,L_lich:9,L_rain:8,L_storm:8,L_eclipse:7,L_phoenix:7,L_army:6,legion:7};
 const none=()=>{};let decGo=0,SK=.5,prof=null,ax=0,az=0,log=null,greed=0;
 function install(){fadeTo=()=>Promise.resolve();emit=none;floatTxt=none;pop=none;lightFlash=none;updHud=none;updBoss=none;if(typeof sfx==='function')sfx=none;tel=none;save=none;toast=none;banner=none;ptFx=()=>null;hitStop=none;ringFx=none;zap=none;
  requestAnimationFrame=()=>0;inputDir=()=>[ax,az];
  const b0=baseStats;baseStats=function(){const s=b0();if(prof&&prof.st)Object.assign(s,prof.st);return s};
  const h0=hurtP;hurtP=function(d,s,dot){const a=RUN.hp;h0(d,s,dot);const l=a-RUN.hp;if(l>0&&log){const k=dot?'毒圈':s?(s.phInv?'轉階段:'+s.key:s.key):'?';log.src[k]=(log.src[k]||0)+l/RUN.maxHp;log.dmg+=l/RUN.maxHp;if(s&&s.phInv)log.phHits++}};
  const p0=phStart;phStart=function(e){p0(e);if(log){log.phases++;e._pt=G.time}};
 }
 function cost(x,z,t){let c=0;
  if(Math.abs(x)>HX-.6||Math.abs(z)>HZ-.6)c+=1.2;
  let safe=null;
  for(const q of tels){if(q.t<.2+.4*(1-SK))continue;const left=q.dur-q.t;if(left<t-.25||left>t+1.2)continue;const X=q.g.position.x,Z=q.g.position.z;
   if(q.o.col==='#7dfff0'){if(q.kind==='line'){const g=q.o.a,dx=x-X,dz=z-Z,al=dx*Math.sin(g)+dz*Math.cos(g),pe=Math.abs(dx*Math.cos(g)-dz*Math.sin(g)),d=Math.hypot(Math.max(0,-al-.3,al-q.o.len),Math.max(0,pe-q.o.w/2));safe=safe==null?d-.5:Math.min(safe,d-.5);continue}const d=Math.hypot(x-X,z-Z);safe=safe==null?d-q.o.r:Math.min(safe,d-q.o.r);continue}
   if(q.kind==='ring'){const d=q.o.w/2+.4-Math.abs(Math.hypot(x-X,z-Z)-q.o.r);if(d>0)c+=7+d*2;continue}
   if(q.kind==='circle'){const d=Math.hypot(x-X,z-Z)-(q.o.r+.35);if(d<0)c+=7-d*2}
   else{const a=q.o.a,dx=x-X,dz=z-Z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));const m=q.o.w/2+.4-pe;if(al>-.4&&al<q.o.len+.4&&m>0)c+=7+m*2}}
  if(safe!=null&&safe>-.4)c+=6+safe*2;if(typeof sands!=='undefined')for(const p of sands)if(!p.foe&&Math.hypot(x-p.x,z-p.z)<p.r)c+=.8;
  for(const b of ebolts){if(Math.hypot(b.x-P.x,b.z-P.z)>2+3*SK)continue;const bx=b.x+b.vx*t,bz=b.z+b.vz*t,d=Math.hypot(x-bx,z-bz);if(d<.95)c+=(.95-d)*5}
  for(const e of enemies){if(e.dead||e.phInv)continue;const d=Math.hypot(x-e.x,z-e.z)-e.r;if(d<1.4)c+=(1.4-d)*2.2;if(e.state==='charge'){const g=e.ai.ang,ex=e.x+Math.sin(g)*12*t,ez=e.z+Math.cos(g)*12*t;if(Math.hypot(x-ex,z-ez)<e.r+.9)c+=5}}
  if(typeof beams!=='undefined')for(const b of beams){const g=b.a+b.w*.95*t,dx=x-b.x,dz=z-b.z,al=dx*Math.sin(g)+dz*Math.cos(g),pe=Math.abs(dx*Math.cos(g)-dz*Math.sin(g));if(b.t+t>.7&&al>-.2&&al<BEAM_L+.3&&pe<1)c+=5*(1.2-pe)}
  if(typeof TDW!=='undefined'){for(const w of TDW){const A=w.ax==='z'?z:x,B=w.ax==='z'?x:z,go=Math.max(0,w.t+t-w.warn),p=w.p+w.dir*w.sp*Math.min(t,go),eta=(A-p)*w.dir/w.sp+Math.max(0,w.warn-w.t);if(eta<-.15)continue;const o=Math.max(0,Math.abs(B-w.gap)-w.gw+.35);if(eta<1.8)c+=o*(eta<.7?3:1.2);if(Math.abs(A-p)<.75&&o>0)c+=8}
   for(const v of WPL)if(v.t<v.dur){const d=Math.hypot(x-v.x,z-v.z);if(d<v.r+.5)c+=v.dur-v.t<1.6?6:2}
   for(const v of TRR.V){if(Math.hypot(x-v.x,z-v.z)<v.r+.4&&(v.on||v.t+t>=TRV.per-TRV.on-.1))c+=6}}
  if(typeof THN!=='undefined'){for(const q of THN){const d=Math.hypot(x-q.x,z-q.z)-q.r-.2;if(d<0)c+=2.2}for(const w of WHR){const d=Math.hypot(x-w.x-Math.sin(w.a)*w.sp*t,z-w.z-Math.cos(w.a)*w.sp*t);if(d<1.5)c+=(1.5-d)*5}for(const s of RV.S)if(s.st===1&&s.w-s.t<1.1&&rvIn(s,x,z,-.3))c+=s.w-s.t<.6?8:5;for(const r of RV.B)if(hitLineAt(x,z,r.e.x,r.e.z,r.a,r.L,r.w+.3))c+=5;for(const r of ZT.RB)for(let i=0;i<r.n;i++){const g=r.a+i/r.n*TAU+r.sp*t;if(hitLineAt(x,z,r.e.x,r.e.z,g,r.L,1.1))c+=5}for(const e of enemies)if(e.state==='beam'){const g=e.ai.ang+e.ai.dir*1.2*t;if(hitLineAt(x,z,e.x,e.z,g,e.ai.len||8,1.1))c+=5}}
  for(const p of puddles)if(p.kind==='toxic'){const d=Math.hypot(x-p.x,z-p.z)-p.r-.3;if(d<0)c+=1.5}
  return c}
 function think(){const F=fighting();if(F&&typeof decree!=='undefined'&&decree&&decree.warn-decree.t<.45&&Math.random()<.93){if(decree.kind==='stop'){ax=az=0;return}decGo=1}else decGo=0;if(F&&greed>0){greed--;ax=az=0;return}if(F&&Math.random()<.1*(1-SK)){greed=2+Math.floor(Math.random()*4);ax=az=0;return}
  if(!F){ax=az=0;let tx,tz;if(RUN.state==='door'){tx=0;tz=-HZ+.3}else if(RUN.state==='event'){tx=SHRINE.x;tz=SHRINE.z}else return;
   if(typeof TRR!=='undefined'&&TRR.on&&RUN.state==='door'&&P.z>-HZ+3){trNav(true);const D=TRR.nav,{nx,nz}=TRR.gr;let i=Math.floor(HX/TN.s),j=2;for(let n=0;n<400;n++){const X=-HX+(i+.5)*TN.s,Z=-HZ+(j+.5)*TN.s;if(D[j*nx+i]<=2||trSeg(P.x,P.z,X,Z,.42,false)==null){tx=X;tz=Z;break}let b=null,bd=D[j*nx+i];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+c;if(I<0||J<0||I>=nx||J>=nz)continue;const d=D[J*nx+I];if(d>=0&&d<bd){bd=d;b=[I,J]}}if(!b)break;[i,j]=b}}
   let dx=tx-P.x,dz=tz-P.z,l=Math.hypot(dx,dz)||1;if(RUN.state==='door'&&Math.abs(P.x)>1&&P.z<-HZ+3&&!(typeof TRR!=='undefined'&&TRR.on)){dx=-P.x;dz=.2;l=Math.hypot(dx,dz)}if((RUN._stk=(RUN._stk||0)+1)>40){const g=Math.random()*6.3;dx=Math.sin(g);dz=Math.cos(g);l=1;if(RUN._stk>48)RUN._stk=0}
   ax=dx/l;az=dz/l;return}
  RUN._stk=0;const sp=RUN.st.spd;let best=1e9,bx=0,bz=0;const T=[.2,.45,.8];
  for(let i=decGo?0:-1;i<16;i++){const a=i/16*TAU,dx=i<0?0:Math.sin(a),dz=i<0?0:Math.cos(a);let c=i<0?0:.35;let x=P.x,z=P.z,bl=false;
   for(const t of T){const nx=P.x+dx*sp*t,nz=P.z+dz*sp*t;if(!bl&&i>=0&&blocked(nx,nz,.38))bl=true;if(!bl){x=nx;z=nz}c+=cost(x,z,t)*(t<.3?1:t<.6?.9:.7)}
   c+=Math.hypot(x,z-HZ*.25)*.02+(i>=0&&dx*ax+dz*az<0?.1:0);if(c<best){best=c;bx=dx;bz=dz}}
  ax=bx;az=bz;
  for(let i=0;i<RUN.acts.length;i++)if(RUN.acts[i].t<=0&&enemies.some(e=>!e.dead&&!e.phInv&&e.state!=='rise'))castActive(i)}
 function choose(){const b=[...document.querySelectorAll('#perkCards .pc:not(.off):not([disabled])')],k=RUN.lastOffer?RUN.lastOffer.split(' '):[];
  if(RUN.state==='won'){b[0].click();return}
  if(b.length&&b.length===k.length&&b.length>=2){let w=k.map(id=>Math.pow(W[id]||3,2)),r=Math.random()*w.reduce((a,c)=>a+c),i=0;for(;i<w.length-1;i++){r-=w[i];if(r<=0)break}b[i].click()}
  else __pof.pick(b.length?Math.floor(Math.random()*b.length):0)}
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function run(id,o){prof=o;SK=o.sk==null?.5:o.sk;log={src:{},dmg:0,phases:0,phHits:0,boss:0,rooms:[]};SAVE.key=o.key||{};SAVE.lvl=o.lvl||1;SAVE.tal=o.tal||{};SAVE.inv=[];SAVE.eq={};if(o.gear)for(const sl of['weapon','head','armor','ring','neck']){const it=genGear(o.gear.lv,sl,null,{r:o.gear.r});it.fx=null;it.up=o.gear.up;if(sl==='weapon')it.base=o.wp||0;if(o.set&&SET_SL.includes(sl)){it.set=o.set;it.n='set'}SAVE.inv.push(it);SAVE.eq[sl]=it.id}SAVE.actEq=o.acts||['burst'];if(!SAVE._big){SAVE._big=1}
  if(o.df){const i=D.DIFFS.findIndex(d=>d.id==='zz');if(i>=0)D.DIFFS.splice(i,1);D.DIFFS.push(Object.assign({},D.DIFFS.find(d=>d.id==='x'),{id:'zz'},o.df))}
  if(/^ar/.test(id)){SAVE.arena=null;const w=20270000+Math.floor(Math.random()*9000);arKey=()=>w}if(o.nm)SAVE.nm={max:o.nm,sel:o.nm};
  startRun(id,{diff:o.df?'zz':o.diff||'n'});for(let i=0;i<4000&&!(RUN&&RUN.roomN>=1&&RUN.keys);i++)await wait(3);RUN.keys=Object.values(o.key||{}).filter(Boolean);if(o.pre)for(let i=0;i<o.pre;i++)RUN.cq.push('lv');
  let n=0,last=0,wt=0;const dt=1/30,max=(o.maxT||1500)*30;let rm=0,rt=0,idle=0;
  while(n<max&&!RUN.ended&&RUN.state!=='dead'){if(RUN.choosing){choose();RUN.lastOffer=RUN.choosing?RUN.lastOffer:null;if(RUN.choosing&&++idle>30){await wait(1);if(idle>200)break}continue}idle=0;
   if(RUN.state==='trans'){await wait(1);if(++wt>9000)break;continue}wt=0;
   if(RUN.roomN!==rm){rm=RUN.roomN;rt=RUN.time;if(o.stopSeg&&RUN.tw&&RUN.tw.segs>=o.stopSeg)break}
   if(n%(SK>.6?3:5)===0)think();G.time+=dt;hitStopT=0;if(!G.paused){step(dt);trVents(dt);if(gdOn())gdTick(dt);if(ztOn()){ztTick(dt);ztAnim(dt)}if(rvOn()){rvTick(dt);rvAnim(dt)}}else G.paused=RUN.choosing;const B=enemies.find(e=>e.boss&&!e.dead);if(B&&fighting())log.boss+=dt;n++;if(n%600===0)await wait(0);if(RUN.state==='won'&&RUN.stage.type!=='tower')break}
  const r={rule:RUN.stage.rule,bs:RUN.stage.boss&&[].concat(RUN.stage.boss).join('+'),id,win:!!(RUN.state==='won'||(RUN.tw&&RUN.tw.segs>0)),room:RUN.roomN,segs:RUN.tw?RUN.tw.segs:0,t:Math.round(RUN.time),rlv:RUN.rlv,kills:RUN.kills,dmg:+log.dmg.toFixed(2),boss:+log.boss.toFixed(1),ph:log.phases,phHits:log.phHits,by:RUN.state==='dead'?RUN.lastBy:'',src:log.src,hurt:+(RUN.hurt||0).toFixed(2),nmax:SAVE.nm&&SAVE.nm.max,loot:[RUN.gold,RUN.shards,RUN.dust,RUN.crystals,RUN.chest.length,RUN.elites],steps:n};
  RUN.ended=true;$('perk').hidden=true;G.paused=false;clearRun();P.dead=false;await wait(1);return r}
 return{install,run,think:()=>{think();return[ax,az]}}})();
