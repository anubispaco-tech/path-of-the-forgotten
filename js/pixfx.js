/* ================= 像素特效（pixelfx sprite sheet 播放器） =================
 * 素材：patch-gg/pixelfx（MIT），用 tools/render.mjs --sheet 輸出，放在 assets/pixfx/
 * 參數：data/rules.js 的 pixfx（on 總開關、px 每像素世界單位、max 同時數量、fx 各特效）
 * 做法：每個特效一片面向鏡頭的平面，共用同一張材質，逐格改 UV；不做深度測試，永遠畫在最上層
 */
const PFX={tex:{},mat:{},list:[],ok:false};
const PFR=()=>D.RULES.pixfx||{};

function pfxLoad(){const R=PFR();if(!R.on||!R.fx)return;
  for(const k in R.fx){const d=R.fx[k],img=new Image();
    img.onload=()=>{const t=new T.Texture(img);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
      PFX.tex[k]=t;PFX.mat[k]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,blending:d.add?T.AdditiveBlending:T.NormalBlending});PFX.ok=true};
    img.onerror=()=>console.warn('像素特效載入失敗',d.src);img.src=d.src}}

/* 播放：k 特效名稱，x/z 地面座標，o.flip 左右翻轉，o.y 高度，o.sc 額外縮放 */
function pfx(k,x,z,o){const R=PFR(),d=R.fx&&R.fx[k],mat=PFX.mat[k];if(!R.on||!d||!mat||G.mode!=='run')return null;o=o||{};
  if(PFX.list.length>=(R.max||14)){const old=PFX.list.shift();scene.remove(old.m);old.m.geometry.dispose()}
  const s=(R.px||.062)*(d.sc||1)*(o.sc||1),w=d.fw*s,hh=d.fh*s;
  // 平面的原點放在 pivot（腳底／命中點）
  const g=new T.PlaneGeometry(w,hh).translate(w/2-d.pv[0]*s,hh/2-(d.fh-d.pv[1])*s,0);
  const m=new T.Mesh(g,mat);m.renderOrder=d.under?-10:900;m.position.set(x,o.y||0,z);m.frustumCulled=false;scene.add(m);
  const fx={k,d,m,t:0,flip:!!o.flip,f:-1};PFX.list.push(fx);pfxFrame(fx,0);return fx}

function pfxFrame(fx,f){if(fx.f===f)return;fx.f=f;const d=fx.d,rows=Math.ceil(d.n/d.cols),c=f%d.cols,r=Math.floor(f/d.cols);
  let u0=c/d.cols,u1=(c+1)/d.cols;const v1=1-r/rows,v0=1-(r+1)/rows;if(fx.flip)[u0,u1]=[u1,u0];
  const uv=fx.m.geometry.attributes.uv;uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0);uv.needsUpdate=true}

function updPfx(dt){if(!PFX.list.length)return;const q=camera.quaternion;
  for(let i=PFX.list.length-1;i>=0;i--){const fx=PFX.list[i],d=fx.d;fx.t+=dt*(d.speed||1);const f=Math.floor(fx.t*d.fps);
    if(f>=d.n){scene.remove(fx.m);fx.m.geometry.dispose();PFX.list.splice(i,1);continue}
    if(fx.follow){fx.m.position.x=fx.follow.x;fx.m.position.z=fx.follow.z}
    fx.m.quaternion.copy(q);pfxFrame(fx,f)}}
function clearPfx(){for(const fx of PFX.list){scene.remove(fx.m);fx.m.geometry.dispose()}PFX.list.length=0}

/* ================= 接到遊戲 ================= */
const _pfxCast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0,ox=P.x,oz=P.z;_pfxCast(i);if(!ready||!a||a.t<=0)return;  // a.t>0 代表剛施放成功
  if(a.id==='blizzard'){const fx=pfx('blizzard',P.x,P.z);if(fx)fx.follow=P}
  else if(a.id==='burst'){const fx=pfx('burst',P.x,P.z,{y:.2});if(fx)fx.follow=P}
  else if(a.id==='march'){pfx('march',P.x,P.z)}
  else if(a.id==='step'){pfx('step_out',ox,oz,{flip:P.x<ox});pfx('step_in',P.x,P.z)}};

const _pfxKill=killEnemy;
killEnemy=function(e,src){const over=e.hp<-e.max*((D.RULES.juice||{}).overkill||.6),big=e.boss||e.elite,a=e.__dir!=null?e.__dir:Math.atan2(e.x-P.x,e.z-P.z),x=e.x,z=e.z;
  _pfxKill(e,src);if(over||big)pfx('shatter',x,z,{y:.5+(e.d.fly||0)*.6,flip:Math.sin(a)<0,sc:e.boss?1.5:e.elite?1.2:1})};

const _pfxUpd=updEnemies;
updEnemies=function(dt){_pfxUpd(dt);updPfx(dt)};
const _pfxClear=clearCombat;
clearCombat=function(){_pfxClear();clearPfx()};

// pfxLoad() 由 js/paint.js 在開機時呼叫（手繪風格不需要下載這些圖）
