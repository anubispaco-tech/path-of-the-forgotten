/* 被遺忘者之路 · 裝備特效（v1.33.0）
 * 一張蓋在最上層的畫布負責介面特效（強化、合成、開箱、結算），用到才跑；場上的掉寶用 3D 小牌子＋光柱
 * 份量跟著 SAVE.fxl：精簡只留結果不放粒子 */
'use strict';
const GF={cv:null,x:null,L:[],run:0,t:0,k:1,slow:0,bp:null,smith:null,log:null,lw:[],spr:{}};
const GF_C=['#c9c2ae','#6fe06a','#5aa8ff','#c07bff','#ffb63a','#ff4a34'];           // 稀有度的光
const gfLv=()=>SAVE&&SAVE.fxl==='lo'||matchMedia('(prefers-reduced-motion:reduce)').matches?0:SAVE&&SAVE.fxl==='hi'?1.4:1;
Object.assign(SOUNDS,{
  forge(t,k){noise('bandpass',3400*k,1500,4,.07,.5,t);tone('triangle',1480*k,1380*k,.34,.16,t);tone('sine',2790*k,2700*k,.22,.09,t);tone('sine',170,70,.1,.45,t)},
  forgeBig(t){noise('lowpass',1800,120,.8,.5,.55,t);tone('sine',90,36,.45,.7,t);[659,880,1109,1319].forEach((f,i)=>tone('triangle',f,0,.5,.13,t+.03+i*.05));noise('highpass',5200,0,1,.6,.07,t+.1)},
  gather(t){noise('bandpass',300,2600,1.4,.62,.22,t);tone('sine',160,620,.62,.12,t)},
  drop(t,k){tone('triangle',520*k,780*k,.12,.13,t);noise('bandpass',900,400,2,.09,.25,t)},
  rare(t,k){[523,784,1047,1568].forEach((f,i)=>tone('triangle',f*k,0,.6,.12,t+i*.06));tone('sine',62,38,.6,.6,t);noise('highpass',4800,0,1,.8,.06,t+.08)}});

/* ================= 介面畫布 ================= */
function gfSpr(col){if(GF.spr[col])return GF.spr[col];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,col);g.addColorStop(.5,col+'55');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return GF.spr[col]=c}
function gfRaySpr(col){const k='r'+col;if(GF.spr[k])return GF.spr[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);for(let i=0;i<14;i++){const a=i/14*Math.PI*2+(i%3)*.11,w=.05+(i*7%5)*.022,r=(i%2?1:.72)*126,g=x.createRadialGradient(0,0,8,0,0,r);g.addColorStop(0,col+'00');g.addColorStop(.2,col+'18');g.addColorStop(.42,col+'aa');g.addColorStop(.65,col+'44');g.addColorStop(1,col+'00');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-w)*r,Math.sin(a-w)*r);x.lineTo(Math.cos(a+w)*r,Math.sin(a+w)*r);x.fill()}return GF.spr[k]=c}
function gfAdd(o){o.t=-(o.d||0);GF.L.push(o);if(GF.L.length>420)GF.L.splice(0,GF.L.length-420);if(GF.run)return;
  if(!GF.cv){GF.cv=h('canvas',{id:'gfx'});document.body.append(GF.cv);GF.x=GF.cv.getContext('2d')}
  GF.k=Math.min(devicePixelRatio||1,1.5);GF.cv.width=innerWidth*GF.k;GF.cv.height=innerHeight*GF.k;GF.cv.hidden=false;GF.run=1;GF.t=performance.now();requestAnimationFrame(gfTick)}
function gfTick(now){const dt=Math.min(.05,(now-GF.t)/1000),x=GF.x,K=GF.k;GF.t=now;x.setTransform(K,0,0,K,0,0);x.clearRect(0,0,innerWidth,innerHeight);
  for(let i=0;i<GF.L.length;i++){const p=GF.L[i];p.t+=dt;if(p.t<0)continue;if(!p.on){p.on=1;p.start&&p.start()}const u=p.t/p.life;if(u>=1){GF.L.splice(i--,1);p.end&&p.end();continue}gfDraw[p.k](x,p,u,dt)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(GF.L.length)requestAnimationFrame(gfTick);else{GF.run=0;GF.cv.hidden=true;GF.cv.width=GF.cv.height=1}}
const gfDraw={
  spark(x,p,u,dt){p.vy+=p.g*dt;p.vx*=1-1.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const l=.028;x.globalCompositeOperation='lighter';x.globalAlpha=1-u*u;x.strokeStyle=u<.35?'#fff3cf':p.c;x.lineWidth=p.w*(1-u*.6);x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*l,p.y-p.vy*l);x.stroke()},
  ember(x,p,u,dt){p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(p.t*5+p.ph)*14)*dt;x.globalCompositeOperation='lighter';x.globalAlpha=Math.sin(Math.min(1,u*1.2)*Math.PI*.83);const s=p.w*(1-u*.5);x.drawImage(gfSpr(p.c),p.x-s/2,p.y-s/2,s,s)},
  flash(x,p,u){x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*(p.a||1);const s=p.r*2*(.55+.6*Math.sqrt(u));x.drawImage(gfSpr(p.c),p.x-s/2,p.y-s/2,s,s)},
  ring(x,p,u){const r=p.r*(1-Math.pow(1-u,3));x.globalCompositeOperation='lighter';x.globalAlpha=(1-u)*.9;x.strokeStyle=p.c;x.lineWidth=Math.max(.5,p.w*(1-u));x.beginPath();x.arc(p.x,p.y,r,0,7);x.stroke()},
  rays(x,p,u){const s=p.r*2*(.5+.5*Math.min(1,u*5));x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,u*8)*Math.min(1,(1-u)*1.7)*.85;x.save();x.translate(p.x,p.y);x.rotate(p.t*.35);x.drawImage(gfRaySpr(p.c),-s/2,-s/2,s,s);x.rotate(-p.t*.8);x.drawImage(gfRaySpr(p.c),-s*.36,-s*.36,s*.72,s*.72);x.restore()},
  /* 鐵鎚：右上舉起 → 砸在目標上 → 彈開 */
  ham(x,p,u){const im=GF.smith;if(!im||!im.naturalWidth)return;const q=p.t,H=p.h,W=H*im.naturalWidth/im.naturalHeight;let a,al=1;
    if(q<p.hit*.6){const k=q/(p.hit*.6);a=.55+.5*k;al=Math.min(1,k*3)}else if(q<p.hit){const k=(q-p.hit*.6)/(p.hit*.4);a=1.05-1.6*k*k}else{const k=(q-p.hit)/(p.life-p.hit);a=-.55+.42*Math.sin(Math.min(1,k*1.6)*Math.PI*.6);al=1-Math.max(0,k-.35)/.65}
    if(q>=p.hit&&!p.done){p.done=1;p.fn&&p.fn()}
    x.globalCompositeOperation='source-over';x.globalAlpha=al;x.save();x.translate(p.x+H*.78,p.y+H*.36);x.rotate(a-.62);x.drawImage(im,-W/2,-H*.93,W,H);x.restore()}};
const gfR=(a,b)=>a+Math.random()*(b-a);
function gfSparks(x,y,n,c,o={}){n=Math.round(n*gfLv());for(let i=0;i<n;i++){const a=(o.dir==null?-Math.PI/2:o.dir)+gfR(-1,1)*(o.sp||1.25),v=gfR(.35,1)*(o.v||430);gfAdd({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:o.g==null?900:o.g,life:gfR(.35,.8)*(o.l||1),c,w:gfR(1.2,2.8),d:o.d||0})}}
function gfEmbers(x,y,n,c,o={}){n=Math.round(n*gfLv());for(let i=0;i<n;i++)gfAdd({k:'ember',x:x+gfR(-1,1)*(o.w||50),y:y+gfR(-.4,1)*(o.h||30),vx:gfR(-16,16),vy:gfR(-95,-35),life:gfR(.8,1.7),c,w:gfR(4,11),ph:gfR(0,6),d:(o.d||0)+gfR(0,.35)})}
function gfBurst(x,y,r,big,z){if(!gfLv())return;const c=GF_C[r]||GF_C[0],s=(big?1:.6)*(z||1);gfAdd({k:'flash',x,y,r:150*s,c,life:.42});gfAdd({k:'flash',x,y,r:66*s,c:'#ffffff',life:.2});gfAdd({k:'ring',x,y,r:170*s,c,w:9*s,life:.5});if(big||r>=4)gfAdd({k:'rays',x,y,r:210*s,c,life:z&&z<.8?.9:r>=4?1.9:1.2});gfSparks(x,y,(r>=4?34:20)*s,c,{sp:Math.PI,v:480*s,g:420});gfEmbers(x,y,(r>=4?18:8)*s,c,{w:70*s,h:50*s})}
const gfAt=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]};
const gfSm=()=>{if(!GF.smith){GF.smith=new Image();GF.smith.src='assets/paint/fx_smith.webp'}return GF.smith};
/* 大字：強化到整十數 */
function gfBig(x,y,t,c){const e=h('div',{cls:'gfBig',style:`left:${x}px;top:${y}px;--c:${c}`},t);document.body.append(e);setTimeout(()=>e.remove(),1300)}
function gfShake(e,k){if(!e||!gfLv()||!e.animate)return;e.animate([{transform:'none'},{transform:`translate(${-3*k}px,${4*k}px)`},{transform:`translate(${3*k}px,${-2*k}px)`},{transform:`translate(${-1*k}px,${1*k}px)`},{transform:'none'}],{duration:190})}

/* ================= 強化 ================= */
const gfMile=(a,b,cap)=>{for(let k=10;k<=40;k+=10)if(a<k&&b>=k)return k;return b===cap&&a<b?b:0};
/* 敲一下：el 是圖示，hit 時火花；big 為里程碑 */
function gfHit(el,r,o={}){const[x,y,w]=gfAt(el);if(!w)return;if(!gfLv()){o.fn&&o.fn();return}gfSm();const H=Math.max(110,Math.min(190,w*2));
  gfAdd({k:'ham',x,y,h:H,hit:.2,life:.5,d:o.d||0,fn(){sfx(o.big?'forgeBig':'forge',o.p||gfR(.92,1.1));gfSparks(x,y+w*.12,o.big?46:20,'#ffae3c',{v:o.big?620:440});gfAdd({k:'flash',x,y,r:w*(o.big?1.8:.95),c:'#ffb648',life:.24});if(o.big)gfBurst(x,y,Math.max(3,r),true,Math.max(.45,Math.min(1,w/84)));gfShake($('modalBox'),o.big?1.6:.7);
    if(el.animate)el.animate([{transform:'scale(1.16,.84)',filter:'brightness(2.2)'},{transform:'scale(.95,1.06)',filter:'brightness(1.3)'},{transform:'none',filter:'none'}],{duration:260});try{navigator.vibrate&&navigator.vibrate(o.big?35:10)}catch(e){}o.fn&&o.fn()}})}
function gfForge(it,from){const el=document.querySelector('#modalBox .itemCard>.gi');if(!el)return;const cap=D.RARITY[it.r].cap,m=gfMile(from,it.up,cap);gfHit(el,it.r,{big:!!m,p:.9+it.up*.012,fn(){const t=document.querySelector('#modalBox .itemCard h2');if(t&&t.animate)t.animate([{transform:'scale(1.22)',filter:'brightness(1.9)'},{transform:'none',filter:'none'}],{duration:320});if(m){const[x,y,w]=gfAt(el);gfBig(x,y-w*.1,'+'+m,GF_C[Math.max(3,it.r)])}}})}
/* 一鍵強化：逐件敲，數字往上跳 */
function gfAuto(items,n){const rows=items.map(x=>{const b=h('b',null,'+'+x.from);return{x,b,e:h('div',{cls:'loot',style:'--rc:'+D.RARITY[x.it.r].col},svg(gearIc(x.it)),h('span',null,x.it.n),b)}});
  showModal(h('div',{cls:'resHead'},h('h2',null,`強化 ${n} 次`)),h('div',{cls:'resLoot gfA'},...rows.map(r=>r.e)),h('div',{cls:'row'},h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'收下')));
  if(!gfLv()){for(const r of rows)r.b.textContent='+'+r.x.up;return}
  setTimeout(()=>rows.forEach((r,i)=>{if(!r.e.isConnected)return;const m=gfMile(r.x.from,r.x.up,D.RARITY[r.x.it.r].cap);gfHit(r.e.firstChild,r.x.it.r,{d:i*.3,big:!!m,p:.86+i*.07,fn(){const t0=performance.now(),go=()=>{const k=Math.min(1,(performance.now()-t0)/360);r.b.textContent='+'+Math.round(r.x.from+(r.x.up-r.x.from)*k);if(k<1&&r.b.isConnected)requestAnimationFrame(go);else if(k>=1){r.b.style.color=GF_C[Math.max(4,r.x.it.r)];r.b.animate&&r.b.animate([{transform:'scale(1.5)'},{transform:'none'}],{duration:240})}};go()}})}),380)}

/* ================= 合成：三件飛進中間融成一件 ================= */
{const f=mergeOne;mergeOne=function(list){const S=list.map(it=>[it,gearIc(it),it.r]),r=f(list),src=S.filter(([it])=>it===r||!SAVE.inv.includes(it)).slice(0,3).map(([,ic,q])=>[ic,q]);GF.last={src,it:r,r:r.r};if(GF.log)GF.log.push(GF.last);return r}}
const gfTile=(ic,r,cls)=>h('div',{cls:'it q'+r+(cls?' '+cls:''),style:'--rc:'+D.RARITY[r].col},svg(ic,'gi'));
function gfMerge(o,more,n){const it=o.it,R=D.RARITY[it.r],T=o.src.map(([ic,r],i)=>{const e=gfTile(ic,r,'gfS');e.style.setProperty('--i',i);return e}),res=gfTile(gearIc(it),it.r,'gfR'),st=h('div',{cls:'gfM'},...T,res),lo=!gfLv();
  const info=h('div',{cls:'gfI'},h('b',{style:'color:'+R.col},it.n+(it.up?' +'+it.up:'')),h('small',null,`${R.n}，裝等 ${it.lv}`)),g=more&&more.length>1?lootGrid(more,[]):null;if(g)g.classList.add('gfG');
  const box=[h('div',{cls:'resHead'},h('h2',null,n>1?`合成 ${n} 次`:'三件合一')),st,info,g,h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>itemModal(it)}},'查看'),h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'收下'))];
  showModal(...box.filter(Boolean));const mb=$('modalBox');mb.classList.toggle('gfOn',!lo);if(lo){st.classList.add('done');return}
  const done=()=>{if(!st.isConnected||st.classList.contains('done'))return;st.classList.add('done');mb.classList.remove('gfOn');const[x,y]=gfAt(res);sfx(it.r>=4?'rare':'forgeBig');gfBurst(x,y,it.r,true);gfShake(mb,1.4);try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}};
  const t0=setTimeout(()=>{if(!st.isConnected)return;st.classList.add('go');sfx('gather');const[x,y]=gfAt(st);for(let i=0;i<16*gfLv();i++){const a=Math.random()*6.28,d=gfR(90,150);gfAdd({k:'spark',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.2,vy:-Math.sin(a)*d*2.2,g:0,life:.5,c:GF_C[it.r],w:2,d:gfR(.05,.5)})}setTimeout(done,760)},360);st.addEventListener('click',()=>{clearTimeout(t0);done()})}
/* 全部合成：主角是稀有度最高的那一件 */
function gfMergeAll(){GF.log=[];const n=mergeAll(),L=GF.log;GF.log=null;rebuildHero();renderHub();if(!n){closeModal();return}const alive=L.filter((q,i)=>SAVE.inv.includes(q.it)&&!L.slice(i+1).some(w=>w.it===q.it));alive.sort((a,b)=>b.r-a.r||b.it.lv-a.it.lv);gfMerge(alive[0],alive.map(q=>q.it),n)}

/* ================= 稀有裝備揭曉：開箱、結算、無邊際選裝 ================= */
function gfReveal(sel,rar,wait,gap){if(!gfLv())return;setTimeout(()=>{let k=0;for(const e of document.querySelectorAll(sel)){const r=rar(e);if(r<4)continue;const d=k++*gap;if(k>4)break;setTimeout(()=>{if(!e.isConnected)return;const t=e.querySelector('svg')||e,q=gfAt(t);if(!q[2]||q[1]<0||q[1]>innerHeight)return;gfBurst(q[0],q[1],r,true,Math.min(.5,q[2]/130));sfx('rare',1+k*.04)},d*1000)}},wait)}
{const f=showModal;showModal=function(...k){$('modalBox').classList.remove('gfOn');const r=f(...k),L=[...$('modalBox').querySelectorAll('.pulls>.pl')];if(L.length&&gfLv())L.forEach((e,i)=>{const q=+(e.className.match(/\br(\d)/)||[])[1];if(q>=4)setTimeout(()=>{if(!e.isConnected)return;const[x,y,w]=gfAt(e.querySelector('svg')||e);if(w){gfBurst(x,y,q,true,q>=5?.55:.42);sfx('rare')}},(.18+i*.085+.34)*1000)});return r}}
{const f=itemModal;itemModal=function(it){const r=f(it),c=document.querySelector('#modalBox .itemCard');if(c)c.classList.add('q'+it.r);return r}}
{const f=endRun;endRun=function(w){gfLootOff();const r=f(w);if(!RUN||RUN.ended)gfReveal('#resLoot .lgG .it',e=>+(e.className.match(/\bq(\d)/)||[])[1]||0,700,.28);return r}}
{const f=enPickGear;enPickGear=function(r){f(r);gfReveal('#enCh .pc.gc',e=>e.classList.contains('r-m')?5:e.classList.contains('r-l')?4:0,160,.16)}}

/* ================= 掉寶：小牌子從首領身上噴出來，落地立起光柱，最後飛進主角 ================= */
function gfTex(it,cb){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),t=new T.CanvasTexture(c);let n=2;const a=new Image(),b=new Image(),go=()=>{if(--n)return;x.drawImage(a,0,0,128,128);x.drawImage(b,14,14,100,100);t.needsUpdate=true};a.onload=b.onload=go;a.onerror=b.onerror=()=>0;a.src=`assets/paint/us_slot${it.r||''}.webp`;b.src=ptUrl('i_'+gearIc(it));return t}
let GF_BEAM=null;const gfBeamT=()=>{if(GF_BEAM)return GF_BEAM;const c=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d'),d=x.createImageData(32,128);for(let j=0;j<128;j++)for(let i=0;i<32;i++){const u=Math.abs(i-15.5)/15.5,v=1-j/127,a=Math.pow(Math.max(0,1-u),2.1)*Math.pow(1-v,1.25)*Math.min(1,v*14+.25),k=(j*32+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=a*255}x.putImageData(d,0,0);return GF_BEAM=new T.CanvasTexture(c)};
function gfLoot(items,x,z){if(!items||!items.length||!PT.on()||G.mode!=='run')return;const L=items.slice().sort((a,b)=>a.r-b.r).slice(-6),n=L.length;
  L.forEach((it,i)=>{const c=GF_C[it.r],m=new T.Sprite(new T.SpriteMaterial({map:gfTex(it),transparent:true,depthTest:false,depthWrite:false,fog:false})),b=new T.Sprite(new T.SpriteMaterial({map:gfBeamT(),color:c,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false,blending:T.AdditiveBlending})),g=glow(c,.01,null,.8);
    b.center.set(.5,0);m.renderOrder=6;b.renderOrder=5;g.renderOrder=5;scene.add(m,b);const a=(n>1?i/(n-1)-.5:0),tx=clamp(clamp(x,-HX+3.6,HX-3.6)+a*Math.min(7.6,(n-1)*1.95),-HX+1,HX-1),tz=clamp(z+2-Math.abs(a)*1.6,-HZ+1.4,HZ-1.4);
    GF.lw.push({it,m,b,g,x0:x,z0:z,tx,tz,t:-.12-i*.11,air:.55,fly:-1,go:1.15+n*.11+(L[n-1].r>=4?.45:0)-i*.05})})}
function gfLootOff(){for(const q of GF.lw){scene.remove(q.m,q.b,q.g);q.m.material.map.dispose();q.m.material.dispose();q.b.material.dispose()}GF.lw.length=0;GF.slow=0}
function gfLootUpd(dt){const lv=gfLv();for(let i=GF.lw.length-1;i>=0;i--){const q=GF.lw[i];q.t+=dt;const vis=q.t>0;q.m.visible=q.b.visible=q.g.visible=vis;if(!vis)continue;let X=q.tx,Z=q.tz,Y=.95+Math.sin(q.t*4)*.08,s=1.7,o=1;const r=q.it.r;
  if(q.t<q.air){const k=q.t/q.air;X=lerp(q.x0,q.tx,k);Z=lerp(q.z0,q.tz,k);Y=.95+Math.sin(k*Math.PI)*2.8;s=.6+1.1*k;o=0}
  else if(!q.land){q.land=1;sfx(r>=4?'rare':'drop',.9+r*.08);ringFx(q.tx,q.tz,1.3+r*.35,GF_C[r],.45);if(lv)emit(q.tx,.3,q.tz,GF_C[r],6+r*3,3.6,.5,{up:2.6,gr:7});if(r>=4){shake=Math.max(shake,.22);if(lv){GF.slow=.5;lightFlash(q.tx,q.tz,GF_C[r],3)}}}
  const u=q.t-q.go;if(u>0){const k=Math.min(1,u/.34),e=k*k;X=lerp(q.tx,P.x,e);Z=lerp(q.tz,P.z,e);Y=lerp(.95,1.1,e)+Math.sin(k*Math.PI)*.8;s=1.7*(1-.7*e);o=1-k;if(k>=1){scene.remove(q.m,q.b,q.g);q.m.material.map.dispose();q.m.material.dispose();q.b.material.dispose();GF.lw.splice(i,1);sfx('pick');pop(P.x,1.1,P.z,GF_C[r],1.6+r*.3,.25);continue}}
  const w=Math.min(1,(q.t-q.air)/.2)*o;q.m.position.set(X,Y,Z);q.m.scale.set(s,s,1);q.g.position.set(X,Y,Z);q.g.scale.setScalar((1.5+r*.22)*s);q.b.position.set(X,.05,Z);q.b.material.opacity=Math.max(0,w)*(.62+.08*r)*(.88+.12*Math.sin(q.t*9));q.b.scale.set((1+r*.24)*(.9+.1*Math.sin(q.t*7)),2.4+r*1.5,1)}}
{const f=updRings;updRings=function(dt){f(dt);if(GF.lw.length)gfLootUpd(dt)}}
{const f=killEnemy;killEnemy=function(e,s){const a=!e.dead;f(e,s);if(a&&e.boss)GF.bp=[e.x,e.z]}}
{const f=towerSegClear;towerSegClear=function(){const B=RUN.tw.bank,n=B.gear.length;f();const p=GF.bp||[P.x,P.z-2];gfLoot(B.gear.slice(n),p[0],p[1])}}
{const f=clearCombat;clearCombat=function(){gfLootOff();return f()}}
/* 精簡：火框也關掉 */
const gfCls=()=>document.body.classList.toggle('fxlo',!!SAVE&&SAVE.fxl==='lo');
{const f=renderHub;renderHub=function(){gfCls();return f()}}
/* 視窗關掉就收掉還在播的光 */
{const f=closeModal;closeModal=function(){GF.L.length=0;document.querySelectorAll('.gfBig').forEach(e=>e.remove());return f()}}
