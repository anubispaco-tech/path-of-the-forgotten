/* 被遺忘者之路 · 可走動的營地（v1.39 試玩、v1.40 起為電腦版預設；手機不載入。設定頁或 ?camp=0 可換回傳統版面）
 * 起因：Yomi 覺得電腦版還是手機那套動線，想把功能變成場景裡的地點、角色縮小、場景圖做成能走的地圖
 * 作法：地面一張、建築與樹各自一張（tools/build_camp.py），依腳底位置排序，所以能走到建築前後
 * 打光：另一張小畫布疊燈光再相乘；會亮的部位從原圖自動挑出來另外疊，讓它呼吸
 * 舊的營地頁照常產生，走到地點就把那一頁當視窗打開，規則與按鈕不變 */
'use strict';
const CP={W:3000,H:1900,flag:false,ok:0,on:false,im:{},em:{},E:[],L:[],pt:[],x:1500,y:1120,cx:1500,cy:945,z:1,face:.35,mv:0,path:null,win:'',near:null,hov:null,t:0,rnd:null};
try{const q=new URLSearchParams(location.search).get('camp');if(q!=null)localStorage.setItem('pof_camp',q==='0'?'0':'1');CP.flag=localStorage.getItem('pof_camp')!=='0'}catch(e){CP.flag=true}
/* 地點：x、y 是站著打開的位置；r 是靠近的距離 */
const CP_S=[
  {id:'tabStage',n:'亡者之門',s:'出征與世界地圖',k:'m',im:'gate',x:1500,y:742,h:350},
  {id:'tabGear',n:'鐵匠鋪',s:'裝備、強化、合成',k:'i',im:'forge',x:840,y:915,h:400,dot:'gearDot'},
  {id:'tabGacha',n:'召喚祭壇',s:'開寶箱',k:'g',im:'altar',x:2170,y:925,h:400},
  {id:'tabTal',n:'星象石碑',s:'天賦',k:'t',im:'star',x:2150,y:1518,h:395,dot:'talDot'},
  {id:'tabQuest',n:'公告板',s:'任務',k:'j',im:'board',x:1165,y:822,h:250,dot:'questDot'},
  {id:'tabLook',n:'換裝帳篷',s:'外觀與幻化',k:'c',im:'tent',x:850,y:1470,h:385}];
/* 擺設：圖、腳底中心 x y、寬、腳印（橢圓半徑，0 不擋）、選項 */
const CP_B=[['ruin',1500,520,1260,[610,95]],['gate',1500,705,300,[150,52]],['forge',800,868,430,[195,92]],['altar',2210,872,440,[212,86]],['star',2190,1466,330,[152,66]],['tent',800,1418,430,[196,84]],['board',1120,785,225,[104,30]],
  ['fire',1492,1010,128,[56,26]],['lamp',1330,800,52,[12,7]],['lamp',1690,800,52,[12,7],1],['lamp',1060,1120,52,[12,7],1],['lamp',1930,1130,52,[12,7]],['lamp',1330,1370,52,[12,7]],
  ['crates',1035,905,96,[44,20]],['crates',2445,960,104,[48,22],1],['cart',1840,785,140,[60,26]],['graves',1880,1560,110,[48,20]],['graves',2010,1610,96,[42,18],1],['graves',1120,1600,104,[46,20]],['skulls',2420,1330,96,[42,20]],['skulls',1015,1440,78,[34,16]],
  ['fence',1390,1660,120,[56,20]],['fence',1498,1602,120,[56,20]],['rock',560,1130,130,[56,28]],['rock',2540,1180,140,[60,30],1],['rock',1690,1640,112,[48,24]],['tree0',560,1010,330,[52,26]],['tree1',2470,790,270,[42,22]],['tree1',1270,1560,230,[38,20],1],['tree0',2490,1590,340,[54,28],1]];
/* 會亮的部位：位置用圖的比例；[u,v,半徑,顏色,亮度,閃爍] */
const CP_G={gate:[[.49,.5,300,'60,255,205',.95,1.4],[.085,.6,120,'90,255,150',.75,9],[.69,.76,120,'90,255,150',.75,9]],forge:[[.65,.62,300,'255,140,50',1.15,8],[.51,.67,90,'255,180,90',.6,5]],altar:[[.5,.6,330,'165,95,255',.95,1.7],[.325,.09,110,'190,120,255',.6,2.1],[.67,.09,110,'190,120,255',.6,2.4],[.135,.22,110,'190,120,255',.6,1.9],[.85,.23,110,'190,120,255',.6,2.6],[.5,.72,200,'255,190,110',.45,7]],star:[[.47,.35,330,'90,190,255',.95,1.2]],tent:[[.52,.55,260,'255,190,120',.85,4]],board:[[.9,.42,190,'255,190,110',.85,6]],lamp:[[.72,.45,250,'255,185,100',.9,6]],fire:[[.5,.3,520,'255,150,70',1.5,9]],ruin:[[.5,.32,430,'130,175,255',.9,.8],[.33,.4,200,'90,230,170',.4,1.5],[.67,.4,200,'90,230,170',.4,1.7]],tree0:[[.28,.5,130,'255,160,80',.6,5],[.68,.5,130,'255,160,80',.6,6]],skulls:[[.5,.2,140,'255,190,110',.6,8]]};
const cpImg=n=>new Promise((y,n2)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n2;i.src=ptUrl('cp_'+n)});
const cpCv=(w,h2)=>{const c=document.createElement('canvas');c.width=w;c.height=h2;return c};
const campOn=()=>CP.flag&&CP.ok===1&&DK.on&&PT.on()&&G.mode==='hub';
async function cpLoad(){if(CP.ok)return;CP.ok=2;try{const N=['ground',...Object.keys(CP_M)];await Promise.all(N.map(async n=>CP.im[n]=await cpImg(n)));for(const n in CP_G)CP.em[n]=cpEmis(CP.im[n],n);cpBuild();CP.ok=1;cpSync();if(G.mode==='hub')renderHub()}catch(e){CP.ok=0;CP.flag=false;console.error('camp',e)}}
/* 從圖裡挑出發光的像素：夠亮、夠鮮豔，色相在範圍內 */
const CP_H={gate:[90,190],forge:[8,50],altar:[245,300],star:[170,225],tent:[20,50],board:[22,50],lamp:[18,55],ruin:[95,235],tree0:[8,50],skulls:[20,55],fire:[400,400]};
function cpEmis(im,n){const w=Math.min(520,im.width),k=w/im.width,c=cpCv(w,Math.round(im.height*k)),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),a=d.data,H=CP_H[n];
  for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;let hu=0;if(mx>mn){const q=mx-mn;hu=mx===r?((g-b)/q+6)%6*60:mx===g?((b-r)/q+2)*60:((r-g)/q+4)*60}const v=clamp((mx-(n==='gate'?95:150))/85,0,1)*clamp((s-.34)/.3,0,1);a[i+3]=hu>=H[0]&&hu<=H[1]?a[i+3]*v:0}
  x.putImageData(d,0,0);const s=cpCv(Math.max(8,c.width>>3),Math.max(8,c.height>>3)),y=s.getContext('2d');y.imageSmoothingQuality='high';y.filter='blur(1.6px)';y.drawImage(c,0,0,s.width,s.height);return{c,s}}
/* 外圍一圈樹，當作邊界 */
function cpBuild(){const R=seeded(41),E=[];for(const[n,x,y,w,f,fl]of CP_B)E.push({n,x,y,w,h:w*CP.im[n].height/CP.im[n].width,f,fl:!!fl,a:1});
  const put=(x,y,d)=>{const q=R(),n=q<.5?'tree2':q<.86?'tree3':'tree1',w=(n==='tree2'?205:n==='tree3'?170:215)*(.85+R()*.4);E.push({n,x,y,w,h:w*CP.im[n].height/CP.im[n].width,f:[w*.17,w*.09],fl:R()<.5,a:1,sw:R()*6})};
  for(let r=0;r<4;r++)for(let i=0;i<46;i++){const a=i/46*TAU+(r&1)*.068+R()*.05,rx=1190+r*105+R()*50,ry=760+r*75+R()*30,x=1500+Math.cos(a)*rx,y=1080+Math.sin(a)*ry;if(x<-80||x>CP.W+80||y<300||y>CP.H+190)continue;if(y<560&&x>840&&x<2160)continue;put(x,y)}
  for(const[x,y]of[[700,620],[850,560],[2170,560],[2330,640],[1010,600],[1995,600]])put(x,y);
  E.sort((a,b)=>a.y-b.y);CP.E=E;
  // 走路格子：40 一格
  const S=CP.gs=40,w=CP.gw=Math.ceil(CP.W/S),h2=CP.gh=Math.ceil(CP.H/S),g=CP.g=new Uint8Array(w*h2);for(let j=0;j<h2;j++)for(let i=0;i<w;i++)if(cpHit((i+.5)*S,(j+.5)*S,6))g[j*w+i]=1;
  CP.fog=Array.from({length:16},()=>({x:R()*CP.W,y:300+R()*1500,r:260+R()*340,v:8+R()*16,p:R()*6}));CP.fly=Array.from({length:46},()=>({x:350+R()*2300,y:560+R()*1150,p:R()*9,c:R()<.6?'150,255,170':'150,205,255',z:20+R()*80}));
  const f=CP.fgS=cpCv(128,128),x=f.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.62)');q.addColorStop(.55,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);CP.sp={}}
/* 染色的光點，快取 */
function cpDot(c){let s=CP.sp[c];if(!s){s=CP.sp[c]=cpCv(128,128);const x=s.getContext('2d');x.drawImage(CP.fgS,0,0);x.globalCompositeOperation='source-in';x.fillStyle=`rgb(${c})`;x.fillRect(0,0,128,128)}return s}
function cpHit(x,y,r){const ex=(x-1500)/(1150+r*0),ey=(y-1085)/700;if(ex*ex+ey*ey>1||y<620&&Math.abs(x-1500)>230)return true;for(const e of CP.E){if(!e.f||!e.f[0])continue;const rx=e.f[0]+r+9,ry=e.f[1]+r*.6+6,dx=(x-e.x)/rx,dy=(y-(e.y-e.f[1]*.8))/ry;if(dx*dx+dy*dy<1)return true}return false}
/* 找路：八方向 A*，再拉直 */
function cpPath(tx,ty){const S=CP.gs,w=CP.gw,h2=CP.gh,g=CP.g,cl=(x,y)=>{let i=clamp(x/S|0,0,w-1),j=clamp(y/S|0,0,h2-1);if(!g[j*w+i])return j*w+i;for(let r=1;r<9;r++){let b=-1,bd=1e9;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){const p=i+a,q=j+c;if(p<0||q<0||p>=w||q>=h2||g[q*w+p])continue;const d=Math.hypot((p+.5)*S-x,(q+.5)*S-y);if(d<bd){bd=d;b=q*w+p}}if(b>=0)return b}return-1},s=cl(CP.x,CP.y),t=cl(tx,ty);if(s<0||t<0)return null;
  const G0=new Float32Array(w*h2).fill(1e9),F=new Float32Array(w*h2).fill(1e9),from=new Int32Array(w*h2).fill(-1),op=[s],tx0=t%w,ty0=t/w|0,H=k=>Math.hypot(k%w-tx0,(k/w|0)-ty0);G0[s]=0;F[s]=H(s);let gd=0;
  while(op.length&&gd++<6000){let bi=0;for(let i=1;i<op.length;i++)if(F[op[i]]<F[op[bi]])bi=i;const k=op.splice(bi,1)[0];if(k===t)break;const i=k%w,j=k/w|0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(!a&&!c)continue;const p=i+a,q=j+c;if(p<0||q<0||p>=w||q>=h2||g[q*w+p]||a&&c&&(g[j*w+p]||g[q*w+i]))continue;const n=q*w+p,d=G0[k]+(a&&c?1.414:1);if(d<G0[n]){if(G0[n]>1e8)op.push(n);G0[n]=d;F[n]=d+H(n);from[n]=k}}}
  if(from[t]<0&&t!==s)return null;const P0=[];for(let k=t;k>=0&&k!==s;k=from[k])P0.push([(k%w+.5)*S,((k/w|0)+.5)*S]);P0.reverse();const direct=!cpHit(tx,ty,0);if(P0.length&&direct)P0[P0.length-1]=[tx,ty];else if(direct)P0.push([tx,ty]);
  const see=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/18);for(let i=1;i<=n;i++)if(cpHit(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,3))return false;return true},O=[];let c=[CP.x,CP.y],i=0;while(i<P0.length){let j=P0.length-1;while(j>i&&!see(c,P0[j]))j--;O.push(P0[j]);c=P0[j];i=j+1}return O}

/* ================= 視窗 ================= */
function cpOpen(id){if(!campOn())return;CP.path=null;CP.hold=false;CP.win=id;document.body.classList.add('cpWin');const s=CP_S.find(q=>q.id===id);$('cpBar').children[0].textContent=s?s.n:'';CP.quiet=1;switchTab(id);CP.quiet=0;const t=$(id);t.scrollTop=0;if(typeof sfx==='function')sfx('door');cpMode()}
function cpClose(){if(!CP.win)return;CP.win='';document.body.classList.remove('cpWin');CP.quiet=1;switchTab('tabStage');CP.quiet=0;cpMode()}
{const f=switchTab;switchTab=function(id){if(campOn()&&!CP.quiet)return cpOpen(id);return f(id)}}
{const f=renderHub;renderHub=function(){const r=f.apply(this,arguments);cpSync();return r}}
{const f=dkCheck;dkCheck=function(){f();cpSync()}}
/* 下方遊玩模式：沿用出征頁的入口，狀態文字也一樣 */
const CP_MD=[['出征','','sc_crypt'],['無盡模式','.enStrip:not(.tkStrip):not(.dgStrip):not(.gtStrip)','sc_snowf'],['遠征','.tkStrip','sc_trial'],['亡者競技場','.arStrip','sc_colo'],['走位生存','.dgStrip','sc_volc']];
function cpMode(){const b=$('cpMode');if(!b)return;const box=$('tabStage'),S=scList(),k=SC.i==null?scStart():SC.i,run=SAVE.run;b.replaceChildren(...CP_MD.map(([n,q,im],i)=>{const e=q&&box.querySelector(q),bt=e&&e.querySelector('button'),off=q&&(!bt||bt.disabled),tx=!q?run?'副本進行中':S[k]?S[k].name:'':e?e.querySelector('span').textContent:'通關第一章解鎖';
  return h('button',{type:'button',cls:'cpM'+(off?' off':''),disabled:off,on:{click:()=>{if(!q)return cpOpen('tabStage');const z=$('tabStage').querySelector(q),y=z&&z.querySelector('button');if(y)y.click()}}},h('i',{style:`background-image:url(${ptUrl(!q&&S[k]?'sc_'+S[k].theme:im)})`}),h('b',null,n),h('small',null,tx.split('，')[0].slice(0,16)))}))}
function cpSync(){const on=campOn(),b=document.body;if(CP.flag&&!CP.ok&&DK.on&&typeof SAVE!=='undefined'&&SAVE)cpLoad();if(on&&!$('camp')){const hb=$('hub'),cv=h('canvas',{id:'camp'});hb.prepend(cv);CP.cv=cv;CP.c=cv.getContext('2d',{alpha:false});CP.lc=cpCv(8,8);CP.lx=CP.lc.getContext('2d');cpInput(cv);
    hb.querySelector('.hubBody').prepend(h('div',{id:'cpBar'},h('b',null,''),h('button',{type:'button','aria-label':'關閉',on:{click:cpClose}},'關閉',h('kbd',null,'Esc'))));hb.append(h('div',{id:'cpLab'},...CP_S.map(s=>s.el=h('button',{type:'button',cls:'cpL',on:{click:()=>cpGo(s),pointerenter:()=>CP.hov=s,pointerleave:()=>{if(CP.hov===s)CP.hov=null}}},h('b',null,s.n,s.d=h('em',null,'!')),h('small',null,h('kbd',null,s.k.toUpperCase()),s.s)))),h('div',{id:'cpMode'}),h('div',{id:'cpTip'},'WASD 走動，點地面也可以；靠近地點按 E，或直接按快捷鍵'))}
  if(on!==CP.on){CP.on=on;b.classList.toggle('camp',on);if(on){cpSize();CP.win='';b.classList.remove('cpWin');cpMode();setTimeout(()=>{const t=$('cpTip');if(t)t.classList.add('off')},9000)}else b.classList.remove('cpWin')}
  if(on){for(const s of CP_S)if(s.d)s.d.hidden=!s.dot||!$(s.dot)||$(s.dot).hidden;if(!CP.win)cpMode()}}
function cpSize(){if(!CP.cv)return;const w=innerWidth,h2=innerHeight,d=Math.min(devicePixelRatio||1,Math.sqrt(3.2e6/(w*h2)));CP.d=d;CP.cv.width=Math.round(w*d);CP.cv.height=Math.round(h2*d);CP.z=Math.max(h2/1190,w/2050);CP.lc.width=Math.ceil(w/5);CP.lc.height=Math.ceil(h2/5)}
addEventListener('resize',()=>{if(CP.on)cpSize()});

/* ================= 操作 ================= */
const cpW=(x,y)=>[CP.cx+(x-innerWidth/2)/CP.z,CP.cy+(y-innerHeight/2)/CP.z];
function cpGo(s){if(CP.win||!$('modal').hidden)return;if(Math.hypot(CP.x-s.x,CP.y-s.y)<70||CP.want===s&&CP.path)return cpOpen(s.id);CP.want=s;CP.path=cpPath(s.x,s.y);if(!CP.path)cpOpen(s.id)}
function cpPick(x,y){for(const e of[...CP.E].reverse()){const s=CP_S.find(q=>q.im===e.n);if(!s)continue;if(x>e.x-e.w*.42&&x<e.x+e.w*.42&&y<e.y&&y>e.y-e.h*.92)return s}return null}
function cpInput(cv){cv.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=cpW(e.clientX,e.clientY),s=cpPick(x,y);if(cfPoke(x,y))return;if(s)return cpGo(s);CP.want=null;CP.hold=true;CP.hT=0;CP.mx=e.clientX;CP.my=e.clientY;CP.path=cpPath(x,y);CP.ping={x,y,t:0}});
  cv.addEventListener('pointermove',e=>{CP.mx=e.clientX;CP.my=e.clientY;const[x,y]=cpW(e.clientX,e.clientY);const s=cpPick(x,y);if(s||CP.hov&&!CP.hovL)CP.hov=s;cv.style.cursor=s?'pointer':'default'});addEventListener('pointerup',()=>CP.hold=false)}
addEventListener('keydown',e=>{if(!CP.on||!campOn()||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase(),md=!$('modal').hidden;if(md)return;if(k==='escape'){if(CP.win){e.preventDefault();e.stopImmediatePropagation();cpClose()}return}
  if((k==='e'||k==='enter')&&CP.near&&!CP.win){e.preventDefault();return cpOpen(CP.near.id)}const s=CP_S.find(q=>q.k===k);if(s){e.preventDefault();CP.win===s.id?cpClose():cpOpen(s.id)}});

/* ================= 每一格 ================= */
function cpStep(dt){CP.t+=dt;let dx=0,dy=0;const busy=CP.win||!$('modal').hidden;if(!busy){if(keys.has('a')||keys.has('arrowleft'))dx--;if(keys.has('d')||keys.has('arrowright'))dx++;if(keys.has('w')||keys.has('arrowup'))dy--;if(keys.has('s')||keys.has('arrowdown'))dy++;
    if(dx||dy){CP.path=null;CP.want=null}else if(CP.hold&&(CP.hT+=dt)>.22){CP.path=null;const[x,y]=cpW(CP.mx,CP.my),l=Math.hypot(x-CP.x,y-CP.y);if(l>30){dx=(x-CP.x)/l;dy=(y-CP.y)/l}}
    else if(CP.path&&CP.path.length){const p=CP.path[0],l=Math.hypot(p[0]-CP.x,p[1]-CP.y);if(l<9){CP.path.shift();if(!CP.path.length){CP.path=null;const w=CP.want;CP.want=null;if(w)cpOpen(w.id)}}else{dx=(p[0]-CP.x)/l;dy=(p[1]-CP.y)/l}}}
  const l=Math.hypot(dx,dy);CP.mv+=((l>0?1:0)-CP.mv)*Math.min(1,dt*10);if(l>0){const v=(CP.want?430:345)*dt/l,vx=dx*v,vy=dy*v*.82,x0=CP.x,y0=CP.y;if(!cpHit(CP.x+vx,CP.y,0))CP.x+=vx;if(!cpHit(CP.x,CP.y+vy,0))CP.y+=vy;
      if(CP.x===x0&&CP.y===y0&&!cpHit(x0,y0,0)){for(const s of[1,-1]){const a=Math.atan2(vy,vx)+s*1.1,ax=Math.cos(a)*v,ay=Math.sin(a)*v;if(!cpHit(x0+ax,y0+ay,0)){CP.x+=ax;CP.y+=ay;break}}}else if(cpHit(CP.x,CP.y,0)){CP.x+=vx;CP.y+=vy}
      if(Math.abs(dx)>.12||Math.abs(dy)>.12)CP.face=Math.atan2(Math.abs(dx)<.2?.25*(Math.sin(CP.face)<0?-1:1):dx,dy||.35);if((CP.stp=(CP.stp||0)-dt)<=0){CP.stp=.27;CP.pt.push({x:CP.x+rnd(-8,8),y:CP.y,vx:-dx*14,vy:-6,t:0,l:.5,s:16,c:'120,120,105',m:0,a:.28})}}
  CP.near=null;let b=125;for(const s of CP_S){const d=Math.hypot(s.x-CP.x,(s.y-CP.y)*1.2);if(d<b){b=d;CP.near=s}}
  const vw=innerWidth/CP.z/2,vh=innerHeight/CP.z/2,tx=clamp(CP.x,vw+130,CP.W-vw-130),ty=clamp(CP.y-175,vh+170,CP.H-vh-40),q=1-Math.exp(-dt*(CP.boot?7:99));CP.boot=1;CP.cx+=(tx-CP.cx)*q;CP.cy+=(ty-CP.cy)*q;
  if(hubChar){hubChar.root.rotation.y=CP.face;if(hubChar.one==='Cheer')hubChar.one=null;const w=l>0?'Running_A':'Idle';if(hubChar.cur!==w)play(hubChar,w,.12);hubChar.mixer.update(dt)}
  // 粒子：營火、鐵匠鋪煙囪與火星、火盆、祭壇
  const lo=SAVE.fxl==='lo',P0=(o)=>{if(CP.pt.length<(lo?90:260))CP.pt.push(Object.assign({t:0,vx:0,vy:0,m:1,a:1},o))},ch=(r)=>Math.random()<r*dt*(lo?.45:1);
  for(let i=0;i<2;i++)if(ch(38))P0({x:1492+rnd(-26,26),y:985+rnd(-8,8),z:14,vz:rnd(80,150),vx:rnd(-9,9),l:rnd(.4,.8),s:rnd(30,52),c:Math.random()<.5?'255,120,30':'255,190,80',sh:1,f:1});if(ch(7))P0({x:1492+rnd(-20,20),y:985,z:60,vz:rnd(90,190),vx:rnd(-30,30),l:rnd(1,2),s:5,c:'255,200,110',w:1});if(ch(2.5))P0({x:1492,y:985,z:120,vz:50,vx:rnd(4,16),l:3,s:60,g:1,c:'90,95,100',m:0,a:.12});
  if(ch(3))P0({x:710,y:868,z:432,vz:38,vx:rnd(6,18),l:4,s:36,g:1,c:'120,125,135',m:0,a:.2});if(ch(4))P0({x:866+rnd(-10,10),y:872,z:165,vz:rnd(60,140),vx:rnd(-50,50),l:rnd(.5,1),s:4,c:'255,190,90',w:1});
  for(const[x,z]of[[1376,155],[1557,88]])if(ch(14))P0({x:x+rnd(-7,7),y:708,z,vz:rnd(35,80),l:rnd(.4,.7),s:rnd(14,24),c:'80,255,150',sh:1});if(ch(8))P0({x:2210+rnd(-120,120),y:875+rnd(-40,20),z:80,vz:rnd(25,60),l:rnd(1.2,2.4),s:rnd(5,9),c:'190,130,255',w:1});if(ch(6))P0({x:2180+rnd(-90,90),y:1466,z:rnd(60,300),vz:rnd(8,24),l:rnd(1,2),s:rnd(4,8),c:'130,210,255',w:1});if(ch(5))P0({x:1497+rnd(-40,40),y:712,z:rnd(60,250),vy:rnd(18,50),vz:-10,l:1.4,s:rnd(5,10),c:'90,255,205',w:1});
  for(let i=CP.pt.length-1;i>=0;i--){const p=CP.pt[i];p.t+=dt;if(p.t>=p.l){CP.pt.splice(i,1);continue}p.x+=(p.vx+(p.w?Math.sin(p.t*5+p.s*9)*16:0))*dt;p.y+=p.vy*dt;p.z=(p.z||0)+(p.vz||0)*dt}
  if(CP.ping&&(CP.ping.t+=dt)>.5)CP.ping=null}
function cpFl(s,sp){return .86+.14*Math.sin(CP.t*sp+s)*Math.sin(CP.t*sp*.37+s*2.1)+(sp>4?.05*Math.sin(CP.t*sp*2.3+s):0)}
function cpDraw(){const c=CP.c,d=CP.d,z=CP.z*d,W=CP.cv.width,H=CP.cv.height,ox=W/2-CP.cx*z,oy=H/2-CP.cy*z,t=CP.t,lo=SAVE.fxl==='lo',vx0=-ox/z-60,vx1=(W-ox)/z+60,vy0=-oy/z-60,vy1=(H-oy)/z+60;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#070b0b';c.fillRect(0,0,W,H);c.setTransform(z,0,0,z,ox,oy);c.imageSmoothingQuality='high';c.drawImage(CP.im.ground,0,0);
  const sh=(x,y,w,h2,a)=>{c.globalAlpha=a;c.drawImage(cpDot('0,0,0'),x-w/2,y-h2/2,w,h2);c.globalAlpha=1};
  const V=CP.E.filter(e=>e.x+e.w/2>vx0&&e.x-e.w/2<vx1&&e.y+40>vy0&&e.y-e.h<vy1);for(const e of V)sh(e.x,e.y-(e.f?e.f[1]*.7:6),e.w*1.18,(e.f?e.f[1]*3.4:26)+16,.85);sh(CP.x,CP.y,86,32,.9);
  if(CP.ping){const k=CP.ping.t/.5;c.globalAlpha=1-k;c.strokeStyle='#d8ffe0';c.lineWidth=2.5;c.beginPath();c.ellipse(CP.ping.x,CP.ping.y,8+26*k,4+12*k,0,0,TAU);c.stroke();c.globalAlpha=1}
  const hero=()=>{const R=hubChar&&hubChar.rig;if(!R||!R.on)return;const s=.36,w=850*s,h2=670*s,f=hubChar.back?hubChar.face:-hubChar.face,b=CP.mv*Math.abs(Math.sin(t*11))*3;c.save();c.translate(CP.x,CP.y-b);c.scale(f,1);const lw=lwCv(R),LD=()=>{if(lw){c.globalCompositeOperation='lighter';c.drawImage(lw,-450*s,-605*s,w,h2);c.globalCompositeOperation='source-over'}};if(!hubChar.back)LD();c.drawImage(R.cv,-450*s,-605*s,w,h2);if(hubChar.back)LD();c.restore()};
  const hl=CP.hov||CP.near;const AC=cfActs(hero);for(const e of V){while(AC.length&&e.y>AC[0].y)AC.shift().d(c);
    // 主角走到後面時，前面那棟變透明
    const cov=e.y>CP.y&&Math.abs(e.x-CP.x)<e.w*.42&&CP.y-20>e.y-e.h&&e.h>120;e.a+=((cov?.42:1)-e.a)*.12;c.globalAlpha=e.a;const im=CP.im[e.n];c.save();c.translate(e.x,e.y);if(e.fl)c.scale(-1,1);if(e.sw!=null&&!lo)c.transform(1,0,Math.sin(t*.8+e.sw)*.012+Math.sin(t*2.1+e.sw*3)*.004,1,0,0);c.drawImage(im,-e.w/2,-e.h,e.w,e.h);
    if(e.n==='gate'){const px=(.49-.5)*e.w,py=-e.h*.5,rx=e.w*.152,ry=e.h*.262;c.save();c.beginPath();c.ellipse(px,py,rx,ry,0,0,TAU);c.clip();c.translate(px,py);c.scale(1,ry/rx);for(const[sp,al]of[[-.42,.85],[.27,.35]]){c.save();c.globalAlpha=e.a*al;if(al<.5)c.globalCompositeOperation='lighter';c.rotate(t*sp);const s=1.42;c.drawImage(im,im.width*.325,im.height*.215,im.width*.33,im.height*.57,-rx*s,-rx*s,rx*2*s,rx*2*s);c.restore()}c.restore()}
    const g=CP.em[e.n];if(g){c.globalCompositeOperation='lighter';const on=hl&&hl.im===e.n?.35:0,p=.5+.5*Math.sin(t*1.7+e.x);c.globalAlpha=e.a*(.35+.4*p+on);c.drawImage(g.c,-e.w/2,-e.h,e.w,e.h);if(!lo){c.globalAlpha=e.a*(.55+.35*p+on);c.drawImage(g.s,-e.w/2,-e.h,e.w,e.h)}}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  for(const q of AC)q.d(c);
  // 不發光的煙塵
  for(const p of CP.pt)if(!p.m){const k=p.t/p.l,s=p.s*(p.g?1+k*1.8:1);c.globalAlpha=p.a*Math.sin(Math.PI*Math.min(1,k*1.05));c.drawImage(cpDot(p.c),p.x-s/2,p.y-(p.z||0)-s/2,s,s)}c.globalAlpha=1;
  // 打光：小畫布疊燈，再和畫面相乘
  const L=CP.lx,lw=CP.lc.width,lh=CP.lc.height,lz=CP.z*lw/innerWidth,lx=lw/2-CP.cx*lz,ly=lh/2-CP.cy*lz;L.setTransform(1,0,0,1,0,0);L.globalCompositeOperation='source-over';L.globalAlpha=1;L.fillStyle='rgb(122,140,168)';L.fillRect(0,0,lw,lh);L.setTransform(lz,0,0,lz,lx,ly);L.globalCompositeOperation='lighter';
  const lit=(x,y,r,col,a)=>{L.globalAlpha=Math.min(1,a);L.drawImage(cpDot(col),x-r,y-r*.72,r*2,r*1.44);if(a>1){L.globalAlpha=a-1;L.drawImage(cpDot(col),x-r,y-r*.72,r*2,r*1.44)}};
  for(const e of V){const g=CP_G[e.n];if(g)g.forEach((q,i)=>lit(e.x+(e.fl?.5-q[0]:q[0]-.5)*e.w,e.y-e.h*(1-q[1])+(e.n==='lamp'?60:40),q[2]*1.25,q[3],q[4]*cpFl(e.x+i*3,q[5])*.9))}lit(CP.x,CP.y-40,210,'190,215,235',.3);
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.drawImage(CP.lc,0,0,W,H);c.setTransform(z,0,0,z,ox,oy);
  // 發光的東西疊在打光之後
  c.globalCompositeOperation='lighter';if(!lo)for(const e of V){const g=CP_G[e.n];if(g)g.forEach((q,i)=>{const r=q[2]*.62;c.globalAlpha=.3*q[4]*cpFl(e.x+i*3,q[5])*e.a;c.drawImage(cpDot(q[3]),e.x+(e.fl?.5-q[0]:q[0]-.5)*e.w-r,e.y-e.h*(1-q[1])-r,r*2,r*2)})}
  for(const p of CP.pt)if(p.m){const k=p.t/p.l,s=p.s*(p.sh?1-k*.75:1);c.globalAlpha=p.a*(p.sh?.62:1)*Math.min(1,(1-k)*2.4,k*9);c.drawImage(cpDot(p.f&&k>.55?'220,50,15':p.c),p.x-s/2,p.y-p.z-s*(p.f?.75:.5),s,s*(p.f?1.5:1))}
  if(!lo){for(const f of CP.fly){const x=f.x+Math.sin(t*.31+f.p)*90,y=f.y+Math.cos(t*.23+f.p*2)*50-f.z,a=Math.max(0,Math.sin(t*1.1+f.p*5));c.globalAlpha=a*.85;c.drawImage(cpDot(f.c),x-6,y-6,12,12);c.globalAlpha=a*.2;c.drawImage(cpDot(f.c),x-24,y-24,48,48)}
    // 玫瑰窗的月光斜照下來
    c.globalAlpha=.1+.025*Math.sin(t*.5);const g=c.createLinearGradient(1500,200,1500,900);g.addColorStop(0,'rgba(150,190,255,1)');g.addColorStop(1,'rgba(120,170,255,0)');c.fillStyle=g;for(const[a,b]of[[-70,-330],[-5,-60],[60,250]]){c.beginPath();c.moveTo(1500+a-38,150);c.lineTo(1500+a+38,150);c.lineTo(1500+b+130,930);c.lineTo(1500+b-130,930);c.fill()}
    c.globalCompositeOperation='source-over';for(const f of CP.fog){const x=(f.x+t*f.v)%(CP.W+900)-450,y=f.y+Math.sin(t*.2+f.p)*30;if(x+f.r<vx0||x-f.r>vx1)continue;c.globalAlpha=.105;c.drawImage(cpDot('150,180,190'),x-f.r*1.6,y-f.r*.42,f.r*3.2,f.r*.84)}}
  // 邊緣暗角
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';if(!CP.vg||CP.vg.w!==W||CP.vg.h!==H){const g=c.createRadialGradient(W/2,H*.52,H*.38,W/2,H*.52,Math.hypot(W,H)*.56);g.addColorStop(0,'rgba(3,6,8,0)');g.addColorStop(1,'rgba(3,6,8,.82)');CP.vg={w:W,h:H,g}}c.fillStyle=CP.vg.g;c.fillRect(0,0,W,H);
  // 名牌
  for(const s of CP_S){const e=CP.E.find(q=>q.n===s.im),x=(e.x-CP.cx)*CP.z+innerWidth/2,y0=(e.y-e.h-14-CP.cy)*CP.z+innerHeight/2,up=y0>(x<430||x>innerWidth-340?150:96),y=up?y0:(e.y+44-CP.cy)*CP.z+innerHeight/2,q=s.el;const vis=x>40&&x<innerWidth-40&&y>110&&y<innerHeight-150;q.style.visibility=vis?'':'hidden';if(vis)q.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;q.classList.toggle('on',hl===s)}}
{const f=updWorld;let was=false;updWorld=function(dt){const on=CP.on&&campOn();if(!on){if(was){was=false;window.__scCover=false;cpSync()}return f(dt)}was=true;window.__scCover=true;if(CP.win)CP.dim=1;cpStep(dt);cpDraw()}}
function cpSet(v){CP.flag=v;try{localStorage.setItem('pof_camp',v?'1':'0')}catch(e){}if(v&&CP.ok===1||!v){cpSync();if(G.mode==='hub')switchTab('tabStage')}else cpSync()}
addEventListener('load',()=>setTimeout(cpSync,600))

/* ================= 裝備視窗的滑鼠操作（電腦版共用）：移上去看比較，右鍵直接換上 ================= */
const TP={el:null,id:null};
const tpItem=b=>b&&b.dataset.id&&SAVE.inv.find(i=>String(i.id)===b.dataset.id);
function tpCard(it,tag){const r=D.RARITY[it.r],fx=it.fx&&D.GEAR_FX.find(f=>f.id===it.fx),S=it.sock.filter(Boolean);return h('div',{cls:'tpC q'+it.r,style:'--rc:'+r.col},tag?h('small',{cls:'tg'},tag):null,h('div',{cls:'hd'},svg(gearIc(it),'gi'),h('div',null,h('b',null,it.n+(it.up?' +'+it.up:'')),h('span',null,r.n+D.SLOTS[it.slot].n+'　Lv'+it.lv))),...statLine(gearStats(it)).map(t=>h('div',{cls:'ln'},t)),fx?h('div',{cls:'fx'},'✦ '+fx.d):null,...S.map(s=>h('div',{cls:'rn2',style:'--sc:'+D.RUNES[s.sys].col},'◆ '+runeName(s)+'　'+runeLine(s))))}
function tpShow(b){const it=tpItem(b);if(!it||!$('modal').hidden)return tpHide();if(TP.id===it.id&&TP.el)return;tpHide();TP.id=it.id;const eq=SAVE.eq[it.slot]===it.id,cur=SAVE.inv.find(i=>i.id===SAVE.eq[it.slot]),A=tpCard(it,eq?'裝備中':'');if(!eq){const t=cmpTable(it);if(t)A.append(t)}A.append(h('p',{cls:'ky'},eq?'左鍵：強化、符文':'右鍵：換上　左鍵：強化、符文、分解'));
  const e=TP.el=h('div',{id:'gTip'},A,!eq&&cur?tpCard(cur,'身上這件'):null);document.body.append(e);const r=b.getBoundingClientRect(),w=e.offsetWidth,h2=e.offsetHeight,z=parseFloat(getComputedStyle(e).zoom)||1,W=w*(e.getBoundingClientRect().width/w>1.01?1:z),H=e.getBoundingClientRect().height;const ww=e.getBoundingClientRect().width;let x=r.right+12;if(x+ww>innerWidth-8)x=r.left-ww-12;x=clamp(x,8,Math.max(8,innerWidth-ww-8));const y=clamp(r.top-20,8,Math.max(8,innerHeight-H-8)),k=e.getBoundingClientRect().width/w||1;e.style.left=x/z+'px';e.style.top=y/z+'px';b.removeAttribute('title')}
function tpHide(){if(TP.el)TP.el.remove();TP.el=null;TP.id=null}
{const box=$('tabGear'),hit=e=>e.target.closest&&e.target.closest('.it[data-id],.slot[data-id]');
  box.addEventListener('pointerover',e=>{if(!DK.on||e.pointerType!=='mouse')return;const b=hit(e);b?tpShow(b):tpHide()});box.addEventListener('pointerleave',tpHide);box.addEventListener('scroll',tpHide,{passive:true});box.addEventListener('pointerdown',e=>{if(e.button===0)tpHide()});
  box.addEventListener('contextmenu',e=>{if(!DK.on)return;const b=hit(e),it=tpItem(b);if(!it)return;e.preventDefault();tpHide();if(SAVE.eq[it.slot]===it.id){toast('這件已經穿在身上');return}const y=box.scrollTop,m=equipIt(it);save();rebuildHero();renderHub();box.scrollTop=y;sfx('pick');toast(m||'已換上「'+it.n+'」');const s=box.querySelector('.slot[data-id="'+it.id+'"]');if(s){s.classList.add('eqIn');setTimeout(()=>s.classList.remove('eqIn'),700)}})}
{const f=renderGear;renderGear=function(){tpHide();const r=f.apply(this,arguments);if(DK.on){const s=$('tabGear').querySelector('.gsort>span');if(s)s.replaceChildren('移上去看比較，右鍵直接換上　',h('u',{cls:'dl up'},'▲'),'變強　',h('u',{cls:'dl dn'},'▼'),'較弱')}return r}}
