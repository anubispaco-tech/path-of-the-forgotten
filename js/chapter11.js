/* 被遺忘者之路 · 第十一章「淹沒的王都」（v1.44.0）
 * 小怪每種都有一招；出招名額（TKN）讓同時放招的怪最多 2～3 隻，其他只走位，畫面才讀得懂
 * 隊伍用 packs 固定搭配；首領溺亡女王：三叉戟、潮牆、漩渦，轉階段是一道接一道的潮牆 */
'use strict';
const K11=D.RULES.drown,k11on=()=>!!RUN&&RUN.stage.id==='c11';
/* ================= 素材 ================= */
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on()&&D.THEMES[st.theme]&&D.THEMES[st.theme].terr)L.push(st.theme==='garden'?'paint:gdprops':st.theme==='temple'?'paint:tmprops':st.theme==='rift'?'paint:rvprops':'paint:dkprops');return L}}
{const f=ptProp;ptProp=function(g,k,x,z,sc,flip){const gd=GD_M.f[k]?'gdprops':ZT_M.f[k]?'tmprops':RV_M.f[k]?'rvprops':DK_M.f[k]?'dkprops':'';if(!gd)return f(g,k,x,z,sc,flip);if(!PT.tex[gd])return null;const p=PT.cfg.props[k]||{h:2},h1=p.h*(sc||1),m=trSpr(g,k,x,z,{h:h1,flip,sh:1.3});if(p.glow){const w=glow(p.glow,h1*1.1,g,.32);w.position.set(x,h1*.62,z+.15)}return m}}

/* ================= 隊伍 ================= */
{const f=crowdMul;crowdMul=function(){return f()*(RUN.stage.few||1)}}
{const f=genWaves;genWaves=function(n,type){const W=f(n,type),st=RUN.stage;if(!st.packs||type==='boss')return W;const R=seeded(RUN.seed+n*977),pr=n/RUN.total,ok=st.packs.filter(p=>pr>=p[0]&&(p[3]==null||pr<p[3]));
    return W.map(w=>{const el=w.filter(g=>g.elite);let b=w.reduce((s,g)=>g.elite?s:s+(D.ENEMIES[g.k].cost||1)*g.n,0)*(el.length?.75:1);const cnt={},co=p=>Object.entries(p).reduce((s,[k,c])=>s+D.ENEMIES[k].cost*c,0);let g=0;
      while(g++<12){const L=ok.filter(p=>co(p[2])<=b+1);if(!L.length)break;const p=wpick(L.map(q=>[q[2],q[1]]),R);b-=co(p);for(const k in p)cnt[k]=(cnt[k]||0)+p[k]}
      if(!Object.keys(cnt).length)cnt[(st.solo||['teel','tarcher','tjelly'])[Math.floor(R()*3)]]=el.length?1:2;
      return el.concat(Object.entries(cnt).map(([k,c])=>({k,n:c,aff:RUN.diff.affix*.6})))})}}

/* ================= 出招名額 ================= */
const TKN={t:0};
function tkTake(e){if(e.tok)return true;const mx=RUN.total&&RUN.roomN/RUN.total>K11.late?K11.tok2:K11.tok;let n=0;for(const o of enemies)if(o.tok&&!o.dead&&o!==e)n++;if(n>=mx||G.time<TKN.t)return false;TKN.t=G.time+K11.gap*phSpd();e.tok=1;return true}
function k11End(e,cd){e.tok=0;e.state='act';e.t=0;e.cd=cd*rnd(.85,1.2)}
const S11=[];                    // 潮水窪：踩到變慢
function wet11(x,z,r,dur){const m=new T.Mesh(sxFlat(),sxShade(SX_PF,{uS:{value:Math.random()*40}}));m.position.set(x,.055,z);m.scale.set(r*2.6,1,r*2.6);m.renderOrder=-1;scene.add(m);S11.push({x,z,r,t:dur,m})}
const LNK=[];                     // 祭司的治療光帶
function link11(a,b,dur){const m=new T.Mesh(GEO.lineFill,sxShade(SX_BF,{uL:{value:1}}));m.renderOrder=3;scene.add(m);const l={a,b,m,t:dur,d:dur};LNK.push(l);linkPos(l,0);return l}
function linkPos(l,dt){const dx=l.b.x-l.a.x,dz=l.b.z-l.a.z,L=Math.hypot(dx,dz),u=l.m.material.uniforms;l.m.position.set(l.a.x,1.25,l.a.z);l.m.rotation.y=Math.atan2(dx,dz)+Math.PI;l.m.scale.set(.95,1,L);u.uL.value=L;u.uT.value+=dt;u.uA.value=Math.min(1,(l.d-l.t)*5,l.t*6)}
const hitLine=(x,z,a,L,w)=>{const dx=P.x-x,dz=P.z-z,al=dx*Math.sin(a)+dz*Math.cos(a),pe=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));return al>-.3&&al<L+.3&&pe<w/2+.22};
const near11=(x,z,r)=>Math.hypot(P.x-x,P.z-z)<r+.12;
/* 站位：保持 a~b 的距離；看不到主角就繞過去 */
function range11(e,dt,slow,q,a,b){const sp=e.spd*slow,A=e.ai;A.str=(A.str||0)+dt;if(q.los||q.dist>b)walkTo(e,q.dx,q.dz,q.dist,sp,dt);else if(q.dist<a)walkTo(e,-q.dx,-q.dz,q.dist,sp*.9,dt);else{const s=Math.sin(A.str*.7+(A.o||(A.o=Math.random()*6)))>0?1:-1;moveEnt(e,q.dz/q.dist*sp*.45*s*dt,-q.dx/q.dist*sp*.45*s*dt,e.r);e.yaw=q.face;play(e.c,'Walking_A',.2,1)}}
function melee11(e,dt,slow,q){if(q.dist>e.r+.5)walkTo(e,q.dx,q.dz,q.dist,e.spd*slow,dt);else{e.yaw=q.face;play(e.c,'Idle_Combat')}touch(e,dt,q.dist)}
const T11={
  /* 盾衛：盾面擋掉大半傷害、轉身慢；盾撞後會露出破綻 */
  tshield(e,dt,slow,q){const a=e.ai;if(a.sh==null)a.sh=q.face;
    if(e.state==='act'){a.sh=angLerp(a.sh,q.face,Math.min(1,dt*1.7));a.up=1;melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<3.6&&!q.los&&tkTake(e)){e.state='aim';e.t=0;a.ang=a.sh=q.face;a.len=Math.min(4.2,trRay(e.x,e.z,q.face,4.2));e.yaw=q.face;play(e.c,'Idle_Combat');tele('line',e.x,e.z,{a:q.face,w:1.5,len:a.len+.4,col:'#ffb04a'},.8*phSpd())}}
    else if(e.state==='aim'){if(e.t>=.8*phSpd()){e.state='bash';e.t=0;a.hit=0;sxPlay(3,e.x,e.z,3.7,{flat:1,a:a.ang,dur:.5,y:.5,at:{get x(){return e.x+Math.sin(a.ang)*.55},get z(){return e.z+Math.cos(a.ang)*.55}}});once(e.c,'1H_Melee_Attack_Chop',1.3);sfx('boom',1.3)}}
    else if(e.state==='bash'){moveEnt(e,Math.sin(a.ang)*13*dt,Math.cos(a.ang)*13*dt,e.r);if(!a.hit&&q.dist<e.r+.7){a.hit=1;const h0=RUN.hp;hurtP(e.dmg*1.15,e);if(RUN&&RUN.hp<h0){a.kn=.16}}if(a.kn>0){a.kn-=dt;moveEnt(P,Math.sin(a.ang)*8*dt,Math.cos(a.ang)*8*dt,.38)}if(Math.random()<.8)emit(e.x-Math.sin(a.ang)*.4,.25,e.z-Math.cos(a.ang)*.4,'#bfe8e2',2,1.4,.4,{up:1.2,gr:3});if(e.t>a.len/13+.06){if(!sxLo())sxPlay(2,e.x+Math.sin(a.ang)*.7,e.z+Math.cos(a.ang)*.7,2.1,{dur:.45});shake=Math.max(shake,.1);e.state='rest';e.t=0;a.up=0;a.kn=0;e.tok=0;floatTxt(e.x,2.7,e.z,'破綻','#ffd98a')}}
    else if(e.t>1.7)k11End(e,2.6);else play(e.c,'Idle_Combat')},
  /* 弓手：一直線，牆可以擋 */
  tarcher(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.6,8.5);if(e.cd<=0&&!q.los&&q.dist<11&&tkTake(e)){e.state='aim';e.t=0;a.ang=q.face;e.yaw=q.face;play(e.c,'Idle_Combat');const n=e.elite?3:1;a.n=n;for(let i=0;i<n;i++){const g=a.ang+(i-(n-1)/2)*.28;tele('line',e.x,e.z,{a:g,w:.55,len:trRay(e.x,e.z,g,13),col:'#ff6a5a'},.95*phSpd())}}}
    else if(e.t>=.95*phSpd()){once(e.c,'1H_Ranged_Shoot',1.3);for(let i=0;i<a.n;i++){eshoot(e,a.ang+(i-(a.n-1)/2)*.28,21,'#8ffff0',e.dmg*1.15);sxBolt(ebolts[ebolts.length-1],'arrow',1.75,'#8ffff0',2.6)}emit(e.x+Math.sin(a.ang)*.6,1.1,e.z+Math.cos(a.ang)*.6,'#c8fff4',7,2.4,.3);sfx('hit',1.6);k11End(e,2.7)}},
  /* 法師：在腳下召潮水，炸完留一灘水窪 */
  tmage(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,4.4,8);if(e.cd<=0&&q.dist<9.5&&tkTake(e)){e.state='cast';e.t=0;a.k=0;e.yaw=q.face;once(e.c,'Spellcast_Raise',.8)}}
    else{const n=e.elite?3:2;if(a.k<n&&e.t>=.1+a.k*.5){const x=clamp(P.x+rnd(-.3,.3),-HX+.8,HX-.8),z=clamp(P.z+rnd(-.3,.3),-HZ+.8,HZ-.8),r=1.35;sxPlay(0,x,z,1.7,{dur:1*phSpd(),al:.8,fr:(k,t)=>0,sc:k=>.25+.75*k+Math.sin(k*40)*.05});tele('circle',x,z,{r,col:'#5ad8ff'},1*phSpd(),()=>{if(!RUN||!fighting())return;if(!sxPlay(0,x,z,r*2.75,{dur:.62}))burst({circ:[[x,z,r]],pal:'ice',st:0,h:2.6,cr:.5});sfx('land',.8);emit(x,.4,z,'#d8fff8',8,3,.5,{up:4,gr:9});if(near11(x,z,r))hurtP(e.dmg*1.05,e);wet11(x,z,r*.95,3.2)});a.k++}if(e.t>.3+n*.5)k11End(e,3.2)}},
  /* 祭司：替受傷的同伴治療；引導時受到重擊會被打斷 */
  tpriest(e,dt,slow,q){const a=e.ai;if(e.state==='act'){range11(e,dt,slow,q,6,10);if(e.cd<=0){let t=null,m=.86;for(const o of enemies)if(!o.dead&&o!==e&&o.state!=='rise'&&!o.boss&&o.hp/o.max<m&&Math.hypot(o.x-e.x,o.z-e.z)<9){m=o.hp/o.max;t=o}
        if(t&&tkTake(e)){e.state='heal';e.t=0;a.o=t;a.h0=e.hp;once(e.c,'Spellcast_Raise',.6);a.l=link11(e,t,1.3);if(sxOn()&&!a.pl){a.pl=new T.Mesh(sxItem('pearl'),sxMat());a.pl.scale.set(.8,1,.65);a.pl.rotation.x=.5;a.pl.renderOrder=3.2;scene.add(a.pl)}}else if(!t&&!q.los&&q.dist<10&&tkTake(e)){e.state='bolt';e.t=0;e.yaw=q.face;once(e.c,'Spellcast_Shoot',1)}else e.cd=.4}}
    else if(e.state==='heal'){const t=a.o;if(e.hp<a.h0-e.max*.14||t.dead){if(!t.dead)floatTxt(e.x,2.8,e.z,'打斷','#ffd98a');if(a.l)a.l.t=0;k11End(e,4.5);return}if(Math.random()<.5)emit(t.x,.5,t.z,'#9dffb0',1,.6,.6,{up:1.6});if(e.t>=1.25){const v=Math.round(t.max*(e.elite?.35:.24));t.hp=Math.min(t.max,t.hp+v);floatTxt(t.x,2.6,t.z,'+'+v,'#9dffb0','big');burst({circ:[[t.x,t.z,.95]],pal:'soul',st:3,h:3,cr:.4});emit(t.x,.4,t.z,'#c8ffd8',12,1.2,.9,{up:2.6});ringFx(t.x,t.z,1.5,'#9dffb0',.4);k11End(e,5)}}
    else if(e.t>=.6){for(let i=-1;i<=1;i++){eshoot(e,q.face+i*.3,5.4*(RUN.diff.spd||1),'#9fe6ff',e.dmg*.9);sxBolt(ebolts[ebolts.length-1],'lance',1.25,'#9fe6ff',1.3)}k11End(e,3.6)}},
  /* 水母：飄過水面，靠近放一圈電 */
  tjelly(e,dt,slow,q){const a=e.ai,R=e.elite?2.9:2.15;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&q.dist<2.9&&tkTake(e)){e.state='zap';e.t=0;play(e.c,'Idle_Combat');if(!sxLo())sxPlay(1,e.x,e.z,R*2.3,{flat:1,at:e,dur:.95*phSpd(),al:.75,fr:(k,t)=>Math.floor(t*13)%2,sc:k=>.3+.5*k});tele('circle',e.x,e.z,{r:R,col:'#a8f0ff'},.95*phSpd(),()=>{if(e.dead||!RUN)return;if(sxPlay(1,e.x,e.z,R*2.52,{flat:1,dur:.42,y:.5,fr:k=>k<.12?1:k<.6?2:3}))lightFlash(e.x,e.z,'#a8f0ff',3);else burst({circ:[[e.x,e.z,R]],pal:'ice',st:0,h:1.8,cr:.4});sfx('crit',1.4);once(e.c,'Spellcast_Raise',1.4);if(near11(e.x,e.z,R)){const h0=RUN.hp;hurtP(e.dmg*1.1,e);if(RUN&&RUN.hp<h0)P.chill=.7}})}}
    else{if(Math.random()<.5)emit(e.x+rnd(-R,R)*.6,.6,e.z+rnd(-R,R)*.6,'#d8fbff',1,.5,.2);if(e.t>1.25)k11End(e,2.6)}},
  /* 鰻人：在水裡游，撲向落點 */
  teel(e,dt,slow,q){const a=e.ai,r=1.15;if(e.state==='act'){range11(e,dt,slow,q,2.6,4.4);touch(e,dt,q.dist);if(e.cd<=0&&q.dist<6&&tkTake(e)){e.state='crouch';e.t=0;a.x0=e.x;a.z0=e.z;a.x1=P.x;a.z1=P.z;e.yaw=q.face;play(e.c,'Idle_Combat');tele('circle',a.x1,a.z1,{r,col:'#ffb04a'},.85*phSpd())}}
    else if(e.state==='crouch'){if(e.t>=.45*phSpd()){e.state='leap';e.t=0;if(!sxLo())sxPlay(2,e.x,e.z,1.9,{dur:.4});once(e.c,'2H_Melee_Attack_Chop',1.1);sfx('dash',.8)}}
    else if(e.state==='leap'){const L=.4*phSpd(),k=Math.min(1,e.t/L);e.x=a.x0+(a.x1-a.x0)*k;e.z=a.z0+(a.z1-a.z0)*k;a.y=Math.sin(k*Math.PI)*1.7;if(Math.random()<.9)emit(e.x,a.y+.6,e.z,Math.random()<.5?'#9ff0e8':'#e0fffa',2,.7,.45,{gr:5});if(k>=1){a.y=0;e.state='rest';e.t=0;sxPlay(2,a.x1,a.z1,r*2.75,{dur:.55});emit(e.x,.2,e.z,'#d0fff6',8,3,.5,{up:3,gr:8});sfx('land',1.1);if(near11(a.x1,a.z1,r))hurtP(e.dmg*1.2,e);trFree(e)}}
    else{play(e.c,'Idle_Combat');if(e.t>.7)k11End(e,2.3)}},
  /* 水手：拋錨，勾中就拖過來再砸一下；牆會擋住錨 */
  tanchor(e,dt,slow,q){const a=e.ai;if(e.state==='act'){melee11(e,dt,slow,q);if(e.cd<=0&&!q.los&&q.dist<8&&tkTake(e)){if(q.dist<2.3){e.state='smash';e.t=0;a.s=0}else{e.state='throw';e.t=0;a.ang=q.face;e.yaw=q.face;a.len=trRay(e.x,e.z,q.face,8);play(e.c,'Idle_Combat');sxAnchor(e,'spin',q.face,0);tele('line',e.x,e.z,{a:q.face,w:1.05,len:a.len,col:'#ff8a4a'},1*phSpd())}}}
    else if(e.state==='throw'){if(e.t>=1*phSpd()){once(e.c,'2H_Melee_Attack_Chop',1.2);sfx('boom',1.1);if(hitLine(e.x,e.z,a.ang,a.len,1.05)){const h0=RUN.hp,iv=P.inv>0;hurtP(e.dmg*.7,e);if(!iv&&RUN&&RUN.hp<h0){sxAnchor(e,'drag',a.ang,0);emit(P.x,1,P.z,'#ffcf8a',10,3,.35);shake=Math.max(shake,.15);e.state='drag';e.t=0;floatTxt(P.x,2.5,P.z,'勾住','#ffb04a');return}}sxAnchor(e,'fly',a.ang,a.len);{const X=e.x+Math.sin(a.ang)*(a.len-.3),Z=e.z+Math.cos(a.ang)*(a.len-.3);later(.13,()=>{if(!RUN)return;emit(X,.5,Z,'#ffd9a0',9,3,.35,{up:1.5,gr:6})})}k11End(e,2.8)}}
    else if(e.state==='drag'){if(q.dist>1.5)moveEnt(P,-q.dx/q.dist*11*dt,-q.dz/q.dist*11*dt,.38);if(q.dist<=1.6||e.t>.5){e.state='smash';e.t=0;a.s=0}}
    else{const R=e.elite?2.5:2;if(!a.s){a.s=1;e.yaw=q.face;const x=e.x,z=e.z;play(e.c,'Idle_Combat');tele('circle',x,z,{r:R},.85*phSpd(),()=>{if(e.dead||!RUN)return;once(e.c,'2H_Melee_Attack_Chop',1.6);sxPlay(2,x,z,R*2.5,{dur:.6});ringFx(x,z,R+.1,'#c8fff4',.35);emit(x,.3,z,'#b8a888',10,3.4,.5,{up:2.4,gr:7});shake=Math.max(shake,.18);sfx('boom',1);if(near11(x,z,R))hurtP(e.dmg*1.35,e)})}if(e.t>1.35)k11End(e,2.9)}},
  /* 河豚：靠近就鼓起來，往八個方向射刺 */
  tpuffer(e,dt,slow,q){const a=e.ai;if(e.state==='act'){a.puff=Math.max(0,(a.puff||0)-dt*3);range11(e,dt,slow,q,2.4,4.2);touch(e,dt,q.dist);if(e.cd<=0&&q.dist<5.5&&tkTake(e)){e.state='puff';e.t=0;play(e.c,'Idle_Combat');tele('circle',e.x,e.z,{r:1.25,col:'#c8ff6a'},1*phSpd())}}
    else if(e.state==='puff'){a.puff=Math.min(1,e.t/(1*phSpd()));if(e.t>=1*phSpd()){once(e.c,'Spellcast_Raise',1.5);const n=e.elite?12:8,o=Math.random()*TAU;for(let i=0;i<n;i++){eshoot(e,o+i/n*TAU,5.2*(RUN.diff.spd||1),'#c8ff6a',e.dmg*.95);sxBolt(ebolts[ebolts.length-1],'spine',1.45,'#d4ff6a',1.1)}ringFx(e.x,e.z,1.7,'#d4ff6a',.35);emit(e.x,1,e.z,'#d4ff6a',12,3.4,.45,{up:2,gr:6});if(near11(e.x,e.z,1.25))hurtP(e.dmg*1.1,e);sfx('boom',1.5);k11End(e,3)}}}
};
/* 盾面：前方約 150 度擋掉 65% */
const shFace=(e,x,z)=>{const d=((Math.atan2(x-e.x,z-e.z)-e.ai.sh+Math.PI*3)%TAU)-Math.PI;return Math.abs(d)<1.3};
{const f=hitEnemy;hitEnemy=function(e,b,a,c,o){if(e&&e.d&&e.d.block11&&!e.dead&&e.ai.up&&e.state!=='rise'&&(!o||o.src==='bolt'||o.src==='aoe')){const s=a||0;if(o&&o.src==='bolt'?shFace(e,e.x-Math.sin(s),e.z-Math.cos(s)):shFace(e,P.x,P.z)){b*=.35;if(G.time>(e.blX||0)){e.blX=G.time+.8;floatTxt(e.x,2.8,e.z,'格擋','#b8d8c8');emit(e.x+Math.sin(e.ai.sh)*.6,1.1,e.z+Math.cos(e.ai.sh)*.6,'#d8fff4',4,2,.25)}}}return f(e,b,a,c,o)}}
/* 盾面標示：地上一道弧，看得出要從哪邊繞 */
const SH_G=new T.RingGeometry(.93,1.03,20,1,-1.3,2.6).rotateX(-Math.PI/2).rotateY(Math.PI/2);
function shMark(e){const a=e.ai;if(!a.m){a.m=new T.Mesh(SH_G,new T.MeshBasicMaterial({color:'#b8fff0',transparent:true,opacity:0,depthWrite:false,fog:false,side:T.DoubleSide}));a.m.renderOrder=1;scene.add(a.m)}const s=e.r+.42;a.m.position.set(e.x,.07,e.z);a.m.rotation.y=a.sh+Math.PI;a.m.scale.set(s,1,s);a.m.material.opacity+=((a.up?.75:0)-a.m.material.opacity)*.2}
const mkPl=e=>{if(e.ai.pl){scene.remove(e.ai.pl);e.ai.pl=null}};
const mk11Off=e=>{if(e.ai)mkPl(e);if(e.ai&&e.ai.m){scene.remove(e.ai.m);e.ai.m.material.dispose();e.ai.m=null}};
{const f=updEnemies;updEnemies=function(dt){f(dt);for(const e of enemies){const k=e.d.k11;if(!k)continue;if(e.dead){e.tok=0;mk11Off(e);continue}
    if(e.stunT>0||e.state==='rise'){if(e.stunT>0&&e.tok&&!['leap','bash','drag'].includes(e.state)){k11End(e,1.6)}continue}
    if(!RUN||P.dead){play(e.c,'Idle_Combat');continue}const hd=dt*e.haste;e.cd-=hd;const dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz)||1,q={dx,dz,dist,face:Math.atan2(dx,dz),los:losBlocked(e.x,e.z,P.x,P.z)};if(e.state==='act'&&e.cd>.0)e.tok=0;
    if(e.state==='act'&&e.cd<=0&&!(e.d.k11==='tpriest'&&e.tok))e.tok=0;
    T11[k](e,hd,e.slowT>0?.6:1,q);if(e.ai.pl){if(e.state==='heal'){const b=1+Math.sin(G.time*9)*.08;e.ai.pl.position.set(e.x,2.9,e.z);e.ai.pl.scale.set(.85*b,1,.68*b);if(Math.random()<.4)emit(e.x,2.8,e.z,'#b8ffd0',1,.8,.5)}else mkPl(e)}if(k==='tshield'&&e.ai.sh!=null)shMark(e);const c=e.c.root;if(e.ai.y)c.position.y=e.ai.y;else if(k==='teel')c.position.y=0;if(e.ai.puff>0){const s=1+.38*e.ai.puff+Math.sin(G.time*30)*.02*e.ai.puff;c.scale.set(s,s,s)}else if(k==='tpuffer'&&!(e.sqT>0))c.scale.set(1,1,1);
    c.position.x=e.x;c.position.z=e.z;e.sh.position.set(e.x,.02,e.z)}
  for(let i=S11.length-1;i>=0;i--){const s=S11[i];s.t-=dt;s.m.material.uniforms.uA.value=Math.min(1,s.t);s.m.material.uniforms.uT.value+=dt;if(!P.dead&&Math.hypot(P.x-s.x,P.z-s.z)<s.r)P.chill=Math.max(P.chill||0,.15);if(s.t<=0){scene.remove(s.m);s.m.material.dispose();S11.splice(i,1)}}
  for(let i=LNK.length-1;i>=0;i--){const l=LNK[i];l.t-=dt;if(l.t<=0||l.a.dead||l.b.dead){scene.remove(l.m);l.m.material.dispose();LNK.splice(i,1)}else linkPos(l,dt)}
  updTide(dt)}}
{const f=clearCombat;clearCombat=function(){for(const e of enemies)mk11Off(e);for(const s of S11.concat(LNK)){scene.remove(s.m);s.m.material.dispose()}S11.length=LNK.length=0;TKN.t=0;for(const w of TDW)twOff(w);TDW.length=0;for(const v of WPL)wpOff(v);WPL.length=0;f()}}

/* ================= 潮牆：整排海水推過房間，只留一道缺口 ================= */
const TDW=[],WPL=[];
const TW_F=`precision highp float;varying vec2 vU;uniform float uT,uL,uA,uG,uW;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){float s=vU.x*uL,h=vU.y,g=abs(s-uG)-uW;if(g<-.05)discard;float edge=smoothstep(-.05,.55,g);
  float top=(.62+.2*ns(vec2(s*1.1,uT*1.6))+.12*ns(vec2(s*3.4,uT*3.)))*mix(.45,1.,edge)*uA;float k=h/max(top,.02);if(k>1.)discard;
  float n=ns(vec2(s*1.6+.4*sin(uT*2.+h*4.),h*3.-uT*3.4)),n2=ns(vec2(s*5.,h*7.-uT*6.));
  vec3 c=mix(vec3(.02,.16,.2),vec3(.07,.46,.48),k);c+=vec3(.2,.62,.58)*pow(1.-abs(n*2.-1.),4.)*.5;c+=vec3(.12,.3,.28)*n2*k;
  float fo=smoothstep(.72,.95,k+n2*.18);c=mix(c,vec3(.86,1.,.97),fo);float side=smoothstep(.22,.0,g);c=mix(c,vec3(.7,1.,.95),side*.7);float ft=smoothstep(.12,.0,h);c=mix(c,vec3(.75,.95,.92),ft*.7);
  gl_FragColor=vec4(c,(.86+.14*fo)*smoothstep(1.,.93,k));
  #include <encodings_fragment>
}`;
/* ax 'z'＝由北往南掃（牆沿 x）；'x'＝由側邊掃。gap 缺口中心，gw 半寬 */
function tideWall(e,ax,dir,gap,gw,sp,warn,mult){const L=ax==='z'?RW+.6:RD+.6,from=(ax==='z'?HZ:HX)*-dir,m=new T.Mesh(GEO.plane,new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:TW_F,transparent:true,side:T.DoubleSide,uniforms:{uT:{value:Math.random()*9},uL:{value:L},uA:{value:0},uG:{value:gap+L/2},uW:{value:gw}}}));
  // 由北往南的是立著的水牆；從側面來的從鏡頭看是一條線，所以改成貼地的浪，浪頭朝前
  const H=2.3*upK;if(ax==='z'){m.scale.set(L,H,1);m.position.set(0,H/2-.05,from)}else{m.scale.set(L,2.1,1);m.rotation.set(-Math.PI/2,0,-dir*Math.PI/2);m.position.set(from,.3,0);m.material.uniforms.uG.value=L/2+(dir>0?gap:-gap)}m.renderOrder=2;scene.add(m);
  // 缺口：和其他首領一樣，青色＝安全
  const far=ax==='z'?RD:RW;tele('line',ax==='z'?gap:from,ax==='z'?from:gap,{a:ax==='z'?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2),w:gw*2,len:far,col:'#7dfff0'},warn+far*.75/sp);
  TDW.push({e,ax,dir,gap,gw,sp,warn,p:from,end:-from,t:0,m,dmg:e.dmg*mult,hit:0})}
function twOff(w){scene.remove(w.m);w.m.material.dispose()}
function updTide(dt){for(let i=TDW.length-1;i>=0;i--){const w=TDW[i],u=w.m.material.uniforms;w.t+=dt;u.uT.value+=dt;const go=w.t>=w.warn,left=(w.end-w.p)*w.dir;u.uA.value=clamp(w.t/w.warn,0,1)*.55+(go?Math.min(.45,(w.t-w.warn)*2):0);if(left<1.2)u.uA.value*=clamp(left/1.2,0,1);
    if(go){w.p+=w.dir*w.sp*dt;if(w.ax==='z')w.m.position.z=w.p;else w.m.position.x=w.p-w.dir*.75;const a=w.ax==='z'?P.z:P.x,b=w.ax==='z'?P.x:P.z;if(Math.random()<.5){const s=rnd(-1,1)*(w.ax==='z'?HX:HZ);if(Math.abs(s-w.gap)>w.gw)emit(w.ax==='z'?s:w.p,.3,w.ax==='z'?w.p:s,'#d8fff8',1,1.6,.5,{up:2,gr:4})}
      if(!w.hit&&!P.dead&&Math.abs(a-w.p)<.42&&Math.abs(b-w.gap)>w.gw-.05){const h0=RUN.hp,iv=P.inv>0;hurtP(w.dmg,w.e);if(!iv){w.hit=1;if(RUN&&RUN.hp<h0)P.chill=.6}}
      if((w.end-w.p)*w.dir<=0||w.e.dead||!RUN){twOff(w);TDW.splice(i,1)}}}
  /* 漩渦：慢慢吸，最後炸開 */
  for(let i=WPL.length-1;i>=0;i--){const v=WPL[i];v.t+=dt;const k=clamp(v.t/.5,0,1)*clamp((v.dur-v.t)*4,0,1);v.m.rotation.z-=dt*(2+v.t*1.4);v.m.scale.setScalar(v.r*2.5*(.3+.7*k));v.m.material.opacity=.95*k;const dx=v.x-P.x,dz=v.z-P.z,d=Math.hypot(dx,dz);if(!P.dead&&d<v.pr&&d>.2&&v.t>.4)moveEnt(P,dx/d*v.pw*dt,dz/d*v.pw*dt,.38);if(Math.random()<.6){const a=Math.random()*TAU,R=v.pr*rnd(.5,1);emit(v.x+Math.sin(a)*R,.3,v.z+Math.cos(a)*R,'#8ffff0',1,.2,.4)}
    if(!v.b&&v.t>=v.dur-v.w){v.b=1;tele('circle',v.x,v.z,{r:v.r,col:'#ff6a5a'},v.w,()=>{if(v.e.dead||!RUN)return;if(!sxPlay(0,v.x,v.z,v.r*2.9,{dur:.75}))burst({circ:[[v.x,v.z,v.r]],pal:'ice',st:0,h:4.5,cr:.6});emit(v.x,.5,v.z,'#d8fff8',18,5,.6,{up:4,gr:6});shake=Math.max(shake,.22);sfx('boom',1);if(near11(v.x,v.z,v.r))hurtP(v.e.dmg*1.45,v.e)})}
    if(v.t>=v.dur||v.e.dead||!RUN){wpOff(v);WPL.splice(i,1)}}}
let WPT=null;
function wpTex(){if(WPT)return WPT;const s=256,c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d'),im=x.createImageData(s,s);for(let j=0;j<s;j++)for(let i=0;i<s;i++){const u=(i-s/2)/(s/2),v=(j-s/2)/(s/2),r=Math.hypot(u,v),a=Math.atan2(v,u),w=.5+.5*Math.sin(a*4+Math.log(r+.05)*7),w2=.5+.5*Math.sin(a*7+Math.log(r+.05)*11+2),q=(j*s+i)*4,f=clamp((1-r)*3.2,0,1),l=Math.pow(w,3)*.8+Math.pow(w2,5)*.45,d=clamp(r*1.5,0,1);im.data[q]=20+l*d*150;im.data[q+1]=60*d+40+l*d*170;im.data[q+2]=70*d+50+l*d*160;im.data[q+3]=f*(150+l*105)}x.putImageData(im,0,0);WPT=new T.CanvasTexture(c);WPT.encoding=T.sRGBEncoding;return WPT}
function whirl11(e,x,z,r,dur){const m=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({map:wpTex(),transparent:true,opacity:0,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.06,z);scene.add(m);WPL.push({e,x,z,r,pr:r+2.6,pw:2.3,dur,w:.95*phSpd(),t:0,m})}
function wpOff(v){scene.remove(v.m);v.m.material.dispose()}

/* ================= 首領：溺亡女王 · 瑪蕾娜 ================= */
Object.assign(BU.K,{drownqueen:['ice',0]});
{const f=aiBoss;aiBoss=function(e,dt,slow,dist,dx,dz,face){const a=e.ai,rage=e.phN>1;
  // 三叉戟：三道並排的水刺，連刺三次，第三次扇形
  if(e.state==='trident'){const n=rage?4:3,gap=.78*phSpd(),wr=.78*phSpd();if(a.k<n&&e.t>=.1+a.k*gap){const x=e.x,z=e.z,fan=a.k%2===1,W=.95;e.yaw=face;for(let i=-1;i<=1;i++){const g=face+(fan?i*.42:0),ox=fan?0:Math.cos(face)*i*1.55,oz=fan?0:-Math.sin(face)*i*1.55,X=x+ox,Z=z+oz,L=11;tele('line',X,Z,{a:g,w:W,len:L,col:'#ff6a5a',hi:1},wr,()=>{if(e.dead||!RUN)return;if(!i){once(e.c,'2H_Melee_Attack_Chop',1.6);shake=Math.max(shake,.16);sfx('boom',1.25)}burst({segs:[[X,Z,X+Math.sin(g)*L,Z+Math.cos(g)*L,.02,W*.5]],pal:'ice',st:0,h:2.6});if(hitLine(X,Z,g,L,W))hurtP(e.dmg*1.2,e)})}a.k++}
    if(e.t>.1+n*gap+.5){e.state='act';e.cd=rage?1:1.6}return}
  if(e.state==='tide'){e.yaw=face;play(e.c,'Idle_Combat');const n=rage?2:1;if(a.k<n&&e.t>=.1+a.k*1.5){if(!a.k)once(e.c,'Spellcast_Raise',.9);const d=P.z>0?-1:1,g=clamp(P.x+pick([-1,1])*rnd(2.2,3.4),-HX+1.7,HX-1.7);tideWall(e,'z',a.k%2?-d:d,g,1.45,5.4/phSpd(),1.25*phSpd(),1.25);a.k++}
    if(e.t>.1+n*1.5+.6){e.state='act';e.cd=rage?1.5:2}return}
  if(e.state==='pull'){e.yaw=face;if(!a.k){a.k=1;once(e.c,'Spellcast_Raise',1);const n=rage?2:1;for(let i=0;i<n;i++){const x=clamp(P.x+(i?rnd(-4,4):rnd(-1,1)),-HX+2,HX-2),z=clamp(P.z+(i?rnd(-4,4):rnd(-1,1)),-HZ+2.5,HZ-2.5);whirl11(e,x,z,2.1,3.3)}}
    if(e.t>.9){e.state='act';e.cd=rage?.8:1.3}return}
  return f(e,dt,slow,dist,dx,dz,face)}}
/* 轉階段：潮牆一道接一道，缺口左右移；第二次起會從側面來 */
PH_ACT.tides=function(e,dt){if(e.t<1.2)return;if(!phCenter(e,-HZ+4.6,dt)){e.t=1.2;return}e.yaw=0;const gap=(e.phN>1?1.75:2)*phSpd();
  phSeq(e,phWaves(e,4),gap,i=>{once(e.c,'Spellcast_Raise',1.1);sfx('boom',.8);const q=e.ai.ph,side=e.phN>1&&i%2===1;if(side){const g=clamp(P.z+pick([-1,1])*rnd(1.8,3),-HZ+7,HZ-2.4);tideWall(e,'x',Math.random()<.5?1:-1,g,1.55,4.6/phSpd(),1.35*phSpd(),1.15)}
    else{let g=q.g==null?0:q.g;g=clamp(g+pick([-1,1])*rnd(2,3.6),-HX+1.8,HX-1.8);if(q.g!=null&&Math.abs(g-q.g)<1.4)g=-Math.sign(q.g||1)*2.4;q.g=g;tideWall(e,'z',1,g,1.45,6.2/phSpd(),1.2*phSpd(),1.15)}})};
