/* 被遺忘者之路 · 無盡雪原（v1.13.0 正式版；聖騎士、死靈法師、遊俠的技能在 js/endless2.js）
 * 沒有房間：地板、樹石依座標產生，鏡頭跟著人走，怪物在四周預警後冒出。
 * 自己的主迴圈與戰鬥，不用 RUN；怪物、飛行物、掉落物都合併成每張圖一次繪製，才撐得住近百隻。
 * 數值在 data/endless.js；測試掛勾在最下面 window.__en */
'use strict';
const ED=D.EN,ER=ED.rule;
let EN=null;   // 進行中的一局
const enOn=()=>G.mode==='endless'&&!!EN;

/* ================= 合併繪製 =================
 * 一張圖一個網格，每格畫面重填頂點。mode：cut 去背角色物件、add 發光（濾色混色）、mul 影子 */
const EB={};
const EB_VS='attribute vec4 aT;attribute float aF;varying vec2 vU;varying vec4 vT;varying float vF;void main(){vU=uv;vT=aT;vF=aF;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
const EB_FS={cut:'if(c.a<.38)discard;gl_FragColor=vec4(mix(c.rgb*vT.rgb,vec3(1.),vF),vT.a);',add:'gl_FragColor=vec4(c.rgb*c.a*vT.rgb*vT.a,1.);',mul:'gl_FragColor=vec4(vT.rgb,c.a*vT.a);',mix:'gl_FragColor=vec4(mix(c.rgb*vT.rgb,vec3(1.),vF),c.a*vT.a);'};
function ebNew(k,tex,mode,cap,ro){const g=new T.BufferGeometry(),A=(n,s)=>{const a=new T.BufferAttribute(new Float32Array(cap*4*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a.array};
  const pos=A('position',3),uv=A('uv',2),t=A('aT',4),f=A('aF',1),ix=new Uint16Array(cap*6);for(let i=0;i<cap;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);g.setIndex(new T.BufferAttribute(ix,1));
  const m=new T.ShaderMaterial({uniforms:{map:{value:tex}},vertexShader:EB_VS,fragmentShader:`uniform sampler2D map;varying vec2 vU;varying vec4 vT;varying float vF;void main(){vec4 c=texture2D(map,vU);${EB_FS[mode]}\n#include <encodings_fragment>\n}`,transparent:mode!=='cut',depthWrite:mode==='cut',side:T.DoubleSide});if(mode==='add')sbScreen(m);
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ro||0;scene.add(o);return EB[k]={g,m,o,pos,uv,t,f,cap,n:0}}
const ebReset=()=>{for(const k in EB)EB[k].n=0};
function ebFlush(){for(const k in EB){const b=EB[k];b.g.setDrawRange(0,b.n*6);b.o.visible=b.n>0;if(!b.n)continue;for(const[a,s]of[['position',3],['uv',2],['aT',4],['aF',1]]){const q=b.g.attributes[a];q.updateRange.offset=0;q.updateRange.count=b.n*4*s;q.needsUpdate=true}}}
function ebDrop(){for(const k in EB){scene.remove(EB[k].o);EB[k].g.dispose();EB[k].m.dispose();delete EB[k]}}
/* 四個角依序：左上、右上、左下、右下 */
function ebPut(b,x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3,u0,v0,u1,v1,r,g,bl,a,fl){if(b.n>=b.cap)return;const i=b.n++,p=i*12,u=i*8,t=i*16,f=i*4,P0=b.pos,U=b.uv,C=b.t;
  P0[p]=x0;P0[p+1]=y0;P0[p+2]=z0;P0[p+3]=x1;P0[p+4]=y1;P0[p+5]=z1;P0[p+6]=x2;P0[p+7]=y2;P0[p+8]=z2;P0[p+9]=x3;P0[p+10]=y3;P0[p+11]=z3;
  U[u]=u0;U[u+1]=v1;U[u+2]=u1;U[u+3]=v1;U[u+4]=u0;U[u+5]=v0;U[u+6]=u1;U[u+7]=v0;for(let k=0;k<4;k++){C[t+k*4]=r;C[t+k*4+1]=g;C[t+k*4+2]=bl;C[t+k*4+3]=a;b.f[f+k]=fl||0}}
/* 直立（面向鏡頭）、貼地 */
function ebUp(b,x,y,z,w,hh,uv,c,a,fl,rot){if(!rot){y*=upK;hh*=upK}rot=(rot||0)+ptLean(x,z);const s=Math.sin(rot),k=Math.cos(rot),hw=w/2,X=(px,py)=>x+px*k-py*s,Y=(px,py)=>y+px*s+py*k;
  ebPut(b,X(-hw,hh),Y(-hw,hh),z,X(hw,hh),Y(hw,hh),z,X(-hw,0),Y(-hw,0),z,X(hw,0),Y(hw,0),z,uv[0],uv[1],uv[2],uv[3],c?c[0]:1,c?c[1]:1,c?c[2]:1,a==null?1:a,fl)}
function ebFlat(b,x,y,z,w,d,dx,dz,uv,c,a){const hx=dx*w/2,hz=dz*w/2,px=-dz*d/2,pz=dx*d/2;ebPut(b,x-hx-px,y,z-hz-pz,x+hx-px,y,z+hz-pz,x-hx+px,y,z-hz+pz,x+hx+px,y,z+hz+pz,uv[0],uv[1],uv[2],uv[3],c?c[0]:1,c?c[1]:1,c?c[2]:1,a==null?1:a,0)}
const enCell=(c,r)=>[c/4+.004,1-(r+1)/4+.004,(c+1)/4-.004,1-r/4-.004];
const EFX={cg:['fx2',enCell(0,0)],ci:['fx2',enCell(1,0)],co:['fx2',enCell(2,0)],cv:['fx2',enCell(3,0)],bg:['fx2',enCell(0,1)],bf:['fx2',enCell(1,1)],bi:['fx2',enCell(2,1)],bv:['fx2',enCell(3,1)],bh:['fx2',enCell(0,2)],bb:['fx2',enCell(2,2)]};
const ANIM={hit:['fx1',0],soul:['fx1',1],frost:['fx1',2],shadow:['fx1',3],boom:['fx3',0],zap:['fx3',1]};
/* 派別的命中特效、地面痕跡、掉渣顏色、腳下法陣 */
const enSc=()=>EN.sch&&ED.schools[EN.sch]||ED.noSch;
const enHex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
/* 逐格特效 */
function enFx(k,x,z,s,o){if(EN.fx.length>46)EN.fx.shift();EN.fx.push(Object.assign({k,x,z,s,t:0,dur:.42,y:1},o))}

/* ================= 地形 ================= */
const EN_GF=`precision highp float;varying vec2 vP;uniform sampler2D map;uniform vec3 uT;uniform vec2 uC;uniform float uB;
${SB_NOISE}
void main(){vec2 p=vP;vec3 a=texture2D(map,p/7.2).rgb,b=texture2D(map,vec2(p.y*.94+p.x*.34,p.x*.94-p.y*.34)/9.7+.37).rgb;float m=smoothstep(.36,.64,ns(p*.13)*.7+ns(p*.41)*.3);vec3 c=mix(a,b,m);
  float s=smoothstep(.44,.72,ns(p*.075+9.)*.66+ns(p*.22+3.)*.34);vec3 snow=vec3(.80,.87,.96)*(.80+.16*ns(p*1.1)+.08*ns(p*4.3));c=mix(c*1.05,snow,s*.62);
  // 風吹過的雪紋
  float w=ns(vec2(p.x*.5+p.y*.18,p.y*2.6-p.x*.4));c+=s*(smoothstep(.62,.8,w)*.06);
  float d=length((p-uC)*vec2(1.,.62));c*=uT;c=mix(c,vec3(.03,.035,.07),smoothstep(11.,30.,d)*.8);c+=vec3(.30,.02,.03)*uB*smoothstep(4.,18.,d);
  gl_FragColor=vec4(c,1.);
  #include <encodings_fragment>
}`;
var EN_TINT=[[0,[.80,.86,1.0],0],[5,[.62,.72,.98],0],[9,[.50,.58,.92],0],[13,[.56,.66,.86],0],[16,[.62,.52,.74],.25],[19,[.80,.50,.56],.6],[99,[.80,.46,.50],.75]];
function enTint(w){for(let i=1;i<EN_TINT.length;i++)if(w<=EN_TINT[i][0]){const A=EN_TINT[i-1],B=EN_TINT[i],k=(w-A[0])/(B[0]-A[0]);return[[0,1,2].map(j=>lerp(A[1][j],B[1][j],k)),lerp(A[2],B[2],k)]}return[[.8,.46,.5],.75]}
const EN_CK=11,EN_DECO=ED.deco;
function enChunk(cx,cz){const k=cx+','+cz;let c=EN.map.get(k);if(c)return c;const R=seeded((cx*73856093^cz*19349663^EN.seed)>>>0),n=1+Math.floor(R()*2.9);c=[];R();
  for(let i=0;i<n;i++){const x=(cx+.12+R()*.76)*EN_CK,z=(cz+.12+R()*.76)*EN_CK,p=wpick(EN_DECO,R);if(Math.hypot(x,z)<5||c.some(o=>Math.hypot(o.x-x,o.z-z)<3.4))continue;const s=.88+R()*.3,cf=ED.decoC[p];c.push({x,z,p,s,r:(cf.r||.5)*s*.8,fl:R()<.5,h:cf.h*s,gl:cf.glow})}
  EN.map.set(k,c);if(EN.map.size>260){for(const q of EN.map.keys()){const[a,b]=q.split(',').map(Number);if(Math.abs(a-cx)>6||Math.abs(b-cz)>8)EN.map.delete(q)}}return c}
function enNear(x,z,rx,rz,fn){const a=Math.floor((x-rx)/EN_CK),b=Math.floor((x+rx)/EN_CK),c=Math.floor((z-rz)/EN_CK),d=Math.floor((z+rz)/EN_CK);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)for(const o of enChunk(i,j))fn(o)}
/* 推出障礙物 */
function enPush(o,r){enNear(o.x,o.z,2,2,q=>{const dx=o.x-q.x,dz=o.z-q.z,m=q.r+r,d=dx*dx+dz*dz;if(d<m*m&&d>1e-6){const l=Math.sqrt(d);o.x=q.x+dx/l*m;o.z=q.z+dz/l*m}})}

/* ================= 開局、結束 ================= */
var enChars=()=>['icemin','bonehound','frostghost','iceguard','courtnec','stargoyle','hexer','golem','goblin','minion',...ED.boss.pool];
function enAssets(cls){return Promise.all([...enChars().map(k=>ptLoad('c_'+k)),ptLoad('floor_frost',{mip:1,rep:'r'}),ptLoad('doll_0'),ptLoad('doll_2'),ptLoad('snowprops'),ptLoad('enitems'),ptLoad(HF_TEX[cls]),cls==='ranger'&&ptLoad('fxblade'),...['m','i','h'].map(k=>ptLoad('bx_'+k))])}
function enNew(cls,sv){return Object.assign({cls,sch:null,ult:null,wave:0,wt:0,t:0,lvl:1,xp:0,need:ER.xp(1),kills:0,reroll:3,S:{},C:{},gear:{},seed:(Math.random()*1e9)|0,
    en:[],bolts:[],eb:[],drops:[],fx:[],zones:[],mark:[],later:[],map:new Map(),cds:{},queue:[],spawnT:1,hazT:9,boss:null,state:'fight',dash:0,dashT:0,inv:0,dx:0,dz:1,aim:0,ward:0,wardT:0,spinA:0,cont:false,rec:{dmg:{}}},sv||{})}
function enStart(cls,sv){fadeTo(true).then(()=>enAssets(cls)).then(()=>{
  $('hub').hidden=true;$('hud').hidden=true;showHubScene(false);if(room.g)room.g.visible=false;scene.background=new T.Color('#070912');scene.fog=null;for(const l of TORCH)l.intensity=0;
  EN=enNew(cls,sv);G.mode='endless';G.paused=false;P.x=P.z=0;P.yaw=0;enScene();enStats();EN.hp=sv&&sv.hp?Math.min(sv.hp,EN.max):EN.max;enHud();camSnap();fadeTo(false);joyReset();
  if(!sv)tel('en_start',{ch:'en',cls,room:0,rg:RG.k});EN.wave=(sv?sv.wave:1)-1;enWave()})}
function enScene(){ebDrop();
  const g=new T.Mesh(GEO.plane,new T.ShaderMaterial({uniforms:{map:{value:PT.tex.floor_frost},uT:{value:new T.Vector3(1,1,1)},uC:{value:new T.Vector2()},uB:{value:0}},vertexShader:TF_V,fragmentShader:EN_GF,depthWrite:false}));g.rotation.x=-Math.PI/2;g.scale.set(150,150,1);g.frustumCulled=false;g.renderOrder=-5;scene.add(g);EN.ground=g;
  ebNew('shadow',BLOB,'mul',260,-2);ebNew('fx2u',PT.tex.fx2,'add',220,-1);ebNew('props',PT.tex.props,'cut',420,0);for(const k of enChars())if(PT.tex['c_'+k])ebNew('c_'+k,PT.tex['c_'+k],'cut',ED.boss.pool.includes(k)?3:ER.cap+10,0);
  const pf=ebNew('propsF',PT.tex.props,'cut',30,3);pf.m.transparent=true;pf.m.depthWrite=false;
  ENX.scene();ebNew('glow',GLOW,'add',220,3);ebNew('glowF',GLOW,'add',240,-1);ebNew('fx2',PT.tex.fx2,'add',300,4);ebNew('fx1',PT.tex.fx1,'add',60,5);ebNew('fx3',PT.tex.fx3,'add',40,5);EB.fx1.m.depthTest=EB.fx3.m.depthTest=false;
  enHero();moteMat.color.set('#ffffff');seedMotes(0,-3,13,20,true)}
/* 主角：沿用紙娃娃，造型看派別與撿到的裝備 */
function enLook(){const s=EN.sch&&ED.schools[EN.sch].look,L=Object.assign({},ED.classes[EN.cls].look,s||{}),g=EN.gear,q=(sl,k)=>{if(g[sl]){const v=lookOf(g[sl]);if(v)L[k]=v}};q('weapon','weap');q('head','head');q('armor','robe');q('neck','back');
  const F=PT.meta.doll.f,gl=it=>it&&it.r>=3?D.RARITY[it.r].col:'';L.wg=gl(g.weapon);L.ag=g.armor&&g.armor.r>=4?D.RARITY[g.armor.r].col:'';if(!F['w_'+L.weap])L.weap='staff1';if(!F['f_'+L.head])L.head='hat1';if(L.back&&!F[L.back])L.back='';return L}
function enHero(){const C=PT.meta.c_hero_doll;if(!EN.cv){EN.cv=document.createElement('canvas');EN.cv.width=C.w*C.n;EN.cv.height=C.h;EN.tex=new T.Texture(EN.cv);EN.tex.minFilter=EN.tex.magFilter=T.LinearFilter;EN.tex.generateMipmaps=false}
  const L=enLook(),draw=()=>{if(!EN)return;dollDraw(EN.cv,L,[0,1,2,3,4,5,6,7]);EN.tex.needsUpdate=true},n=robeTex2(L.robe);draw();if(!PT.tex[n])ptLoad(n).then(draw);
  if(!EN.hero){const keep=PT.tex.c_hero_doll;PT.tex.c_hero_doll=EN.tex;const c=makePaint('hero_doll',{pixScale:1});if(keep)PT.tex.c_hero_doll=keep;else delete PT.tex.c_hero_doll;if(c.ringM)c.root.remove(c.ringM);EN.hero=c;scene.add(c.root);play(c,'Idle',0)}}
function enClean(){if(!EN)return;ebDrop();clearTels();clearFloats();clearPfx();scene.remove(EN.ground);EN.ground.material.dispose();if(EN.hero){scene.remove(EN.hero.root);disposeChar(EN.hero)}EN.tex.dispose();for(const k of enChars())if(PT.tex['c_'+k])PT.tex['c_'+k].dispose();const e=$('enHud');if(e)e.remove();const c=$('enCh');if(c)c.remove();EN=null}
/* 進度：每波開始存一次，離開後可以接著打 */
function enSnap(){if(!EN)return;const o={};for(const k of['cls','sch','ult','wave','t','lvl','xp','need','kills','reroll','S','C','gear','hp','seed','cont','aw','ovr','tr','K','rg','tk'])o[k]=EN[k];SAVE.enRun=JSON.parse(JSON.stringify(o));save()}
function enBest(){return SAVE.en||(SAVE.en={wave:0,t:0,kills:0,runs:0,win:0})}
function enEnd(win){if(!EN||EN.state==='end')return;EN.state='end';const B=enBest(),w=EN.wave,old=B.wave,cry=Math.max(0,w-old)*3;B.runs++;B.wave=Math.max(B.wave,w);B.kills=Math.max(B.kills,EN.kills);if(win&&!EN.cont){B.win++;B.t=B.t?Math.min(B.t,Math.round(EN.t)):Math.round(EN.t)}SAVE.crystals+=cry;SAVE.enRun=null;save();
  tel('en_end',{ch:'en',room:w,win:!!win,t:Math.round(EN.t),kills:EN.kills,rlv:EN.lvl,cls:EN.cls,sch:(EN.rg&&EN.rg!=='snow'?EN.rg+'_':'')+(EN.sch||''),ult:EN.ult||'',tr:EN.tr||0,k:Object.keys(EN.K||{}).join(' '),s:Object.keys(EN.S).map(k=>k+EN.S[k]).join(' '),c:Object.keys(EN.C).map(k=>k+EN.C[k]).join(' '),by:EN.by||'',cont:EN.cont});
  if(!win){once(EN.hero,'Death_A',2);sfx('elite')}setTimeout(()=>{if(EN)enResult(win,cry,w>old)},win?900:1300)}
function enLeave(){fadeTo(true).then(()=>{enClean();toHub()})}

/* ================= 屬性 ================= */
function enStats(){const C=EN.C,g=EN.gear,v=k=>{let s=0;for(const sl in g)if(ED.gear[sl].k===k)s+=enGV(g[sl]);return s},c=k=>C[k]||0,has=f=>Object.values(g).some(i=>(i.fx||[]).includes(f));
  const om=EN.max||0;EN.atk=ER.atk*(1+c('c_atk')*.12)*(1+v('atk'));EN.cdK=Math.pow(.93,c('c_cd'))*(1-v('cd'));EN.area=(1+c('c_area')*.14)*(1+v('area'));EN.multi=c('c_multi')+(has('extra')?1:0);EN.max=ER.hp+c('c_hp')*20+v('hp');EN.crit=.05+c('c_crit')*.07+v('crit');EN.def=Math.pow(.92,c('c_def'));
  EN.spd=ER.spd*(1+c('c_spd')*.06+(EN.ult==='avatar'?.12:0));EN.dcd=ER.dash.cd*Math.pow(.94,c('c_spd'))*(has('dash2')?.75:1);EN.pick=ER.pick*(1+c('c_xp')*.35);EN.xpK=1.15*(1+c('c_xp')*.08);EN.has=has;if(om&&EN.max>om)EN.hp+=EN.max-om;if(EN.hp>EN.max)EN.hp=EN.max}
const enDK=w=>1+ER.dmgK*(w-1)+(ER.dmgQ||0)*(w-1)*(w-1);
const enScale=w=>1+ER.hpK[0]*(w-1)+ER.hpK[1]*(w-1)*(w-1)+(w>ER.goal?Math.pow(w-ER.goal,2)*.35:0);

/* ================= 波次、生怪 ================= */
function enLater(t,fn){EN.later.push({t,fn})}
function enWave(){EN.wave++;const w=EN.wave;for(const d of EN.drops)if(d.k==='xp')d.go=1;if(w>1)EN.hp=Math.min(EN.max,EN.hp+EN.max*.08);EN.wt=0;EN.spawnT=.6;EN.hazT=w>=6?rnd(4,7):99;const bw=w%ER.bossEvery===0;EN.bossW=bw;EN.bossDone=false;enSnap();if(w>1)tel('en_wave',{ch:'en',room:w,hp:Math.round(EN.hp/EN.max*100),rlv:EN.lvl,t:Math.round(EN.t),n:EN.en.length});
  banner('第 '+w+' 波',w===ER.goal&&!EN.cont?'最後一戰':bw?'強敵接近':w===ER.mid?rgNow().mid:'',bw?'#ff6a4a':'#9fd8ff');
  // 寶箱、哥布林：隨機地點
  if(w===ER.goal&&!EN.cont)enLater(9,()=>enBoss(.5));if(w>=2&&(w<4||Math.random()<.75))enLater(rnd(3,9),()=>enChest());
  if(w>=3&&!bw&&(w===3||Math.random()<.4))enLater(rnd(8,18),()=>enGoblin());
  if(bw)enLater(2.4,()=>enBoss());else if(w>=7&&Math.random()<.18)enLater(rnd(10,16),()=>enBoss(.45));
  if(w===ER.schoolAt&&!EN.sch)EN.queue.push('school');if(w>=ER.ultAt&&!EN.ult&&EN.sch)EN.queue.push('ult');if(w>=ER.awaken.at&&!EN.aw&&EN.sch)EN.queue.push('awaken')}
/* 怪物等級隨波數變強；o.elite 菁英、o.k 首領倍率 */
function enAdd(id,x,z,o){o=o||{};const d=ED.mobs[id],w=EN.wave,s=enScale(w),el=!!o.elite,b=o.boss,hp=b?ED.boss.hp*(.62+.38*s*.62)*(o.k||1):d.hp*s*(el?5.5:1);
  const e={id,d:d||{ai:'boss',spd:2.5,r:1.25,heavy:1},x,z,hp,max:hp,dmg:(b?ED.boss.dmg:d.dmg)*enDK(w)*(el?1.3:1),spd:(d?d.spd:2.6)*rnd(.92,1.08)*(1+Math.min(.35,(w-1)*.03)),r:(d?d.r:1.25)*(el?1.35:1),sc:el?1.42:1,elite:el,boss:!!b,t:0,st:'spawn',cd:rnd(1.2,3),ft:rnd(0,4),face:1,hitT:0,kx:0,kz:0,slowT:0,slow:0,fz:0,burn:0,burnT:0,atkT:0,orbT:0,dq:0,dqT:0,ph:rnd(0,9)};
  EN.en.push(e);return e}
function enSpawnAt(id,x,z,o){enPush({x,z},.6);EN.mark.push({x,z,t:0,dur:.85,id,o,r:o&&o.elite?1.5:.95})}
function enSpawnTick(dt){const w=EN.wave;if(EN.state!=='fight')return;EN.spawnT-=dt;if(EN.spawnT>0)return;const n=EN.en.length+EN.mark.length,tgt=Math.min(ER.cap,ER.alive(w))*(EN.bossW&&!EN.bossDone?(EN.boss&&EN.boss.rg?ER.boss.rage:ER.boss.adds):1);EN.spawnT=n<tgt*.5?.45:.9;if(n>=tgt)return;
  const tb=ED.waves[w<=ED.waves.length?w-1:ED.waves.length-1-(w%4)],m=Math.min(tgt-n,2+w*.7+rnd(0,2))|0||1,kind=Math.random();
  const put=(a,d)=>{const x=P.x+Math.sin(a)*Math.min(d,7.2),z=P.z+Math.cos(a)*d;const id=wpick(tb);enSpawnAt(id,x,z,w>=3&&Math.random()<.012+w*.0022?{elite:1}:null)};
  if(kind<.45){const a=rnd(0,TAU);for(let i=0;i<m;i++)put(a+rnd(-.5,.5),rnd(6,10))}           // 一群從同一側來
  else if(kind<.8)for(let i=0;i<m;i++)put(rnd(0,TAU),rnd(5.5,11));                               // 散在四周
  else{const a=rnd(0,TAU);for(let i=0;i<m;i++)put(a+i/m*TAU,8)}}                                  // 包圍
function enBoss(k){const pool=ED.boss.pool.filter(b=>b!==EN.lastB),id=pick(pool);EN.lastB=id;const x=P.x+rnd(-3,3),z=P.z-8;tele('circle',x,z,{r:3,col:'#ff5a3a'},1.5,()=>{const e=enAdd(id,x,z,{boss:1,k:k||1});e.main=!k;e.t=0;EN.boss=e;enBossBar();shake=.5;sfx('elite');burst({circ:[[x,z,2.6]],pal:(BU.K[id]||['star'])[0],st:(BU.K[id]||[0,0])[1],h:4});tel('en_boss',{ch:'en',room:EN.wave,k:id})});banner(D.ENEMIES[id].n.split(' · ').pop(),k?'亂入！':'首領','#ff6a4a')}
function enFar(d0,d1){const a=rnd(0,TAU),d=rnd(d0,d1);return{x:P.x+Math.sin(a)*d*.8,z:P.z+Math.cos(a)*d}}
function enChest(p,r){p=p||enFar(11,17);enPush(p,1.1);EN.drops.push({k:'chest',x:p.x,z:p.z,t:0,r});if(!r)toastEn('附近出現寶箱，跟著箭頭走')}
function enGoblin(){const p=enFar(7,9);const e=enAdd('goblin',p.x,p.z);e.max=e.hp=ED.mobs.goblin.hp*enScale(EN.wave)*.9;e.life=26;e.r=.5;e.sc=1.12;EN.gob=e;toastEn('寶藏哥布林！趁牠逃走前打倒牠');sfx('coin')}
const toastEn=t=>toast(t);
/* 火焰圖示原圖是綠色魂火，這裡轉成橘紅 */
const enIc=k=>{if(k.startsWith('#'))return ENX.icon(k.slice(1));const s=svg(k);if(k==='fire')s.style.filter='hue-rotate(-88deg) saturate(1.5)';return s};

/* ================= 傷害 ================= */
const enD=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function enNearest(x,z,r,not){let b=null,bd=r*r;for(const e of EN.en){if(e.st==='dead'||e.st==='spawn'||e===not)continue;const d=(e.x-x)**2+(e.z-z)**2;if(d<bd){bd=d;b=e}}return b}
/* 怪最密的地方 */
function enDense(r,rad){let b=null,bs=0;for(const e of EN.en){if(e.st==='dead'||e.st==='spawn'||enD(e,P)>r)continue;let s=e.boss?4:e.elite?2.5:1;for(const o of EN.en)if(o!==e&&o.st!=='dead'&&Math.abs(o.x-e.x)<rad&&Math.abs(o.z-e.z)<rad)s++;if(s>bs){bs=s;b=e}}return b}
function enHit(e,m,o){if(e.st==='dead'||e.st==='spawn'||e.bfI>EN.t)return;o=o||{};let v=EN.atk*m;const cr=!o.dot&&Math.random()<EN.crit;if(cr)v*=2;if(e.fz>0&&o.ice)v*=o.ice;v*=ENX.hit(e,o,cr);v=Math.max(1,v);e.hp-=v;if(e.bf&&e.hp<e.bf.lock){e.hp=e.bf.lock;e.bf.go=1}EN.rec.dmg[o.s||'?']=(EN.rec.dmg[o.s||'?']||0)+v;
  e.dq+=v;e.dqc=e.dqc||cr;if(e.dqT<=0)e.dqT=.28;if(!o.dot){e.hitT=.16;sfx(cr?'crit':'hit');if(EN.fx.length<30&&!(e.spk>EN.t)){e.spk=EN.t+.16;enFx(enSc().hit,e.x+rnd(-.2,.2),e.z+.1,cr?2.7:1.9,{dur:.2,y:(e.boss?2.2:1.05)+rnd(-.2,.2)})}if(!e.boss&&(o.pop||cr)&&!(e.y>0))e.vy=(o.pop||2.6)*(e.d.heavy?.55:1)}else e.tick=.14;
  if(o.kb&&!e.boss){const k=o.kb*(e.d.heavy?.35:1)*(e.elite?.5:1),d=Math.hypot(e.x-o.x,e.z-o.z)||1;e.kx+=(e.x-o.x)/d*k;e.kz+=(e.z-o.z)/d*k;e.lx=(e.x-o.x)/d;e.lz=(e.z-o.z)/d}
  if(o.burn){e.burn=Math.max(e.burn,o.burn);e.burnT=3}if(o.slow){e.slow=Math.max(e.slowT>0?e.slow:0,o.slow);e.slowT=o.slowT||1.6}
  if(o.fz){const f=o.fz*(e.boss?.25:e.elite?.6:1);if(!(e.fzCd>0)||!e.boss){e.fz=Math.max(e.fz,f);e.fzCd=4}}
  if(e.hp<=0)enKill(e)}
/* 範圍攻擊：打中的一起彈起、往外飛；打中越多，停頓與震動越明顯 */
function enArea(x,z,r,m,o){let n=0;o=Object.assign({x,z},o);if(!o.dot){if(!o.kb)o.kb=4.5;if(!o.pop)o.pop=2.7}for(const e of EN.en)if(e.st!=='dead'&&e.st!=='spawn'&&Math.hypot(e.x-x,e.z-z)<r+e.r){enHit(e,m,o);n++}if(!o.dot){enWave2(x,z,r,o.wk||enSc().wk);enPunch(n,r)}return n}
function enPunch(n,r){if(n<2||EN.t<(EN.pT||0))return;EN.pT=EN.t+.24;hitStop(Math.min(.075,.02+n*.006));shake=Math.max(shake,Math.min(.42,.10+n*.018+(r>3?.1:0)))}
/* 貼地衝擊波與焦痕／霜痕 */
function enWave2(x,z,r,k){(EN.wv=EN.wv||[]).push({x,z,r,k,t:0,a:rnd(0,TAU)});if(EN.wv.length>14)EN.wv.shift();(EN.sc=EN.sc||[]).push({x,z,r,k,t:0});if(EN.sc.length>22)EN.sc.shift()}
function enLineHit(x,z,a,len,w,m,o){let n=0;const s=Math.sin(a),c=Math.cos(a);for(const e of EN.en){const dx=e.x-x,dz=e.z-z,al=dx*s+dz*c;if(al>-.5&&al<len+.3&&Math.abs(dx*c-dz*s)<w/2+e.r){enHit(e,m,Object.assign({x:x+s*al,z:z+c*al,kb:3,pop:3.6},o));n++}}enPunch(n+1,1)}
function enKill(e){if(e.st==='dead')return;e.st='dead';e.t=0;{const l=e.boss?0:e.d.heavy?.6:1,dx=e.lx==null?-(P.x-e.x)/(enD(e,P)||1):e.lx,dz=e.lz==null?-(P.z-e.z)/(enD(e,P)||1):e.lz;e.dvx=dx*rnd(4,7)*l;e.dvz=dz*rnd(4,7)*l;e.vy=rnd(4,6.4)*l;e.spin=(dx>=0?-1:1)*rnd(3.5,6)*l}if(e.boss||e.elite)hitStop(e.boss?.18:.09);if(e.elite)shake=Math.max(shake,.35);EN.kills++;const S=EN.S;sfx(e.boss||e.elite?'elite':'kill');emit(e.x,.8,e.z,enSc().ec,e.elite?14:5,3.2,.5,{up:2,gr:7});
  if(e.id==='goblin'){EN.gob=null;enChest({x:e.x,z:e.z},1);for(let i=0;i<6;i++)enDrop('xp',e.x+rnd(-1,1),e.z+rnd(-1,1),2);toastEn('哥布林掉下了寶箱！');return}
  let xp=(e.boss?46:e.d.xp*(e.elite?6:1));if(xp>12)for(let i=0;i<8;i++)enDrop('xp',e.x+rnd(-1.4,1.4),e.z+rnd(-1.4,1.4),Math.ceil(xp/8));else enDrop('xp',e.x,e.z,xp);
  if(Math.random()<(e.elite?.5:.012))enDrop('heart',e.x+.4,e.z,1);
  if(e.elite&&!(EN.chT>EN.t)&&Math.random()<.35){EN.chT=EN.t+26;enChest({x:e.x,z:e.z},1)}
  if(S.ignite&&e.burnT>0)enLater(.08,()=>{enFx('boom',e.x,e.z,3.6*EN.area);enArea(e.x,e.z,1.55*EN.area,.5+S.ignite*.25,{burn:.3,s:'ignite'});sfx('boom')});
  if(S.shatter&&(e.fz>0||e.slowT>0)){const n=2+S.shatter,a0=rnd(0,TAU);for(let i=0;i<n;i++)enBolt(e.x,e.z,a0+i/n*TAU,{k:'bi',sp:12,life:.42,m:.55,pierce:1,sz:1.5,slow:.3,s:'shatter'})}
  ENX.kill(e);if(EN.has('boom')&&Math.random()<.12)enLater(.05,()=>{enFx('shadow',e.x,e.z,4);enArea(e.x,e.z,1.9,1.1,{s:'gear'})});
  if(e.boss){if(EN.boss===e)EN.boss=null;enBossBar();shake=.8;burst({circ:[[e.x,e.z,3],[e.x,e.z,1.6,.06]],pal:enSc().pal||'star',st:0,h:5});enChest({x:e.x+1.5,z:e.z+1},3);enDrop('heart',e.x-1.5,e.z,1);
    if(e.main){EN.bossDone=true;clearTels();EN.eb.length=0;if(EN.wave===ER.goal&&!EN.cont){EN.state='win';for(const o of EN.en)if(o!==e&&o.st!=='dead'){o.st='dead';o.t=0}EN.mark.length=0;banner(rgNow().win,'撐過第 '+ER.goal+' 波','#ffe08a');setTimeout(()=>enEnd(true),1800)}else EN.wt=Math.max(EN.wt,ER.waveT-5)}}}
function enHurt(v,by){if(EN.state!=='fight'||EN.inv>0||EN.god)return;if(EN.ward>0){EN.ward=0;EN.wardT=10-EN.S.ward;EN.inv=.6;ringFx(P.x,P.z,3,'#bfe8ff',.4);enFx('frost',P.x,P.z,6);enArea(P.x,P.z,2.6*EN.area,.6,{fz:1,ice:1,s:'ward'});return}
  v=Math.max(1,Math.round(v*EN.def));if(ENX.hurt(v,by))return;EN.hp-=v;EN.inv=.55;EN.hurtN=(EN.hurtN||0)+v;EN.by=by;floatTxt(P.x,2.4,P.z,'-'+v,'#ff6a5a','big');shake=Math.max(shake,.25);sfx('hurt');flash(EN.hero,[1,.3,.3],1);EN.flT=.15;$('enVig').classList.remove('on');void $('enVig').offsetWidth;$('enVig').classList.add('on');
  if(EN.has('thorn')&&!(EN.cds.thorn>0)){EN.cds.thorn=1.5;ringFx(P.x,P.z,3.2,'#ffd98a',.35);enArea(P.x,P.z,3,1.6,{kb:7,s:'gear'})}
  if(EN.hp<=0){EN.hp=0;enEnd(false)}}

/* ================= 飛行物、區域 ================= */
function enBolt(x,z,a,o){if(EN.bolts.length>150)return;EN.bolts.push(Object.assign({x,z,dx:Math.sin(a),dz:Math.cos(a),sp:13,life:1.1,m:1,pierce:0,r:.38,sz:2.1,hit:null},o))}
function enEbolt(x,z,a,sp,dmg,sz){if(EN.eb.length>120)return;EN.eb.push({x,z,dx:Math.sin(a),dz:Math.cos(a),sp,dmg,life:4.2,sz:sz||2,r:.3})}
function enDrop(k,x,z,v){const D0=EN.drops;if(k==='xp'){let n=0;for(const d of D0)if(d.k==='xp')n++;if(n>130){const d=D0.find(d=>d.k==='xp');d.v+=v;d.x=x;d.z=z;return}}D0.push({k,x,z,v,t:0})}

/* ================= 玩家技能 ================= */
const enTimer=(k,cd)=>{if((EN.cds[k]=(EN.cds[k]==null?cd*.5:EN.cds[k])-EN.dt)>0)return false;EN.cds[k]=cd*EN.cdK;return true};
function enSkills(dt){const S=EN.S,A=EN.area,near=enNearest(P.x,P.z,10.5);EN.dt=dt;for(const k of['thorn'])if(EN.cds[k]>0)EN.cds[k]-=dt;
  // 基本攻擊
  if(ENX.basic[EN.sch])ENX.basic[EN.sch](near,dt,A);else if(near&&enTimer('basic',ER.cd)){const n=1+EN.multi,a=Math.atan2(near.x-P.x,near.z-P.z),L=S.fbolt||S.ibolt||0;EN.aim=a;once(EN.hero,'Spellcast_Shoot',.28);
    for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.17;if(EN.sch==='fire')enBolt(P.x,P.z,q,{k:'bf',m:.75+L*.25,ex:1.05*A,burn:.3,sz:2.4,s:'fbolt'});else if(EN.sch==='frost')enBolt(P.x,P.z,q,{k:'bi',m:.7+L*.22,pierce:1+Math.floor(L/2),slow:.35,sz:2.4,sp:15,s:'ibolt'});else enBolt(P.x,P.z,q,{k:'bv',m:1,s:'basic'})}}
  if(S.ring&&near&&enD(near,P)<4.5&&enTimer('ring',4.9-S.ring*.4)){const r=2.9*A;burst({circ:[[P.x,P.z,r]],pal:'fire',st:1,h:2.6,cr:.8});enArea(P.x,P.z,r,1.6+S.ring*.45,{burn:.35,kb:9,s:'ring'});sfx('boom')}
  if(S.scorch&&near&&enTimer('scorch',5)){const e=enDense(9,2)||near;EN.zones.push({k:'fire',x:e.x,z:e.z,r:(1.7+S.scorch*.18)*A,t:0,dur:4,tk:0,m:.42+S.scorch*.1,s:'scorch'})}
  if(S.rain&&near&&enTimer('rain',3.6))for(let i=0;i<2+S.rain;i++)enLater(i*.16,()=>{const T0=EN.en.filter(e=>e.st!=='dead'&&e.st!=='spawn'&&enD(e,P)<10.5),e=T0.length?pick(T0):null;if(e)enMeteor(e.x+rnd(-.5,.5),e.z+rnd(-.5,.5),1.6*A,1.1+S.rain*.25,.5,'rain')});
  if(S.orbs){const n=1+S.orbs,R=2.15*Math.sqrt(A);EN.spinA+=dt*3.1;for(let i=0;i<n;i++){const a=EN.spinA+i/n*TAU,x=P.x+Math.sin(a)*R,z=P.z+Math.cos(a)*R;for(const e of EN.en)if(e.st!=='dead'&&e.st!=='spawn'&&(e.orbT||0)<=0&&Math.hypot(e.x-x,e.z-z)<.55+e.r){e.orbT=.45;enHit(e,.6+S.orbs*.14,{x:P.x,z:P.z,kb:3,burn:.3,s:'orbs'})}}}
  if(S.breath&&near&&enD(near,P)<7&&enTimer('breath',3.2)){const a=Math.atan2(near.x-P.x,near.z-P.z),n=7+S.breath*2;for(let i=0;i<n;i++)enLater(i*.035,()=>enBolt(P.x+Math.sin(a)*.6,P.z+Math.cos(a)*.6,a+rnd(-.42,.42),{k:'bf',sp:rnd(9,12),life:.55*Math.sqrt(A),m:.34+S.breath*.07,pierce:9,burn:.35,sz:rnd(1.8,2.9),r:.5,s:'breath'}));sfx('boom')}
  if(EN.ult==='comet'&&near&&enTimer('comet',9)){const e=enDense(10,3.5)||near;enMeteor(e.x,e.z,4.8*A,9.5,1.05,'comet',1)}
  if(EN.ult==='avatar'){if(enTimer('avatar',.3/EN.cdK))enArea(P.x,P.z,2.8*A,1.15,{dot:1,burn:.45,s:'avatar'});if(Math.random()<dt*26)emit(P.x+rnd(-1.8,1.8),.2,P.z+rnd(-1.6,1.6),pick(['#ff7a1e','#ffb04a','#ff4a1a']),1,.8,.6,{up:3})}
  // 寒冰
  if(S.nova&&near&&enD(near,P)<4.2&&enTimer('nova',5)){const r=3.1*A;if(!enBx('i',P.x,P.z,1.5,r/4))burst({circ:[[P.x,P.z,r]],pal:'ice',st:2,h:2.2,cr:.82});enArea(P.x,P.z,r,1.2+S.nova*.35,{fz:1.1+S.nova*.15,s:'nova'});sfx('shard')}
  if(S.bliz&&near&&enTimer('bliz',6)){const e=enDense(9,2.4)||near;EN.zones.push({k:'ice',x:e.x,z:e.z,r:2.5*A,t:0,dur:4+S.bliz*.3,tk:0,m:.30+S.bliz*.085,s:'bliz'})}
  if(S.lance&&near&&enTimer('lance',2.8)){const n=1+Math.floor(S.lance/2),fz=EN.en.filter(e=>e.fz>0&&e.st!=='dead'&&enD(e,P)<10),e=fz.length?fz[0]:near,a=Math.atan2(e.x-P.x,e.z-P.z);for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.22,{k:'bi',sp:22,life:.75,m:1.5+S.lance*.3,pierce:99,ice:2,sz:4.2,r:.6,s:'lance'})}
  if(S.ward){if(!EN.ward){EN.wardT-=dt;if(EN.wardT<=0){EN.ward=1;ringFx(P.x,P.z,1.6,'#bfe8ff',.4)}}}
  if(S.spikes&&near&&enD(near,P)<8.5&&enTimer('spikes',4)){const a=Math.atan2(near.x-P.x,near.z-P.z),L=(6+S.spikes)*Math.sqrt(A),n=S.spikes>=4?3:S.spikes>=2?2:1,sg=[];for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.5;sg.push(buRay(P.x+Math.sin(q)*.8,P.z+Math.cos(q)*.8,q,L,0,.6));enLineHit(P.x,P.z,q,L,1.3,1.2+S.spikes*.22,{fz:.9,s:'spikes'})}burst({segs:sg,pal:'ice',st:2,h:2.6,w:.14});sfx('shard')}
  if(EN.ult==='zero'&&near&&enTimer('zero',11)){for(const e of EN.en)if(e.st!=='dead'&&Math.abs(e.x-P.x)<8.5&&Math.abs(e.z-P.z)<15)enHit(e,4,{fz:2.4,s:'zero'});enBx('i',P.x,P.z,1.9,1.9);burst({circ:[[P.x,P.z,3],[P.x,P.z,6,.08]],pal:'ice',st:2,h:3.6,cr:.95});EN.white=.55;shake=.4;sfx('boom')}
  if(EN.ult==='orb'&&near&&enTimer('orb',5)){const a=Math.atan2(near.x-P.x,near.z-P.z);EN.zones.push({k:'orb',x:P.x,z:P.z,dx:Math.sin(a),dz:Math.cos(a),r:.9,t:0,dur:3.6,tk:0,m:.7,a:0,s:'orb'})}
  ENX.tick(dt,near,A);
  if(EN.has('regen'))EN.hp=Math.min(EN.max,EN.hp+EN.max*.006*dt)}
function enMeteor(x,z,r,m,dur,s,big){EN.fall=EN.fall||[];EN.fall.push({x,z,r,t:0,dur,big});enLater(dur,()=>{if(big){burst({circ:[[x,z,r*.8],[x,z,r*.45,.05]],pal:'fire',st:1,h:4.6,cr:.8});shake=.8}enFx('boom',x,z,r*2.7,{dur:big?.6:.42,y:big?1.6:1});enArea(x,z,r,m,{burn:.4,kb:big?10:3,s});sfx('boom')})}
function enZones(dt){for(let i=EN.zones.length-1;i>=0;i--){const q=EN.zones[i];q.t+=dt;q.tk-=dt;if(ENX.zones[q.k]){if(ENX.zones[q.k](q,dt)===false||q.t>q.dur)EN.zones.splice(i,1);continue}if(q.t>q.dur){if(q.k==='orb'){enFx('frost',q.x,q.z,6);enArea(q.x,q.z,2.4,1.6,{fz:1,s:q.s})}EN.zones.splice(i,1);continue}
  if(q.k==='orb'){q.x+=q.dx*2.6*dt;q.z+=q.dz*2.6*dt;if(q.tk<=0){q.tk=.12;q.a+=.62;for(const o of[0,Math.PI])enBolt(q.x,q.z,q.a+o,{k:'bi',sp:12,life:.55,m:q.m,pierce:1,slow:.4,sz:1.8,s:'orb'})}continue}
  if(q.k==='fire'&&Math.random()<dt*22){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*q.r;emit(q.x+Math.sin(a)*d,.1,q.z+Math.cos(a)*d*.9,pick(['#ff7a1e','#ffb04a','#ff4a1a']),1,.6,.7,{up:2.6})}
  if(q.k==='ice'&&Math.random()<dt*16){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*q.r;(q.sh=q.sh||[]).push({x:q.x+Math.sin(a)*d,z:q.z+Math.cos(a)*d,t:0})}
  if(q.sh)for(let j=q.sh.length-1;j>=0;j--){const s=q.sh[j];s.t+=dt;if(s.t>.3){emit(s.x,.1,s.z,'#cfeaff',2,1.8,.3,{up:1.5,gr:6});q.sh.splice(j,1)}}
  if(q.tk<=0){q.tk=.33;for(const e of EN.en)if(e.st!=='dead'&&Math.hypot(e.x-q.x,e.z-q.z)<q.r+e.r)enHit(e,q.m,q.k==='fire'?{dot:1,burn:.35,s:q.s}:{dot:1,slow:.5,slowT:.8,s:q.s})}}}
function enBolts(dt){for(let i=EN.bolts.length-1;i>=0;i--){const b=EN.bolts[i];b.life-=dt;if(b.mv)b.mv(b,dt);b.x+=b.dx*b.sp*dt;b.z+=b.dz*b.sp*dt;let end=b.life<=0;if(!end)for(const e of EN.en){if(e.st==='dead'||e.st==='spawn'||b.gob&&EN.gob&&e!==EN.gob)continue;const dx=e.x-b.x,dz=e.z-b.z,m=b.r+e.r;if(dx*dx+dz*dz>m*m||(b.hit&&b.hit.includes(e)))continue;
      if(b.ex){enFx(b.fx||'boom',b.x,b.z,b.ex*2.5,{dur:.32});enArea(b.x,b.z,b.ex,b.m,{burn:b.burn,s:b.s,ps:b.ps});if(b.on)b.on(b,e);end=true}
      else{enHit(e,b.m,{x:b.x-b.dx,z:b.z-b.dz,kb:1.6,burn:b.burn,slow:b.slow,ice:b.ice,s:b.s,ps:b.ps});if(b.on)b.on(b,e);if(b.k==='bi'&&EN.fx.length<26)enFx('frost',e.x,e.z,1.8,{dur:.24});if(b.pierce-->0)(b.hit=b.hit||[]).push(e);else end=true}
      if(end)break}if(end)EN.bolts.splice(i,1)}
  for(let i=EN.eb.length-1;i>=0;i--){const b=EN.eb[i];if(!b)continue;b.life-=dt;b.x+=b.dx*b.sp*dt;b.z+=b.dz*b.sp*dt;if(Math.hypot(b.x-P.x,b.z-P.z)<b.r+.36&&EN.inv<=0){enHurt(b.dmg,'bolt');EN.eb.splice(i,1)}else if(b.life<=0)EN.eb.splice(i,1)}}

/* ================= 怪物 ================= */
function enCirc(x,z,r,dur,dmg,by,o){o=o||{};tele('circle',x,z,{r,col:o.col||'#ff4a32'},dur,()=>{if(!EN)return;if(Math.hypot(P.x-x,P.z-z)<r+.12)enHurt(dmg,by);if(o.b)burst(Object.assign({circ:[[x,z,r]],h:2.8,cr:.62},o.b));else enFx(o.fx||'frost',x,z,r*2.2);if(o.fn)o.fn()})}
function enLine(x,z,a,len,w,dur,dmg,by,fn){tele('line',x,z,{a,w,len,col:'#ff4a32'},dur,()=>{if(!EN)return;const s=Math.sin(a),c=Math.cos(a),dx=P.x-x,dz=P.z-z,al=dx*s+dz*c;if(al>-.2&&al<len+.2&&Math.abs(dx*c-dz*s)<w/2+.15)enHurt(dmg,by);fn&&fn()})}
function enEnemies(dt){const L=EN.en;for(let i=L.length-1;i>=0;i--){const e=L[i];e.t+=dt;e.ft+=dt*(e.boss?5.5:9);if(e.hitT>0)e.hitT-=dt;if(e.orbT>0)e.orbT-=dt;if(e.fzCd>0)e.fzCd-=dt;
    if(e.dqT>0){e.dqT-=dt;if(e.dqT<=0&&e.dq>0){const q=window.__noRender?null:proj(e.x,2,e.z);if(q&&q[1]>SAFE_T+(EN.boss?215:150)&&q[0]>0&&q[0]<VW)floatTxt(e.x,e.boss?4:2,e.z,Math.round(e.dq),e.dqc?'#ffd04a':enSc().tc,e.dqc?'crit':'');e.dq=0;e.dqc=false}}
    if(e.vy||e.y>0){e.vy=(e.vy||0)-24*dt;e.y=(e.y||0)+e.vy*dt;if(e.y<=0){e.y=0;e.vy=0}}if(e.tick>0)e.tick-=dt;if(e.st==='dead'){if(!e.boss){e.x+=e.dvx*dt;e.z+=e.dvz*dt}if(e.t>.55)L.splice(i,1);continue}if(e.st==='spawn'){if(e.t>.32){e.st='go';e.t=0}continue}
    if(e.burnT>0){e.burnT-=dt;e.bk=(e.bk||0)-dt;if(e.bk<=0){e.bk=.5;enHit(e,e.burn*.5,{dot:1,s:'burn'});if(e.st==='dead')continue}if(Math.random()<dt*5)emit(e.x+rnd(-.3,.3),1,e.z,'#ff9a3a',1,.7,.45,{up:2})}
    if(e.kx||e.kz){e.x+=e.kx*dt;e.z+=e.kz*dt;const k=Math.exp(-dt*7);e.kx*=k;e.kz*=k;if(Math.abs(e.kx)+Math.abs(e.kz)<.1)e.kx=e.kz=0}
    if(e.slowT>0)e.slowT-=dt;if(e.fz>0){e.fz-=dt;continue}if(e.y>.02&&!e.boss)continue;
    const tp=!e.boss&&e.d.ai!=='flee'&&ENX.taunt(e)||P,dx=tp.x-e.x,dz=tp.z-e.z,d=Math.hypot(dx,dz)||.01;if(!e.boss&&e.id!=='goblin'&&(d>21||Math.abs(dx)>13)){const p=enFar(8,11);e.x=p.x;e.z=p.z;e.st='spawn';e.t=0;continue}
    if(Math.abs(dx)>.15)e.face=dx>0?1:-1;const sp=e.spd*(e.slowT>0?1-e.slow*(e.boss?.4:1):1);let mv=0,ux=dx/d,uz=dz/d;e.cd-=dt;if(e.atkT>0)e.atkT-=dt;const ai=e.d.ai;
    if(ai==='boss'){enBossAI(e,dt,d,ux,uz,sp)}
    else if(e.st==='wind'){if(e.t>=e.wd){e.st='act';e.t=0;e.fire&&e.fire();e.fire=null}}
    else if(e.st==='act'){if(ai==='dash'){e.x+=e.vx*dt;e.z+=e.vz*dt;if(e.t>.42){e.st='go';e.cd=rnd(2.4,4)}}else if(e.t>.3){e.st='go';e.cd=rnd(2.6,4.2)*(e.elite?.7:1)}}
    else if(ai==='flee'){e.life-=dt;const w=Math.sin(e.t*2.3+e.ph)*.9,a=d>7.5?Math.atan2(dx,dz)+w*.5:Math.atan2(-dx,-dz)+(d>5?(e.ph>4.5?1.45:-1.45):.3)+w*.6;e.vx=Math.sin(a);e.vz=Math.cos(a);const f=d>7.5?1.5:d<5?1:.75;e.x+=e.vx*sp*f*dt;e.z+=e.vz*sp*f*dt;e.face=e.vx>0?1:-1;e.run=1;if(Math.random()<dt*3)emit(e.x,.5,e.z,'#ffd04a',1,1,.6,{up:1.5,gr:4});if(e.life<=0){enFx('shadow',e.x,e.z,4);e.st='dead';e.t=.4;EN.gob=null;toastEn('哥布林逃走了')}}
    else{
      if(ai==='dash'&&d<6&&d>1.6&&e.cd<=0){e.st='wind';e.t=0;e.wd=.55;const a=Math.atan2(dx,dz),v=e.elite?13:11.5;e.atkT=.9;tele('line',e.x,e.z,{a,w:.95*e.sc,len:v*.42,col:'#ff4a32'},.55,null);e.fire=()=>{e.vx=Math.sin(a)*v;e.vz=Math.cos(a)*v}}
      else if(ai==='shoot'&&d<8&&e.cd<=0){e.st='wind';e.t=0;e.wd=.45;e.atkT=.6;e.fire=()=>{const a=Math.atan2(P.x-e.x,P.z-e.z),n=e.elite?5:EN.wave>=8?3:1;for(let q=0;q<n;q++)enEbolt(e.x,e.z,a+(q-(n-1)/2)*.24,6.2,e.dmg)}}
      else if(ai==='lob'&&d<9&&e.cd<=0){e.st='wind';e.t=0;e.wd=.3;e.atkT=.6;e.fire=()=>{for(let q=0;q<(e.elite?3:1);q++)enCirc(P.x+(q?rnd(-2.4,2.4):0),P.z+(q?rnd(-2.4,2.4):0),1.5,1.05,e.dmg,e.id,{fx:'shadow'})}}
      else if(ai==='slam'&&d<3.1&&e.cd<=0){e.st='wind';e.t=0;e.wd=.95;e.atkT=1.1;enCirc(e.x,e.z,2.6*(e.elite?1.25:1),.95,e.dmg,e.id,{b:{pal:'ice',st:2,h:2.2}});}
      else mv=ai==='shoot'?(d>6.5?1:d<4.5?-.8:0):ai==='lob'?(d>7?1:d<4.5?-.7:0):1}
    if(mv){if(e.id==='frostghost'){const w=Math.sin(EN.t*2.6+e.ph)*.55,a=Math.atan2(ux,uz)+w*Math.min(1,d/4);ux=Math.sin(a);uz=Math.cos(a)}e.x+=ux*sp*mv*dt;e.z+=uz*sp*mv*dt}e.run=mv||e.run&&ai==='flee'?1:0;
    if(tp===P&&d<e.r+.42&&e.d.ai!=='flee'&&e.st!=='wind')enHurt(e.dmg*(e.boss?.8:1),e.id)}
  // 彼此推開（隔格做一半，近百隻也不重）
  const n=L.length;EN.sf=(EN.sf||0)^1;for(let i=EN.sf;i<n;i+=2){const a=L[i];if(a.st==='dead')continue;for(let j=0;j<n;j++){if(i===j)continue;const b=L[j];if(b.st==='dead')continue;const dx=a.x-b.x,dz=a.z-b.z,m=(a.r+b.r)*.92;if(dx>m||dx<-m||dz>m||dz<-m)continue;const d2=dx*dx+dz*dz;if(d2<m*m&&d2>1e-6){const d=Math.sqrt(d2),k=(m-d)*.5*(a.boss?0:b.boss?2:1);a.x+=dx/d*k;a.z+=dz/d*k}}if(!a.boss&&!a.d.fly&&(i+EN.sf)%4<2)enPush(a,a.r*.7)}}

/* 首領：追一小段 → 出招；半血後更快、會連招 */
function enBossAI(e,dt,d,ux,uz,sp){const M0=e.bf?e.bf.m:ED.moves[e.id],rage=e.bf?e.bf.p>0:e.hp<e.max*.5,K=BU.K[e.id]||['star',0],B={pal:K[0],st:K[1]},D0=e.dmg,f=rage?.82:1;
  if(rage&&!e.rg&&!e.bf){e.rg=1;banner(D.ENEMIES[e.id].n.split(' · ').pop(),'狂暴','#ff4a4a');ringFx(e.x,e.z,6,'#ff5a3a',.6);shake=.5}
  if(e.st==='go'){e.run=1;if(d>2.2){e.x+=ux*sp*(d>9?1.9:1)*dt;e.z+=uz*sp*(d>9?1.9:1)*dt}else e.run=0;if(e.cd<=0||d>15){let m=d>13?'leap':pick(M0.filter(x=>x!==e.lm));e.lm=m;e.st=m;e.t=0;e.k=0;e.run=0}return}
  const go=c=>{e.st='go';e.t=0;e.cd=c*(rage?.6:1)},m=e.st;e.run=0;
  if(m==='circles'){const n=rage?8:5;if(e.k<n&&e.t>=e.k*.32*f){e.atkT=.4;const vx=(EN.mvx||0)*rnd(0,1.1),vz=(EN.mvz||0)*rnd(0,1.1);enCirc(P.x+vx,P.z+vz,1.75,1.0*f,D0,e.id,{b:B});e.k++}if(e.t>n*.32*f+.7)go(1.6)}
  else if(m==='fan'){if(!e.k){e.k=1;e.atkT=1.1*f;const a=Math.atan2(P.x-e.x,P.z-e.z),n=rage?7:5,sg=[];for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.42;sg.push(buRay(e.x,e.z,q,13,0,.65));enLine(e.x,e.z,q,13,1.35,1.05*f,D0,e.id,i?null:()=>{burst(Object.assign({segs:sg,h:3,w:.12},B));shake=.35;sfx('boom')})}}if(e.t>1.5*f){if(rage&&e.k<2){e.k=0;e.t=0;e.k2=(e.k2||0)+1;if(e.k2>1){e.k2=0;go(1.5)}}else go(1.7)}}
  else if(m==='spiral'){const T0=rage?3.2:2.4;if(e.t>.5&&e.t<T0+.5&&e.t>=.5+e.k*.13){e.atkT=.3;const n=rage?4:3;for(let i=0;i<n;i++)enEbolt(e.x,e.z,e.k*.27+i/n*TAU,4.6,D0*.7,2.2);e.k++}if(e.t>T0+1.1)go(1.4)}
  else if(m==='ring'){if(!e.k){e.k=1;e.atkT=1;enCirc(e.x,e.z,4,1.1*f,D0,e.id,{b:Object.assign({h:3.6,cr:.8},B)});const x=e.x,z=e.z;enLater(.75*f,()=>{for(let i=0;i<14;i++){const a=i/14*TAU;enCirc(x+Math.sin(a)*6.1,z+Math.cos(a)*6.1,1.75,1.15*f,D0,e.id,i%2?{fx:'shadow'}:{b:B})}})}if(e.t>2.5*f)go(1.6)}
  else if(m==='charge'){const n=rage?3:1;if(e.k<n*2){if(e.k%2===0){e.k++;e.t=0;const a=Math.atan2(P.x-e.x,P.z-e.z);e.va=a;e.atkT=1;tele('line',e.x,e.z,{a,w:2.5,len:11,col:'#ff4a32'},.75*f,null)}else if(e.t>.75*f){const v=26;e.x+=Math.sin(e.va)*v*dt;e.z+=Math.cos(e.va)*v*dt;if(Math.hypot(P.x-e.x,P.z-e.z)<1.7)enHurt(D0*1.2,e.id);if(e.t>.75*f+.42){e.k++;e.t=0;shake=.35;burst(Object.assign({circ:[[e.x,e.z,2]],h:2.6},B))}}}else if(e.t>.6)go(1.5)}
  else if(m==='cross'){const n=rage?4:3;if(e.k<n&&e.t>=e.k*.8*f){e.atkT=.6;const a=e.k*Math.PI/4+e.ph*0,sg=[];for(let i=0;i<4;i++){const q=a+i*Math.PI/2;sg.push(buRay(e.x,e.z,q,14,0,.75))}for(let i=0;i<4;i++)enLine(e.x,e.z,a+i*Math.PI/2,14,1.55,1.05*f,D0,e.id,i?null:()=>{burst(Object.assign({segs:sg,h:3.4,w:.08},B));shake=.3;sfx('boom')});e.k++}if(e.t>n*.8*f+.9)go(1.5)}
  else if(m==='meteor'){if(!e.k){e.k=1;e.atkT=1.2;const px=P.x,pz=P.z,sa=rnd(0,TAU);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=px+i*2.5+(j&1)*1.25,z=pz+j*2.5;if(Math.hypot(x-(px+Math.sin(sa)*2.6),z-(pz+Math.cos(sa)*2.6))<1.9||Math.random()<.2)continue;enCirc(x,z,1.2,1.35*f,D0,e.id,(i+j)&1?{fx:'frost'}:{b:Object.assign({h:2.4},B)})}enLater(1.35*f,()=>{shake=.45;sfx('boom')})}if(e.t>2.2)go(1.6)}
  else if(m==='summon'){if(!e.k){e.k=1;e.atkT=.8;for(let i=0;i<(rage?8:5);i++){const a=i/5*TAU;enSpawnAt(pick(rgNow().sum),e.x+Math.sin(a)*3,e.z+Math.cos(a)*3)}}if(e.t>1)go(1)}
  else if(m==='leap'){if(!e.k){e.k=1;e.lx=P.x;e.lz=P.z;enCirc(P.x,P.z,2.8,1.1,D0*1.2,e.id,{b:Object.assign({h:4},B),fn:()=>{e.x=e.lx;e.z=e.lz;shake=.6;sfx('boom')}})}if(e.t>.45&&e.t<1.1)e.hide=1;if(e.t>=1.1){e.hide=0;go(1.2)}}
  else go(1)}

/* 後期的環境危險：逼你一直走位 */
function enHazard(dt){if(EN.state!=='fight')return;EN.hazT-=dt;if(EN.hazT>0||EN.wave<6)return;const w=EN.wave,D0=12*enDK(w),k=Math.random();EN.hazT=rnd(6.5,9)*Math.max(.45,1-(w-6)*.045);
  if(k<.45||w<7){const n=3+Math.min(5,(w-6)>>1);for(let i=0;i<n;i++)enLater(i*.24,()=>enCirc(P.x+(EN.mvx||0)*rnd(0,.9)+rnd(-1,1),P.z+(EN.mvz||0)*rnd(0,.9)+rnd(-1,1),1.45,1.05,D0,'sky',{b:{pal:'ice',st:2,h:2.6}}))}
  else if(k<.75){const a=rnd(0,Math.PI),n=Math.min(4,2+((w-7)>>2));for(let i=0;i<n;i++){const o=(i-(n-1)/2)*3.4,x=P.x+Math.cos(a)*o-Math.sin(a)*13,z=P.z-Math.sin(a)*o-Math.cos(a)*13;enLine(x,z,a,26,1.5,1.25,D0,'sky',()=>burst({segs:[buRay(x,z,a,26,0,.7)],pal:'star',st:0,h:2.6,w:.12}))}}
  else{const x=P.x,z=P.z;for(let i=0;i<11;i++){const a=i/11*TAU;if(i===0||i===6)continue;enCirc(x+Math.sin(a)*4.2,z+Math.cos(a)*4.2,1.4,1.2,D0,'sky',{fx:'frost'})}enCirc(x,z,1.9,1.9,D0,'sky',{b:{pal:'ice',st:2}})}}

/* ================= 主角 ================= */
function enPlayer(dt){let mx=joy.x,mz=joy.y;if(keys.size){mx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);mz=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)}
  const l=Math.hypot(mx,mz),mv=l>.15;if(mv){const k=Math.min(1,l*1.25)/l;mx*=k;mz*=k;EN.dx=mx/Math.hypot(mx,mz);EN.dz=mz/Math.hypot(mx,mz)}else mx=mz=0;
  EN.inv=Math.max(0,EN.inv-dt);EN.dash=Math.max(0,EN.dash-dt);let sp=EN.spd;EN.mvx=mx*sp;EN.mvz=mz*sp;
  if(EN.dashT>0){EN.dashT-=dt;const v=ER.dash.len/ER.dash.t;P.x+=EN.ddx*v*dt;P.z+=EN.ddz*v*dt;(EN.gh=EN.gh||[]).push({x:P.x,z:P.z,t:0,f:EN.hero.face});if(EN.dashT<=0){ENX.dashEnd();if(EN.has('dashn')){enFx('shadow',P.x,P.z,5);enArea(P.x,P.z,2.2,1.5,{kb:6,s:'gear'})}if(EN.ult==='avatar'){burst({circ:[[P.x,P.z,2.8]],pal:'fire',st:1,h:3});enArea(P.x,P.z,2.8*EN.area,2.2,{burn:.5,kb:6,s:'avatar'});sfx('boom')}}}
  else{P.x+=mx*sp*dt;P.z+=mz*sp*dt}
  enPush(P,.36);const c=EN.hero,near=EN.aim;c.root.position.set(P.x,0,P.z);const face=c.one&&!mv?near:mv?Math.atan2(mx,mz):c.one?near:P.yaw;P.yaw=face;c.root.rotation.y=face;if(!c.one||c.one!=='Death_A'){const w=mv?'Running_A':'Idle';if(c.cur!==w)play(c,w,.1)}
  if(EN.flT>0){EN.flT-=dt;if(EN.flT<=0)flash(c,[1,1,1],0)}}
function enDash(){if(!enOn()||G.paused||EN.state!=='fight'||EN.dash>0)return;EN.dash=EN.dcd;EN.dashT=ER.dash.t;ENX.dashGo();EN.inv=Math.max(EN.inv,ER.dash.inv);EN.ddx=EN.dx;EN.ddz=EN.dz;sfx('pick');emit(P.x,.4,P.z,'#cfe4ff',10,2.4,.4,{up:1});tel0.d++}
const tel0={d:0};

/* 掉落物、寶箱 */
function enDrops(dt){for(let i=EN.drops.length-1;i>=0;i--){const d=EN.drops[i];d.t+=dt;const l=Math.hypot(d.x-P.x,d.z-P.z);
  if(d.k==='chest'){if(l<1.25&&d.t>.3&&!EN.queue.length){EN.drops.splice(i,1);enFx('hit',d.x,d.z,4);sfx('lvl');EN.queue.push({k:'gear',r:d.r||0});if(!d.r&&EN.wave>=4){for(let q=0;q<6;q++){const a=q/6*TAU;enSpawnAt(wpick(ED.waves[Math.min(8,EN.wave-1)]),d.x+Math.sin(a)*3.6,d.z+Math.cos(a)*3.6)}}}continue}
  if(d.k!=='soul'&&(d.k==='heart'?l<1.6:l<EN.pick||d.go)){d.go=1;const v=9+d.t*4;d.x+=(P.x-d.x)/l*Math.min(l,v*dt);d.z+=(P.z-d.z)/l*Math.min(l,v*dt)}
  if(d.k==='soul')continue;if(l<.55){if(d.k==='xp')enXp(d.v);else{const v=EN.max*.18;EN.hp=Math.min(EN.max,EN.hp+v);floatTxt(P.x,2.4,P.z,'+'+Math.round(v),'#8fe36a','big');sfx('pick')}EN.drops.splice(i,1)}
  else if(l>34&&!d.go)EN.drops.splice(i,1)}}
function enXp(v){EN.xp+=v*EN.xpK;sfx('xp');while(EN.xp>=EN.need){EN.xp-=EN.need;EN.lvl++;EN.need=ER.xp(EN.lvl);EN.queue.push('lv');sfx('lvl');enFx('hit',P.x,P.z,4,{y:1.2});if(PT.tex.fx2)ptFx('lvl',P.x,P.z,5,{y:1.6,dur:.7,follow:P})}}

/* ================= 每格 ================= */
function enStep(dt){EN.t+=dt;EN.wt+=dt;for(let i=EN.later.length-1;i>=0;i--){const q=EN.later[i];q.t-=dt;if(q.t<=0){EN.later.splice(i,1);q.fn();if(!EN)return}}
  if(EN.state==='fight'){enPlayer(dt);enSkills(dt);if(EN.state==='fight'&&EN.wt>=ER.waveT&&(!EN.bossW||EN.bossDone))enWave()}
  enSpawnTick(dt);enHazard(dt);for(let i=EN.mark.length-1;i>=0;i--){const m=EN.mark[i];m.t+=dt;if(m.t>=m.dur){EN.mark.splice(i,1);if(EN.en.length<ER.cap+8&&EN.state==='fight'){enAdd(m.id,m.x,m.z,m.o);emit(m.x,.1,m.z,'#dfeeff',4,2.2,.4,{up:2.4,gr:8})}}}
  enEnemies(dt);enBolts(dt);enZones(dt);enDrops(dt);updTels(dt);if(EN.hold>0)EN.hold-=dt;else if(EN.queue.length&&EN.state==='fight'&&$('enCh').hidden)enNext()}
/* 音效、停頓與選單都在這裡收尾 */
function enFrame(dt){if(!EN)return;if(!G.paused){if(hitStopT>0){hitStopT-=dt;dt*=.05}else if(GF.slow>0){GF.slow-=dt;dt*=.4}enStep(dt);if(!EN)return}if(EN.hero)EN.hero.mixer.update(dt);updPfx(dt);
  for(let i=EN.fx.length-1;i>=0;i--)if((EN.fx[i].t+=dt)>=EN.fx[i].dur)EN.fx.splice(i,1);if(EN.fall)for(let i=EN.fall.length-1;i>=0;i--)if((EN.fall[i].t+=dt)>=EN.fall[i].dur)EN.fall.splice(i,1);if(EN.gh)for(let i=EN.gh.length-1;i>=0;i--)if((EN.gh[i].t+=dt)>.28)EN.gh.splice(i,1);
  if(!window.__noRender){enDraw(dt);enHudUpd()}}
const EN_WK={fire:{t:'fx3',r:0,d:[.05,.015,0],co:1,l:[1,.62,.25]},ice:{t:'fx1',r:2,g:[.42,.72,1],l:[.6,.85,1]},holy:{t:'fx1',r:0,g:[1,.72,.28],l:[1,.86,.5]},soul:{t:'fx1',r:1,g:[.3,.9,.35],l:[.55,1,.5]},plague:{t:'fx1',r:1,c:[1.5,1.3,.3],d:[.05,.07,0],l:[.75,.85,.2]},wind:{t:'fx1',r:2,c:[.5,1.2,.9],l:[.45,1,.8]},shadow:{t:'fx1',r:3,d:[.05,0,.09],l:[.65,.35,1]}};
function enDraw(dt){ebReset();const[t,b]=enTint(EN.wave+Math.min(1,EN.wt/ER.waveT)),g=EN.ground,U=g.material.uniforms,sh=EB.shadow,pr=EB.props,uv0=[0,0,1,1],W=PT.meta.props;EN.tnt=EN.tnt||t.slice();for(let i=0;i<3;i++)EN.tnt[i]=lerp(EN.tnt[i],t[i],Math.min(1,dt*.8));EN.white=Math.max(0,(EN.white||0)-dt*1.6);
  U.uT.value.set(EN.tnt[0]+EN.white,EN.tnt[1]+EN.white,EN.tnt[2]+EN.white);U.uC.value.set(P.x,P.z);U.uB.value=b;g.position.set(P.x,0,P.z-8);
  const lit=[.55+EN.tnt[0]*.5,.55+EN.tnt[1]*.5,.55+EN.tnt[2]*.5],pUV=(k,fl)=>{const f=W.f[k];let a=f[0]/W.w,c=(f[0]+f[2])/W.w;if(fl)[a,c]=[c,a];return[a,1-(f[1]+f[3])/W.h,c,1-f[1]/W.h]};
  // 樹石：擋住主角的變半透明
  enNear(P.x,P.z-8,VW>VH?21:13,30,q=>{const f=SN_M.f[q.p];if(!f)return;const w=q.h*f[2]/f[3]*.74,hid=q.z>P.z+.2&&q.z<P.z+q.h*1.5&&Math.abs(q.x-P.x)<w*.5+.5;ebFlat(sh,q.x,.03,q.z,w*1.15,w*.6,1,0,uv0,[0,0,.03],.95);snPut(hid?EB.snowF:EB.snow,q,w,snUV(q.p,q.fl),lit,hid?.42:1);if(q.gl){const c=enHex(q.gl);ebUp(EB.glow,q.x,q.h*.1,q.z+.1,q.h*1.1,q.h*1.1,uv0,c,.28)}});
  // 地面痕跡、衝擊波
  if(EN.sc)for(let i=EN.sc.length-1;i>=0;i--){const q=EN.sc[i];if(!G.paused)q.t+=dt;const k=q.t/2.6;if(k>=1){EN.sc.splice(i,1);continue}const s=q.r*2.3,a=1-k*k;const W=EN_WK[q.k]||EN_WK.fire;if(W.d)ebFlat(sh,q.x,.032,q.z,s,s,1,0,uv0,W.d,a*1.1);if(W.g)ebFlat(EB.glowF,q.x,.05,q.z,s*1.1,s*1.1,1,0,uv0,W.g,a*.42);if(W.co&&k<.2)ebFlat(EB.fx2u,q.x,.05,q.z,s*.8,s*.8,1,0,EFX.co[1],[.9,.4,.2],(.2-k)*1.6)}
  if(EN.wv)for(let i=EN.wv.length-1;i>=0;i--){const q=EN.wv[i];if(!G.paused)q.t+=dt;const k=q.t/.34;if(k>=1){EN.wv.splice(i,1);continue}const s=q.r*2*(.35+1.05*(1-Math.pow(1-k,3))),a=(1-k)*1.25;const W=EN_WK[q.k]||EN_WK.fire;ebFlat(EB[W.t],q.x,.09,q.z,s,s,Math.cos(q.a),Math.sin(q.a),enCell(2,W.r),W.c||null,a*.7);if(k<.4)ebFlat(EB.glowF,q.x,.08,q.z,q.r*2.6,q.r*2.6,1,0,uv0,W.l,(.4-k)*1.1)}
  // 生怪預警
  for(const m of EN.mark){const k=m.t/m.dur,s=m.r*2*(1.25-.25*k),a=EN.t*1.8;ebFlat(EB.fx2u,m.x,.06,m.z,s,s,Math.cos(a),Math.sin(a),EFX.cv[1],null,.3+.6*k);ebUp(EB.glow,m.x,0,m.z,.7*m.r,2.2*k*m.r,uv0,[.62,.35,1],.45*k)}
  // 區域技能、腳下法陣
  for(const q of EN.zones){const a=Math.min(1,q.t*4,(q.dur-q.t)*2.5),r=q.r*2.15;if(ENX.zd[q.k]&&ENX.zd[q.k](q,a,uv0)!==false)continue;if(ENX.zones[q.k])continue;if(q.k==='orb'){const s=2.6+Math.sin(q.t*14)*.25;ebUp(EB.glow,q.x,-.3,q.z,s*1.5,s*1.5,uv0,[.4,.75,1],.9*a);const f=enCell(1,2);ebUp(EB.fx1,q.x,.0,q.z,s,s,f,null,a,0,q.t*5);continue}
    ebFlat(EB.fx2u,q.x,.055,q.z,r,r,Math.cos(q.t*.7),Math.sin(q.t*.7),EFX[q.k==='fire'?'co':'ci'][1],null,.6*a);if(q.k==='fire')for(let i=0;i<7;i++){const u=i*2.4,d=q.r*(.25+.6*((i*37%10)/10)),p=(q.t*2.2+i*.37)%1;ebUp(EB.fx1,q.x+Math.sin(u)*d,-.35,q.z+Math.cos(u)*d,1.6,1.5+p*.9,enCell(1,1),[1.5,.42,.08],a*(1-p)*.9)}
    if(q.sh)for(const s of q.sh)ebUp(EB.fx2,s.x,Math.max(0,(1-s.t/.3)*4.5),s.z,1.9,.9,EFX.bi[1],null,a,0,-Math.PI/2)}
  if(EN.ult==='avatar'){const s=5.6*EN.area;ebFlat(EB.fx2u,P.x,.055,P.z,s,s,Math.cos(EN.t),Math.sin(EN.t),EFX.co[1],null,.75);ebUp(EB.fx1,P.x,-.4,P.z-.05,3.2,3+Math.sin(EN.t*9)*.3,enCell(1,1),[1.5,.45,.1],.38)}
  if(EN.fall)for(const f of EN.fall){const k=f.t/f.dur,s=f.r*2*(.6+.4*k);if(f.big)ebFlat(EB.fx2u,f.x,.05,f.z,s,s,1,0,EFX.co[1],null,.12+.3*k);else ebFlat(sh,f.x,.031,f.z,s*.7,s*.7,1,0,uv0,[.1,.02,0],k);const p=Math.max(0,(k-.25)/.75),y=(1-p)*13;if(p>0){const B=ENX.fireB(),k=B[2]>1;ebUp(B[0],f.x-(1-p)*4,y,f.z,f.big?9:k?4.4:3.6,f.big?(k?9:6):k?4.4:2.4,B[1],null,1,0,-1.25)}}
  // 怪物
  for(const e of EN.en)enMob(e,sh,lit,uv0);
  if(EN.gh&&EN.cv){for(const q of EN.gh)ebUp(EB.glow,q.x,.1,q.z,1.3,2.2,uv0,[.45,.7,1],(1-q.t/.28)*.4)}
  ebFlat(sh,P.x,.035,P.z,1.5,.8,1,0,uv0,[0,0,.03],1);ebFlat(EB.fx2u,P.x,.05,P.z,1.7,1.7,Math.cos(EN.t*.6),Math.sin(EN.t*.6),EFX[enSc().circ][1],enSc().ct||null,.55);
  if(EN.ward)ebUp(EB.glow,P.x,-.35,P.z+.1,3.1,3.2,uv0,[.35,.72,1],.5+.1*Math.sin(EN.t*5));
  if(EN.S.orbs){const n=1+EN.S.orbs,R=2.15*Math.sqrt(EN.area);for(let i=0;i<n;i++){const a=EN.spinA+i/n*TAU,x=P.x+Math.sin(a)*R,z=P.z+Math.cos(a)*R;const B=ENX.fireB();ebFlat(B[0],x,.8,z,2.1*B[2],2.1*B[2],Math.cos(a),-Math.sin(a),B[1],null,1);ebFlat(sh,x,.03,z,.8,.5,1,0,uv0,[0,0,0],.7)}}
  ENX.draw(sh,lit,uv0);
  for(const q of EN.bolts){const a=Math.min(1,q.life*8);if(q.it!=null){ENX.item(q,a,sh,uv0);continue}if(ENX.bolt(q,a,uv0))continue;ebFlat(EB.fx2,q.x-q.dx*q.sz*.22,.8,q.z-q.dz*q.sz*.22,q.sz,q.sz*.92,q.dx,q.dz,EFX[q.k][1],q.c||null,a)}
  for(const q of EN.eb){if(stxBolt(q,sh,uv0))continue;ebFlat(sh,q.x,.04,q.z,.9,.9,1,0,uv0,[.25,0,0],1);ebFlat(EB.fx2,q.x-q.dx*q.sz*.2,.75,q.z-q.dz*q.sz*.2,q.sz,q.sz,q.dx,q.dz,EFX.bb[1],null,1)}
  for(const d of EN.drops){if(d.k==='soul')continue;if(d.k==='xp'){const k=d.v>=9?1.5:d.v>=4?1.2:.9,s=.85*k,b=.12+Math.sin(d.t*4+d.x)*.08,f=W.f.wisp;ebUp(pr,d.x,b,d.z,s*f[2]/f[3],s,pUV('wisp'),d.v>=9?[1.25,1.1,.5]:null,1);continue}
    const k=d.k==='chest'?'chest':'heart',f=W.f[k],hh=k==='chest'?1.7:.9,p=k==='chest'?1+Math.sin(d.t*5)*.03:1;ebFlat(sh,d.x,.03,d.z,hh*1.2,hh*.6,1,0,uv0,[0,0,0],1);if(k==='chest'){ebUp(EB.glow,d.x,-.2,d.z-.1,3.2,3.4,uv0,[1,.78,.3],.55);ebUp(EB.glow,d.x,0,d.z-.1,.9,8,uv0,[1,.8,.35],.45)}ebUp(pr,d.x,k==='heart'?.2+Math.sin(d.t*4)*.08:0,d.z,hh*f[2]/f[3]*p,hh*p,pUV(k),null,1)}
  for(const f of EN.fx){const A=ANIM[f.k];if(!A)continue;const k=f.t/f.dur,c=Math.min(3,Math.floor(k*4)),s=f.s*(.6+.5*(1-Math.pow(1-k,3)));ebUp(EB[A[0]],f.x,f.y-s/2,f.z+.2,s,s,enCell(c,A[1]),null,k<.6?1:(1-k)/.4,0)}
  ebFlush()}
function enMob(e,sh,lit,uv0){const M0=PT.meta['c_'+e.id],b=EB['c_'+e.id];if(!M0||!b||e.hide)return;const C=PT.cfg.chars[e.id]||{h:2.3},H=C.h*e.sc,u=H/M0.body,w=M0.w*u,hh=M0.h*u,n=M0.n,dead=e.st==='dead';let f=0,sx=1,sy=1,y=-(M0.pad||0)*u,rot=0,ox=0,fl=0,a=1;
  const run=e.run&&!(e.fz>0);if(e.fz>0)f=0;else if(e.atkT>0||e.st==='wind'||e.st==='act')f=n===6?(e.st==='go'?5:4):3;else if(run){const k=Math.floor(e.ft)%4;f=C.run==='a'?[1,0,1,0][k]:C.run==='b'?1:1+k%2;y+=Math.abs(Math.sin(e.ft*Math.PI/2))*(e.boss?.08:.12)}else sy=1+Math.sin(e.ft)*.02;
  if(C.float&&!dead)y+=.2+Math.sin(e.ft*.35+e.ph)*.12;if(e.st==='spawn'){const k=e.t/.32;sy=.2+.8*k;sx=1.25-.25*k;fl=(1-k)*.8}
  y+=e.y||0;const al=PT_AL['c_'+e.id];if(al)ox+=e.face*al[f]*w;if(dead){const k=Math.min(1,e.t/.55);if(e.boss){rot=-e.face*k*1.2;sy=1-k*.5}else{rot=(e.spin||0)*e.t;y+=.1;sy=sx=1-k*k*.75}fl=k<.25?1-k*2:.35*k}else if(e.hitT>0){const k=e.hitT/.16;fl=e.wf>EN.t?0:k>.5?.55:k*.5;if(k<.12)e.wf=EN.t+.3;sx=1+k*(e.boss?.05:.2);sy=1-k*(e.boss?.04:.17)}else if(e.tick>0)fl=.3*e.tick/.14;if(e.st==='wind'){ox=Math.sin(e.t*50)*.05;fl=Math.max(fl,.12)}
  let c=lit;if(e.fz>0)c=[.45,.85,1.35];else if(e.burnT>0)c=[lit[0]*1.18,lit[1]*.86,lit[2]*.72];else if(e.slowT>0)c=[lit[0]*.74,lit[1]*.95,lit[2]*1.2];else if(e.id==='goblin')c=[1.25,1.1,.7];
  const q=.5/(M0.w*n);let ua=f/n+q,ub=(f+1)/n-q;if(e.face<0)[ua,ub]=[ub,ua];ebFlat(sh,e.x,.03,e.z,e.r*3.1,e.r*1.7,1,0,uv0,e.elite?[.35,.2,0]:[0,0,.03],dead?.4:1);ebUp(b,e.x+ox,y,e.z,w*sx,hh*sy,[ua,0,ub,1],c,a,fl,rot);if(e.boss&&!dead&&typeof glEnBoss==='function')glEnBoss(e,e.x+ox,y,w*sx,hh*sy,[ua,0,ub,1],rot);
  if(e.elite&&!dead){ebUp(EB.glow,e.x,0,e.z-.08,H*1.2,H*1.25,uv0,[1,.68,.2],.42)}if(e.id==='goblin'&&!dead)ebUp(EB.glow,e.x,-.2,e.z-.08,3,3.2,uv0,[1,.8,.3],.5);
  if(!stxMob(e,H)&&e.fz>0){ebUp(EB.fx1,e.x,-.3,e.z+.12,H*1.05,H*.95,enCell(1,2),null,.5)}
  if((e.elite||e.id==='goblin')&&!dead&&e.st!=='spawn'){const k=Math.max(0,e.hp/e.max),bw=1.7;ebUp(EB.shadow,e.x,H+.25,e.z,bw+.7,.5,[.3,.3,.7,.7],[0,0,0],1);const x0=e.x-bw/2;ebUp(EB.glow,x0+bw*k/2,H+.38,e.z+.05,bw*k,.22,[.45,.45,.55,.55],[1,.66,.2],1)}}

/* ================= 鏡頭 ================= */
var EC=[12,.86];   // 視野角度、俯角
let enCamD=0,enCW=0,enCH=0;
function enCam(){if(enCW!==VW||enCH!==VH){enCW=VW;enCH=VH;camera.clearViewOffset();camera.aspect=VW/VH;camera.fov=EC[0];upK=.738/Math.cos(EC[1]);camera.updateProjectionMatrix();const port=VW<VH,half=port?6.9:12.5,ht=Math.tan(EC[0]/2*Math.PI/180),k=Math.tan(14*Math.PI/180)/ht;enCamD=Math.min((port?64:48)*k,half/(ht*camera.aspect));if(!port)enCamD=Math.max(34*k,enCamD)}
  const p=EC[1],s=shake>0?shake*.45:0,x=P.x+rnd(-s,s),z=P.z+rnd(-s,s)-(VW<VH?.6:0)+(EN.cz||0),cd=enCamD*(EN.zm||1);camT.set(P.x,0,P.z);camera.position.set(x,Math.sin(p)*cd,z+Math.cos(p)*cd);camera.lookAt(x,0,z);camera.updateMatrixWorld()}
const _enUpdCam=updCam;updCam=function(k){if(G.mode==='endless'&&EN)return enCam();enCW=0;_enUpdCam(k)};
const _enMotes=updMotes;updMotes=function(dt,t){if(G.mode==='endless'&&EN)for(const m of motes){m.cx=P.x;m.cz=P.z-4;if(m.x-P.x>m.rx)m.x-=m.rx*2;else if(m.x-P.x<-m.rx)m.x+=m.rx*2;if(m.z-m.cz>m.rz)m.z-=m.rz*2;else if(m.z-m.cz<-m.rz)m.z+=m.rz*2;m.x-=dt*1.1}_enMotes(dt,t)};

/* ================= 介面 ================= */
function enHud(){ENX.start();const o=$('enHud');if(o)o.remove();const c=$('enCh');if(c)c.remove();
  document.body.append(h('section',{id:'enHud'},h('div',{id:'enVig'}),
    h('div',{id:'enTop'},h('div',{cls:'hudTop'},h('div',{cls:'stageTag'},h('small',{id:'enSub'}),h('b',{id:'enWv'})),h('div',{cls:'hudRight'},h('span',{cls:'enK'},svg('skull'),h('b',{id:'enKl'},'0')),h('button',{type:'button',cls:'iconBtn',id:'enPauseBtn','aria-label':'暫停',on:{click:enPause}},svg('pause')))),
      h('div',{cls:'hpWrap'},h('div',{cls:'hpbar'},h('i',{id:'enHp'}),h('span',{id:'enHpT'})),h('div',{cls:'xpWrap'},h('b',{id:'enLv'}),h('div',{cls:'xpbar2'},h('i',{id:'enXp'})))),
      h('div',{cls:'perkRow',id:'enRow'})),
    h('div',{id:'enBoss',hidden:true},h('i',{id:'enBF'}),h('b',{id:'enBN'}),h('div',{cls:'bb'},h('i',{id:'enBH'}))),
    h('div',{id:'enAr'}),
    h('button',{type:'button',id:'enDash','aria-label':'衝刺閃避',on:{pointerdown:e=>{e.preventDefault();e.stopPropagation();enDash()}}},svg('move'),h('i'),h('small',null,'衝刺')),
    h('div',{cls:'joyHint',id:'enHint'},document.body.classList.contains('desk')?'WASD 或按住滑鼠移動，會自動攻擊；空白鍵或右鍵衝刺':'拖曳移動，會自動攻擊；危險時按衝刺')));
  $('enPauseBtn').firstChild.remove();$('enPauseBtn').innerHTML='<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  document.body.append(h('section',{id:'enCh',cls:'ov',hidden:true}));enRow();enBossBar();setTimeout(()=>{const q=$('enHint');if(q)q.style.opacity=0},7000)}
function enRow(){const r=$('enRow');if(!r)return;const col=EN.sch?ED.schools[EN.sch].c:'#b9a8ff',pk=(id,l)=>{const s=ED.skills[id];return h('div',{cls:'pk',style:'--pc:'+(s.s?col:'#d8cfc0')},enIc(s.ic),l>1?h('em',null,l):null)};
  r.replaceChildren(...(EN.ult?[pk(EN.ult,1)]:[]),...Object.keys(EN.S).map(k=>pk(k,EN.S[k])),...Object.keys(EN.C).map(k=>pk(k,EN.C[k])))}
function enBossBar(){const b=$('enBoss');if(!b)return;const e=EN.boss;b.hidden=!e;if(e){$('enBN').textContent=D.ENEMIES[e.id].n;$('enBF').style.backgroundImage=`url(${ptUrl('f_'+(PT.cfg.bossFace[e.id]||e.id))})`}}
let enHT=0;
function enHudUpd(){enArrows();if(G.time<enHT)return;enHT=G.time+.08;const left=EN.bossW&&!EN.bossDone?'首領戰':Math.max(0,Math.ceil(ER.waveT-EN.wt))+' 秒';$('enSub').textContent=(EN.tr?'試煉 '+EN.tr+'　':'')+ED.classes[EN.cls].n+(EN.sch?'　'+ED.schools[EN.sch].n:'')+'　'+left;$('enWv').textContent='第 '+EN.wave+(EN.cont?'':' / '+ER.goal)+' 波';$('enKl').textContent=EN.kills;
  $('enHp').style.width=EN.hp/EN.max*100+'%';$('enHpT').textContent=Math.ceil(EN.hp)+' / '+EN.max;$('enXp').style.width=Math.min(100,EN.xp/EN.need*100)+'%';$('enLv').textContent='Lv '+EN.lvl;if(EN.boss)$('enBH').style.width=Math.max(0,EN.boss.hp/EN.boss.max*100)+'%';
  const d=$('enDash'),k=EN.dash/EN.dcd;d.classList.toggle('ready',k<=0);d.children[1].style.setProperty('--k',k);d.children[1].textContent=k>0?Math.ceil(EN.dash):''}
/* 畫面外的寶箱、哥布林、首領：邊緣箭頭 */
function enArrows(){const box=$('enAr'),L=[];for(const d of EN.drops)if(d.k==='chest')L.push([d,'box','#ffd04a']);if(EN.gob)L.push([EN.gob,'crown','#ffe08a']);if(EN.boss)L.push([EN.boss,'skull','#ff6a4a']);if(EN.evt&&EN.evt.x!=null)L.push([EN.evt,'star','#ffe08a']);
  while(box.children.length<L.length)box.append(h('div',{cls:'ar'},h('i'),h('span'),h('em')));const top=($('enTop').offsetHeight||120)+(EN.boss?56:14),bot=VH-120,cx=VW/2,cy=(top+bot)/2;
  [...box.children].forEach((el,i)=>{const q=L[i];if(!q){el.style.display='none';return}const[o,ic,c]=q,p=proj(o.x,.8,o.z);let x,y;if(p&&p[0]>10&&p[0]<VW-10&&p[1]>top-10&&p[1]<VH-30){el.style.display='none';return}
    const s=proj(P.x,.8,P.z),a=p?Math.atan2(p[1]-s[1],p[0]-s[0]):Math.atan2(o.z-P.z,o.x-P.x),ca=Math.cos(a),sa=Math.sin(a),k=Math.min(ca?(cx-32)/Math.abs(ca):1e9,sa?((bot-top)/2)/Math.abs(sa):1e9);x=cx+ca*k;y=cy+sa*k;
    el.style.display='';el.style.transform=`translate(${x|0}px,${y|0}px)`;el.style.setProperty('--c',c);el.firstChild.style.transform=`rotate(${a}rad)`;if(el.dataset.i!==ic){el.dataset.i=ic;el.children[1].replaceChildren(svg(ic))}const m=Math.round(enD(o,P))+'';if(el.lastChild.textContent!==m)el.lastChild.textContent=m})}

/* ---------- 選擇：升級、派別、奧義、裝備 ---------- */
function enShow(sub,tt,cards,foot){G.paused=true;joyReset();banT=0;$('banner').classList.remove('on');const o=$('enCh');o.replaceChildren(h('div',{cls:'perkBox'},h('div',{cls:'perkHead'},h('small',null,sub),h('h2',null,tt)),h('div',{cls:'perkCards'},...cards),foot?h('div',{cls:'enFoot'},...foot):null));o.hidden=false}
function enHide(){$('enCh').hidden=true;G.paused=false;EN.inv=Math.max(EN.inv,.6);enStats();enRow()}
function enCard(ic,n,d,col,tag,fn,cls){return h('button',{type:'button',cls:'pc '+(cls||''),style:'--pc:'+col,on:{click:()=>{if(EN.ck&&performance.now()-EN.ck<420)return;fn()}}},h('div',{cls:'ic'},enIc(ic)),h('b',null,n),h('span',null,d),tag?h('em',null,tag):null)}
function enRoll(){const own=EN.S,nS=Object.keys(own).length,nC=Object.keys(EN.C).length,L=[];for(const id in ED.skills){const s=ED.skills[id];if(s.ult)continue;const l=(s.s?own:EN.C)[id]||0;if(l>=s.max)continue;if(s.s){if(s.s!==EN.sch)continue;if(!l&&nS>=ER.slots)continue;L.push([id,l?2.4:2.9])}else{if(!l&&nC>=ER.slots)continue;L.push([id,l?1.15:1])}}
  const o=[];while(o.length<3&&L.length){const id=wpick(L);o.push(id);L.splice(L.findIndex(x=>x[0]===id),1)}return o}
function enTake(id){const s=ED.skills[id],B=s.s?EN.S:EN.C;B[id]=(B[id]||0)+1;if(id==='c_hp')EN.hp+=EN.max*.25;tel('en_pick',{ch:'en',room:EN.wave,p:id,l:B[id]});sfx('pick')}
function enNext(){const q=EN.queue.shift();EN.ck=performance.now();if(q==='school')return enPickSch();if(q==='ult')return enPickUlt();if(q&&q.k==='gear')return enPickGear(q.r);
  const L=enRoll();if(!L.length){EN.hp=Math.min(EN.max,EN.hp+EN.max*.15);return}const S=EN.S,C=EN.C;
  enShow(q==='gift'?ED.schools[EN.sch].n+'派':'升到 '+EN.lvl+' 級',q==='gift'?'第一個技能':'選一個',L.map(id=>{const s=ED.skills[id],l=(s.s?S:C)[id]||0;return enCard(s.ic,s.n,s.d(l+1),s.s?ED.schools[s.s].c:'#d8cfc0',l?`Lv ${l} → ${l+1}`:s.s?'新技能':'被動',()=>{enTake(id);enHide()},s.s&&!l?'r-e':'')}),
    EN.reroll>0?[h('button',{type:'button',cls:'btn ghost',on:{click:()=>{EN.reroll--;EN.queue.unshift(q);enNext()}}},`重抽（剩 ${EN.reroll} 次）`)]:null)}
function enPickSch(){const C=ED.classes[EN.cls];enShow('第 '+EN.wave+' 波','選擇派別',C.schools.map(k=>{const s=ED.schools[k];return enCard(s.ic,s.n+'派',s.d,s.c,'鎖定整局',()=>{EN.sch=k;EN.S[s.basic]=1;tel('en_school',{ch:'en',room:EN.wave,p:k});enHide();enHero();sfx('lvl');burst({circ:[[P.x,P.z,3]],pal:s.pal,st:s.st,h:4});EN.queue.unshift('gift')},'big')}),[h('p',{cls:'enNote'},'選了就不能換，之後只會出現這一派的技能')])}
function enPickUlt(){const s=ED.schools[EN.sch];enShow('第 '+EN.wave+' 波','領悟奧義',s.ult.map(k=>{const u=ED.skills[k];return enCard(u.ic,u.n.replace('奧義 · ',''),u.d(),s.c,'奧義',()=>{EN.ult=k;tel('en_ult',{ch:'en',room:EN.wave,p:k});enHide();enStats();sfx('lvl');burst({circ:[[P.x,P.z,3.6],[P.x,P.z,2,.05]],pal:s.pal,st:s.st,h:5})},'r-l')}),[h('p',{cls:'enNote'},'兩個只能選一個')])}
/* 局內裝備：開箱給三件，選一件直接換上 */
function enItem(minR){const w=EN.wave,sl=pick(Object.keys(ED.gear)),base=ri(0,D.GEAR[sl].length-1);let r=0,x=Math.random()+w*.026+minR*.12;r=x>1.28?5:x>1.08?4:x>.88?3:x>.64?2:x>.32?1:0;r=Math.max(r,Math.min(4,minR));const fx=[],pool=Object.keys(ED.fx),n=r>=5?2:r>=3?1:0;while(fx.length<n){const f=pick(pool);if(!fx.includes(f))fx.push(f)}return{slot:sl,base,r,fx,n:D.GEAR[sl][base].n}}
const enVal=(it)=>{const g=ED.gear[it.slot],v=enGV(it);return g.k==='hp'?`+${v} 生命`:g.k==='cd'?`冷卻 -${Math.round(v*100)}%`:`${g.n} +${Math.round(v*100)}%`};
const enGain=it=>{const c=EN.gear[it.slot];return(c?it.r-c.r+((it.lv||0)-(c.lv||0))*.15:it.r+1.5)+it.fx.length*.4};
const SL_N={weapon:'武器',head:'頭飾',armor:'護甲',ring:'戒指',neck:'項鍊'};
/* 選裝卡：左上大標寫結論，下面是「現在 → 換上後」，會失去的特效標紅 */
function enGearCard(it){const cur=EN.gear[it.slot],R=D.RARITY[it.r],g=ED.gear[it.slot],f=x=>g.k==='hp'?'+'+x:(g.k==='cd'?'-':'+')+Math.round(x*100)+'%',a=cur?enGV(cur):0,b=enGV(it),up=b>a,add=it.fx.filter(q=>!cur||!cur.fx.includes(q)),lose=cur?cur.fx.filter(q=>!it.fx.includes(q)):[];
  return h('button',{type:'button',cls:'pc gc '+(it.r>=5?'r-m':it.r>=4?'r-l':it.r>=3?'r-e':it.r>=2?'r-r':''),style:'--pc:'+R.col,on:{click:()=>{if(EN.ck&&performance.now()-EN.ck<420)return;EN.gear[it.slot]=it;tel('en_gear',{ch:'en',room:EN.wave,p:it.slot+it.r});enHide();enHero();sfx('lvl')}}},h('div',{cls:'ic'},svg(gearIc(it))),
    h('div',{cls:'gcT'},h('strong',{cls:!cur?'new':up?'up':'eq'},!cur?'新裝備':up?'▲ 變強':'換特效'),h('small',null,SL_N[it.slot]+'，',h('i',{style:'color:'+R.col},R.n),it.lv?' Lv '+it.lv:'')),h('b',null,it.n),
    h('div',{cls:'gcV'},g.n+' ',cur?h('s',null,f(a)):null,cur?' → ':null,h('em',{cls:up?'up':''},f(b))),...add.map(q=>h('div',{cls:'gcF up'},'＋ '+ED.fx[q].n)),...lose.map(q=>h('div',{cls:'gcF no'},'－ 失去：'+ED.fx[q].n)))}
function enPickGear(r){const L=[];let gd=0;while(L.length<3&&gd++<90){const it=enItem(r+(gd>45?2:0)),cur=EN.gear[it.slot];if(L.some(q=>q.slot===it.slot))continue;if(cur&&(it.r<cur.r||it.r===cur.r&&(it.r<3||it.fx.every(f=>cur.fx.includes(f)))))continue;L.push(it)}
  if(!L.length){EN.hp=Math.min(EN.max,EN.hp+EN.max*.4);toastEn('裝備已是最好的，改為回復 40% 生命');return}L.sort((a,b)=>enGain(b)-enGain(a))
  enShow('寶箱','選一件換上',L.map(enGearCard),
    [h('button',{type:'button',cls:'btn ghost',on:{click:()=>{EN.hp=Math.min(EN.max,EN.hp+EN.max*.2);enHide()}}},'都不要，回復 20% 生命')])}
function enPause(){if(!enOn()||EN.state!=='fight'||!$('enCh').hidden)return;EN.ck=0;const T0=Object.entries(EN.rec.dmg).sort((a,b)=>b[1]-a[1]).slice(0,5),sum=Object.values(EN.rec.dmg).reduce((a,b)=>a+b,0)||1,nm={basic:'普通攻擊',min:'僕從',psn:'中毒',burn:'燃燒',gear:'裝備特效',ward:'寒冰護盾',gob:'獵寶彈',erupt:'火山噴發'};
  enShow('暫停','第 '+EN.wave+' 波',[h('div',{cls:'sheet enP'},h('b',null,'傷害來源'),...(T0.length?T0.map(([k,v])=>h('div',{cls:'enBar'},h('span',null,(ED.skills[k]?ED.skills[k].n:nm[k]||k).replace('奧義 · ','')),h('i',{style:`--w:${v/sum*100}%`}),h('em',null,Math.round(v/sum*100)+'%'))):[h('small',null,'還沒有資料')]),
    ...Object.values(EN.gear).map(g=>h('div',{cls:'enG'},svg(gearIc(g)),h('span',{style:'color:'+D.RARITY[g.r].col},g.n),h('small',null,[enVal(g),...g.fx.map(f=>ED.fx[f].n)].join('；')))),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn pri',on:{click:enHide}},'繼續戰鬥')),h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{G.paused=true;$('enCh').hidden=true;enLeave();toast('已保存，下次從第 '+EN.wave+' 波開頭接著打')}}},'先休息，下次繼續')),
    h('p',{cls:'saveNote'},'每一波開始會自動保存，回來時從這一波的開頭接著打。'),h('button',{type:'button',cls:'wLink',on:{click:()=>{$('enCh').hidden=true;G.paused=false;enEnd(false)}}},'結束這一局'))])}
function enResult(win,cry,rec){const m=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),B=enBest();G.paused=true;
  const again=()=>{const c=EN.cls;enClean();enStart(c)};
  enShow(win?'通關':rgNow().lose,win?rgNow().won:'第 '+EN.wave+' 波',[h('div',{cls:'sheet enP'},h('div',{cls:'enSt'},...[['波數',EN.wave],['時間',m(EN.t)],['擊殺',EN.kills],['等級',EN.lvl]].map(([a,b])=>h('div',null,h('b',null,b),h('small',null,a)))),
    h('p',{cls:'enNote'},rec?`新紀錄！獲得魂晶 ×${cry}`:`最佳紀錄：第 ${B.wave} 波`),EN.gift?h('p',{cls:'enNote',style:'color:#ffe08a;font-weight:700'},'獲得專屬造型「'+EN.gift+'」，可在外觀頁的幻化換上'):null,
    win?h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{EN.state='fight';EN.cont=true;EN.bossDone=true;EN.wt=ER.waveT;enHide()}}},'繼續挑戰無盡')):null,
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn',on:{click:again}},'再來一局'),h('button',{type:'button',cls:'btn pri',on:{click:()=>{$('enCh').hidden=true;enLeave()}}},'返回營地')))])}

/* ---------- 入口 ---------- */
function enEntry(){const B=enBest(),sv=SAVE.enRun;const go=k=>{closeModal();enStart(k)};
  showModal(...[h('div',{cls:'resHead'},h('h2',null,'無盡雪原')),h('p',{cls:'enNote'},'沒有房間、沒有邊界。帳號等級和裝備都不算，人人從零開始；技能與裝備只在這一局有效。'),
    sv?h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{closeModal();const s=JSON.parse(JSON.stringify(sv));enStart(s.cls,s)}}},`接著打：第 ${sv.wave} 波，Lv ${sv.lvl}`)):null,
    sv?h('p',{cls:'enNote'},'或選一個職業，重新開始'):null,h('div',{cls:'enCls'},...Object.keys(ED.classes).map(k=>{const c=ED.classes[k];return h('button',{type:'button',disabled:!c.on,style:'--pc:'+c.c,on:{click:()=>go(k)}},svg({mage:'starlight',paladin:'s_aegis',necro:'s_sbolt',ranger:'s_hawkS'}[k]),h('b',null,c.n),h('small',null,c.on?c.schools.map(s=>ED.schools[s].n).join('／'):c.d+'，製作中'))})),
    h('p',{cls:'enNote'},B.runs?`最佳：第 ${B.wave} 波，擊殺 ${B.kills}`+(B.win?`，通關 ${B.win} 次`:''):'撐過第 '+ER.goal+' 波就算通關，之後可以繼續挑戰無盡'),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉'))].filter(Boolean))}
const _enStages=renderStages;
renderStages=function(){_enStages();if(!PT.on()||!SAVE.clear.c1)return;const m=document.querySelector('#tabStage .worldMap');if(!m)return;const B=enBest(),sv=SAVE.enRun;m.after(h('div',{cls:'idle enStrip'},svg('snow'),h('div',null,h('b',null,'無盡模式',h('i',null,'生存')),h('span',null,sv?`進行中：${ED.regions[sv.rg||'snow'].s}第 ${sv.wave} 波`:B.win?'雪原、火山、沙漠，選一個地區挑戰':B.runs?`最佳第 ${B.wave} 波，通關解鎖火山`:'沒有邊界的生存戰，從零開始')),h('button',{type:'button',cls:'btn gold sm',on:{click:enEntry}},sv?'繼續':'前往')))};
window.__en={get EN(){return EN},start:enStart,step:enStep,draw:enDraw,dash:enDash,take:enTake,next:enNext,hide:enHide,clean:enClean,add:enAdd,wave:enWave,chest:enChest,gob:enGoblin,bossAt:enBoss};
