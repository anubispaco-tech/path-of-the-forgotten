/* 被遺忘者之路 · 手繪風格（v1.0.0）
 * SAVE.style==='paint' 時接管：角色、房間、事件物件、掉落物、飛行物、特效、營地、圖示、地圖、立繪
 * 全部用「包住原本函式」的方式接上，另外兩種風格（pixel、model）不受影響；切換風格會重新載入頁面
 * 設定在 data/paint.js，圖檔尺寸在 data/paint_meta.js */
'use strict';
const PT={cfg:D.PAINT,meta:window.POF_PAINT_META||{},tex:{},wait:{},fx:[],on(){return !!(SAVE&&SAVE.style==='paint')}};
const ptUrl=n=>PT.cfg.dir+n+'.webp';
function ptLoad(n,o){if(PT.tex[n])return Promise.resolve(PT.tex[n]);if(PT.wait[n])return PT.wait[n];o=o||{};
  return PT.wait[n]=new Promise(res=>{const img=new Image();img.onload=()=>{const t=new T.Texture(img);t.minFilter=o.mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=!!o.mip;
      if(o.rep){t.wrapS=o.rep==='x'?T.MirroredRepeatWrapping:T.RepeatWrapping;t.wrapT=o.rep==='x'?T.ClampToEdgeWrapping:t.wrapS;t.anisotropy=4}t.needsUpdate=true;PT.tex[n]=t;res(t)};
    img.onerror=()=>{console.warn('手繪素材載入失敗',n);res(null)};img.src=ptUrl(n)})}

/* ================= 載入 ================= */
const PT_CORE=()=>['camp','props','fx1','fx2','fx3','c_minion','doll_d','doll_parts','doll_en4','look_x1','look_goat','look_lw','look_w2','look_set4','fxhalo3',...PT.cfg.heroes.map(h=>'c_hero_'+h.id)];
const _ptLoadCore=loadCore;
loadCore=function(onProg){if(!PT.on()){pfxLoad();return _ptLoadCore(onProg)}ptChrome();const L=PT_CORE();let d=0;return Promise.all(L.map(n=>ptLoad(n).then(()=>onProg(++d,L.length))))};
const _ptStageAssets=stageAssets;
stageAssets=function(st){if(!PT.on())return _ptStageAssets(st);const k=new Set(['paint:floor_'+st.theme,'paint:wall_'+st.theme,'paint:side_'+st.theme,'paint:c_merchant']);
  const add=id=>{const d=D.ENEMIES[id];if(!d)return;k.add('paint:c_'+id);if(d.minion)add(d.minion)};
  for(const[i]of(st.pool||[]).concat(st.late||[]))add(i);for(const i of st.elite||[])add(i);[].concat(st.boss||[]).forEach(add);return[...k]};
const _ptLoadOne=loadOne;
loadOne=function(k,must){if(!k.startsWith('paint:'))return _ptLoadOne(k,must);const n=k.slice(6);
  return ptLoad(n,n.startsWith('floor_')?{mip:1,rep:'r'}:n.startsWith('side_')?{rep:'x',mip:1}:null).then(t=>{if(t)ASSETS[k]=t})};
const _ptRobe=robeTex;robeTex=function(i){return PT.on()?null:_ptRobe(i)};

/* ================= 角色 ================= */
const PT_VS='#include <fog_fragment>';
function ptMat(tex){const u={uF:{value:0},uFc:{value:new T.Color('#fff')},uD:{value:0},uE:{value:new T.Color('#8fff6a')},uGl:{value:new T.Vector4(0,0,9,9)},uGs:{value:0},uTm:{value:0}};
  const m=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.4,side:T.DoubleSide,fog:false});m.userData.u=u;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,m.userData.u);
    sh.fragmentShader='uniform float uF,uD,uGs,uTm;uniform vec3 uFc,uE;uniform vec4 uGl;\n'+sh.fragmentShader.replace(PT_VS,'float dn=fract(sin(dot(floor(vUv*vec2(200.,52.)),vec2(12.9898,78.233)))*43758.5453);if(dn<uD)discard;if(uD>0.&&dn<uD+.16)gl_FragColor.rgb=uE;if(uGs>0.){vec3 q=gl_FragColor.rgb;float M=max(q.r,max(q.g,q.b)),c=M-min(q.r,min(q.g,q.b)),hu=c<.01?0.:(M==q.r?mod((q.g-q.b)/c+6.,6.):M==q.g?(q.b-q.r)/c+2.:(q.r-q.g)/c+4.)/6.;float o=uGl.x<=uGl.y?step(uGl.x,hu)*step(hu,uGl.y):max(step(uGl.x,hu),step(hu,uGl.y));gl_FragColor.rgb+=q*o*smoothstep(uGl.z,uGl.z+.18,c/max(M,.01))*smoothstep(uGl.w,uGl.w+.16,M)*uGs*(.75+.6*sin(uTm*3.2));}gl_FragColor.rgb=mix(gl_FragColor.rgb,uFc,uF);\n'+PT_VS)};
  return m}
function ptCharId(pid){if(pid==='player'){const h=PT.cfg.heroes.find(x=>x.id===SAVE.ptHero)||PT.cfg.heroes[0];return'hero_'+h.id}return pid}
function makePaint(id,o){const M0=PT.meta['c_'+id],C=PT.cfg.chars[id]||{h:2.3},tex=PT.tex['c_'+id],sc=(o&&o.pixScale)||1,H=C.h*sc,u=H/M0.body,w=M0.w*u,hh=M0.h*u;
  const geo=new T.PlaneGeometry(w,hh).translate(0,hh/2-(M0.pad||0)*u,0),mat=ptMat(tex),m=new T.Mesh(geo,mat);m.frustumCulled=false;
  const root=new T.Group();root.add(m);const hand=new T.Object3D();hand.position.set(0,H*.5,.35);root.add(hand);
  const c={pix:true,pt:true,id,root,m,mat,geo,u:mat.userData.u,M:M0,C,H,hand,cur:'Idle',one:null,oneT:0,ot:0,ft:Math.random()*4,ts:1,face:1,back:false,mats:[],acts:{},fr:-1,tex:{dispose(){}},hitT:0};
  c.mixer={update:dt=>ptUpd(c,dt),stopAllAction(){}};ptFrame(c,0,1);return c}
function ptFrame(c,f,face){const k=f*2+(face>0?0:1);if(c.fr===k)return;c.fr=k;const n=c.M.n,e=.5/(c.M.w*n);let a=f/n+e,b=(f+1)/n-e;if(face<0)[a,b]=[b,a];const uv=c.geo.attributes.uv;
  uv.setX(0,a);uv.setX(1,b);uv.setX(2,a);uv.setX(3,b);uv.needsUpdate=true}
/* 透視會讓畫面兩側的直立面片往外倒，算出要轉回來的角度 */
function ptLean(x,z){if(G.mode!=='run'&&G.mode!=='endless')return 0;const e=camera.matrixWorld.elements,fy=-e[9],fz=-e[10],d=(0-e[13])*fy+(z-e[14])*fz;return d>4?(x-e[12])*-fy/d:0}
const PT_AL=window.POF_ALIGN||{};
function ptUpd(c,dt){const ry=c.root.rotation.y,s=Math.sin(ry),co=Math.cos(ry);if(Math.abs(s)>.18)c.face=s>0?1:-1;
  if(c.M.back)c.back=c.back?co<-.1:co<-.4;
  if(c.one){c.ot+=dt;c.oneT-=dt;if(c.oneT<=0&&c.one!=='Death_A'){c.one=null;c.cur=''}}
  const run=/Running|Walking/.test(c.cur),t=c.ot,B=c.C.h>4;let sx=1,sy=1,rot=0,ox=0,oy=0,f=0;c.ft+=dt*(run?(B?5.5:9)*(c.ts||1):1);
  const six=c.M.n===6;                       // 首領 6 格：待機、走 A、走 B、蓄力、揮擊、施法
  if(run){const k=Math.floor(c.ft)%4;f=c.C.run==='a'?[1,0,1,0][k]:c.C.run==='b'?1:1+k%2;const b=Math.abs(Math.sin(c.ft*Math.PI/2));oy=b*(B?.1:.13);sy=1+b*.03}
  else{const b=Math.sin(c.ft*(B?2.2:3.4));sy=1+b*.022;sx=1-b*.014}
  if(c.C.float){oy+=Math.sin(c.ft*2.6)*.12+.12;f=run?(Math.floor(c.ft/3)%2?1:2):0}
  if(c.one==='Death_A'){const k=Math.min(1,t*3.2);rot=-c.face*k*1.25;sy=1-k*.12;oy=Math.sin(k*Math.PI)*.25;c.u.uD.value=t>.35?Math.min(1.01,(t-.35)/.75):0}
  else if(c.one==='Skeletons_Awaken_Floor'){const k=Math.min(1,t/.75);sy=.15+.85*(1-Math.pow(1-k,3));sx=1.25-.25*k;c.u.uD.value=(1-k)*.75}
  else if(c.one&&/Spellcast|Melee/.test(c.one)){const T0=c.oneT+t||.3,k=Math.min(1,t/T0),cast=/Spellcast/.test(c.one);
    if(six)f=cast?5:k<.45?3:4;else f=k<.12?f:3;
    const p=k<.35?-k/.35*.5:Math.sin((k-.35)/.65*Math.PI);ox=c.face*p*(B?.5:.22);sx=1+Math.max(0,p)*.09;sy=1-Math.max(0,p)*.06}
  else if(c.one==='Cheer'){oy=Math.abs(Math.sin(t*8))*.35;f=3}
  if(c.one!=='Death_A'&&c.one!=='Skeletons_Awaken_Floor'&&c.u.uD.value)c.u.uD.value=0;
  if(c.hitT>0){c.hitT-=dt;const k=c.hitT/.14;sx*=1+k*.12;sy*=1-k*.1;ox-=c.face*k*.08}
  const al=PT_AL['c_'+c.id];if(al)ox+=c.face*al[f+(c.back?4:0)]*c.M.w*c.H/c.M.body;if(c.root.parent===scene)rot+=ptLean(c.root.position.x,c.root.position.z);if(c.root.parent===scene&&G.mode==='run'||G.mode==='endless'){sy*=upK;oy*=upK}ptFrame(c,f+(c.back?4:0),c.face);c.m.rotation.set(0,-ry,0);c.m.rotateZ(rot);c.m.position.set(ox*co,oy,ox*s);c.m.scale.set(sx,sy,1)}
const _ptActor=makeActor;
makeActor=function(model,o,pid){const id=pid&&ptCharId(pid);if(PT.on()&&id&&PT.meta['c_'+id]&&PT.tex['c_'+id])return makePaint(id,o);return _ptActor(model,o,pid)};
const _ptFlash=flash;
flash=function(c,col,k){if(!c.pt)return _ptFlash(c,col,k);c.u.uF.value=k*(c.C.h>4?.28:.6);c.u.uFc.value.setRGB(col[0],col[1],col[2]);if(k>0)c.hitT=.14};
const _ptDispose=disposeChar;
disposeChar=function(c){_ptDispose(c);if(c&&c.pt){c.geo.dispose();c.mat.dispose()}};

/* ================= 物件圖（props 圖集） ================= */
const PT_GEO={},PT_MATS={};
function ptPropMat(){return PT_MATS.p||(PT_MATS.p=new T.MeshBasicMaterial({map:PT.tex.props,transparent:true,alphaTest:.35,fog:false}))}
function ptPropGeo(k,flip){const id=k+(flip?'-':'');if(PT_GEO[id])return PT_GEO[id];const r=PT.meta.props.f[k],W=PT.meta.props.w,Hh=PT.meta.props.h,P0=PT.cfg.props[k]||{h:2},w=P0.h*r[2]/r[3];
  const g=new T.PlaneGeometry(w,P0.h).translate(0,P0.h/2-.04*P0.h,0),uv=g.attributes.uv;let a=r[0]/W,b=(r[0]+r[2])/W;const v1=1-r[1]/Hh,v0=1-(r[1]+r[3])/Hh;if(flip)[a,b]=[b,a];
  uv.setXY(0,a,v1);uv.setXY(1,b,v1);uv.setXY(2,a,v0);uv.setXY(3,b,v0);return PT_GEO[id]=g}
function ptProp(g,k,x,z,sc,flip){if(!PT.meta.props.f[k])return null;const P0=PT.cfg.props[k]||{h:2};const m=new T.Mesh(ptPropGeo(k,flip),ptPropMat());m.position.set(x,0,z);m.scale.setScalar(sc||1);if(G.mode==='run')m.scale.y*=upK;g.add(m);
  const r=(P0.h*PT.meta.props.f[k][2]/PT.meta.props.f[k][3])*.62*(sc||1),s=new T.Mesh(shadowGeo,shadowMat);s.position.set(x,.03,z);s.scale.set(r*2,1,r*1.1);g.add(s);
  if(P0.glow){const f=glow(P0.glow,P0.h*1.1*(sc||1),g,.32);f.position.set(x,P0.h*.62*(sc||1),z+.15);}return m}

/* ================= 房間 ================= */
const PT_SH={};
function ptCache(k,fn){return PT_MATS[k]||(PT_MATS[k]=fn())}
function ptGrad(kind){if(PT_SH[kind])return PT_SH[kind];const c=document.createElement('canvas');c.width=8;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.35,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,8,64);
  return PT_SH[kind]=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,fog:false})}
const _ptBuildRoom=buildRoom;
buildRoom=function(key,seed,opts){if(!PT.on()||!PT.tex['floor_'+key])return _ptBuildRoom(key,seed,opts);opts=opts||{};const th=D.THEMES[key],C=PT.cfg.themes[key]||PT.cfg.themes.crypt;
  clearGroup(room.g);const g=new T.Group();room.g=g;scene.add(g);room.coll=[];room.candles=[];room.torches=[];room.theme=th;themeLights(th);
  hemi.color.set('#ffffff').lerp(new T.Color(th.hemiSky),.35);hemi.groundColor.set('#555566');hemi.intensity=.78;sun.intensity=.22;pLight.intensity=.6;
  const R=seeded(seed),rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)];
  // 地板：手繪無縫貼圖，吃點光源
  const ft=PT.tex['floor_'+key];ft.repeat.set((RW+1)/6.5,(RD+2)/6.5);ft.offset.set(R(),R());
  const fl=new T.Mesh(GEO.plane,ptCache('fl'+key,()=>new T.MeshLambertMaterial({map:ft})));fl.rotation.x=-Math.PI/2;fl.scale.set(RW+1,RD+2,1);fl.position.z=.5;g.add(fl);
  mesh(GEO.plane,MB(th.fog),0,-.2,0,140,140,1,g).rotation.x=-Math.PI/2;
  // 北牆：整張手繪立面，中央是門
  const WM=PT.meta['wall_'+key],ww=RW+2.6,wh=ww*WM.h/WM.w;
  const wl=new T.Mesh(GEO.plane,ptCache('wl'+key,()=>new T.MeshBasicMaterial({map:PT.tex['wall_'+key],color:'#f2eef6',transparent:true,alphaTest:.3,fog:false})));wl.position.set(0,wh/2,-HZ-.3);wl.scale.set(ww,wh,1);g.add(wl);
  // 牆後上方：同一面牆的暗色延伸，往上漸暗（地城才有天花板感；野外用霧光）
  if(th.kind==='dungeon'){const up=new T.Mesh(GEO.plane,ptCache('wu'+key,()=>new T.MeshBasicMaterial({map:PT.tex['wall_'+key],color:'#4a4656',transparent:true,alphaTest:.3,fog:false})));up.position.set(0,wh*1.5-.15,-HZ-.45);up.scale.set(ww*1.02,-wh,1);up.material.side=T.DoubleSide;g.add(up);
    const fa=new T.Mesh(GEO.plane,ptCache('fade',()=>new T.MeshBasicMaterial({map:ptGrad('e').map,transparent:true,depthWrite:false,fog:false})));fa.position.set(0,wh*1.5,-HZ-.4);fa.scale.set(ww*1.1,wh*1.1,1);g.add(fa)}
  else{const hz=glow(th.torch,14,g,.16);hz.position.set(0,wh*1.05,-HZ-1.2)}
  // 東西牆：同一面牆的側段，鏡像接續
  const SM=PT.meta['side_'+key],sh=wh*.86,sl=RD+3,per=sh*SM.w/SM.h;
  PT.tex['side_'+key].repeat.set(sl/per,1);
  for(const sx of[-1,1]){const m=new T.Mesh(GEO.plane,ptCache('sd'+key,()=>new T.MeshBasicMaterial({map:PT.tex['side_'+key],color:'#a9a4b8',transparent:true,alphaTest:.3,fog:false})));m.rotation.y=-sx*Math.PI/2;m.position.set(sx*(HX+.45),sh/2,1);m.scale.set(sl,sh,1);g.add(m)}
  // 牆腳陰影、前緣漸暗
  const sd=(x,z,w,d,ry)=>{const m=new T.Mesh(shadowGeo,ptGrad('e'));m.position.set(x,.04,z);m.rotation.y=ry;m.scale.set(w,1,d);g.add(m)};
  sd(0,-HZ+.75,RW+1,2.1,0);sd(-HX+.25,.5,RD+2,1.4,Math.PI/2);sd(HX-.25,.5,RD+2,1.4,-Math.PI/2);sd(0,HZ+.6,RW+1,2.2,Math.PI);
  // 法陣
  const ru=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({map:RUNE,color:th.torch,transparent:true,opacity:opts.boss?.34:0,depthWrite:false,blending:T.AdditiveBlending}));ru.rotation.x=-Math.PI/2;ru.position.set(0,.06,-1);ru.scale.setScalar(opts.boss?9:5.5);g.add(ru);room.rune=ru;
  // 門：清空後出現傳送漩渦
  const pt=ptFxMesh('portal',4.2,1);pt.material=pt.material.clone();pt.material.color.set(th.torch).lerp(new T.Color('#fff'),.25);pt.material.opacity=0;pt.position.set(0,1.75,-HZ-.1);g.add(pt);room.portal=pt;room.gateOpen=0;room.spin.push({o:pt,ax:'z'});
  // 四盞燈
  [[-3.9,-HZ+.7],[3.9,-HZ+.7],[-HX+.35,2],[HX-.35,-1]].forEach(([x,z],i)=>{const f=glow(th.torch,1.3,g,.55),core=glow(th.torchCore,.4,g,.8);f.position.set(x,2.5,z);core.position.set(x,2.45,z);const L=TORCH[i];L.color.set(th.torch);L.position.set(x,2.4,z+.6);L.intensity=1.5;L.distance=opts.boss?13:11;room.torches.push({fl:f,core,L,x,z,ph:R()*9})});
  // 薄霧
  for(let i=0;i<5;i++){const s=glow(th.torch,rr(7,11),g,.06);s.position.set(rr(-HX,HX),.7,rr(-HZ,HZ))}
  // 沿牆裝飾
  for(const sx of[-1,1])for(let z=-HZ+1.6;z<HZ-1;z+=rr(2.3,3.8))if(R()<.72)ptProp(g,pk(C.deco),sx*(HX-rr(.15,.4)),z,rr(.5,.66),sx>0);
  for(const x of[-HX+1.5,HX-1.5])if(R()<.8)ptProp(g,pk(C.deco),x,-HZ+.55,rr(.6,.72),x>0);
  if(opts.event)ptEvent(g,th,opts.event);else{const spots=[];let tries=0;
    if(opts.boss)key!=='rift'&&[[-3.6,-4.5],[3.6,-4.5],[-3.6,4],[3.6,4]].forEach(p=>spots.push(p));
    else{const n=C.open?0:opts.elite?2:ri(2,4);while(spots.length<n&&tries++<200){const x=Math.round(rr(-HX+2,HX-2)*2)/2,z=Math.round(rr(-HZ+4,HZ-5.5)*2)/2;if(Math.abs(x)<1.3&&z<-HZ+5)continue;if(spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<3.4))continue;spots.push([x,z])}}
    for(const[x,z]of spots){const k=opts.boss?C.boss:pk(C.ob);ptProp(g,k,x,z,1,R()<.5);addColl(x,z-.05,(PT.cfg.props[k]||{}).r||.65)}}
  seedMotes(0,0,HX,HZ,th.kit&&th.kit.snow)};
function ptEvent(g,th,id){const{x,z}=SHRINE,ev=D.EVENTS.find(e=>e.id===id)||D.EVENTS[0],col=ev.col;
  const ci=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({map:RUNE,color:col,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));ci.rotation.x=-Math.PI/2;ci.position.set(x,.07,z);ci.scale.setScalar(6);g.add(ci);room.spin.push({o:ci,ax:'z'});
  const L=TORCH[2];L.color.set(col);L.position.set(x,2,z+1);L.intensity=2.4;L.distance=12;
  const K={fire:'campfire',shop:'stall',curse:'altar',well:'well',chest:'chestopen',ritual:'obelisk'}[id]||'campfire',H=(PT.cfg.props[K]||{h:2}).h;ptProp(g,K,x,z,1);
  if(id==='shop'){const c=makeActor('sk_rogue',{pixScale:.95},'merchant');c.root.position.set(x+1.6,0,z+.7);g.add(c.root);c.root.rotation.y=-.6;room.npc=c;play(c,'Idle',0)}
  if(id==='ritual')for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4,px=x+Math.cos(a)*2.4,pz=z+Math.sin(a)*2.4;ptProp(g,'skulls',px,pz,.8,i%2);addColl(px,pz,.4)}
  const f=glow(col,2.4,g,.4);f.position.set(x,H*.5,z+.2);room.fire={a:f,col,core:'#ffffff',calm:1};if(id!=='ritual')addColl(x,z,.95)}
// 三選一等其他風格的事件房仍走原本的 eventObj

/* ================= 特效（黑底加色） ================= */
const PT_FX={hit:['fx1',0,4],soul:['fx1',1,4],frost:['fx1',2,4],shadow:['fx1',3,4],
  cg:['fx2',0,1,0],ci:['fx2',0,1,1],co:['fx2',0,1,2],cv:['fx2',0,1,3],bg:['fx2',1,1,0],bf:['fx2',1,1,1],bi:['fx2',1,1,2],bv:['fx2',1,1,3],bh:['fx2',2,1,0],bt:['fx2',2,1,1],bb:['fx2',2,1,2],spear:['fx2',2,1,3],
  pillar:['fx2',3,1,0],portal:['fx2',3,1,1],slash:['fx2',3,1,2],lvl:['fx2',3,1,3]};
function ptFxMat(sheet){return PT_MATS[sheet]||(PT_MATS[sheet]=new T.MeshBasicMaterial({map:PT.tex[sheet],transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}))}
function ptFxGeo(k,f,flat){const id='fx'+k+f+(flat||'');if(PT_GEO[id])return PT_GEO[id];const d=PT_FX[k],c=(d[3]||0)+f,r=d[1],e=.004,g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;
  const a=c/4+e,b=(c+1)/4-e,v1=1-r/4-e,v0=1-(r+1)/4+e;uv.setXY(0,a,v1);uv.setXY(1,b,v1);uv.setXY(2,a,v0);uv.setXY(3,b,v0);if(flat)g.rotateX(-Math.PI/2);return PT_GEO[id]=g}
function ptFxMesh(k,size,own){const m=new T.Mesh(ptFxGeo(k,0),ptFxMat(PT_FX[k][0]));m.scale.setScalar(size);if(own)m.renderOrder=5;return m}
/* 播放：k 名稱、size 世界單位；o.flat 貼地、o.y 高度、o.dur 秒數、o.follow 跟著物件、o.rot 起始旋轉 */
function ptFx(k,x,z,size,o){o=o||{};if(!PT.on()||!PT.tex.fx1)return null;if(PT.fx.length>=18){const q=PT.fx.shift();scene.remove(q.m);q.m.material.dispose()}
  const d=PT_FX[k],mat=ptFxMat(d[0]).clone();const m=new T.Mesh(ptFxGeo(k,0,o.flat?'F':''),mat);if(!o.flat){mat.depthTest=false;m.renderOrder=900}m.position.set(x,o.flat?.09:(o.y||1),z);if(!o.flat)m.rotation.z=o.rot||0;scene.add(m);
  const fx={k,m,n:d[2],size,t:0,dur:o.dur||.42,o,f:0,follow:o.follow};PT.fx.push(fx);ptFxStep(fx);return fx}
function ptFxStep(fx){const k=Math.min(1,fx.t/fx.dur),e=1-Math.pow(1-k,3);if(fx.n>1){const f=Math.min(fx.n-1,Math.floor(k*fx.n));if(f!==fx.f){fx.f=f;fx.m.geometry=ptFxGeo(fx.k,f,fx.o.flat?'F':'')}}
  const s=fx.size*(fx.o.hold?(.6+.4*Math.min(1,k*5)):(.55+.55*e));fx.m.scale.set(s,s,s);fx.m.material.opacity=k<.6?1:(1-k)/.4;if(fx.o.flat)fx.m.rotation.y+=.02;if(fx.follow){fx.m.position.x=fx.follow.x;fx.m.position.z=fx.follow.z}}
const _ptUpdPfx=updPfx;updPfx=function(dt){_ptUpdPfx(dt);for(let i=PT.fx.length-1;i>=0;i--){const f=PT.fx[i];f.t+=dt;if(f.t>=f.dur){scene.remove(f.m);f.m.material.dispose();PT.fx.splice(i,1)}else ptFxStep(f)}};
const _ptClearPfx=clearPfx;clearPfx=function(){_ptClearPfx();for(const f of PT.fx){scene.remove(f.m);f.m.material.dispose()}PT.fx.length=0};
const _ptPfx=pfx;
pfx=function(k,x,z,o){if(!PT.on())return _ptPfx(k,x,z,o);o=o||{};const s=o.sc||1;
  if(k==='blizzard'){const b=bxAdd('i',x,z,1.7);if(b)return b;ptFx('frost',x,z,8,{y:1.4,dur:.7});return ptFx('ci',x,z,8.5,{flat:1,dur:3.2,hold:1})}
  if(k==='burst'){ptFx('cv',x,z,8,{flat:1,dur:.9});return ptFx('shadow',x,z,8,{y:1.6,dur:.65})}
  if(k==='march'){const b=bxAdd('h',x,z-.1,2.2,{s:1.5});if(b)return b;ptFx('pillar',x,z,7,{y:3.2,dur:.9});return ptFx('cg',x,z,7.5,{flat:1,dur:1.8,hold:1})}
  if(k==='step_out')return ptFx('shadow',x,z,3.4,{y:1.2,dur:.4});
  if(k==='step_in')return ptFx('cv',x,z,3.6,{flat:1,dur:.6});
  return ptFx('hit',x,z,3.6*s,{y:1.3,rot:rnd(-.6,.6),dur:.34})};
const _ptExplode=explode;
explode=function(x,z,r,dmg,col,kind,skip){if(PT.on())ptFx(/9dff|b0ff|8fe3/i.test(col||'')?'soul':/9fe6|7df9|6ad8/i.test(col||'')?'frost':'shadow',x,z,r*2.1,{y:1.1,dur:.45});return _ptExplode(x,z,r,dmg,col,kind,skip)};
const _ptHit=hitEnemy;
hitEnemy=function(e,b,a,col,o){const hp=e&&e.hp,dead=e&&e.dead;const r=_ptHit(e,b,a,col,o);
  if(PT.on()&&e&&!dead&&!(o&&o.src==='dot')&&(hp-e.hp>e.max*.3||e.dead)&&PT.fx.length<10&&G.time>(PT.hitAt||0)){PT.hitAt=G.time+.05;ptFx('hit',e.x-Math.sin(a||0)*.2,e.z+.2,e.boss?3.2:2.1,{y:1.2+(e.d.fly||0)*.4,rot:rnd(-1,1),dur:.24})}return r};
const _ptXp=gainXp;
gainXp=function(v,q){const l=RUN&&RUN.rlv;_ptXp(v,q);if(PT.on()&&RUN&&RUN.rlv>l){ptFx('lvl',P.x,P.z,5,{y:1.6,dur:.7,follow:P});ptFx('cg',P.x,P.z,4.5,{flat:1,dur:.8,follow:P})}};

/* ================= 飛行物、掉落物、環繞頭骨 ================= */
function ptBolt(b,k,size){for(const c of b.m.children)if(c.isMesh)c.visible=false;const m=new T.Mesh(ptFxGeo(k,0,'F'),ptFxMat('fx2'));m.scale.setScalar(size);b.m.add(m);b.pm=m;ptAim(b)}
const ptAim=b=>{b.pm.rotation.y=Math.atan2(-b.vz,b.vx)};
const _ptShoot=shoot;
shoot=function(x,z,a,dmg,col,o){_ptShoot(x,z,a,dmg,col,o);if(!PT.on())return;const b=bolts[bolts.length-1];if(!b||b.pm)return;ptBolt(b,o&&o.spike?'spear':PT.cfg.bolts[b.col]||'bv',b.r>.15?3.3:2.3)};
const _ptEshoot=eshoot;
eshoot=function(e,a,sp,col,dmg,big){_ptEshoot(e,a,sp,col,dmg,big);if(!PT.on())return;const b=ebolts[ebolts.length-1];if(b&&!b.pm)ptBolt(b,PT.cfg.bolts[col]||'bb',big?2.8:2.3)};
const _ptUpdBolts=updBolts;updBolts=function(dt){_ptUpdBolts(dt);if(PT.on())for(const b of bolts)if(b.pm)ptAim(b)};
/* 掉落物圖示：共用 props 圖集，只換 UV（v1.3.0 以前每種圖示各複製一張 14 MB 圖集到顯示記憶體） */
const PT_SPR={};
function ptSprite(k,size){let q=PT_SPR[k];if(!q){const r=PT.meta.props.f[k],W=PT.meta.props.w,Hh=PT.meta.props.h,a=r[0]/W,b=(r[0]+r[2])/W,v1=1-r[1]/Hh,v0=1-(r[1]+r[3])/Hh,g=new T.BufferGeometry();
    g.setIndex([0,1,2,0,2,3]);g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array([a,v0,b,v0,b,v1,a,v1]),2));q=PT_SPR[k]={g,a:r[2]/r[3]}}
  const s=new T.Sprite(PT_SPR.mat||(PT_SPR.mat=new T.SpriteMaterial({map:PT.tex.props,transparent:true,alphaTest:.3,fog:false})));s.geometry=q.g;s.scale.set(size*q.a,size,1);return s}
/* 換場景時，把用不到的章節貼圖移出顯示記憶體（圖檔還在，再進去會自動補上） */
const _ptRoomMem=buildRoom;
buildRoom=function(key,seed,opts){_ptRoomMem(key,seed,opts);if(!PT.on()||!RUN||PT.memK===RUN.stage.id)return;PT.memK=RUN.stage.id;const keep=new Set(stageAssets(RUN.stage).map(k=>k.replace('paint:','')));
  for(const n in PT.tex)if(PT.tex[n]&&/^(c_|floor_|wall_|side_)/.test(n)&&!/^c_(hero_|minion$|merchant$)/.test(n)&&!keep.has(n))PT.tex[n].dispose()};
const PT_LOOT={gold:['coin',.62],shard:['shard',.8],crystal:['crystal',.85],xp:['wisp',.6]};
const _ptDrop=dropLoot;
dropLoot=function(kind,x,z,v){_ptDrop(kind,x,z,v);const L=PT_LOOT[kind];if(!PT.on()||!L)return;const l=loot[loot.length-1];if(!l)return;scene.remove(l.m);const g=new T.Group();g.add(ptSprite(L[0],L[1]*(kind==='xp'&&v>=8?1.7:1)));if(kind!=='gold')glow(kind==='xp'?'#9dff6a':'#7de8ff',.8,g,.45);scene.add(g);l.m=g};
const _ptOrbs=syncOrbs;
syncOrbs=function(){_ptOrbs();if(PT.on())for(const o of orbs)if(!o.pt){o.pt=1;for(const c of o.m.children)if(c.isMesh)c.visible=false;o.m.add(ptSprite('wisp',1.15))}};

/* ================= 營地 ================= */
const _ptShowHub=showHubScene;
showHubScene=function(on){_ptShowHub(on);if(!PT.on())return;if(!on){hubG.visible=false;return}
  for(const c of hubG.children)c.visible=c===(hubChar&&hubChar.root);if(hubChar){hubChar.root.position.set(0,0,0);hubChar.root.rotation.y=.35;hubChar.m&&hubChar.m.scale.setScalar(1)}
  if(!PT.hubSh){PT.hubSh=new T.Mesh(shadowGeo,shadowMat);PT.hubSh.scale.set(2.4,1,1.3);hubG.add(PT.hubSh)}PT.hubSh.visible=true;scene.background=PT.tex.camp;scene.fog=null;PT.bgK=''};
const _ptUpdCam=updCam;
updCam=function(k){_ptUpdCam(k);if(!PT.on()||G.mode==='run')return;
  const port=VW<VH,look=G.mode==='hub'&&!$('tabLook').hidden,cx=port?0:-VW*(document.body.classList.contains('desk')?.315:.22);camera.fov=30;camera.position.set(0,2.6,typeof uiZ==='function'?uiZ(look?9.5:12):look?9.5:12);camera.lookAt(0,1.3,0);
  let y;if(G.mode==='hub')y=port?hubOffY():VH*.02;else y=VH*(port?.1:.05);camera.setViewOffset(VW,VH,G.mode==='hub'&&!port?-cx:0,y,VW,VH);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(!PT.tex.camp||scene.background!==PT.tex.camp)return;V3.set(0,0,0).project(camera);const fx=(V3.x+1)/2*VW,fy=(1-V3.y)/2*VH,key=[VW,VH,fx|0,fy|0].join();if(key===PT.bgK)return;PT.bgK=key;
  const t=PT.tex.camp,ai=t.image.width/t.image.height,Hd=Math.max(VH*1.02,VW/ai*1.02),Wd=Hd*ai,F=PT.meta.camp&&PT.meta.camp.foot||.52;let top=Math.min(0,fy-F*Hd),left=clamp(fx-Wd/2,VW-Wd,0);
  t.repeat.set(VW/Wd,VH/Hd);t.offset.set(-left/Wd,1-(VH-top)/Hd)};
const _ptUpdWorld=updWorld;
updWorld=function(dt){_ptUpdWorld(dt);if(PT.on()&&room.g&&room.g.visible&&room.portal&&room.portal.material.map===PT.tex.fx2){const k=room.gateOpen;room.portal.visible=k>0;if(k>0)room.portal.scale.setScalar(4.4*(.3+.7*Math.min(1,k))*(1+Math.sin(G.time*3)*.04))}};
const _ptQuality=applyQuality;
applyQuality=function(){_ptQuality();if(PT.on()){renderer.shadowMap.enabled=false;sun.castShadow=false}};

/* ================= 介面：圖示、立繪、地圖 ================= */
const PT_IC=new Set(PT.meta.icons||[]);
const PT_ICP={gold:'i_coin',shard:'i_shard',crystal:'i_crystal'};
const _ptSvg=svg;
svg=function(name,cls){const f=PT_ICP[name]||(PT_IC.has(name)?'i_'+name:null);if(!PT.on()||!f)return _ptSvg(name,cls);
  const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class',(cls?cls+' ':'')+(PT_ICP[name]?'pti pto':'pti'));
  const i=document.createElementNS(SVGNS,'image');i.setAttribute('href',ptUrl(f));i.setAttribute('width',24);i.setAttribute('height',24);s.append(i);return s};
const _ptFace=npcFace;
npcFace=function(id,big){const k=PT.cfg.npc[id];if(!PT.on()||!k)return _ptFace(id,big);return h('i',{cls:'ptFace'+(big?' big':''),style:`background-image:url(${ptUrl('f_'+k)});--nc:${D.NPCS[id].col}`})};
function ptBan(el,theme){if(PT.on()&&el){el.classList.add('ptBan');el.style.setProperty('--ban',`url(../${ptUrl('b_'+theme)})`)}return el}
const _ptCM=stageCardMain;stageCardMain=function(st,re){return ptBan(_ptCM(st,re),st.theme)};
const _ptCT=stageCardMat;stageCardMat=function(st,re){return ptBan(_ptCT(st,re),st.theme)};
const _ptCW=towerCard;towerCard=function(re){return ptBan(_ptCW(re),'tower')};
const _ptWorld=renderWorld;
renderWorld=function(box){_ptWorld(box);if(!PT.on())return;const s=box.querySelector('.worldMap');if(!s)return;const ch=[...s.children],defs=ch[0];
  for(const e of ch.slice(1)){if(e.tagName==='rect'||e.tagName==='g'&&!e.classList.contains('wmNode')||e.tagName==='path'&&/z$/i.test(e.getAttribute('d')))e.remove()}
  defs.after(sv('image',{href:ptUrl(D.WORLD.map||'map'),x:0,y:0,width:100,height:150,preserveAspectRatio:'xMidYMid slice'}));
  defs.append(sv('clipPath',{id:'ptC'},sv('circle',{r:1})));
  s.querySelectorAll('.wmNode').forEach((g,i)=>{const n=D.WORLD.nodes[i],st=stageById(n.id),th=st.type==='tower'?'tower':st.theme,main=st.type==='main',r=main?6.2:4.6,open=!g.classList.contains('lock');
    const base=[...g.children].find(c=>c.tagName==='circle'&&c.getAttribute('fill')!=='none'&&!c.getAttribute('filter'));if(base){base.setAttribute('r',r);base.setAttribute('stroke-width',main?1:.8);
      base.after(sv('image',{href:ptUrl('n_'+th),x:-1,y:-1,width:2,height:2,transform:`scale(${r-.4})`,['clip-path']:'url(#ptC)',opacity:open?1:.35,preserveAspectRatio:'xMidYMid slice'}))}
    const ic=[...g.children].find(c=>c.tagName==='path'&&c.getAttribute('d')===MAP_ICON[n.icon]);if(ic)ic.remove()})};
// 外觀頁：手繪主角選擇
const _ptLook=renderLook;
renderLook=function(){if(!PT.on())return _ptLook();const box=$('tabLook');box.replaceChildren(title('塑造亡者','隨時可以回來更換'));const cur=ptCharId('player').slice(5);
  box.append(h('div',{cls:'ptPick'},...PT.cfg.heroes.map(o=>h('button',{type:'button',cls:'ptH'+(o.id===cur?' on':''),on:{click:()=>{SAVE.ptHero=o.id;save();rebuildHero();showHubScene(true);if(hubChar)once(hubChar,'Cheer',1.6);renderLook()}}},h('i',{style:`background-image:url(${ptUrl('h_'+o.id)})`}),h('span',null,o.n)))),
    h('div',{cls:'dnote'},'外觀只影響樣子，不影響數值。想用骨架、頭飾、布料自由組裝，可到出征頁把美術風格切成「3D」。'));
  if(!SAVE.lookSet)box.append(h('div',{cls:'row'},h('button',{type:'button',cls:'btn pri',on:{click:()=>{SAVE.lookSet=true;save();switchTab('tabStage');toast('亡者已甦醒')}}},'就是這副骨頭，出發')))};
// 首領登場立繪、血條頭像
const ptCut=h('div',{id:'ptCut',hidden:true});document.body.append(ptCut);
const _ptBanner=banner;
banner=function(t,s,col){if(PT.on()&&t==='首領之間'&&RUN){const L=[].concat(RUN.stage.boss);ptCut.replaceChildren(...L.map(k=>h('i',{style:`background-image:url(${ptUrl('f_'+(PT.cfg.bossFace[k]||k))})`})),h('b',null,L.map(k=>D.ENEMIES[k].n.split(' · ')[1]||D.ENEMIES[k].n).join(' & ')),h('small',null,D.ENEMIES[L[0]].n.split(' · ')[0]));
    ptCut.hidden=false;ptCut.classList.remove('go');void ptCut.offsetWidth;ptCut.classList.add('go');clearTimeout(PT.cutT);PT.cutT=setTimeout(()=>ptCut.hidden=true,1900);return}return _ptBanner(t,s,col)};
const _ptUpdBoss=updBoss;
updBoss=function(){_ptUpdBoss();if(!PT.on())return;const b=enemies.find(e=>e.boss&&!e.dead),el=$('bossBar');let f=el.querySelector('.ptBF');if(!f){f=h('i',{cls:'ptBF'});el.append(f)}f.hidden=!b;if(b){const u=`url(${ptUrl('f_'+(PT.cfg.bossFace[b.key]||b.key))})`;if(f.dataset.u!==u){f.dataset.u=u;f.style.backgroundImage=u}}};
// 切換風格：手繪與其他風格共用不了場景，存檔後重新載入
const _ptSetStyle=setStyle;
setStyle=function(st){if(!SAVE||SAVE.style===st)return;if(st!=='paint'&&SAVE.style!=='paint')return _ptSetStyle(st);
  if(RUN&&!RUN.ended&&G.mode==='run'&&RUN.state!=='dead')snapRun();SAVE.style=st;save();toast('切換美術風格，重新載入中…');setTimeout(()=>location.reload(),350)};
/* 固定介面（導覽列、貨幣）換成手繪圖示；body.paint 由 css/paint.css 接手 */
const PT_NAV={tabStage:'swords',tabGear:'armorG',tabGacha:'box',tabQuest:'quest',tabTal:'star',tabLook:'mask'};
function ptChrome(){document.body.classList.add('paint');document.documentElement.style.setProperty('--ptT',`url(../${ptUrl('title')})`);
  document.querySelectorAll('.hubNav button').forEach(b=>{const o=b.querySelector('svg'),k=PT_NAV[b.dataset.tab];if(o&&k)o.replaceWith(svg(k))});
  for(const[c,k]of[['gold','gold'],['shard','shard'],['crys','crystal']])document.querySelectorAll('.c.'+c+' svg').forEach(o=>o.replaceWith(svg(k)))}
