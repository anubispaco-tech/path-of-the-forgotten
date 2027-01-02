/* 被遺忘者之路 · 發光部位（v1.35.0）
 * 不重畫圖：從原圖挑出「眼睛、火焰、符文、岩漿、燭光」這些又亮又豔的像素，另外做成一層讓它明滅、扭動、暈光
 * 用在：場景圖與首領立繪（DOM 畫布）、營火（貼在 3D 背景上）、戰鬥中的怪與首領（著色器）、主角眼睛（拆件畫布） */
'use strict';
/* 範圍 [色相起, 色相迄, 最低彩度, 最低亮度, x0,y0,x1,y1(可省略)]；k 動態種類沿用 LV */
const GL_B={
  warden:{r:[[85,168,.4,.5]],k:'flame',c:['#35d86a','#d6ffd8'],n:.35},inquis:{r:[[18,62,.42,.9]],k:'holy',c:['#ffb03a','#fff2c8'],n:.8},mushking:{r:[[66,135,.45,.66]],k:'drip',c:['#8cf03a','#eaffb8'],n:.8},
  wyrm:{r:[[180,225,.42,.9]],k:'frost',c:['#6fc8ff','#f0fcff'],n:.8},demonB:{r:[[178,232,.3,.84]],k:'flame',c:['#3a9cff','#d0f4ff']},demonR:{r:[[6,54,.6,.86]],k:'flame',c:['#ff5a14','#ffe08a']},
  hydra:{r:[[60,135,.62,.72]],k:'drip',c:['#8cf03a','#eaffb0']},goblinking:{r:[[14,48,.7,.86]],k:'flame',c:['#ff7a1e','#ffe08a'],n:.3},pharaoh:{r:[[170,205,.4,.72]],k:'holy',c:['#3ad8ff','#e0fbff'],n:.6},
  stardragon:{r:[[195,262,.42,.84]],k:'void',c:['#6a7cff','#e0e8ff'],n:.6},boneking:{r:[[135,176,.4,.55]],k:'flame',c:['#2fd890','#d8ffec'],n:.4},magmaking:{r:[[4,52,.68,.84]],k:'flame',c:['#ff5a10','#ffe08a']},
  salamander:{r:[[4,52,.68,.84]],k:'flame',c:['#ff5a10','#ffe08a'],n:.8},scarabqueen:{r:[[160,190,.4,.5]],k:'holy',c:['#38e0c8','#e0fff8'],n:.5},sandwyrm:{r:[[145,186,.4,.55]],k:'holy',c:['#38e0b8','#e0fff4'],n:.4},
  sleepless:{r:[[22,50,.6,.8]],k:'holy',c:['#ffb02a','#fff0c0'],n:.8},
  seraph:{r:[[34,58,.62,.9]],k:'holy',c:['#ffc83a','#fff6d8'],n:.9},
  gardenq:{r:[[38,58,.6,.86]],k:'holy',c:['#ffb03a','#fff2c8'],n:.8},
  drownqueen:{r:[[160,192,.42,.6]],k:'frost',c:['#3ae0d0','#e0fffa'],n:.5},
  tombking:{r:[[345,12,.72,.62]],k:'flame',c:['#ff2a2a','#ffb0a0'],n:.4}};
/* 立繪（第一格）的眼睛位置：加一圈光暈與橫向光芒 */
const GL_E={warden:[[161,122],[181,122]],mushking:[[147,174],[181,174]],wyrm:[[338,136]],demonB:[[124,109],[143,105]],demonR:[[124,109],[143,105]],hydra:[[227,110],[319,77],[398,121]],pharaoh:[[147,100],[169,100]],stardragon:[[326,98]],boneking:[[234,82],[253,82]],magmaking:[[201,83],[217,83]],salamander:[[493,160]],scarabqueen:[[241,94],[259,94]],sandwyrm:[[247,74]],tombking:[[223,92],[238,92]]};
/* 小怪只在戰鬥中微微發亮 */
const GL_M={ashbat:[8,48,.6,.8],ashskel:[8,52,.6,.85],astromancer:[190,292,.4,.8],banshee:[130,185,.3,.8],bomber:[8,42,.7,.9],brute:[88,155,.5,.6],comet:[185,232,.3,.9],courtnec:[88,165,.42,.6],frostghost:[178,212,.25,.93],ghoul:[344,14,.6,.5],
  golem:[185,222,.5,.9],gshaman:[12,48,.7,.9],guard:[344,14,.62,.5],headsman:[344,14,.62,.5],hexer:[118,175,.4,.6],hywirl:[38,62,.3,.9],iceguard:[182,212,.5,.9],icemin:[182,212,.5,.9],imp:[24,54,.6,.9],jackal:[162,198,.5,.6],lavahound:[8,54,.6,.88],
  lavaimp:[14,54,.6,.88],maggolem:[8,54,.65,.8],marblegolem:[186,222,.4,.85],minion:[96,165,.45,.5],mummy:[172,205,.4,.7],necro:[338,12,.6,.5],obgargoyle:[108,175,.5,.55],obsknight:[8,48,.7,.82],royalguard:[138,180,.5,.7],sandpriest:[344,14,.6,.5],
  scrapbot:[18,48,.8,.88],skyknight:[186,212,.6,.7],stargoyle:[186,218,.4,.85],sunseer:[22,48,.7,.94],tombguard:[168,198,.5,.65],dustdevil:[38,62,.22,.93],tarcher:[160,190,.45,.7],gsnow:[180,210,.4,.8],gcrow:[180,210,.4,.85],gbee:[70,110,.55,.8],gsun:[40,62,.6,.95],gscare:[14,40,.8,.9],tmage:[160,190,.45,.7],tpriest:[160,190,.4,.7],tjelly:[160,195,.35,.8],tshield:[160,190,.45,.7],teel:[160,190,.45,.7],tanchor:[160,190,.45,.7],tpuffer:[60,95,.5,.8],gladiator:[344,14,.7,.6],zguard:[36,58,.6,.85],zowl:[24,50,.7,.85],zlion:[36,58,.62,.92],zeye:[22,54,.66,.85],zpriest:[24,58,.62,.9],zbell:[36,56,.66,.92],zscribe:[38,58,.62,.9],zmirror:[38,58,.66,.92],rcult:[268,318,.4,.6],rtent:[24,50,.6,.8],reye:[22,50,.55,.8],rdrake:[24,50,.55,.75],rbrute:[262,300,.4,.5],rface:[255,300,.45,.45],rmaw:[20,46,.55,.75],rpod:[262,318,.35,.6]};
/* 場景：火把、窗、岩漿、菇、極光…。e 火星顏色與每秒幾顆 */
const GL_S={abbey:{r:[[338,20,.5,.74],[20,50,.5,.88]],e:['#ff5a3a',2]},abyss:{r:[[4,54,.6,.78]],e:['#ff7a1e',9]},colo:{r:[[12,52,.5,.8],[185,222,.28,.72,0,.22,1,.46]],e:['#ffa03a',3]},crypt:{r:[[128,180,.34,.5]],e:['#3affa0',4]},
  desert:{r:[[14,50,.55,.88,0,.44,1,.8],[30,55,.3,.93,.4,.36,.62,.52]],e:['#ffb04a',4]},drown:{r:[[160,192,.34,.6]],e:['#5affe6',4]},garden:{r:[[34,58,.3,.8,.2,.05,.7,.45]],e:['#ffb86a',4]},temple:{r:[[28,52,.42,.5]],e:['#ffd27a',4]},rift:{r:[[255,315,.3,.42]],e:['#b46aff',4]},dune:{r:[[28,56,.4,.94,.2,.24,.9,.46]]},frost:{r:[[180,216,.12,.88,.2,.28,.8,.66]],e:['#d8f4ff',2]},goblin:{r:[[10,50,.6,.8]],e:['#ff8a2a',7]},
  grove:{r:[[52,125,.4,.62]],e:['#c8ff6a',5]},hall:{r:[[22,54,.45,.82],[95,165,.4,.6]],e:['#ffc05a',3]},sky:{r:[[215,285,.3,.72]],e:['#a8a0ff',5]},snowf:{r:[[118,185,.35,.4,0,0,1,.44]],w:2.4},summon:{r:[[255,315,.35,.62],[160,215,.3,.7],[20,50,.5,.85]],e:['#c07aff',6]},
  swamp:{r:[[34,80,.42,.68],[90,160,.35,.62]],e:['#b8e86a',4]},throne:{r:[[130,182,.36,.46]],e:['#3affa8',4]},trial:{r:[[10,48,.6,.84],[186,222,.32,.74]],e:['#ff9a3a',8]},volc:{r:[[4,54,.62,.8]],e:['#ff7a1e',10]},title:{r:[[88,175,.4,.44],[346,14,.6,.45]],e:['#5aff7a',5]}};
const GL={L:{},t:0,next:0,scan:0,noise:null};
const glOn=()=>PT.on()&&!(SAVE&&SAVE.fxl==='lo')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 從圖上取出發光層；b 為提亮量 */
function glLayer(im,sx,sy,sw,sh,W,H,R,b){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,sx,sy,sw,sh,0,0,W,H);let d;try{d=x.getImageData(0,0,W,H)}catch(e){return null}
  const D=d.data,E=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*4,al=D[k+3];if(!al)continue;const r=D[k],g=D[k+1],B=D[k+2],M=Math.max(r,g,B),n=Math.min(r,g,B),c=M-n,V=M/255,S=M?c/M:0;let m=0;if(V>.38){let hu=0;if(c)hu=60*(M===r?((g-B)/c+6)%6:M===g?(B-r)/c+2:(r-g)/c+4);
      for(const q of R){if(q[4]!=null){const u=i/W,v=j/H;if(u<q[4]||u>q[6]||v<q[5]||v>q[7])continue}const ok=q[0]<=q[1]?hu>=q[0]&&hu<=q[1]:hu>=q[0]||hu<=q[1];if(ok)m=Math.max(m,Math.min(1,Math.max(0,(S-q[2])*6+.15))*Math.min(1,Math.max(0,(V-q[3])*7+.1))*(S>q[2]-.02&&V>q[3]-.01?1:0))}}
    D[k+3]=al*m;if(m>.3){if(b){D[k]=Math.min(255,r*b+22);D[k+1]=Math.min(255,g*b+22);D[k+2]=Math.min(255,B*b+22)}if((i*7+j*13)%11===0)E.push([i,j])}}
  if(E.length<3)return null;x.putImageData(d,0,0);const s=document.createElement('canvas'),q=6;s.width=Math.ceil(W/q);s.height=Math.ceil(H/q);const y=s.getContext('2d');const h1=document.createElement('canvas');h1.width=Math.ceil(W/2);h1.height=Math.ceil(H/2);h1.getContext('2d').drawImage(cv,0,0,h1.width,h1.height);y.drawImage(h1,0,0,s.width,s.height);const s2=document.createElement('canvas');s2.width=Math.ceil(W/17);s2.height=Math.ceil(H/17);s2.getContext('2d').drawImage(s,0,0,s2.width,s2.height);
  const ys=E.map(e=>e[1]),xs=E.map(e=>e[0]),avg=a=>a.reduce((p,v)=>p+v,0)/a.length;return{cv,bl:s,b2:s2,E,lo:E.slice().sort((a,b)=>b[1]-a[1]).slice(0,Math.max(3,E.length>>2)),t0:Math.min(...ys),t1:Math.max(...ys),cx:avg(xs),cy:avg(ys)}}
function glNoise(){if(GL.noise)return GL.noise;const n=64,c=document.createElement('canvas');c.width=n;c.height=n*2;const x=c.getContext('2d'),d=x.createImageData(n,n*2),P=Array.from({length:14},()=>[1+(Math.random()*3|0),1+(Math.random()*5|0),Math.random()*6.28,Math.random()*.6+.4]);for(let j=0;j<n*2;j++)for(let i=0;i<n;i++){let v=0,w=0;for(const p of P){v+=p[3]*Math.sin(6.2832*(p[0]*i/n+p[1]*j/(n*2))+p[2]);w+=p[3]}v=v/w*2.4;const k=(j*n+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*Math.min(1,Math.max(.06,.5+v*.75))}x.putImageData(d,0,0);return GL.noise=c}
const glImg=n=>{const o=GL.L[n];if(o)return o.ok?o:null;const q=GL.L[n]={im:new Image()};q.im.onload=()=>q.ok=1;q.im.src=ptUrl(n);return null};

/* ================= 場景背景 ================= */
function glBg(host,name,key){const S=GL_S[key];if(!S)return null;const im=glImg(name);if(!im)return 0;const W=240,H=Math.round(W*im.im.naturalHeight/im.im.naturalWidth),V=im.V||(im.V=glLayer(im.im,0,0,im.im.naturalWidth,im.im.naturalHeight,W,H,S.r,1.3)||{});if(!V.cv)return null;
  const cv=h('canvas',{cls:'glBg'});cv.width=W;cv.height=H;host.prepend(cv);const x=cv.getContext('2d'),Q=[],w=S.w||.9;
  return{cv,draw(t,dt){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,W,H);const st=4,y0=Math.max(0,(V.t0-6)&~3),y1=Math.min(H,V.t1+6);for(let y=y0;y<y1;y+=st)x.drawImage(V.cv,0,y,W,st,Math.sin(y*.16+t*5)*w+Math.sin(y*.05-t*2.1)*w,y,W,st+.5);
    x.globalCompositeOperation='destination-in';const N=glNoise(),nh=H*.9,o=(t*34)%nh;for(let k=-1;k<3;k++)x.drawImage(N,0,k*nh-o,W,nh+1);
    x.globalCompositeOperation='lighter';x.globalAlpha=.44+.2*Math.sin(t*2.3)+.1*Math.sin(t*7.1);x.drawImage(V.bl,0,0,W,H);x.globalAlpha=.42+.16*Math.sin(t*1.6+1)+.08*Math.sin(t*9);x.drawImage(V.b2,0,0,W,H);
    if(S.e&&Math.random()<S.e[1]*dt){const p=V.E[Math.random()*V.E.length|0];lvAdd(Q,{k:'e',x:p[0],y:p[1],vx:(Math.random()-.5)*9,vy:-9-Math.random()*14,l:1.2+Math.random()*1.4,s:1.1+Math.random()*1.3,c:S.e[0],h:'#ffffff'})}lvDraw(x,Q,dt)}}}

/* ================= 首領立繪 ================= */
function glBoss(el,id){const S=GL_B[id];if(!S)return null;const im=glImg('c_'+id);if(!im)return 0;const M=PT.meta['c_'+id]||(PT.meta.chars||{})['c_'+id]||scMeta(id),K=.62,w=M.w,H=M.h,V=im.V||(im.V=glLayer(im.im,0,0,w,H,Math.round(w*K),Math.round(H*K),S.r,1.12)||{});if(!V.cv)return null;
  if(!V.sc){V.sc=1;for(const L of[V.E,...(V.lo===V.E?[]:[V.lo])])for(const e of L)if(!e.s){e.s=1;e[0]/=K;e[1]/=K}V.t0/=K;V.t1/=K;V.cx/=K;V.cy/=K}
  const px=w*.22,py=H*.24,cv=h('canvas',{cls:'glBo'});cv.width=Math.round((w+px*2)*K);cv.height=Math.round((H+py+H*.06)*K);const x=cv.getContext('2d'),Q=[],q=Object.assign({},S),at=e=>e,pk=A=>A[Math.random()*A.length|0];el.after(cv);
  const fit=()=>{const a=el.offsetWidth/w;cv.style.left=(el.offsetLeft-px*a)+'px';cv.style.top=(el.offsetTop-py*a)+'px';cv.style.width=(w+px*2)*a+'px'};fit();
  return{cv,el,fit,draw(t,dt){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(K,0,0,K,px*K,py*K);x.globalCompositeOperation='lighter';const pu=.5+.5*Math.sin(t*2.1),fk=.08*Math.sin(t*7.3);x.globalAlpha=.42+.5*pu+fk;x.drawImage(V.bl,0,0,w,H);x.globalAlpha=.3+.5*pu+fk;x.drawImage(V.b2,0,0,w,H);x.drawImage(V.b2,-w*.02,-H*.02,w*1.04,H*1.04);lvBody(x,q,V,w,H,K,t,true);const n=(S.n||1)*.8;lvSpawn(x,q,V,{Q,at,pk,hit:r=>Math.random()<r*n*dt,z:.9,full:true,t});lvDraw(x,Q,dt);const bl=Math.sin(t*.8)>.99?.15:1;for(const e of GL_E[id]||[]){const s=(52+16*pu)*(GL_E[id].length>1?.8:1);x.globalAlpha=(.55+.4*pu)*bl;x.drawImage(gfSpr(S.c[0]),e[0]-s/2,e[1]-s/2,s,s);x.globalAlpha=(.4+.5*pu)*bl;x.drawImage(gfSpr(S.c[1]),e[0]-s*.75,e[1]-2.4,s*1.5,4.8);x.drawImage(gfSpr('#ffffff'),e[0]-s*.13,e[1]-s*.13,s*.26,s*.26)}}}}

/* ================= 每 40 毫秒畫一次看得到的 ================= */
function glScan(){const out=[];for(const s of document.querySelectorAll('.scS.scC')){if(!s.offsetParent&&!s.clientHeight)continue;if(s.classList.contains('lk'))continue;const w=s.closest('.scW'),th=s.dataset.t||(w&&w.dataset.t)||'',G0=s.__gl||(s.__gl={});if(w&&w.classList.contains('ttl')&&G0.dk!==document.body.classList.contains('desk')){if(G0.bg)G0.bg.cv.remove();G0.bg=undefined;G0.dk=document.body.classList.contains('desk')}
    if(!G0.bg&&G0.bg!==null){const ttl=w&&w.classList.contains('ttl'),b=ttl?s:s.querySelector('.scBg');G0.bg=b?ttl?glBg(b,G0.dk?'titlew':'title','title'):th!=='camp'?glBg(b,'sc_'+th,th):null:null}
    if(!G0.bo){const I=[...s.querySelectorAll('.scBoss>i')];if(I.length){const L=I.map(i=>glBoss(i,(/c_(\w+)\.webp/.exec(i.getAttribute('style'))||[])[1]));if(L.every(q=>q!==0))G0.bo=L.filter(Boolean);else L.forEach(q=>q&&q.cv.remove())}else G0.bo=[]}
    if(G0.bg)out.push(G0.bg);for(const b of G0.bo||[]){b.fit();out.push(b)}}GL.act=out}
function glFrame(now){requestAnimationFrame(glFrame);if(document.hidden||now<GL.next)return;const dt=Math.min(.1,(now-(GL.last||now))/1000);GL.last=now;GL.next=now+38;if(G.mode==='run'||G.mode==='endless'){GL.act=null;return}
  if(!PT.meta||!PT.on())return;if(!glOn()){document.querySelectorAll('.glBg,.glBo').forEach(e=>e.style.display='none');return}
  if(SC.drag||Math.abs(SC.x-Math.round(SC.x||0))>.01)return;if(now>GL.scan){GL.scan=now+260;glScan()}const t=now/1000;for(const a of GL.act||[])if(a.cv.isConnected){if(a.cv.style.display)a.cv.style.display='';a.draw(t,dt)}}
requestAnimationFrame(glFrame);

/* ================= 營火、燈籠：貼在 3D 背景的同一個位置 ================= */
const GF_R={x:60,y:200,w:600,h:780};                       // camp.webp（941×1673）上的範圍
function glCamp(){const im=PT.tex.camp&&PT.tex.camp.image;if(!im)return null;const K=.5,W=GF_R.w*K,H=GF_R.h*K,V=glLayer(im,GF_R.x,GF_R.y,GF_R.w,GF_R.h,W,H,[[95,160,.42,.52,.24,.3,.7,.72]],1.15);if(!V)return null;for(const e of V.E){e[0]/=K;e[1]/=K}V.t0/=K;V.t1/=K;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.generateMipmaps=false;tx.minFilter=T.LinearFilter;
  const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{map:{value:tx},r:{value:new T.Vector4(0,0,1,1)}},vertexShader:'uniform vec4 r;varying vec2 vU;void main(){vU=uv;gl_Position=vec4(mix(r.x,r.z,uv.x)*2.-1.,mix(r.y,r.w,uv.y)*2.-1.,.9999,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 vU;void main(){gl_FragColor=vec4(texture2D(map,vU).rgb,1.);}',blending:T.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true}));
  m.frustumCulled=false;m.renderOrder=-20;scene.add(m);const Q=[],q={k:'flame',c:['#25c85a','#c8ffb8'],n:1.5},at=e=>e,pk=A=>A[Math.random()*A.length|0],fx=335-GF_R.x,fy=690-GF_R.y,LT=[[291,492],[626,528],[865,527]];let acc=0;
  return{m,upd(dt,t){const c=PT.tex.camp,iw=im.width,ih=im.height,vis=scene.background===c&&(G.mode==='hub'||G.mode==='title')&&glOn()&&!window.__scCover;m.visible=vis;if(!vis)return;
    const X=p=>(p/iw-c.offset.x)/c.repeat.x,Y=p=>((1-p/ih)-c.offset.y)/c.repeat.y;m.material.uniforms.r.value.set(X(GF_R.x),Y(GF_R.y+GF_R.h),X(GF_R.x+GF_R.w),Y(GF_R.y));acc+=dt;if(acc<.036)return;const d=Math.min(.1,acc);acc=0;
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,W,H);x.setTransform(K,0,0,K,0,0);x.globalCompositeOperation='lighter';
    const f=.55+.2*Math.sin(t*7.3)+.14*Math.sin(t*12.7+1)+.11*Math.sin(t*3.1);x.save();x.translate(fx,fy+26);x.scale(1,.34);x.globalAlpha=.2*f;x.drawImage(gfSpr('#46e878'),-330,-330,660,660);x.restore();x.globalAlpha=.22*f;x.drawImage(gfSpr('#3ae070'),fx-190,fy-260,380,380);
    lvBody(x,q,V,GF_R.w,GF_R.h,K,t,true);lvSpawn(x,q,V,{Q,at,pk,hit:r=>Math.random()<r*1.2*d,z:1.5,full:true,t});if(Math.random()<3*d)lvAdd(Q,{k:'e',x:fx+(Math.random()-.5)*60,y:fy-120,vx:(Math.random()-.5)*26,vy:-70-Math.random()*60,l:2+Math.random()*1.4,s:3+Math.random()*3,c:'#3ae070',h:'#d8ffc8'});
    LT.forEach((l,i)=>{const g=.3+.14*Math.sin(t*2.2+i*2)+.08*Math.sin(t*9+i*5);x.globalAlpha=g;x.drawImage(gfSpr('#9fe8c8'),l[0]-GF_R.x-52,l[1]-GF_R.y-52,104,104)});lvDraw(x,Q,d);tx.needsUpdate=true}}}
{let C=null,tried=null;const f=updWorld;updWorld=function(dt){f(dt);if(!PT.on()||!PT.tex.camp)return;if(!C&&tried!==PT.tex.camp){tried=PT.tex.camp;C=glCamp()}if(C)C.upd(dt,G.time);GL_T.value=G.time}}

/* ================= 戰鬥中的怪：著色器讓眼睛與符文明滅；首領另外加一層暈光 ================= */
const GL_T={value:0},GL_BT={};
{const f=makePaint;makePaint=function(id,o){const c=f(id,o),q=GL_B[id]?GL_B[id].r[0]:GL_M[id];if(q&&c.u){c.u.uGl={value:new T.Vector4(q[0]/360,q[1]/360,q[2],q[3])};c.u.uGs={value:glOn()?GL_B[id]?.62:.5:0};c.u.uTm=GL_T}
  if(GL_B[id]&&c.m&&glOn())try{let t=GL_BT[id];if(!t){const im=PT.tex['c_'+id].image,V=glLayer(im,0,0,im.width,im.height,Math.round(im.width*.34),Math.round(im.height*.34),GL_B[id].r,1.1);if(V){t=GL_BT[id]=new T.CanvasTexture(V.bl);t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter}}
    if(t){const m=new T.Mesh(c.geo,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.position.z=.03;m.renderOrder=3;m.frustumCulled=false;m.onBeforeRender=()=>{m.material.opacity=c.u.uD.value>0?0:.85+.4*Math.sin(G.time*3.2)+(c.gFl||0)};c.m.add(m);c.gB=m}}catch(e){}
  return c}}
/* 無邊際的首領 */
function glEnBoss(e,x,y,w,hh,uv,rot){if(!GL_B[e.id]||!glOn())return;let b=EB['gl_'+e.id];if(b===undefined){const im=PT.tex['c_'+e.id]&&PT.tex['c_'+e.id].image;let t=GL_BT[e.id];if(!t&&im){const V=glLayer(im,0,0,im.width,im.height,Math.round(im.width*.34),Math.round(im.height*.34),GL_B[e.id].r,1.1);if(V){t=GL_BT[e.id]=new T.CanvasTexture(V.bl);t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter}}if(!t)return;b=ebNew('gl_'+e.id,t,'add',6,3)}
  ebUp(b,x,y,e.z+.03,w,hh,uv,[1,1,1],.7+.28*Math.sin(EN.t*3.2),0,rot)}

/* ================= 主角的眼睛 ================= */
function rgEyes(R){const A=R.at;if(!A||!A.M)return null;if(A.eye!==undefined)return A.eye;const r=A.M.f_head,V=glLayer(A.im,r[0],r[1],r[2],r[3],r[2],r[3],[[118,192,.4,.5]],0);if(!V)return A.eye=null;const mx=V.E.reduce((s,e)=>s+e[0],0)/V.E.length,P=[V.E.filter(e=>e[0]<mx),V.E.filter(e=>e[0]>=mx)].filter(a=>a.length).map(a=>[a.reduce((s,e)=>s+e[0],0)/a.length+r[4],a.reduce((s,e)=>s+e[1],0)/a.length+r[5]]);return A.eye=P}
function rgEyeGlow(x,R){if(!R.em||SAVE.fxl==='lo')return;const P=rgEyes(R);if(!P)return;const t=R.t,hub=lvHub(),b=Math.sin(t*.9)>.992?.2:1,a=(.5+.2*Math.sin(t*2.7)+.08*Math.sin(t*8.3))*b;x.save();x.setTransform(R.em);x.globalCompositeOperation='lighter';for(const p of P){const s=(hub?46:60)*(1+.1*Math.sin(t*2.7));x.globalAlpha=a;x.drawImage(gfSpr('#2affa0'),p[0]-s/2,p[1]-s/2,s,s);x.globalAlpha=a*.9;x.drawImage(gfSpr('#c8ffe8'),p[0]-s*.17,p[1]-s*.17,s*.34,s*.34)}x.restore()}
