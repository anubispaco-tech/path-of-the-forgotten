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
updTels=function(dt){TF.clock+=dt;for(let i=tels.length-1;i>=0;i--){const t=tels[i];if(!t)continue;t.t+=dt;const U=t.G.m.material.uniforms,k=Math.min(1,t.t/t.dur);U.uK.value=k;U.uT.value=TF.clock;U.uA.value=Math.min(1,.35+t.t*6);
  if(t.t>=t.dur){tfOff(t);tels.splice(i,1);t.fn&&t.fn()}}};
clearTels=function(){for(const t of tels)tfOff(t);tels.length=0;TF.grp=null};

/* ================= 星座爆發（v1.9.4） =================
 * 整條連線同時亮起 → 豎起極光般的光幕 → 星點綻放 → 化成星塵往上飄。
 * 傷害在第一瞬間就判定完，亮的部分約半秒退掉，剩下的星塵不會被誤認成還有危險。 */
const SB={list:[],D:1.35};
const SB_TEX=canvasTex(128,128,x=>{x.translate(64,64);let g=x.createRadialGradient(0,0,0,0,0,30);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(190,220,255,.55)');g.addColorStop(1,'rgba(110,150,255,0)');x.fillStyle=g;x.fillRect(-64,-64,128,128);
  for(const[a,L,w]of[[0,62,5],[Math.PI/2,62,5],[Math.PI/4,30,3],[-Math.PI/4,30,3]]){x.save();x.rotate(a);g=x.createLinearGradient(-L,0,L,0);g.addColorStop(0,'rgba(150,185,255,0)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(150,185,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(-L,0);x.quadraticCurveTo(0,-w*.5,0,-w);x.quadraticCurveTo(0,-w*.5,L,0);x.quadraticCurveTo(0,w*.5,0,w);x.quadraticCurveTo(0,w*.5,-L,0);x.fill();x.restore()}});
const SB_NOISE=TF_HEAD.slice(TF_HEAD.indexOf('float hs('),TF_HEAD.indexOf('// d 到'));
/* 簾幕：aS=(沿線距離, 高度 0–1, 種子, 起始延遲)，aL=線段長度 */
const SB_CV='attribute vec4 aS;attribute float aL;varying vec4 vS;varying float vL;void main(){vS=aS;vL=aL;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const SB_CF=`precision highp float;varying vec4 vS;varying float vL;uniform float uT,uA;
${SB_NOISE}
void main(){float s=vS.x,h=vS.y,sd=vS.z,t=uT-vS.w;if(t<0.)discard;float end=smoothstep(0.,.5,s)*smoothstep(0.,.5,vL-s);
  float top=(1.-exp(-t*11.))*(.62+.38*ns(vec2(s*.55+sd,t*1.1))),fade=exp(-max(t-.2,0.)*5.4);
  // 極光：寬而柔的光柱加上細光絲
  float a1=ns(vec2(s*1.5+sd+t*.9,h*.35)),a2=ns(vec2(s*4.6+sd-t*.7,h*.5-t*.8)),ray=.34+.62*a1*a1*1.6+.42*a2*a2;
  float body=pow(clamp(1.-h/max(top,.01),0.,1.),1.05)*ray*fade*end*1.45,hot=exp(-h*16.)*fade*.4;
  // 往上飄的星塵：留得比光幕久
  vec2 g=vec2(s*1.7+sd,h*4.4-t*1.7+sd),c=floor(g),f=fract(g)-.5;float r=hs(c);vec2 o=(f-vec2(r-.5,hs(c+9.)-.5)*.5)*vec2(1.,1.05);
  float q=length(o),sp=max(smoothstep(.17,.0,q),smoothstep(.3,0.,abs(o.x)+abs(o.y)*9.)+smoothstep(.3,0.,abs(o.y)+abs(o.x)*9.));
  float dust=sp*step(.5,r)*(.55+.45*sin(t*14.+r*40.))*smoothstep(1.,.5,h)*smoothstep(1.2,.45,t)*smoothstep(.03,.2,t);
  vec3 col=mix(vec3(.88,.96,1.),mix(vec3(.16,.60,1.),vec3(.62,.24,1.),smoothstep(.16,.6,h)),smoothstep(.0,.12,h));
  gl_FragColor=vec4((col*(body+hot)+vec3(.86,.93,1.)*dust)*uA,1.);
  #include <encodings_fragment>
}`;
/* 地面：白熱核心往外散開，邊緣碎成光點 */
const SB_GF=`precision highp float;varying vec2 vP;uniform vec4 uS[${TF.N}];uniform float uN,uT,uA;
${SB_NOISE}
void main(){vec3 o=vec3(0.);for(int i=0;i<${TF.N};i++){if(float(i)>=uN)break;vec4 s=uS[i];vec2 e=s.zw-s.xy;float L=length(e);vec2 u=e/L,p=vP-s.xy;float al=clamp(dot(p,u),0.,L),d=length(p-u*al),t=uT-float(i)*.008;if(t<0.||d>2.4)continue;
    float w=.6+1.7*(1.-exp(-t*5.)),n=ns(vP*2.6+float(i)*3.)*.65+ns(vP*6.+t)*.35,hold=exp(-max(t-.1,0.)*4.2);
    float core=exp(-d*d*42.)*exp(-max(t-.1,0.)*6.5),glow=exp(-d*d*1.7)*hold,wave=smoothstep(.42,0.,abs(d-w))*exp(-t*4.5)*(.25+.9*n),fil=smoothstep(.05,.0,abs(d+(n-.5)*.5))*exp(-t*5.);
    o=max(o,vec3(.92,.97,1.)*core+vec3(.14,.40,1.)*glow*(.6+.6*n)+vec3(.50,.42,1.)*wave*.75+vec3(.55,.8,1.)*fil*.6);}
  gl_FragColor=vec4(o*uA,1.);
  #include <encodings_fragment>
}`;
function sbMat(v,f,u){const m=new T.ShaderMaterial({vertexShader:v,fragmentShader:f,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:Object.assign({uT:{value:0},uA:{value:1}},u)});
  // 濾色混色：淺色地板上也看得到，疊再多層都不會過曝
  return sbScreen(m)}
function sbScreen(m){m.blending=T.CustomBlending;m.blendEquation=T.AddEquation;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcColorFactor;return m}
/* L=[[起點,終點],…]、S=[星點,…] */
function starBurst(L,S){const lo=SAVE&&SAVE.fxl==='lo',H=lo?2.4:4,pos=[],aS=[],aL=[],ix=[],seg=Array.from({length:TF.N},()=>new T.Vector4(0,0,1,0));L=L.slice(0,TF.N);
  L.forEach(([p,q],i)=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1]),b=i*4,dl=i*.008,sd=i*7.3+1;seg[i].set(p[0],p[1],q[0],q[1]);
    pos.push(p[0],.04,p[1],q[0],.04,q[1],p[0],H,p[1],q[0],H,q[1]);aS.push(0,0,sd,dl,len,0,sd,dl,0,1,sd,dl,len,1,sd,dl);aL.push(len,len,len,len);ix.push(b,b+1,b+2,b+1,b+3,b+2)});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('aS',new T.Float32BufferAttribute(aS,4));geo.setAttribute('aL',new T.Float32BufferAttribute(aL,1));geo.setIndex(ix);
  const cm=new T.Mesh(geo,sbMat(SB_CV,SB_CF)),gm=new T.Mesh(TF_GEO,sbMat(TF_V,SB_GF,{uS:{value:seg},uN:{value:L.length}}));
  gm.position.set(0,.07,0);gm.scale.set(HX*2+5,1,HZ*2+5);gm.renderOrder=1.1;cm.renderOrder=1.2;cm.frustumCulled=gm.frustumCulled=false;scene.add(gm,cm);
  const st=S.map((s,i)=>{const m=sbScreen(new T.SpriteMaterial({map:SB_TEX,transparent:true,depthWrite:false}));m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb*=gl_FragColor.a;')};const sp=new T.Sprite(m);sp.position.set(s[0],.55,s[1]);sp.scale.setScalar(.01);sp.renderOrder=1.3;scene.add(sp);return{sp,d:i*.012}});
  SB.list.push({t:0,cm,gm,st,A:lo?.6:1});
  if(!lo)for(const s of S)emit(s[0],.5,s[1],'#bcd8ff',7,2.8,.9,{up:3,gr:2.5})}
function sbOff(b){scene.remove(b.cm,b.gm);b.cm.geometry.dispose();b.cm.material.dispose();b.gm.material.dispose();for(const s of b.st){scene.remove(s.sp);s.sp.material.dispose()}}
const _sbUpd=updTels;updTels=function(dt){for(let i=SB.list.length-1;i>=0;i--){const b=SB.list[i];b.t+=dt;if(b.t>SB.D){sbOff(b);SB.list.splice(i,1);continue}
    for(const m of[b.cm,b.gm]){m.material.uniforms.uT.value=b.t;m.material.uniforms.uA.value=b.A}
    for(const s of b.st){const t=b.t-s.d;if(t<0)continue;const g=1-Math.exp(-t*20),f=Math.exp(-Math.max(0,t-.16)*3.8);s.sp.scale.setScalar(Math.max(.01,(1.6+4.2*g)*(.3+.7*f)));s.sp.material.opacity=Math.min(1,f*1.15)*b.A;s.sp.material.rotation=t*.55;s.sp.position.y=.55+t*.7}}
  _sbUpd(dt)};
const _sbClr=clearTels;clearTels=function(){_sbClr();for(const b of SB.list)sbOff(b);SB.list.length=0};
/* 預先編譯 */
{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-40,0,.01,-40,0,0,-40,.01],3));g.setAttribute('aS',new T.Float32BufferAttribute(new Array(12).fill(0),4));g.setAttribute('aL',new T.Float32BufferAttribute([1,1,1],1));const a=new T.Mesh(g,sbMat(SB_CV,SB_CF)),b=new T.Mesh(TF_GEO,sbMat(TF_V,SB_GF,{uS:{value:tfSegs().uS.value},uN:{value:0}}));b.position.y=-40;b.scale.setScalar(.01);a.frustumCulled=b.frustumCulled=false;scene.add(a,b);TF.warm.push(a,b)}
