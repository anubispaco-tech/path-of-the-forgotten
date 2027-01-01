/* 被遺忘者之路 · 營地居民與過年布置（v1.53.0，只在電腦版可走動的營地）
 * 鐵匠打鐵、守夜人提燈巡邏、老奶奶煮餃子、小孩和骨頭狗追著跑；過年期間（到元宵）多了舞獅、燈籠、攤位、鞭炮
 * 走近會說一句話（看你的進度），點一下有反應。圖 tools/build_campfolk.py；之後加居民：CF_L 加一筆 */
'use strict';
const CF={im:null,tint:{},say:null,who:null,t:0,ny:()=>typeof GT!=='undefined'&&GT.season()};
Object.assign(CP_H,{nylant:[2,48],nystall:[2,40],nypot:[10,50]});
if(CF.ny()){Object.assign(CP_M,CF_P);
  CP_B.push(['nylant',1215,905,250,[0,0]],['nylant',1785,905,250,[0,0],1],['nystall',1835,1265,250,[112,48]],['nypot',1262,1205,210,[88,34]],['nydrum',1688,1085,112,[50,24]],['nygoat',1395,1315,104,[46,22]],['nytree',1322,722,92,[34,17]],['nytree',1678,722,92,[34,17],1],['nycrack',1592,1345,62,[12,8]]);
  Object.assign(CP_G,{nylant:[[.35,.32,210,'255,110,60',.75,3],[.7,.3,210,'255,110,60',.75,3.6]],nystall:[[.3,.5,200,'255,130,70',.7,5],[.95,.36,120,'255,130,70',.5,4]],nypot:[[.25,.86,190,'255,150,70',.8,8]]})}
/* 居民：st 固定不動、wp 巡邏點、run 亂跑、fol 跟著誰；sp 每秒幾格動作；L 台詞 */
const CF_N=()=>D.STAGES.filter(s=>s.type==='main'&&SAVE.clear[s.id]).length,CF_Q=()=>(SAVE.inv||[]).some(i=>SAVE.eq[i.slot]===i.id&&(i.up||0)<10);
const CF_L=[
  {k:'smith',n:'鐵匠',x:935,y:985,st:1,an:[0,1,1,2,2,1,1,2,2,3],sp:3.2,fl:1,L:()=>[CF_Q()?'你身上那件還能再敲幾下，拿來吧。':'這手感，是好貨。別弄丟了。','換裝的時候強化會跟著走，放心換。','三件一樣的拿來，我幫你熔成一件好的。']},
  {k:'watch',n:'守夜人',x:1330,y:880,wp:[[1330,880],[1055,1060],[1090,1360],[1500,1500],[1930,1370],[1960,1080],[1700,880]],v:62,hi:1,L:()=>[CF_N()>=10?'王座都空了，我還是每晚巡一圈。習慣了。':'往亡者之門走，路還長著呢。','骨塔高樓層，戰力夠就能一路攀登，不用一層一層爬。','夜裡太安靜了，你回來我就放心了。']},
  {k:'granny',n:'孟奶奶',x:1168,y:1222,st:1,an:[1,1,2,2,1,2,2,1,0,0],sp:1.6,L:()=>CF.ny()?['餃子快好了，吃完再出門。','多吃兩顆，來年骨頭硬朗。','新年快樂，今年也要平平安安。']:['湯在鍋裡，冷了就來喝一碗。','外面冷，別把骨頭凍裂了。']},
  {k:'kid',n:'小骨',x:1450,y:1180,run:[1180,1060,1800,1440],v:175,L:()=>CF.ny()?['恭喜發財！紅包拿來！','我的燈籠是羊喔！','鞭炮那邊可以點，我不敢。']:['你看到我的狗了嗎？','長大我也要當亡者之王！']},
  {k:'dog',n:'阿汪',x:1400,y:1210,fol:'kid',v:205,L:()=>['汪！','（牠把一根骨頭放在你腳邊。是你的。）','汪汪！']}];
if(CF.ny())CF_L.push({k:'lion',n:'舞獅隊',x:1625,y:1215,run:[1480,1130,1760,1330],v:70,dance:1,L:()=>['咚咚鏘！咚咚鏘！','摸摸獅頭，一年都有好彩頭。']});
for(const f of CF_L)Object.assign(f,{t:Math.random()*9,face:f.fl?-1:1,i:0,w:0,path:null,act:0,hop:0,tk:0});
{const f=cpLoad;cpLoad=async function(){if(!CF.im)cpImg('folk').then(i=>CF.im=i).catch(()=>{});return f()}}
/* 從某人的位置找路：借用主角的找路 */
function cfPath(f,x,y){const a=CP.x,b=CP.y;CP.x=f.x;CP.y=f.y;try{return cpPath(x,y)}finally{CP.x=a;CP.y=b}}
function cfStep(dt){if(!CF.im)return;const busy=CP.win||!$('modal').hidden;let near=null,nd=118;
  for(const f of CF_L){f.t+=dt;if(f.act>0)f.act-=dt;if(f.hop>0)f.hop-=dt;const d=Math.hypot(f.x-CP.x,(f.y-CP.y)*1.25);if(d<nd){nd=d;near=f}
    if(f.st)continue;const stop=f.hi&&d<105||f.act>0;f.mv=0;
    if(!stop){if(f.w>0)f.w-=dt;else if(f.fol){const q=CF_L.find(o=>o.k===f.fol),l=Math.hypot(q.x-f.x,q.y-f.y);if(l>80&&(!f.path||(f.rp=(f.rp||0)-dt)<=0)){f.rp=.6;f.path=cfPath(f,q.x-q.face*52,q.y+12)}else if(l<=62)f.path=null}
      else if(!f.path){if(f.wp){f.i=(f.i+1)%f.wp.length;f.path=cfPath(f,...f.wp[f.i])}else{const r=f.run;f.path=cfPath(f,rnd(r[0],r[2]),rnd(r[1],r[3]))}if(!f.path)f.w=1}
      if(f.path&&f.path.length){const p=f.path[0],l=Math.hypot(p[0]-f.x,p[1]-f.y),v=f.v*dt;if(l<v+2){f.path.shift();if(!f.path.length){f.path=null;if(!f.fol)f.w=f.wp?rnd(.4,2):rnd(.5,2.6);if(f.k==='kid'&&Math.random()<.35)f.hop=.9}}else{f.x+=(p[0]-f.x)/l*v;f.y+=(p[1]-f.y)/l*v*.9;f.mv=1;if(Math.abs(p[0]-f.x)>6)f.face=p[0]>f.x?1:-1}}}
    else if(f.hi)f.face=CP.x>f.x?1:-1}
  if(near!==CF.who){CF.who=near;CF.say=near&&!busy?{f:near,t:0,s:near.L()[near.tk++%near.L().length]}:null}if(CF.say&&(CF.say.t+=dt)>5.5)CF.say=null;if(busy)CF.say=null;
  // 鍋子冒煙、鞭炮
  if(CF.ny()&&Math.random()<dt*5)CP.pt.push({x:1212+rnd(-12,12),y:1206,z:96,vz:rnd(26,46),vx:rnd(2,10),l:2.2,s:26,g:1,c:'200,205,210',m:0,a:.2,t:0,vy:0});
  if(CF.fire>0){CF.fire-=dt;if((CF.ft=(CF.ft||0)-dt)<=0){CF.ft=.085;const z=rnd(20,118);for(let i=0;i<7;i++)CP.pt.push({x:1606,y:1345,z,vx:rnd(-130,130),vz:rnd(-20,130),vy:0,l:rnd(.25,.6),s:rnd(5,11),c:i%3?'255,190,80':'255,70,50',w:0,m:1,a:1,t:0});CP.pt.push({x:1606,y:1346,z,vx:rnd(-20,20),vz:30,vy:0,l:1.3,s:44,g:1,c:'170,160,160',m:0,a:.24,t:0});if(typeof sfx==='function')sfx(Math.random()<.5?'hit':'crit')}}
  cfSay()}
function cfFrame(f){if(f.act>0)return 3;if(f.hop>0)return 3;if(f.st)return f.an[Math.floor(f.t*f.sp)%f.an.length];if(f.mv)return f.dance?[1,2][Math.floor(f.t*3.2)%2]:1+Math.floor(f.t*(f.k==='dog'||f.k==='kid'?7:4))%2;return f.dance?[0,1,2,1][Math.floor(f.t*2.4)%4]:f.hi&&CF.who===f?3:0}
/* 亮度：省力模式沒有逐格打光，預先染好四種深淺 */
function cfTint(l){const k=Math.max(0,Math.min(3,Math.round(l*3)));if(k===3)return CF.im;if(!CF.tint[k]){const c=cpCv(CF.im.width,CF.im.height),x=c.getContext('2d');x.drawImage(CF.im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(6,12,24,${[.62,.42,.2][k]})`;x.fillRect(0,0,c.width,c.height);CF.tint[k]=c}return CF.tint[k]}
function cfDraw(c,f,l){const M=CF_M[f.k],i=cfFrame(f),s=.8,w=M[2]*s,h2=M[3]*s,j=f.act>0&&!f.st||f.hop>0?Math.abs(Math.sin(f.t*7))*14:f.mv?Math.abs(Math.sin(f.t*(f.dance?6:11)))*3:0;c.save();c.globalAlpha=.8;c.drawImage(cpDot('0,0,0'),f.x-w*.36,f.y-12,w*.72,24);c.globalAlpha=1;c.translate(f.x,f.y-j);c.scale(f.face,1);c.drawImage(l==null?CF.im:cfTint(l),M[0]+M[2]*i,M[1],M[2],M[3],-w/2,-h2+3,w,h2);c.restore()}
/* 主角和居民依腳底位置排好，交給 camp.js、camplite.js 畫 */
function cfActs(hero,lum){const A=[{y:CP.y,x:CP.x,me:1,d:hero}];if(CF.im)for(const f of CF_L)A.push({y:f.y,x:f.x,f,d:c=>cfDraw(c,f,lum?lum(f.x,f.y):null)});return A.sort((a,b)=>a.y-b.y)}
function cfSay(){let b=$('cpSay');if(!CF.say){if(b)b.classList.remove('on');return}if(!b){b=h('div',{id:'cpSay'},h('b'),h('span'));$('hub').append(b)}const f=CF.say.f,M=CF_M[f.k];if(b.dataset.s!==CF.say.s){b.dataset.s=CF.say.s;b.children[0].textContent=f.n;b.children[1].textContent=CF.say.s}b.classList.add('on');b.style.transform=`translate(${((f.x-CP.cx)*CP.z+innerWidth/2).toFixed(1)}px,${((f.y-M[3]*.8-8-CP.cy)*CP.z+innerHeight/2).toFixed(1)}px) translate(-50%,-100%)`}
function cfPoke(x,y){if(CF.ny()&&Math.abs(x-1600)<46&&y<1360&&y>1185){if(!(CF.fire>0)){CF.fire=2.6;for(const f of CF_L)if(f.k==='kid'||f.k==='dog'||f.k==='lion')f.act=1.6}return true}
  if(CF.ny()&&Math.abs(x-1688)<56&&y<1095&&y>975){if(typeof sfx==='function'){sfx('boom');setTimeout(()=>sfx('boom'),260);setTimeout(()=>sfx('boom'),420)}const l=CF_L.find(f=>f.k==='lion');if(l)l.act=1.8;return true}
  for(const f of[...CF_L].sort((a,b)=>b.y-a.y)){const M=CF_M[f.k];if(Math.abs(x-f.x)<M[2]*.3&&y<f.y+6&&y>f.y-M[3]*.8){f.act=1.3;const L=f.L();CF.who=f;CF.say={f,t:0,s:L[f.tk++%L.length]};if(typeof sfx==='function')sfx(f.k==='dog'?'pick':'step');return true}}return false}
{const f=cpStep;cpStep=function(dt){f(dt);cfStep(dt)}}
