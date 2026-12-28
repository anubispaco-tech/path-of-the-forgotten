/* 被遺忘者之路 · 攻擊預警（v1.9.3）
 * 原本是純色長方形與圓片疊在一起。改成用著色器畫：圓角、發亮的邊、流動的能量，時間到之前會越來越亮。
 * 同一瞬間、同顏色的直線會合成一個形狀，交叉與轉角處不會重疊變深。
 * 只改畫面：位置、寬度、時間與傷害判定都和以前相同。 */
'use strict';
const TF={N:12,grp:null,clock:0,warm:[]};
const TF_V='varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}';
const TF_HEAD=`precision highp float;varying vec2 vP;uniform vec3 uC;uniform float uK,uT,uA;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
// d 到邊界的距離（內部為負）、f 已填滿的程度、w 前緣亮線、q 流動座標
vec4 look(float d,float f,float w,vec2 q){float n=ns(q*1.5)*.62+ns(q*3.6+7.)*.38,wisp=smoothstep(.42,.78,n),in_=smoothstep(.03,-.03,d),late=smoothstep(.72,1.,uK),pulse=.5+.5*sin(uT*(9.+late*16.));
  float rim=smoothstep(.075,.0,abs(d+.06)),inner=exp(min(d,0.)*3.2)*in_,halo=exp(-max(d,0.)*7.)*(1.-in_);
  float a=in_*(.15+.10*wisp+f*(.20+.2*wisp)+.3*inner+.42*w+late*.16*pulse)+rim*(.72+.2*pulse)+halo*.34;
  vec3 c=mix(uC*.82,mix(uC,vec3(1.),.62),clamp(rim*.62+w*.7+wisp*f*.3+late*.2*pulse,0.,1.));
  // 外圈壓一道暗邊，亮色地板上也看得清楚
  float sh=smoothstep(.2,.04,d)*(1.-in_)*(1.-rim)*.36;c=mix(c,vec3(.02,.01,.04),sh);a=max(a,sh);
  return vec4(c,clamp(a,0.,.94)*uA);}`;
const TF_LINE=TF_HEAD+`uniform vec4 uS[${TF.N}];uniform vec2 uW[${TF.N}];uniform float uN;
void main(){float d=1e3,f=0.,w=0.,co=0.;vec2 q=vP;for(int i=0;i<${TF.N};i++){if(float(i)>=uN)break;vec4 s=uS[i];float hw=uW[i].x,r=uW[i].y;vec2 e=s.zw-s.xy;float L=length(e);vec2 u=e/L,o=vP-s.xy;float al=dot(o,u),pp=dot(o,vec2(-u.y,u.x));
    float ex=r>=hw?hw:0.;vec2 b=abs(vec2(al-L*.5,pp))-vec2(L*.5+ex,hw)+r;float di=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
    if(di<d){d=di;q=vec2(al*.55-uT*1.7,pp*1.5);}
    if(di<.04){float h=uK*(L+.5);f=max(f,smoothstep(.25,-.25,al-h));w=max(w,smoothstep(.34,0.,abs(al-h))*step(uK,.97));
      // 星座連線：中間一道光絲與閃爍的星點
      if(r>=hw){float c=floor(al*1.6+.5),tw=.5+.5*sin(uT*7.+c*2.7),sd=length(vec2(al-c/1.6,pp-(hs(vec2(c,float(i)))-.5)*.7));co=max(co,smoothstep(.07,.0,abs(pp))*(.45+.3*sin(al*3.-uT*12.))+smoothstep(.13,.0,sd)*tw);}}}
  if(d>.6)discard;vec4 c=look(d,f,w,q);co=clamp(co,0.,1.);if(uN>0.&&uW[0].y>=uW[0].x){c.rgb=mix(c.rgb*vec3(.6,.8,1.08),vec3(.93,.97,1.),max(co,smoothstep(.07,0.,abs(d+.06))*.6));c.a=max(min(c.a*1.45,.86),co*.9*uA);}gl_FragColor=c;
  #include <encodings_fragment>
}`;
const TF_CIRC=TF_HEAD+`uniform vec3 uO;
void main(){vec2 o=vP-uO.xy;float l=length(o),R=uO.z,d=l-R;if(d>.6)discard;float g=atan(o.y,o.x),h=uK*R;
  float f=smoothstep(.12,-.12,l-h),w=smoothstep(.2,0.,abs(l-h))*step(uK,.97)*step(.05,uK);
  vec4 c=look(d,f,w,o*1.05-o/max(l,.05)*uT*.9);
  // 大一點的圈多一道緩慢旋轉的刻痕
  float m=floor(R*5.+4.),tk=smoothstep(.32,.24,abs(fract((g+uT*.35)/6.28318*m)-.5))*smoothstep(.045,.015,abs(l-R+.3))*step(1.2,R);
  c.rgb=mix(c.rgb,mix(uC,vec3(1.),.5),tk*.7);c.a=max(c.a,tk*.5*uA);gl_FragColor=c;
  #include <encodings_fragment>
}`;
const TF_GEO=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function tfMesh(frag,col,u){const m=new T.Mesh(TF_GEO,new T.ShaderMaterial({vertexShader:TF_V,fragmentShader:frag,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:Object.assign({uC:{value:new T.Color(col)},uK:{value:0},uT:{value:TF.clock},uA:{value:1}},u)}));
  m.renderOrder=1;m.frustumCulled=false;scene.add(m);return m}
const tfSegs=()=>({uS:{value:Array.from({length:TF.N},()=>new T.Vector4(0,0,1,0))},uW:{value:Array.from({length:TF.N},()=>new T.Vector2(.5,.3))},uN:{value:0}});
/* 先讓兩種著色器編譯好，第一次出現預警時才不會頓一下 */
for(const[f,u]of[[TF_LINE,tfSegs()],[TF_CIRC,{uO:{value:new T.Vector3()}}]]){const m=tfMesh(f,'#000',u);m.position.y=-40;m.scale.setScalar(.01);TF.warm.push(m)}

function tfLine(x,z,o,dur,col){let G=TF.grp;
  if(!G||!G.n||G.at!==TF.clock||G.col!==col||G.dur!==dur||G.i>=TF.N){G=TF.grp={m:tfMesh(TF_LINE,col,tfSegs()),n:0,i:0,at:TF.clock,col,dur,b:[1e9,1e9,-1e9,-1e9]}}
  const U=G.m.material.uniforms,x2=x+Math.sin(o.a)*o.len,z2=z+Math.cos(o.a)*o.len,hw=o.w/2,B=G.b,p=hw+.7;
  U.uS.value[G.i].set(x,z,x2,z2);U.uW.value[G.i].set(hw,o.cap?hw:Math.min(.32,hw*.6));G.i++;G.n++;U.uN.value=G.i;
  B[0]=Math.min(B[0],x-p,x2-p);B[1]=Math.min(B[1],z-p,z2-p);B[2]=Math.max(B[2],x+p,x2+p);B[3]=Math.max(B[3],z+p,z2+p);
  G.m.position.set((B[0]+B[2])/2,.06,(B[1]+B[3])/2);G.m.scale.set(B[2]-B[0],1,B[3]-B[1]);return G}
function tfOff(t){scene.remove(t.g);const G=t.G;if(--G.n>0)return;scene.remove(G.m);G.m.material.dispose();if(TF.grp===G)TF.grp=null}
tele=function(kind,x,z,o,dur,fn){const col=o.col||'#ff3a2a',g=new T.Group();g.position.set(x,.06,z);let G;
  if(kind==='circle'){G={m:tfMesh(TF_CIRC,col,{uO:{value:new T.Vector3(x,z,o.r)}}),n:1};G.m.position.set(x,.06,z);G.m.scale.set(o.r*2+1.4,1,o.r*2+1.4)}
  else{g.rotation.y=o.a+Math.PI;G=tfLine(x,z,o,dur,col)}
  const t={kind,g,G,o,dur,t:0,fn};tels.push(t);return t};
updTels=function(dt){TF.clock+=dt;for(let i=tels.length-1;i>=0;i--){const t=tels[i];t.t+=dt;const U=t.G.m.material.uniforms,k=Math.min(1,t.t/t.dur);U.uK.value=k;U.uT.value=TF.clock;U.uA.value=Math.min(1,.35+t.t*6);
  if(t.t>=t.dur){tfOff(t);tels.splice(i,1);t.fn&&t.fn()}}};
clearTels=function(){for(const t of tels)tfOff(t);tels.length=0;TF.grp=null};
