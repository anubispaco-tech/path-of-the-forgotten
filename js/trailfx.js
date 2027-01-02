/* 被遺忘者之路 · 冥影殘跡的畫面（v1.59.3）
 * 原本只有一塊很淡的光斑，深色石地上完全看不到。現在把主角當下的樣子拓下來，染成幽藍色留在原地，腳下有魂火光圈；咬到敵人時會亮一下
 * 只改畫面：範圍、時間、傷害都不變。貼圖重複使用，最多 7 個 */
'use strict';
const TFX={L:[],free:[]};
function trlSnap(){const R=P.c&&P.c.rig;if(!R||!R.on||!R.cv)return null;let q=TFX.free.pop();
  if(!q){const v=document.createElement('canvas');v.width=R.cv.width>>1;v.height=R.cv.height>>1;const t=new T.Texture(v);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;q={v,t,m:new T.Mesh(R.geo,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}))}}
  const x=q.v.getContext('2d'),w=q.v.width,h=q.v.height,g=x.createLinearGradient(0,h*.1,0,h);g.addColorStop(0,'#d6e8ff');g.addColorStop(.5,'#6f95ff');g.addColorStop(1,'#4a3fe0');
  // 亮藍色剪影往外偏一圈當描邊，中間疊回原圖的明暗，才看得出是主角
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='copy';x.drawImage(R.cv,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalCompositeOperation='source-over';for(const[a,b]of[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])x.drawImage(q.v,a,b);x.globalCompositeOperation='multiply';x.globalAlpha=.55;x.drawImage(R.cv,0,0,w,h);x.globalCompositeOperation='screen';x.globalAlpha=.5;x.drawImage(R.cv,0,0,w,h);x.globalCompositeOperation='source-atop';x.globalAlpha=.34;x.fillRect(0,0,w,h);x.globalAlpha=1;
  q.t.needsUpdate=true;q.m.geometry=R.geo;q.m.renderOrder=1.4;return q}
function trlOff(f){scene.remove(f.d);f.d.material.dispose();if(f.q){scene.remove(f.q.m);TFX.free.push(f.q)}}
{const f=puddle;puddle=function(x,z,r,col,dur,o){const p=f(x,z,r,col,dur,o);if(p.kind!=='trail'||!PT.on()||window.__noRender)return p;if(p.fl)p.fl.visible=false;if(TFX.L.length>6)trlOff(TFX.L.shift());
  const d=new T.Mesh(sxFlat(),sxShade(TFX_F,{uS:{value:Math.random()*40},uH:{value:0}}));d.position.set(x,.058,z);d.scale.set(r*2.3,1,r*2.3);d.renderOrder=-.9;scene.add(d);
  const e={p,d,q:trlSnap(),hit:0,ph:Math.random()*6};if(e.q){const s=P.c.m;s.updateWorldMatrix(true,false);s.matrixWorld.decompose(e.q.m.position,e.q.m.quaternion,e.q.m.scale);e.x=e.q.m.position.x;e.y=e.q.m.position.y;e.sx=e.q.m.scale.x;e.sy=e.q.m.scale.y;e.q.m.material.opacity=0;scene.add(e.q.m)}TFX.L.push(e);return p}}
/* 地上的魂火圈：外緣亮、裡面有流動的煙；底下先壓暗，淺色地板也看得到 */
const TFX_F=`precision highp float;varying vec2 vU;uniform float uT,uA,uS,uH;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vU*2.-1.;float a=atan(p.y,p.x),r=length(p)+(n2(vec2(a*2.4+uS,uT*1.4))-.5)*.16;if(r>1.)discard;float e=smoothstep(.98,.80,r),rim=smoothstep(.56,.84,r)*e,s=n2(p*3.4+vec2(uS,-uT*1.1))*.6+n2(p*7.+vec2(-uT,uS))*.4;
  vec3 c=mix(vec3(.05,.05,.22),vec3(.34,.46,1.),s*s*1.3);c=mix(c,vec3(.72,.86,1.),rim*(.55+.45*s));c+=uH*vec3(.5,.55,.5);gl_FragColor=vec4(c,clamp((.42*e+.5*rim)*uA+uH*e*.25,0.,1.));}`;
{const f=updPuddles;updPuddles=function(dt){const T0=TFX.L.map(e=>e.p.tick);f(dt);
  for(let i=TFX.L.length-1;i>=0;i--){const e=TFX.L[i],p=e.p;if(p.t>=p.dur||!puddles.includes(p)){trlOff(e);TFX.L.splice(i,1);continue}
    if(p.tick>T0[i]&&enemies.some(q=>!q.dead&&Math.hypot(q.x-p.x,q.z-p.z)<p.r+q.r)){e.hit=1;if(SAVE.fxl!=='lo')emit(p.x,.7,p.z,'#bcd0ff',5,2,.35,{up:1.2})}
    e.hit=Math.max(0,e.hit-dt*4);const a=Math.min(1,p.t*6,(p.dur-p.t)*2.2),u=e.d.material.uniforms;u.uT.value+=dt;u.uA.value=a;u.uH.value=e.hit;
    if(e.q){const m=e.q.m,k=p.t/p.dur,near=Math.min(1,Math.hypot(P.x-p.x,P.z-p.z)*1.1);m.material.opacity=a*(.86-.3*k+.2*e.hit)*near;m.position.x=e.x+Math.sin(G.time*3+e.ph)*.05;m.position.y=e.y+.14*k;const s=1+.14*e.hit;m.scale.x=e.sx*s;m.scale.y=e.sy*s}}}}
{const f=clearPuddles;clearPuddles=function(){for(const e of TFX.L)trlOff(e);TFX.L.length=0;f()}}
