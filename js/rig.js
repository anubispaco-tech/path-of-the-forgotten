/* 被遺忘者之路 · 主角拆件動作（v1.25）
 * 身體、頭、兩手、腿、領肩分開畫（assets/paint/rig_*，座標在 data/rig_meta.js：身高 340、頭中心 x=300、腳底 y=400），每格用 canvas 重組成一張貼圖
 * 走路用兩段骨頭推算膝蓋；攻擊依武器分法杖、劈砍、鐮刀、弓；翅膀左右各自拍動、披風與裙襬用細條擺動
 * 圖還沒載到、或 SAVE.noRig 時用原本的 8 格紙娃娃 */
'use strict';

/* ================= 新武器與翅膀 ================= */
const RG_UNL={};
const LX_W={void:{g:.60,a:[8,12,30],n:'虛空星杖',gl:'#7fa8ff',c:'mage',h:1.34},dragon:{g:.58,a:[8,12,30],n:'龍顱火杖',gl:'#ff9a3a',c:'mage',h:1.28},seraph:{g:.86,a:[26,32,52],n:'熾天聖劍',gl:'#ffe08a',c:'paladin',h:1.2},thunder:{g:.60,a:[20,26,52],n:'雷神戰鎚',gl:'#7fe6ff',c:'paladin',h:1.26},
  soul:{g:.56,x:.68,a:[4,10,40],n:'魂河之鐮',gl:'#7affc4',c:'necro',h:1.38},moon:{g:.56,x:.64,a:[4,10,40],n:'血月之鐮',gl:'#ff5a4a',c:'necro',h:1.38},phoenix:{g:.5,x:.30,a:[4,8,14],n:'鳳凰長弓',gl:'#ffa64a',c:'ranger',h:1.12},eclipse:{g:.5,x:.50,a:[4,8,14],n:'蝕月長弓',gl:'#8fc4ff',c:'ranger',h:1.15}};
const LX_B={ghost:{n:'冥火骨翼',w:3.5,y:1.42,a:.60},drake:{n:'赤龍之翼',w:3.7,y:1.42,a:.56},frost:{n:'霜晶之翼',w:3.4,y:1.42,a:.55},phoenix:{n:'鳳凰之翼',w:3.5,y:1.44,a:.72},seraph:{n:'熾天六翼',w:3.7,y:1.42,a:.57},night:{n:'星夜蝶翼',w:3.3,y:1.42,a:.52}};
const LX_CN={mage:'法師',paladin:'聖騎士',necro:'死靈法師',ranger:'遊俠'};
if(PT.meta.doll){const M=PT.meta.doll,cl=k=>['en','enL','enD'].filter(r=>SAVE[r]&&SAVE[r].sc&&ED.classes[k].schools.some(q=>SAVE[r].sc[q])).length;
  for(const k in LX_W){const q=LX_W[k],f=M.f['w_x_'+k]=LOOK_X['w_x_'+k];M.weap['x_'+k]={h:q.h,g:q.g,x:q.x,a:q.a,s:260*q.h/f[3]}}
  for(const k in LX_B){const q=LX_B[k],f=M.f['backx_'+k]=LOOK_X['backx_'+k];M.back['backx_'+k]={w:q.w,h:q.w*f[3]/f[2],y:q.y,a:q.a}}
  const w=(k,how,ok)=>{LOOK_SP['x_'+k]={sl:'weapon',n:LX_W[k].n,how};LOOK_AR['x_'+k]=['x_'+k];RG_UNL['x_'+k]=ok},b=(k,how,ok)=>{LOOK_SP['backx_'+k]={sl:'neck',n:LX_B[k].n,how};LOOK_AR['bx_'+k]=['backx_'+k];RG_UNL['bx_'+k]=ok},c12=c=>(SAVE.clsW&&SAVE.clsW[c]||0)>=12||cl(c)>0;
  const A={void:'dragon',seraph:'thunder',soul:'moon',phoenix:'eclipse'};
  for(const k in A){const c=LX_W[k].c;w(A[k],`用${LX_CN[c]}在任一地區撐到第 12 波`,()=>c12(c));w(k,`用${LX_CN[c]}通關兩個不同地區`,()=>cl(c)>=2)}
  b('ghost','通關任一地區',()=>['en','enL','enD'].some(k=>SAVE[k]&&SAVE[k].win));b('frost','通關無盡雪原的「試煉 1」',()=>SAVE.en&&(SAVE.en.tr||0)>=2);b('drake','通關熔岩火山',()=>SAVE.enL&&SAVE.enL.win);b('phoenix','通關亡者沙漠',()=>SAVE.enD&&SAVE.enD.win);b('seraph','完成一次遠征',()=>SAVE.trk&&SAVE.trk.win);b('night','走位生存撐過 60 秒',()=>SAVE.dg&&SAVE.dg.t>=60)}
/* 解鎖：進營地、每波開始時檢查一次；以前的紀錄也算 */
function rgScan(){const o=[];if(SAVE)for(const k in RG_UNL)try{if(RG_UNL[k]())o.push(...lookGrant(k))}catch(e){}return o}
{const f=renderHub;renderHub=function(...a){const n=rgScan(),r=f.apply(this,a);if(n.length)toast('解鎖造型：'+n.slice(0,3).join('、')+(n.length>3?` 等 ${n.length} 款`:'')+'（外觀頁可換）');return r}}
{const f=enWave;enWave=function(){const r=f.apply(this,arguments);if(EN&&EN.cls&&!EN.dg){const w=EN.tk?EN.tk.s*12+EN.tk.w:EN.wave,C=SAVE.clsW||(SAVE.clsW={});if(w>(C[EN.cls]||0)){C[EN.cls]=w;if(w===12){const n=rgScan();if(n.length)toastEn('解鎖造型：'+n.join('、')+'！回營地的外觀頁可換')}}}return r}}
/* 無邊際也套用幻化：背飾共用；武器每個職業各記一把 */
const LX_CLS=k=>{const q=LX_W[(k||'').replace(/^x_/,'')];if(q)return q.c;const m=/(hammer|frost|scythe|bow)$/.exec(k||'');return m&&DOLL_EN[k]?{hammer:'paladin',frost:'mage',scythe:'necro',bow:'ranger'}[m[1]]:null};
{const f=enLook;enLook=function(){const L=f(),M=SAVE.mog||{},w=(SAVE.enW||{})[EN.cls];if(w&&PT.meta.doll.f['w_'+w])L.weap=w;if(M.neck==='none')L.back='';else if(M.neck&&PT.meta.doll.f[M.neck])L.back=M.neck;return L}}
{const f=mogUI;mogUI=function(box,redo){f(box,()=>{const w=(SAVE.mog||{}).weapon;if(mogTab==='weapon'){const c=LX_CLS(w);if(!w)SAVE.enW={};else if(c)(SAVE.enW||(SAVE.enW={}))[c]=w}redo()});
  if(mogTab==='weapon'||mogTab==='neck'){const g=box.querySelector('.mogG');if(g)g.before(h('div',{cls:'dnote'},mogTab==='neck'?'翅膀在營地、關卡、無邊際都看得到。':'專屬武器選過就會記在那個職業，無邊際用該職業時自動拿上；選「跟隨裝備」全部取消。'))}}}
{const f=mogList;mogList=function(sl){const L=f(sl),x=q=>/^(x_|backx_)/.test(q.k);return[...L.filter(x),...L.filter(q=>!x(q))]}}
/* 舊的合成圖與縮圖也要認得新圖集 */
const lxImg=k=>LOOK_S[k]?PT.tex.look_set5&&PT.tex.look_set5.image:LOOK_W2[k]?PT.tex.look_w2&&PT.tex.look_w2.image:LOOK_LW[k]?PT.tex.look_lw&&PT.tex.look_lw.image:LOOK_G[k]?PT.tex.look_goat&&PT.tex.look_goat.image:/^(w_x_|backx_)/.test(k)?PT.tex.look_x1&&PT.tex.look_x1.image:DOLL_EN[k.slice(2)]&&PT.tex.doll_en4?PT.tex.doll_en4.image:PT.tex.doll_parts.image;
{const f=partThumb;partThumb=function(k){const q=LOOK_X['w_'+k]||LOOK_X[k];if(!q||!PT.tex.look_x1)return f(k);const cv=document.createElement('canvas');cv.width=cv.height=96;const r=Math.min(90/q[2],90/q[3]);cv.getContext('2d').drawImage(PT.tex.look_x1.image,...q,48-q[2]*r/2,48-q[3]*r/2,q[2]*r,q[3]*r);return cv.toDataURL()}}

/* ================= 拆件 ================= */
const RG_S={W:850,H:670,X:150,Y:205,K:.78,hw:108.5};       // 畫布（原座標）、位移、實際解析度
const RG_WING=k=>/^backx_|^back[23]_|^back0_2/.test(k||'');
const rgKind=w=>/bow/.test(w)||w==='x_phoenix'||w==='x_eclipse'?'bow':/scythe|qsickle|qtwin/.test(w)||w==='x_soul'||w==='x_moon'||w==='x_goat'?'scy':/hammer|blade|axe|seraph|thunder/.test(w)?'chop':'staff';
const rgOn=()=>PT.on()&&!SAVE.noRig;
const rgClamp=x=>x<0?0:x>1?1:x,rgSS=x=>{x=rgClamp(x);return x*x*(3-2*x)};
const RG_IMG={};
function rgAtlas(robe){const n='rig_'+robeTex2(robe).slice(5);const q=RG_IMG[n];if(q)return q.ok?q:null;const o=RG_IMG[n]={ok:0};
  ptLoad(n).then(t=>{if(!t)return;o.im=t.image;o.M=RIG_M[robeAn(robe)]||RIG_M[0];const M=o.M;o.dk=document.createElement('canvas');o.dk.width=t.image.width;o.dk.height=t.image.height;const x=o.dk.getContext('2d');for(const k of['l_thigh','l_shin','l_foot']){const r=M[k];x.drawImage(t.image,r[0],r[1],r[2],r[3],r[0],r[1],r[2],r[3])}x.globalCompositeOperation='source-atop';x.fillStyle='rgba(14,10,24,.42)';x.fillRect(0,0,o.dk.width,o.dk.height);o.ok=1});return null}
/* 武器先連同稀有度光暈畫成一張小圖，每格直接貼 */
function rgWeap(c,L){const R=c.rig,k=L.weap+'|'+L.wg;if(R.wk===k)return R.wc;const M=PT.meta.doll,W=M.weap[L.weap],f=M.f['w_'+L.weap],im=lxImg('w_'+L.weap);if(!im)return null;const s=(W.s||1)*340/260,p=26,w=f[2]*s,hh=f[3]*s,cv=R.wc||(R.wc=document.createElement('canvas')),q=RG_S.K;cv.width=Math.ceil((w+p*2)*q);cv.height=Math.ceil((hh+p*2)*q);const x=cv.getContext('2d');x.setTransform(q,0,0,q,0,0);
  const d=()=>x.drawImage(im,f[0],f[1],f[2],f[3],p,p,w,hh);if(L.wg){x.save();x.shadowColor=L.wg;x.shadowBlur=14*q;d();d();x.restore()}d();R.wk=k;R.wi={w:w+p*2,h:hh+p*2,gx:p+w*(W.x||.5),gy:p+hh*W.g,top:hh*W.g,a:W.a[0]*Math.PI/180,kind:rgKind(L.weap),gl:(LX_W[L.weap.slice(2)]||{}).gl||WP_GL[L.weap]};return cv}
const RG_HP=[318,292],RG_KN=[300,328],RG_AN=[286,377],RG_AF=[279,367],RG_L1=Math.hypot(18,36),RG_L2=Math.hypot(14,49),RG_A1=Math.atan2(36,-18),RG_A2=Math.atan2(49,-14);
function rgDraw(c){const R=c.rig,L=R.L,A=R.at,M=A.M,D=PT.meta.doll,cv=R.cv,x=cv.getContext('2d'),bk=c.back,im=A.im,S=RG_S,TAU=Math.PI*2,sin=Math.sin,sg=bk?-1:1,hw=S.hw;
  const run=R.run,ph=R.ph,br=sin(R.t*2.6),cheer=c.one==='Cheer',wc=rgWeap(c,L),wi=R.wi;
  let bob=run*(-Math.abs(sin(ph))*6-3)+(1-run)*br*1.4,tilt=run*(-.055+.02*sin(2*ph))+(1-run)*.008*br,hd=run*.035*sin(2*ph-.9)+(1-run)*.02*sin(R.t*2.6-.6),aw=run*.12*sin(ph+.4)+(1-run)*.04*br,af=run*-.5*sin(ph)+(1-run)*.05*sin(R.t*2.6-.5),st=0,lean=0,sway=run+(1-run)*.32,spread=0,wsx=1;
  const p=R.ap;                                                  // 攻擊進度 0–1
  if(p<1){const K=wi?wi.kind:'staff',u=rgSS(p/.2)*(1-rgSS((p-.22)/.13)),v=rgSS((p-.2)/.14)*(1-rgSS((p-.5)/.5));
    const q=K==='chop'?[1.15,-.6,.5,-1.25,.12,-.2,8,-20]:K==='scy'?[.75,-.35,.85,-1.55,.12,-.18,8,-18]:K==='bow'?[-.05,.06,-.1,.12,.03,.07,2,9]:[.6,-.3,.25,-.85,.1,-.16,6,-16];
    aw=aw*(1-u-v)+q[0]*u+q[1]*v;st=q[2]*u+q[3]*v;tilt+=q[4]*u+q[5]*v;lean=q[6]*u+q[7]*v;hd+=.08*u-.05*v;af=af*(1-Math.max(u,v))+(K==='bow'?1.25*u+.5*v:-.4*u+.8*v);sway+=.8*(u+v);spread=.5*u+v;if(K==='bow')wsx=1-.16*u+.12*v}
  if(cheer){const j=Math.abs(sin(c.ot*8));aw=.95+.15*j;af=-1.7-.2*j;st=-.5;spread=1}
  if(R.dash>0){spread=Math.max(spread,R.dash);tilt-=.12*R.dash;sway+=R.dash}
  x.setTransform(S.K,0,0,S.K,0,0);x.clearRect(0,0,S.W,S.H);x.translate(S.X,S.Y);
  const rot=(px,py,a)=>{x.translate(px,py);x.rotate(a);x.translate(-px,-py)},part=(k,src)=>{const r=M[k];x.drawImage(src||im,r[0],r[1],r[2],r[3],r[4],r[5],r[2],r[3])};
  // 身體的座標系（繞著腳上方轉）
  const body=()=>{x.translate(sg*lean,bob);rot(296,372,sg*tilt)};
  const BT=(X,Y)=>{const a=sg*tilt,co=Math.cos(a),si=sin(a),dx=X-296,dy=Y-372;return[296+dx*co-dy*si+sg*lean,372+dx*si+dy*co+bob]};
  const back=()=>{if(!L.back)return;const f=D.f[bk&&D.f[L.back+'b']?L.back+'b':L.back],B=D.back[L.back],bi=lxImg(L.back);if(!f||!bi)return;const w=hw*B.w,hh=B.h?hw*B.h:f[3]*w/f[2],cx=bk?298:302,cy=60+hw*B.y;
    x.save();body();
    if(LOOK_LW[L.back]&&PT.tex.look_lw)R.lwP={k:L.back,m:x.getTransform(),w,hh,cx,cy,a:B.a,sp:spread,run,bk};   // 光翼另外畫（js/lightwing.js）
    else if(RG_WING(L.back)){const wp=R.wp,A0=.06+.12*run+.07*spread,n=20,half=f[2]/2,cw=half/n,op=.84+.16*spread;
      for(const sd of[-1,1])for(let i=n-1;i>=0;i--){const d=i/n,e=d+.5/n,fl=sin(wp-e*1.5),dy=-hh*(A0*fl+.10*spread-.03)*Math.pow(e,1.35),fold=op+.13*sin(wp-.7),X=d*w/2*fold,W1=w/2/n*fold+.9,sxp=sd<0?f[0]+half-(i+1)*cw:f[0]+half+i*cw;x.drawImage(bi,sxp,f[1],cw,f[3],sd<0?cx-X-W1+.45:cx+X-.45,cy-hh*B.a+dy,W1,hh)}}
    else{const n=22,rh=f[3]/n;for(let i=0;i<n;i++){const d=i/n,e=Math.pow(d,1.6),dx=sg*(sway*(12*sin(ph*1-1.2-d*2.4+R.t*2)+run*20)*e-lean*.8*d),dw=w*(1+.10*run*e*sin(ph-d*2));x.drawImage(bi,f[0],f[1]+i*rh,f[2],rh,cx-dw/2+dx,cy-hh*B.a+d*hh,dw,hh/n+.8)}}
    x.restore()};
  const leg=(hx,hy,fx,fy,fa,src)=>{let dx=fx-hx,dy=fy-hy,d=Math.min(Math.hypot(dx,dy),RG_L1+RG_L2-.4),b=Math.atan2(dy,dx),a1=b+Math.acos(Math.max(-1,Math.min(1,(RG_L1*RG_L1+d*d-RG_L2*RG_L2)/(2*RG_L1*d)))),kx=hx+RG_L1*Math.cos(a1),ky=hy+RG_L1*sin(a1),a2=Math.atan2(fy-ky,fx-kx),ax=kx+RG_L2*Math.cos(a2),ay=ky+RG_L2*sin(a2);
    x.save();x.translate(hx,hy);x.rotate(a1-RG_A1);x.translate(-RG_HP[0],-RG_HP[1]);part('l_thigh',src);x.restore();x.save();x.translate(ax,ay);x.rotate(fa);x.translate(-RG_AF[0],-RG_AF[1]);part('l_foot',src);x.restore();x.save();x.translate(kx,ky);x.rotate(a2-RG_A2);x.translate(-RG_KN[0],-RG_KN[1]);part('l_shin',src);x.restore()};
  if(!bk)back();
  // 腿：背面是鏡像
  x.save();if(bk){x.translate(596,0);x.scale(-1,1)}const H0=(X,Y)=>{const a=tilt,co=Math.cos(a),si=sin(a),dx=X-300,dy=Y-372;return[300+dx*co-dy*si+lean,372+dx*si+dy*co+bob]};
  for(let i=0;i<2;i++){const hp=H0(i?282:322,300);let fx,fy=0,fa=0;const x0=i?272:338;if(run>.02){const q=((ph/TAU)+(i?.5:0))%1,ST=43;let gx,gy;if(q<.55){const u=q/.55;gx=-ST+2*ST*u;gy=0;fa=-.42*rgSS((u-.62)/.38)}else{const u=(q-.55)/.45;gx=ST-2*ST*rgSS(u);gy=-24*sin(Math.PI*u);fa=-.55*(1-u)+.28*sin(Math.PI*u)*u}fx=x0*(1-run)+(300+(i?-9:9)+gx)*run;fy=gy*run;fa*=run}else fx=x0+(p<1&&!i?6*spread:p<1?-10*spread:0);
    leg(hp[0],hp[1],fx,369+fy,fa,i?im:A.dk)}x.restore();
  // 身體：腰以下分段擺動
  const s=bk?'b_':'f_';x.save();body();{const r=M[s+'body'],cut=Math.min(r[3],288-r[5]);x.drawImage(im,r[0],r[1],r[2],cut,r[4],r[5],r[2],cut);for(let y=cut;y<r[3];y+=5){const hh=Math.min(5,r[3]-y),z=Math.pow((y-cut)/80,1.4),dx=sg*z*(sway*(5*sin(ph-.8-y*.02+R.t*1.6)+run*6)-lean*.5);x.drawImage(im,r[0],r[1]+y,r[2],hh,r[4]+dx-z*run*2,r[5]+y,r[2]+z*run*4,hh+.7)}}x.restore();
  const armF=()=>{x.save();body();rot(bk?244:352,222,sg*af);part(s+'armf');x.restore()},armW=()=>{const px=bk?340:250,py=225,fx=bk?400:199,fy=228;
      if(wc){const a=sg*aw,q=BT(px+(fx-px)*Math.cos(a)-(fy-py)*sin(a),py+(fx-px)*sin(a)+(fy-py)*Math.cos(a)),wa=sg*(tilt*.5+aw*.55-wi.a+st);R.wm=[q[0],q[1],wa,sg*wsx];x.save();x.translate(q[0],q[1]);x.rotate(wa);x.scale(sg*wsx,1);x.drawImage(wc,-wi.gx,-wi.gy,wi.w,wi.h);x.restore();R.tip=[q[0]+sin(wa)*wi.top*.82,q[1]-Math.cos(wa)*wi.top*.82];if(wi.kind!=='staff'&&wi.kind!=='bow'){const o=BT(px,py),T=R.tr||(R.tr=[]);if(R.trb!==bk){T.length=0;R.trb=bk}const na=[q[0]+sin(wa)*wi.top,q[1]-Math.cos(wa)*wi.top],la=T.length?T[T.length-1].a:null;if(p<1&&p>.12&&p<.42&&(!la||Math.hypot(na[0]-la[0],na[1]-la[1])>14))T.push({t:R.t,o,a:[q[0]+sin(wa)*wi.top,q[1]-Math.cos(wa)*wi.top],b:[q[0]+sin(wa)*wi.top*.3,q[1]-Math.cos(wa)*wi.top*.3]});if(T.length&&R.t-T[T.length-1].t>.2||p<.12)T.length=0}}
      x.save();body();rot(px,py,sg*aw);part(s+'armw');x.restore()},front=p<1&&p>.02||cheer;
  if(!bk||af<.6)armF();if(!front)armW();
  x.save();body();if(!front)part(s+'collar');x.restore();if(bk)back();
  // 頭與頭飾
  x.save();body();rot(bk?290:292,186,sg*hd);const hm=(bk?D.headb:D.head)[L.head],hf=D.f[(bk?'b_':'f_')+L.head];const li=!bk&&D.f['l_'+L.head],hd1=hf=>{const k=hw*hm.w/hf[2],w=hf[2]*k,hh=hf[3]*k,fl=hm.flip&&!bk?-1:1,lag=run*.03*sin(2*ph-1.6)+(p<1?.05*spread:0);x.save();x.translate(300+hm.x*hw*fl,60+hm.y*hw);rot(0,hh*.8,sg*lag+(hm.r||0));if(fl<0)x.scale(-1,1);x.drawImage(lxImg((hf===li?'l_':'f_')+L.head)||PT.tex.doll_parts.image,hf[0],hf[1],hf[2],hf[3],-w/2,0,w,hh);x.restore()};if(li)hd1(li);part(s+'head');R.em=bk?null:x.getTransform();hd1(hf);x.restore();
  x.save();body();if(bk){}else if(front)part(s+'collar');x.restore();if(front)armW();
  // 描邊：剪影往四個方向各貼一次（比每格算陰影省）
  const o=R.sil,y=o.getContext('2d');y.globalCompositeOperation='copy';y.drawImage(cv,0,0);y.globalCompositeOperation='source-in';y.fillStyle=L.ag||'#a79cd8';y.fillRect(0,0,o.width,o.height);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.globalAlpha=.8;for(const[a,b]of[[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]])x.drawImage(o,a,b);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(R.tr&&R.tr.length>1&&SAVE.fxl!=='lo')rgSlash(x,R,L);
  rgEyeGlow(x,R);rgLive(x,R,L);
  R.tex.needsUpdate=true}
/* 刀光：記住最近幾格的刀尖與刀身，沿著肩膀的弧線補間成一片光（畫在描邊之後，才不會被描到） */
function rgSlash(x,R,L){const S=RG_S,Q=R.tr,pt=(o,p)=>{const a=p[0]-o[0],b=p[1]-o[1];return[Math.atan2(b,a),Math.hypot(a,b)]},P2=[];
  for(let i=1;i<Q.length;i++){const A=Q[i-1],B=Q[i],a0=pt(A.o,A.a),a1=pt(B.o,B.a),b0=pt(A.o,A.b),b1=pt(B.o,B.b),fx=(u,v)=>{let d=v-u;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d},da=fx(a0[0],a1[0]),db=fx(b0[0],b1[0]);for(let k=i>1?1:0;k<=14;k++){const u=k/14,q=a0[0]+da*u,w=b0[0]+db*u,r=a0[1]+(a1[1]-a0[1])*u,s=b0[1]+(b1[1]-b0[1])*u,ox=A.o[0]+(B.o[0]-A.o[0])*u,oy=A.o[1]+(B.o[1]-A.o[1])*u;P2.push([ox+Math.cos(q)*r,oy+Math.sin(q)*r,ox+Math.cos(w)*s,oy+Math.sin(w)*s])}}
  const n=P2.length,end=P2[n-1],st=P2[0];if(Math.hypot(end[0]-st[0],end[1]-st[1])<24)return;x.save();x.setTransform(S.K,0,0,S.K,0,0);x.translate(S.X,S.Y);x.globalCompositeOperation='source-over';const ag=Math.min(1,(R.t-Q[Q.length-1].t)/.2),age=1-ag*ag,LN=[0];for(let i=1;i<n;i++)LN.push(LN[i-1]+Math.hypot(P2[i][0]-P2[i-1][0],P2[i][1]-P2[i-1][1]));const c=L.wg||(R.wi.gl)||'#cfd8d4',m=L.wg||R.wi.gl?.8:.5;
  /* 月牙：頭寬尾尖，外緣最亮、往肩膀方向淡出；整片一次填滿，不會有接縫 */
  const o=Q[Q.length-1].o,R1=Math.max(...P2.map(p=>Math.hypot(p[0]-o[0],p[1]-o[1]))),cres=(w,al,g)=>{x.beginPath();P2.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));for(let i=n-1;i>=0;i--){const p=P2[i],u=LN[i]/LN[n-1],k=w*Math.pow(u,.8)*(u>.9?1-(u-.9)*3.5:1);x.lineTo(p[0]+(p[2]-p[0])*k,p[1]+(p[3]-p[1])*k)}x.closePath();x.globalAlpha=al*age;x.fillStyle=g;x.fill()};
  const g=x.createRadialGradient(o[0],o[1],R1*.5,o[0],o[1],R1);g.addColorStop(0,c+'00');g.addColorStop(.55,c+'70');g.addColorStop(1,c);x.globalCompositeOperation='lighter';cres(1,m,g);x.globalCompositeOperation='source-over';cres(.12,Math.min(1,m*1.2),'#fffbe8');x.restore()}
function rgLook(c){const L=EN&&EN.hero===c||EN&&!EN.hero&&G.mode==='endless'?enLook():dollLook();const k=JSON.stringify(L);if(k!==c.rig.k){c.rig.k=k;c.rig.L=L}c.rig.lt=.5}
/* 換成拆件的面片；圖集到齊前先維持舊畫法 */
function rgAttach(c){const S=RG_S,mk=()=>{const v=document.createElement('canvas');v.width=Math.round(S.W*S.K);v.height=Math.round(S.H*S.K);return v},R=c.rig={cv:mk(),sil:mk(),t:Math.random()*5,ph:0,run:0,wp:Math.random()*6,ap:1,dash:0,lt:0,acc:1,k:'',on:0,ot:99};
  R.tex=new T.Texture(R.cv);R.tex.minFilter=R.tex.magFilter=T.LinearFilter;R.tex.generateMipmaps=false;const u=c.H/340,g=R.geo=new T.PlaneGeometry(S.W*u,S.H*u);g.translate((S.W/2-300-S.X)*u,(400+S.Y-S.H/2)*u,0);R.u=u;
  const upd=c.mixer.update;c.mixer.update=dt=>{if(!rgOn()){if(R.on)rgOff(c);return upd(dt)}R.lt-=dt;if(R.lt<=0||!R.L)rgLook(c);const A=rgAtlas(R.L.robe);if(A)R.at=A;if(!R.at)return upd(dt);if(!R.on){R.on=1;R.og=c.m.geometry;R.ot0=c.mat.map;c.m.geometry=g;c.mat.map=R.tex;c.mat.alphaTest=.22;c.mat.needsUpdate=true;R.acc=1}rgUpd(c,dt)};
  const bc=c.mat.onBeforeCompile;c.mat.onBeforeCompile=function(sh){bc.call(this,sh);sh.fragmentShader=sh.fragmentShader.replace('vec2(200.,52.)','vec2(62.,52.)')};c.mat.customProgramCacheKey=()=>'rig'}
function rgOff(c){const R=c.rig;R.on=0;c.m.geometry=R.og;c.mat.map=R.ot0;c.mat.alphaTest=.4;c.mat.needsUpdate=true;c.fr=-1;if(R.gl)R.gl.visible=false}
function rgUpd(c,dt){const R=c.rig,ry=c.root.rotation.y,s=Math.sin(ry),co=Math.cos(ry);if(Math.abs(s)>.18)c.face=s>0?1:-1;const wasB=c.back;c.back=c.back?co<-.1:co<-.4;
  if(c.one){if(c.ot===0&&/Spellcast|Melee/.test(c.one)&&(R.ap>=.42)){R.ap=R.ap<1?.06:0;R.ad=/Raise/.test(c.one)?.7:.46}c.ot+=dt;c.oneT-=dt;if(c.oneT<=0&&c.one!=='Death_A'){c.one=null;c.cur=''}}
  if(R.ap<1)R.ap=Math.min(1,R.ap+dt/(R.ad||.46));const moving=/Running|Walking/.test(c.cur)||c.one&&G.mode==='endless'&&EN&&EN.hero===c&&EN.t-(R.mvT||-9)<.12;R.run+=((moving?1:0)-R.run)*Math.min(1,dt*12);if(R.run<.02)R.run=0;
  if(EN&&EN.hero===c&&/Running/.test(c.cur))R.mvT=EN.t;
  R.t+=dt;R.ph=(R.ph+dt*12.5*(c.ts||1)*(R.run>0?1:0))%(Math.PI*200);const ds=EN&&EN.hero===c&&EN.dashT>0?1:0;R.dash+=(ds-R.dash)*Math.min(1,dt*(ds?30:7));R.wp+=dt*(2.6+4.2*R.run+5*R.dash+(R.ap<1?3:0));
  c.ft+=dt*9;const t=c.ot;let sx=1,sy=1,rot=0,ox=0,oy=0;
  if(c.one==='Death_A'){const k=Math.min(1,t*3.2);rot=-c.face*k*1.25;sy=1-k*.12;oy=Math.sin(k*Math.PI)*.25;c.u.uD.value=t>.35?Math.min(1.01,(t-.35)/.75):0}
  else if(c.one==='Skeletons_Awaken_Floor'){const k=Math.min(1,t/.75);sy=.15+.85*(1-Math.pow(1-k,3));sx=1.25-.25*k;c.u.uD.value=(1-k)*.75}
  else{if(c.u.uD.value)c.u.uD.value=0;if(c.one==='Cheer')oy=Math.abs(Math.sin(t*8))*.35}
  if(c.hitT>0){c.hitT-=dt;const k=c.hitT/.14;sx*=1+k*.1;sy*=1-k*.08;ox-=c.face*k*.08}
  if(c.root.parent===scene)rot+=ptLean(c.root.position.x,c.root.position.z);if(c.root.parent===scene&&G.mode==='run'||G.mode==='endless'){sy*=upK;oy*=upK}
  // 正面圖臉朝左、背面圖臉朝右
  const fl=c.back?c.face:-c.face;c.m.rotation.set(0,-ry,0);c.m.rotateZ(rot);c.m.position.set(ox*co,oy,ox*s);c.m.scale.set(sx*fl,sy,1);
  R.acc+=dt;if(R.acc>=(RG_S.ms>7?.048:.03)||wasB!==c.back){R.acc=0;const t0=performance.now();rgDraw(c);RG_S.ms=(RG_S.ms||3)*.95+(performance.now()-t0)*.05}   // 畫得慢的手機自動降到每秒 20 格
  // 專屬武器頭上的光
  const g=R.wi&&R.wi.gl;if(g&&R.tip&&c.one!=='Death_A'){if(!R.gl||R.gc!==g){if(R.gl)c.m.remove(R.gl);R.gl=glow(g,.9,c.m,.4);R.gc=g;R.gl.renderOrder=3}const G0=R.gl,k=R.ap<1?1+.7*Math.sin(R.ap*Math.PI):1;G0.visible=true;G0.position.set((R.tip[0]-300)*R.u,(400-R.tip[1])*R.u,.05);const z=(1+.12*Math.sin(R.t*4))*k;G0.scale.set(z*1.0,z*1.0,1);G0.material.opacity=.32*k}else if(R.gl)R.gl.visible=false}
{const f=makePaint;makePaint=function(id,o){const c=f(id,o);if(id==='hero_doll')rgAttach(c);return c}}
{const f=disposeChar;disposeChar=function(c){if(c&&c.rig){if(c.rig.on)rgOff(c);c.rig.tex.dispose();c.rig.geo.dispose();if(c.rig.gl)c.m.remove(c.rig.gl)}f(c)}}
