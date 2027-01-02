/* 被遺忘者之路 · 首領彈幕、炸彈、毒池（v1.47.0）
 * 起因：首領的新星用通用小彈丸、哥布林炸彈是一顆黑球、毒池是一團綠光，看起來陽春（Yomi 同意先做這兩項）
 * 圖集 fxboss.webp（tools/build_bossfx.py）。只負責畫面，判定不變 */
'use strict';
const bfxOn=()=>PT.on()&&!!PT.tex.fxboss,BFXG={};let bfxM=null;
const bfxMat=own=>own||!bfxM?(m=>own?m:bfxM=m)(new T.MeshBasicMaterial({map:PT.tex.fxboss,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide})):bfxM;
function bfxGeo(id,x,y,w,h,mode){if(BFXG[id])return BFXG[id];const g=new T.PlaneGeometry(1,1);if(mode===1)g.rotateX(-Math.PI/2);else if(!mode)g.translate(0,.5,0);const u=g.attributes.uv,a=(x+2)/1024,b=(x+w-2)/1024,t=1-(y+2)/1536,d=1-(y+h-2)/1536;u.setXY(0,a,t);u.setXY(1,b,t);u.setXY(2,a,d);u.setXY(3,b,d);return BFXG[id]=g}
/* 直立爆發，共用小怪法術的播放器：row 0 爆炸、1 孢子、2 毒液 */
const bfxUp=(row,x,z,size,o)=>bfxOn()?spUp(9,x,z,size,Object.assign({cell:n=>bfxGeo('u'+row+n,n*256,576+row*256,256,256,0),mat:bfxMat(true),by:.16},o)):null;
let bfxBoom=(x,z,r)=>bfxUp(0,x,z,r*3.1,{dur:.6,fr:k=>k<.1?0:k<.42?1:k<.74?2:3});

/* ================= 首領彈丸 ================= */
/* 首領：[圖格, 長度, 飛行方式]。方式：spin 自轉、up 永遠直立，其他朝飛行方向 */
const BFX_K={warden:[0,2.25,'spin'],inquis:[1,2.3],mushking:[2,1.9],wyrm:[3,2],demonR:[4,2.2],demonB:[5,2.1],hydra:[6,2.4],goblinking:[7,1.9],pharaoh:[8,1.9],stardragon:[9,1.9],boneking:[10,1.9,'up'],drownqueen:[11,2.45],gardenq:[10,1.9,'up'],seraph:[1,2.3],sleepless:[9,1.9]};
const BFX_C={warden:['skull','#7dffa8'],inquis:['holy','#ffd86a'],mushking:['bone','#c8ff5a'],wyrm:['frost','#9fe0ff'],demonR:['skull','#ff7a3a'],demonB:['skull','#7ac8ff'],hydra:['bone','#d4ff4a'],goblinking:['horn','#ffb05a'],pharaoh:['holy','#ffd04a'],stardragon:['frost','#b8a8ff'],boneking:['skull','#9dffb0'],drownqueen:['frost','#6affea'],gardenq:['bone','#ffb86a'],seraph:['holy','#ffd86a'],sleepless:['skull','#c46aff']};
{const f=eshoot;eshoot=function(e,a,sp,col,dmg,big){const n=ebolts.length;f(e,a,sp,col,dmg,big);const K=e.boss&&BFX_K[e.key];if(!K||!bfxOn())return;for(let i=n;i<ebolts.length;i++){const b=ebolts[i],c=K[0],L=K[1]*(big?1:.85);b.m.children.forEach((q,j)=>{q.visible=!j;if(!j)q.scale.multiplyScalar(1.15)});   // 底下留一團柔光，深色地板也看得到
      const m=new T.Mesh(bfxGeo('b'+c,(c%4)*256,Math.floor(c/4)*192,256,192,1),bfxMat());m.scale.set(L,1,L*.75*(K[2]==='up'?1.3:1));if(K[2]!=='up')m.rotation.y=Math.atan2(-b.vz,b.vx);m.renderOrder=4;b.m.add(m);b.pm=m;if(K[2]==='spin')b.spin=m}}}
{const f=updEbolts;updEbolts=function(dt){f(dt);for(const b of ebolts)if(b.spin)b.spin.rotation.y-=dt*11}}
/* 放新星時腳下浮出該首領的法陣 */
{const f=aiBoss;aiBoss=function(e,dt,slow,dist,dx,dz,face){const s=e.state;f(e,dt,slow,dist,dx,dz,face);if(s!=='nova'&&e.state==='nova'&&spOn()&&!sxLo()){const c=BFX_C[e.key];if(c)spFlat(c[0],e.x,e.z,6.4,{at:e,tint:c[1],dur:1.5,w:1.3,s0:.2,grow:.3,stop:()=>e.state!=='nova'&&e.phInv})}}}

/* ================= 炸彈 ================= */
{const f=throwBomb;throwBomb=function(e,x,z,r,mult,dur){const n=bombs.length;f(e,x,z,r,mult,dur);const o=bombs[n];if(!o||!bfxOn())return;for(const c of o.m.children)c.visible=false;const i=e.boss?1:0,s=e.boss?1.9:1.35,m=new T.Mesh(bfxGeo('m'+i,i*256,1344,256,188,2),bfxMat());m.scale.set(s*1.36,s*upK,1);m.renderOrder=4;o.m.add(m);o.bm=m;o.sp=(x>o.x0?-1:1)*rnd(5,8)}}
{const f=updBombs;updBombs=function(dt){f(dt);for(const o of bombs)if(o.bm){o.m.rotation.x=0;o.bm.rotation.z+=o.sp*dt;if(Math.random()<.7)emit(o.m.position.x,o.m.position.y+.3,o.m.position.z,Math.random()<.5?'#ffd06a':'#8a8078',1,.5,.35)}}}

/* ================= 毒池 ================= */
/* 會動的毒液：不規則邊緣、流動紋路、冒泡。只換會傷害主角的（自己的毒沼維持淡光，才分得出敵我） */
const BFX_PF=`precision highp float;varying vec2 vU;uniform float uT,uA,uS;uniform vec3 uC;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(vU-.5)*2.5;float a=atan(p.y,p.x),r=length(p),R=.95+.2*(ns(vec2(cos(a),sin(a))*1.9+uS)-.5)*2.;R*=.4+.6*min(1.,uA*1.5);float d=r-R;if(d>.12)discard;
  float n=ns(p*2.6+uS+vec2(uT*.25,-uT*.2)),m=ns(p*4.2-uS+n*1.6-uT*.3);vec3 c=mix(uC*.16,uC*.5,m);c+=uC*.75*smoothstep(.62,.8,m)*.7;
  for(int i=0;i<7;i++){float f=float(i),q=uT*(.55+.13*f)+f*.37+uS,k=fract(q),g=floor(q);vec2 o=(vec2(hs(vec2(g+f*7.,3.1)),hs(vec2(g*1.7,f+5.3)))-.5)*1.35;float br=(.05+.1*hs(vec2(f,g)))*smoothstep(0.,.75,k),l=length(p-o),pop=step(.82,k);
    float ring=smoothstep(.03,.0,abs(l-br*(1.+pop*(k-.82)*5.)))*(1.-pop*(k-.82)*5.5);c+=uC*1.1*max(ring,0.);c+=vec3(.9,1.,.75)*smoothstep(.035,0.,length(p-o-vec2(-br*.35,br*.35)))*(1.-pop)*step(.04,br);}
  float ed=smoothstep(-.17,-.03,d);c=mix(c,uC*1.05+.08,ed*(.55+.45*ns(p*7.+uS)));float dk=smoothstep(.0,.12,d);
  gl_FragColor=vec4(mix(c,vec3(.03,.05,.01),smoothstep(-.02,.05,d)),(.9-.9*dk)*min(1.,uA*2.2));
  #include <encodings_fragment>
}`;
{const f=puddle;puddle=function(x,z,r,col,dur,o){const p=f(x,z,r,col,dur,o);if(PT.on()&&p.kind==='toxic'&&col!=='#ff6a2a'){if(p.fl)p.fl.visible=false;const m=new T.Mesh(sxFlat(),sxShade(BFX_PF,{uS:{value:Math.random()*40},uC:{value:new T.Color(col).lerp(new T.Color('#7aa81a'),.35)}}));m.position.set(x,.056+Math.random()*.008,z);m.scale.set(r*2.6,1,r*2.6);m.renderOrder=-1;scene.add(m);p.bx=m;BFX_P.add(p);if(!sxLo())bfxUp(2,x,z,r*2.1,{dur:.5})}return p}}
const BFX_P=new Set();
function bfxPud(dt){for(const p of BFX_P){const k=1-p.t/p.dur;if(k<=0||!puddles.includes(p)){scene.remove(p.bx);p.bx.material.dispose();BFX_P.delete(p);continue}const u=p.bx.material.uniforms;u.uT.value+=dt;u.uA.value=Math.min(1,p.t*5,k*p.dur*1.6)}}
{const f=updPuddles;updPuddles=function(dt){f(dt);if(BFX_P.size)bfxPud(dt)}}
{const f=clearPuddles;clearPuddles=function(){f();bfxPud(0)}}
const bfxSpore=(x,z,r)=>bfxUp(1,x,z,r*3,{dur:.75});
{const f=stageAssets;stageAssets=function(st){const L=f(st);if(PT.on())L.push('paint:fxboss');return L}}
