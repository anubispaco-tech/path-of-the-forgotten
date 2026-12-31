/* 被遺忘者之路 · 怪物狀態、重擊震地、無邊際首領彈幕、走位受擊點（v1.48.0）
 * 圖集 fxstat.webp（tools/build_statfx.py）＋ fxboss.webp。除了走位生存的子彈高度，其他只負責畫面 */
'use strict';
const STX={g:{},m:null,E:new Map()},stxOn=()=>PT.on()&&!!PT.tex.fxstat;
function stxGeo(id,x,y,w,h,flat){if(STX.g[id])return STX.g[id];const g=new T.PlaneGeometry(1,1);if(flat)g.rotateX(-Math.PI/2);else g.translate(0,.5,0);const u=g.attributes.uv,a=(x+2)/1024,b=(x+w-2)/1024,t=1-(y+2)/1536,d=1-(y+h-2)/1536;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return STX.g[id]=g}
const stxCell=(r,c)=>stxGeo('u'+r+c,c*256,r*256,256,256),stxMat=o=>new T.MeshBasicMaterial({map:PT.tex.fxstat,transparent:true,opacity:o||1,depthWrite:false,fog:false,side:T.DoubleSide});
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on())L.push('paint:fxstat');return L}}

/* ================= 重擊震地 ================= */
function stxSlam(x,z,r,noUp){if(!stxOn()||!spOn())return null;spFlat('lava',x,z,r*2.3,{geo:stxGeo('pit',256,1216,256,256,1),mat:stxMat(),dur:1.5,s0:.5,grow:.08,w:0,ro:-1.5,y:.045,al:.9});return noUp||spUp(9,x,z,r*2.2,{cell:n=>stxCell(0,n),mat:stxMat(),by:.17,dur:.6})}

/* ================= 怪物狀態（一般關卡） ================= */
/* 一隻只顯示一種：冰封 > 燃燒 > 中毒 > 緩速；最多 14 隻，菁英與首領優先，畫面才不會太花 */
const ST_MAX=14,stxM=()=>STX.m||(STX.m=[stxMat(.82),stxMat(.72),stxMat(.6),stxMat(.5)]);
const stxOf=e=>e.dead||e.state==='rise'||e.phInv?-1:e.stunT>0&&e.slowT>0?0:e.burnT>0?1:e.psnT>G.time?2:e.slowT>.3?3:-1;
const ST_R=[3,1,2,3];
function stxOff(e){const q=STX.E.get(e);if(q){scene.remove(q.m);STX.E.delete(e)}}
function stxUpd(dt){if(!stxOn())return;const lo=sxLo();for(const[e,q]of STX.E){const s=enemies.includes(e)?stxOf(e):-1;if(s!==q.s){if(q.s===0&&!e.dead)spUp(9,e.x,e.z,q.w*1.25,{cell:()=>stxCell(3,3),mat:stxMat(),by:.1,dur:.4});stxOff(e)}}
  for(const e of enemies){const s=stxOf(e);if(s<0||lo&&s>0)continue;let q=STX.E.get(e);if(!q){if(STX.E.size>=ST_MAX){if(!e.elite&&!e.boss)continue;const o=[...STX.E.keys()].find(k=>!k.elite&&!k.boss);if(!o)continue;stxOff(o)}
      const H=e.c.H||e.d.scale*3.4,m=new T.Mesh(stxCell(ST_R[s],0),stxM()[s]);m.renderOrder=2.6;scene.add(m);q={s,m,t:Math.random(),w:H*(e.elite&&!e.c.H?1.25:1)*[1.12,.95,.92,.8][s]};STX.E.set(e,q)}
    q.t+=dt;const n=s===0?(q.t%1.6>1.45?2:1):s===3?0:Math.floor(q.t*9)%4;if(n!==q.n){q.n=n;q.m.geometry=stxCell(ST_R[s],n)}const w=q.w*Math.min(1,(q.a=(q.a||0)+dt*6));q.m.position.set(e.x,.02+(s===0?0:(e.d.fly||0)*.5),e.z+w*.07);q.m.scale.set(w,w*[1,.85,.8,.55][s]*upK,1)}}
{const f=updPfx;updPfx=function(dt){f(dt);if(G.mode==='run'&&RUN)stxUpd(dt)}}
{const f=clearCombat;clearCombat=function(){for(const e of[...STX.E.keys()])stxOff(e);f()}}
{const f=hitEnemy;hitEnemy=function(e,b,a,c,o){if(e&&c==='#9dff3a'&&o&&o.src==='dot')e.psnT=G.time+.8;return f(e,b,a,c,o)}}

/* ================= 無邊際：首領彈幕與狀態 ================= */
/* [圖集, x, y, 長度, 方式]，前幾位沿用章節首領的圖 */
const ST_B={magmaking:['stB',0,1024,2.5],salamander:['stB',256,1024,2.5],scarabqueen:['stB',512,1024,2.4],sandwyrm:['stB',768,1024,2.6],tombking:['stB',0,1216,2.6]};
for(const k in BFX_K){const c=BFX_K[k][0];if(!ST_B[k])ST_B[k]=['bfB',(c%4)*256,Math.floor(c/4)*192,BFX_K[k][1]*1.12,BFX_K[k][2]]}
const stxUV=(x,y,w,h)=>[(x+2)/1024,1-(y+h-2)/1536,(x+w-2)/1024,1-(y+2)/1536];for(const k in ST_B)ST_B[k].uv=stxUV(ST_B[k][1],ST_B[k][2],256,192);
const ST_U=[0,1,2,3].map(r=>[0,1,2,3].map(c=>stxUV(c*256,r*256,256,256)));
{const f=enAssets;enAssets=cls=>Promise.all([f(cls),ptLoad('fxboss'),ptLoad('fxstat')])}
{const f=ENX.scene;ENX.scene=()=>{f();if(PT.tex.fxboss)ebNew('bfB',PT.tex.fxboss,'mix',130,4.1).m.depthWrite=false;if(PT.tex.fxstat){ebNew('stB',PT.tex.fxstat,'mix',130,4.1);ebNew('stE',PT.tex.fxstat,'mix',60,2.6)}}}
let stxSh=null;   // 現在是哪位首領在出招
{const f=enBossAI;enBossAI=function(e,...a){stxSh=e.id;try{return f(e,...a)}finally{stxSh=null}}}
{const f=enEbolt;enEbolt=function(...a){const n=EN.eb.length;f(...a);if(stxSh&&EN.eb.length>n)EN.eb[n].bk=stxSh}}
/* 回傳 true＝已畫好 */
function stxBolt(q,sh,uv0){if(dgOn()){   // 走位生存：子彈貼地，看到的位置就是判定的位置；中間白點＝子彈真正的大小
    ebFlat(EB.fx2,q.x-q.dx*q.sz*.2,.12,q.z-q.dz*q.sz*.2,q.sz,q.sz,q.dx,q.dz,EFX.bb[1],null,.9);ebFlat(EB.glow,q.x,.13,q.z,q.r*3.4,q.r*3.4,1,0,uv0,[1,.93,.75],1);return true}
  const K=q.bk&&ST_B[q.bk],b=K&&EB[K[0]];if(!b)return false;const L=K[3]*(q.sz/2.2);let dx=q.dx,dz=q.dz;if(K[4]==='spin'){const a=EN.t*-11+q.life;dx=Math.cos(a);dz=Math.sin(a)}else if(K[4]==='up'){dx=1;dz=0}
  ebFlat(sh,q.x,.04,q.z,.9,.9,1,0,uv0,[.2,0,0],1);ebFlat(EB.glow,q.x,.7,q.z,L*.62,L*.62,1,0,uv0,ST_G[q.bk]||[1,.5,.2],.5);const o=K[4]?0:L*.12;ebFlat(b,q.x-dx*o,.76,q.z-dz*o,L,L*.75,dx,dz,K.uv,null,1);return true}
const ST_G={wyrm:[.4,.8,1],warden:[.2,.95,.5],stardragon:[.5,.5,1],inquis:[1,.8,.3],boneking:[.3,1,.5],scarabqueen:[1,.75,.2],sandwyrm:[1,.8,.4],pharaoh:[1,.75,.2],tombking:[.65,.25,1]};
/* 怪身上：冰封換成冰殼，燃燒、中毒每格輪播；一次最多 26 隻 */
let stxN=0;
{const f=enDraw;enDraw=function(dt){stxN=0;return f(dt)}}
function stxMob(e,H){const b=EB.stE;if(!b||e.st==='dead'||e.st==='spawn')return false;const s=e.fz>0?0:e.burnT>0?1:e.ps>0?2:-1;if(s<0||SAVE.fxl==='lo'&&s||!(e.boss||e.elite)&&stxN>=26)return s!==0;stxN++;const n=s?Math.floor(EN.t*9+e.ph*3)%4:1,w=H*[1.12,.92,.92][s];ebUp(b,e.x,-.06*w,e.z+.1,w,w*[1,.8,.75][s],ST_U[ST_R[s]][n],null,[.8,.66,.6][s]);return true}

/* ================= 走位生存：受擊點 ================= */
/* 起因：Yomi 想到東方永夜抄的判定點。白點半徑＝真正的受擊半徑 .2，外圈淡環＝擦身範圍 */
/* v1.48.1：Yomi 覺得純白太亮、突兀，改成骨白半透明，危險靠近（uD）才亮起來 */
const HP_F=`precision highp float;varying vec2 vU;uniform float uT,uI,uD;void main(){float r=length(vU-.5)*2.*.8;
  float ds=step(.5,uI)*step(uI,1.5);vec3 bone=mix(vec3(.46,.39,.27),vec3(.66,.56,.38),uD),core=mix(bone,vec3(.16,.48,.56),ds),rim=mix(vec3(.16,.025,.02),vec3(.02,.12,.17),ds);
  float c=smoothstep(.2,.15,r),k=smoothstep(.255,.225,r)*(1.-c),d=smoothstep(.34,.22,r)*.3*(1.-c),g=smoothstep(.025,.0,abs(r-.62))*(.07+.13*uD);
  float ca=c*mix(.55,.8,uD),ka=k*mix(.45,.75,uD),a=max(max(ca,ka),max(d,g));vec3 col=mix(mix(vec3(.05,.02,.02),bone*.8,step(.4,r)),mix(rim,core,c),clamp((c+k),0.,1.));
  gl_FragColor=vec4(col,a*(uI>1.5?.6+.3*sin(uT*22.):1.));
  #include <encodings_fragment>
}`;
let hpM=null;
function hpUpd(dt){const on=dgOn()&&EN.state==='fight';if(!on){if(hpM)hpM.visible=false;return}if(!hpM){hpM=new T.Mesh(new T.PlaneGeometry(1.6,1.6).rotateX(-Math.PI/2),new T.ShaderMaterial({vertexShader:TR_FV,fragmentShader:HP_F,transparent:true,depthTest:false,depthWrite:false,uniforms:{uT:{value:0},uI:{value:0},uD:{value:0}}}));hpM.renderOrder=901;hpM.frustumCulled=false;scene.add(hpM)}
  hpM.visible=true;hpM.position.set(P.x,.13,P.z);const u=hpM.material.uniforms;let m=9;for(const b of EN.eb)m=Math.min(m,Math.hypot(b.x-P.x,b.z-P.z));u.uD.value+=(clamp((2.4-m)/1.3,0,1)-u.uD.value)*Math.min(1,dt*9);u.uT.value+=dt;u.uI.value=EN.dashT>0?1:EN.inv>0?2:0}
{const f=enFrame;enFrame=function(dt){f(dt);hpUpd(dt)}}
{const f=enClean;enClean=function(){if(hpM)hpM.visible=false;return f.apply(this,arguments)}}
{const f=dgEntry;dgEntry=function(){const r=f.apply(this,arguments);const u=document.querySelector('.dgUl');if(u)u.append(h('li',null,'腳下的骨白圓點是受擊點，只有它碰到子彈的白心才算中彈；淡圈是擦身範圍'));return r}}
