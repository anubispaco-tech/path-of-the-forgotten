/* 被遺忘者之路 · 秘法光束重畫（v1.43.1）
 * 起因：Yomi 覺得小怪「秘法」是很平面的紫色雷射
 * 地面法陣＋掃過的殘光（看得出往哪邊轉）＋離地的光束（白熱核心、兩股纏繞的能量）。傷害、範圍、轉速和以前相同 */
'use strict';
const AR_V='varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const AR_N=`precision highp float;varying vec2 vU;uniform float uT,uK,uC,uW,uL;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float ln(float d,float w){return smoothstep(w,0.,abs(d));}
`;
/* 地面：uC 蓄力 0~1、uK 強度、uW 轉向、uL 光束長度；光束朝 +y */
const AR_G=AR_N+`void main(){vec2 p=vU*uL*1.06;float r=length(p);if(r>uL*1.05)discard;float a=atan(p.x,p.y),on=step(1.,uC);
  vec3 V=vec3(.62,.24,1.),L=vec3(.93,.78,1.);vec3 c=vec3(0.);float al=0.;
  // 腳下法陣：雙環、六芒、符文刻度，蓄力時由內往外亮
  float R=1.15,t=uT*.9*uW;vec2 q=mat2(cos(t),-sin(t),sin(t),cos(t))*p;float s=0.;
  s+=ln(r-R,.045)+ln(r-R*.74,.03);float an=atan(q.y,q.x);float tk=step(.42,abs(fract(an/6.28318*18.)-.5)*1.)*smoothstep(.1,.06,abs(r-R*.87));s+=tk*.8;
  for(int i=0;i<2;i++){float k=an+float(i)*3.14159;float m=mod(k+3.14159,2.0944)-1.0472;s+=ln(r*cos(m)-R*.36,.03)*step(r,R*.75);}
  s=min(s,1.)*smoothstep(0.,.25,uC*1.3-r/R*.9);float disk=smoothstep(R,.0,r);
  c+=mix(V,L,.55)*s;al=max(al,s*.9);c+=V*disk*.5*uC;al=max(al,disk*.45*uC);
  // 殘光：光束後面拖一片扇形
  float d=-a*uW;d=d<0.?d+6.28318:d;float tr=on*exp(-d*3.4)*smoothstep(uL,uL*.8,r)*smoothstep(.5,1.4,r);float n=ns(vec2(r*2.6-uT*2.,d*5.));
  c+=V*tr*(.55+.8*n);al=max(al,tr*(.4+.5*n));
  // 蓄力：預告線與轉向箭頭
  if(on<.5){float g=ln(p.x,.05)*step(0.,p.y)*step(p.y,uL*uC)*step(.35,fract(p.y*1.6-uT*3.));c+=L*g;al=max(al,g*.95);
    float e=a*uW;for(int i=1;i<4;i++){float w=float(i)*.2+.06,h=abs(r-uL*.62);float v=ln(e-w+h*.16,.028)*step(h,.42)*smoothstep(float(i)*.22,float(i)*.22+.2,uC);c+=L*v;al=max(al,v*.95);}}
  // 光束落在地上的亮與焦痕
  float y=p.y,x=abs(p.x),b=on*step(0.,y)*smoothstep(uL,uL-.5,y);float sp=exp(-x*3.2)*b;c+=V*sp*1.1;al=max(al,sp*.62);float dk=smoothstep(.95,.5,x)*(1.-smoothstep(.5,.3,x))*b*.3;al=max(al,dk);
  gl_FragColor=vec4(c/max(al,.001)*step(.001,al),clamp(al,0.,.95)*uK);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(1.));
  #include <encodings_fragment>
}`;
/* 光束本體：vU.y −1→1 由根部到尾端 */
const AR_B=AR_N+`void main(){float y=(vU.y+1.)*.5*uL,x=vU.x*.75;float tp=smoothstep(0.,.55,y)*.45+.55,ed=smoothstep(uL,uL-.7,y);float fl=.86+.14*sin(uT*31.)+.1*sin(uT*17.+y*2.);
  float n=ns(vec2(y*2.4-uT*9.,x*4.))-.5,w=.41*tp*(ed*.5+.5)*fl;x+=n*.07;
  float body=smoothstep(w,w*.35,abs(x)),core=smoothstep(.1*tp*fl,.02,abs(x+n*.05)),halo=exp(-abs(x)*7.5);
  // 兩股能量纏繞：前面的亮、繞到後面的暗
  float ph=y*3.6-uT*11.,s1=sin(ph)*w*1.05,s2=-s1,z=cos(ph);float a1=smoothstep(.055,.012,abs(x-s1))*(.55+.45*z),a2=smoothstep(.055,.012,abs(x-s2))*(.55-.45*z);
  float st=smoothstep(.72,.9,ns(vec2(y*5.-uT*16.,x*11.+3.)))*body;
  vec3 c=mix(vec3(.4,.08,.86),vec3(.76,.38,1.),body*(1.-abs(x)/max(w,.01)*.7));c=mix(c,vec3(.98,.86,1.),clamp(a1+a2+st*.6,0.,1.));c=mix(c,vec3(1.),core);
  float rim=smoothstep(.05,0.,abs(abs(x)-w))*.5;c=mix(c,vec3(.17,.02,.36),rim*(1.-core));
  float a=max(max(body*.86,core),max(max(a1,a2)*.95,halo*.42));a*=smoothstep(0.,.18,y)*smoothstep(uL,uL-.35,y);
  gl_FragColor=vec4(c,clamp(a,0.,1.)*uK);
  #include <encodings_fragment>
}`;
const arMat=(f,w)=>new T.ShaderMaterial({vertexShader:AR_V,fragmentShader:f,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:Math.random()*9},uK:{value:0},uC:{value:0},uW:{value:w},uL:{value:BEAM_L}}});
const AR_P=new T.PlaneGeometry(1,1).rotateX(Math.PI/2);   // uv.y 朝 +z
/* 先編譯，第一次出現才不會頓 */
for(const f of[AR_G,AR_B]){const m=new T.Mesh(AR_P,arMat(f,1));m.position.y=-40;m.scale.setScalar(.01);m.frustumCulled=false;scene.add(m)}
clearBeams=function(){for(const b of beams){scene.remove(b.m);for(const m of b.ms)m.material.dispose()}beams.length=0};
afBeam=function(e){const g=new T.Group(),w=Math.random()<.5?1:-1,G=new T.Mesh(AR_P,arMat(AR_G,w)),B=new T.Mesh(AR_P,arMat(AR_B,w)),L=BEAM_L;g.position.set(e.x,0,e.z);G.scale.set(L*2.12,1,L*2.12);G.position.y=.07;G.renderOrder=1;B.scale.set(1.5,1,L);B.position.set(0,.42,L/2);B.renderOrder=3;B.visible=false;
  const o=glow('#c070ff',1.7,g,.9),t=glow('#d8a0ff',1.3,g,.9);o.position.y=.5;t.position.set(0,.45,L-.25);t.visible=false;g.add(G,B);scene.add(g);sfx('elite');
  beams.push({m:g,ms:[G,B],G,B,o,tp:t,x:e.x,z:e.z,t:0,dur:4.6,a:Math.atan2(P.x-e.x,P.z-e.z)+Math.PI*.75,w,dmg:e.dmg*.8,tick:0,src:e})};
updBeams=function(dt){for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.t+=dt;const on=b.t>.7,k=Math.min(1,(b.dur-b.t)*3);if(on)b.a+=b.w*.95*dt;b.m.rotation.y=b.a;
    if(on&&!b.on){b.on=1;b.B.visible=b.tp.visible=true;shake=Math.max(shake,.12);emit(b.x,.5,b.z,'#d8a0ff',10,3,.5)}
    for(const m of b.ms)m.material.uniforms.uT.value+=dt;const U=b.G.material.uniforms,V=b.B.material.uniforms;U.uC.value=Math.min(1,b.t/.7);U.uK.value=k*Math.min(1,b.t*8);const p=on?Math.min(1,(b.t-.7)/.12):0;V.uK.value=k*p;b.B.scale.x=1.5*(on?1+.9*Math.exp(-(b.t-.7)*9):1)*(.35+.65*k);
    const q=1+.14*Math.sin(b.t*23);b.o.scale.setScalar((on?1.9:.5+1.3*U.uC.value)*q);b.tp.scale.setScalar(1.35*q*k);
    if(on&&SAVE.fxl!=='lo'&&Math.random()<dt*26){const r=Math.random()<.4?BEAM_L-.2:rnd(.8,BEAM_L);emit(b.x+Math.sin(b.a)*r,.4,b.z+Math.cos(b.a)*r,Math.random()<.5?'#c070ff':'#f0d8ff',1,1.4,.45,{up:1.6})}
    if(b.t>=b.dur||!fighting()){scene.remove(b.m);for(const m of b.ms)m.material.dispose();beams.splice(i,1);continue}
    b.tick-=dt;if(on&&b.tick<=0){const dx=P.x-b.x,dz=P.z-b.z,s=Math.sin(b.a),c=Math.cos(b.a),al=dx*s+dz*c,pe=Math.abs(dx*c-dz*s);if(al>0&&al<BEAM_L&&pe<.5){b.tick=.55;hurtP(b.dmg,b.src)}}}};
