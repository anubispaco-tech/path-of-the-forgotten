/* 被遺忘者之路 · 首領手繪拆件進遊戲（v1.43.0）
 * 起因：Yomi 看過 lab/boss.html 樣品後同意套用到全部首領
 * 待機與走路用拆件（js/bossrig.js），蓄力、揮擊、施法沿用原本手繪的三張、加上過衝與回彈。只換畫面，判定與招式時間不變
 * 特效「精簡」或拆件圖沒載到時，用原本的 6 格 */
'use strict';
const BA={W:.24,R:.78,L:[],gt:{}};
const baOn=id=>!window.__noRender&&!!BR_M[id]&&SAVE.fxl!=='lo'&&!!PT.tex['br_'+id]&&!!PT.meta['c_'+id];
/* 首領的圖載入時，順便載拆件圖 */
{const f=ptLoad;ptLoad=function(n,o){const p=f.apply(this,arguments),id=typeof n==='string'&&n.startsWith('c_')&&n.slice(2);if(!id||!BR_M[id])return p;return Promise.all([p,Promise.resolve(f('br_'+id)).catch(()=>null)]).then(a=>a[0])}}
function baGlow(id){if(!GL_B[id]||!glOn())return null;let t=BA.gt[id];if(t===undefined){t=null;try{const im=PT.tex['br_'+id].image,V=glLayer(im,0,0,im.width,im.height,Math.round(im.width*.34),Math.round(im.height*.34),GL_B[id].r,.8);if(V){t=new T.CanvasTexture(V.bl);t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter}}catch(e){}BA.gt[id]=t}return t}
function baNew(id,u){const M=BR_M[id],g=new T.Group(),mk=(geo,tex)=>{const m=ptMat(tex);if(u)m.userData.u=u;const o=new T.Mesh(geo,m);o.frustumCulled=false;g.add(o);return o},rig=brNew(T,id);
  // 每一層稍微往前，避免同平面互搶
  {const A=rig.geo.attributes.position.array;let k=0;BR_M[id].order.forEach((l,j)=>{const[, ,w,hh]=M.p[l],c=BRIG[id].cell,n=(Math.max(1,Math.ceil(w/c))+1)*(Math.max(1,Math.ceil(hh/c))+1);for(let i=0;i<n;i++)A[(k++)*3+2]=j*.5})}
  const fg=new T.PlaneGeometry(1,1,10,12);fg.u0=Float32Array.from(fg.attributes.uv.array);
  const o={id,M,g,rig,rm:mk(rig.geo,PT.tex['br_'+id]),fm:mk(fg,PT.tex['c_'+id]),t:Math.random()*5,ph:0,mv:0,hit:0,fT:0,f:-1,st:brStride(id)},add=(p,t)=>{if(!t)return null;const m=new T.Mesh(p.geometry,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide}));m.frustumCulled=false;m.renderOrder=3;m.position.z=7;p.add(m);return m};
  o.g1=add(o.rm,baGlow(id));o.g2=add(o.fm,GL_BT[id]);return o}
function baFree(o){if(o.g.parent)o.g.parent.remove(o.g);o.rig.geo.dispose();o.fm.geometry.dispose();for(const m of[o.rm,o.fm,o.g1,o.g2])if(m)m.material.dispose()}
/* 手繪姿勢：蓄力往後壓、揮下過衝回彈、施法微微震動。T0＝這張圖已經顯示多久，k＝顯示進度 */
function baFrame(o,f,T0,k,dt){const M=o.M,g=o.fm.geometry,u=g.attributes.uv,p=g.attributes.position,e=.5/(M.w*6),t=o.t;let ln=0,sq=0,dx=0,tr=0;
  if(f===3){const z=Math.exp(-T0*9);ln=-.05-.05*k+.1*z;sq=.05*k-.05*z;tr=k*1.3}else if(f===4){const z=Math.exp(-T0*7.5),c=Math.cos(T0*21);ln=.13*z*c+.015;sq=-.12*z*c}else if(f===5){const z=Math.exp(-T0*6);ln=-.07*z*Math.cos(T0*17)+.015*Math.sin(t*19);sq=.07*z*Math.cos(T0*15)+.012*Math.sin(t*9);tr=1.1*(1-z)}
  const jx=Math.sin(t*61)*tr;for(let i=0;i<u.count;i++){const a=g.u0[i*2],b=g.u0[i*2+1];if(o.uf!==f)u.setX(i,(f/6+e)*(1-a)+((f+1)/6-e)*a);const X=(a-.5)*M.w,Y=b*M.h,y=Math.max(0,Y-14)/M.h,x=a-.5;p.setXY(i,X*(1-sq*.6)+ln*y*y*M.h*1.15+jx*y+Math.sin(t*7+x*6)*1.6*y,Y*(1+sq*.85)+Math.sin(t*6.5+x*7)*3.4*y*Math.abs(x))}
  if(o.uf!==f){o.uf=f;u.needsUpdate=true}p.needsUpdate=true}
function baShow(o,f,S,T0,k){const rig=f<0;o.rm.visible=rig;o.fm.visible=!rig;if(rig)o.rig.pose({t:o.t,mv:o.mv,ph:o.ph,act:S.act||'',p:S.p||0,hit:o.hit});else baFrame(o,f,T0,k);const gl=.8+.4*Math.sin(o.t*3.2);if(o.g1)o.g1.material.opacity=gl*(S.gl==null?1:S.gl);if(o.g2)o.g2.material.opacity=gl*(S.gl==null?1:S.gl)}
/* 步伐跟著實際走速；往後退時倒著踏 */
function baWalk(o,x,z,px,face,run,dt){if(o.x!=null&&dt>0){const vx=(x-o.x)/dt,vz=(z-o.z)/dt,v=Math.hypot(vx,vz);if(v<40){o.v=(o.v||0)+(v-(o.v||0))*Math.min(1,dt*8);const d=vx*face<-.55*v&&v>.3?-1:1;o.d=(o.d||1)+(d-(o.d||1))*Math.min(1,dt*10)}}o.x=x;o.z=z;o.mv+=((run?1:0)-o.mv)*Math.min(1,dt*7);o.ph+=dt*clamp((o.v||0)/px/o.st,3.4,7.6)*(o.d||1)*(.25+.75*o.mv);o.hit*=Math.exp(-dt*9)}

/* ================= 一般關卡、骨塔、競技場 ================= */
{const f=ptUpd;ptUpd=function(c,dt){f(c,dt);if(!BR_M[c.id])return;if(!baOn(c.id)||c.one==='Death_A'||c.one==='Skeletons_Awaken_Floor'||c.one==='Cheer'){if(c.ba&&c.ba.g.visible){c.ba.g.visible=false;c.mat.visible=true;if(c.gB)c.gB.visible=true}return}
  const o=c.ba||(c.ba=baNew(c.id,c.u)),M=c.M,u=c.H/M.body;if(!o.g.parent)c.m.add(o.g);o.g.visible=true;c.mat.visible=false;if(c.gB)c.gB.visible=false;o.t+=dt;const run=/Running|Walking/.test(c.cur),up=G.mode==='run'||G.mode==='endless'?upK:1;
  baWalk(o,c.root.position.x,c.root.position.z,u,c.face,run,dt);if(c.hitT>.12)o.hit=Math.max(o.hit,.8);
  let F=-1,S={gl:c.u.uD.value>0?0:1},T0=0,k=0,ox=0;if(c.one&&/Spellcast|Melee/.test(c.one)){const L=c.oneT+c.ot||.3,p=clamp(c.ot/L,0,1),ca=/Spellcast/.test(c.one),q=p<.35?-p/.35*.5:Math.sin((p-.35)/.65*Math.PI);ox=c.face*q*.5;S.act=ca?'cast':'swing';S.p=p;if(p>=BA.W&&p<(ca?.84:BA.R)){F=ca?5:p<.45?3:4;const s=F===4?.45:BA.W,e=F===3?.45:ca?.84:BA.R;T0=(p-s)*L;k=(p-s)/(e-s)}}
  if(F<0){const ry=c.root.rotation.y,co=Math.cos(ry),si=Math.sin(ry),al=PT_AL['c_'+c.id];if(al)ox+=c.face*al[0]*M.w*u;c.m.position.set(ox*co,0,ox*si);c.m.scale.set(1,up,1)}
  baShow(o,F,S,T0,k);o.g.scale.set(u*c.face,u,u);o.g.position.y=-(M.pad||0)*u;for(const m of[o.rm,o.fm]){m.renderOrder=c.m.renderOrder;m.material.color.copy(c.mat.color)}}}
{const f=disposeChar;disposeChar=function(c){if(c&&c.ba){baFree(c.ba);c.ba=null}f(c)}}

/* ================= 無邊際：借原本算好的四個角來擺放 ================= */
const BA_D={n:0,cap:1,pos:new Float32Array(12),uv:new Float32Array(8),t:new Float32Array(16),f:new Float32Array(4)},BA_G={n:1,cap:0},BA_C=new Set(['circles','spiral','ring']),baX=new T.Vector3(),baY=new T.Vector3(),baZ=new T.Vector3(),baWh=new T.Color('#fff');
{const f=enMob;enMob=function(e,sh,lit,uv0){if(!e.boss||!baOn(e.id)||e.hide)return f(e,sh,lit,uv0);const o=e.ba||(e.ba=baNew(e.id)),ck='c_'+e.id,gk='gl_'+e.id,b0=EB[ck],g0=EB[gk],hg=gk in EB,run=e.run,ft=e.ft,D=BA_D;if(!b0)return f(e,sh,lit,uv0);
  const dt=clamp(EN.t-(o.et==null?EN.t:o.et),0,.05)*(e.fz>0?0:1);o.et=EN.t;o.t+=dt;if(o.e!==EN){o.e=EN;scene.add(o.g);o.g.matrixAutoUpdate=false;BA.L.push(o);if(GL_B[e.id]){const r=GL_B[e.id].r[0];for(const m of[o.rm,o.fm]){m.material.userData.u.uGl={value:new T.Vector4(r[0]/360,r[1]/360,r[2],r[3])};m.material.userData.u.uGs={value:.62};m.material.userData.u.uTm=GL_T}}}
  // 出招：前 0.1 秒舉起 → 蓄力（或施法）→ 最後 0.24 秒揮下 → 收回
  const A=e.atkT>0&&e.st!=='dead'&&!(e.fz>0);if(A&&!o.A){o.aT=0;o.ca=BA_C.has(e.st)||BA_C.has(e.sk)}if(!A&&o.A)o.rT=.2;o.A=A;if(A)o.aT+=dt;o.rT=Math.max(0,(o.rT||0)-dt);if(e.hitT>.13)o.hit=Math.max(o.hit,.3);
  let F=-1,S={},T0=0,k=0;if(A){S.act=o.ca?'cast':'swing';if(o.aT<.1)S.p=.24*o.aT/.1;else{F=o.ca?5:e.atkT<.24?4:3;if(o.f!==F)o.fT=0;T0=o.fT;o.fT+=dt;k=Math.min(1,T0/.5)}}else if(o.rT>0){S.act=o.ca?'cast':'swing';S.p=1-o.rT/.2*(o.ca?.17:.21)}o.f=F;
  D.n=0;EB[ck]=D;EB[gk]=BA_G;if(F<0){e.run=false;e.ft=0}const at=e.atkT,st=e.st;if(F<0&&A){e.atkT=0;if(st==='wind'||st==='act')e.st='go'}f(e,sh,lit,uv0);e.atkT=at;e.st=st;e.run=run;e.ft=ft;EB[ck]=b0;if(hg)EB[gk]=g0;else delete EB[gk];if(!D.n)return;
  const P0=D.pos,M=o.M,fc=D.uv[0]>D.uv[2]?-1:1;baWalk(o,e.x,e.z,PT.cfg.chars[e.id].h*e.sc/PT.meta[ck].body,e.face,run&&st!=='dead',dt);baShow(o,F,S,T0,k);
  baX.set(P0[9]-P0[6],P0[10]-P0[7],P0[11]-P0[8]).multiplyScalar(fc/M.w);baY.set(P0[0]-P0[6],P0[1]-P0[7],P0[2]-P0[8]).multiplyScalar(1/M.h);baZ.set(0,0,baY.length());o.g.matrix.makeBasis(baX,baY,baZ).setPosition((P0[6]+P0[9])/2,(P0[7]+P0[10])/2,P0[8]);o.g.visible=true;o.seen=1;
  for(const m of[o.rm,o.fm]){m.material.color.setRGB(D.t[0],D.t[1],D.t[2]);m.material.userData.u.uF.value=D.f[0]}}}
{const f=ebFlush;ebFlush=function(){f();for(let i=BA.L.length-1;i>=0;i--){const o=BA.L[i];if(o.seen)o.seen=0;else if(!EN||!EN.en.some(e=>e.ba===o)){baFree(o);BA.L.splice(i,1)}else o.g.visible=false}}}
{const f=ebDrop;ebDrop=function(){for(const o of BA.L)baFree(o);BA.L.length=0;if(EN)for(const e of EN.en)e.ba=null;f()}}
/* 回營地釋放顯示記憶體（圖留在快取，下次再上傳） */
{const f=toHub;toHub=function(...a){for(const n in PT.tex)if(n.startsWith('br_')&&PT.tex[n])PT.tex[n].dispose();for(const n in BA.gt)if(BA.gt[n])BA.gt[n].dispose();return f(...a)}}
