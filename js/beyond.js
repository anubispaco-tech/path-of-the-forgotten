/* 被遺忘者之路 · 牆外的世界（v1.10.0）
 * 起因：房間像一個浮在黑底上的盒子。現在側牆是高低不齊的殘牆，看得到外面；
 * 地板往外延續、漸漸沒入黑暗，遠處有隔間牆、柱子與微弱燈火，看起來像更大場所的一角。
 * 全部用現有的手繪牆面、地板與物件拼成，合併成少數幾個網格；不影響碰撞與玩法。 */
'use strict';
const BY={on:true,geo:[],star:null};
/* 收集四邊形：p 四個角 [x,y,z]，t 四個 uv，c 四個 [亮度, 透明度] */
function byQ(){return{p:[],t:[],c:[],i:[]}}
function byAdd(q,p,t,c,tint){const b=q.p.length/3,k=tint||[1,1,1];for(let n=0;n<4;n++){q.p.push(...p[n]);q.t.push(...t[n]);q.c.push(c[n][0]*k[0],c[n][0]*k[1],c[n][0]*k[2],c[n][1])}q.i.push(b,b+1,b+2,b+2,b+1,b+3)}
function byMesh(g,q,mat,ro){if(!q.i.length)return null;const G0=new T.BufferGeometry();G0.setAttribute('position',new T.Float32BufferAttribute(q.p,3));G0.setAttribute('uv',new T.Float32BufferAttribute(q.t,2));G0.setAttribute('color',new T.Float32BufferAttribute(q.c,4));G0.setIndex(q.i);const m=new T.Mesh(G0,mat);if(ro!=null)m.renderOrder=ro;m.frustumCulled=false;g.add(m);BY.geo.push(G0);return m}
const byMat=(k,tex,o)=>ptCache('by'+k,()=>new T.MeshBasicMaterial(Object.assign({map:tex,vertexColors:true,transparent:true,fog:false,side:T.DoubleSide},o)));
/* 平滑的一維雜訊 */
function byNoise(R){const v=Array.from({length:64},()=>R());return x=>{const i=Math.floor(x),f=x-i,s=f*f*(3-2*f);return v[i&63]*(1-s)+v[(i+1)&63]*s}}
function byStars(){if(BY.star)return BY.star;const t=canvasTex(1024,1024,x=>{x.fillStyle='#060a18';x.fillRect(0,0,1024,1024);const R=seeded(77);
    x.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const a=R()*TAU,d=R()*420,px=512+Math.cos(a)*d*1.1,pz=512+Math.sin(a)*d*.7+(px-512)*.35,r=90+R()*190,g=x.createRadialGradient(px,pz,0,px,pz,r),c=['60,90,200','110,60,190','40,130,190'][i%3];g.addColorStop(0,`rgba(${c},.2)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,1024,1024)}
    for(let i=0;i<900;i++){const s=R();x.fillStyle=`rgba(${s>.7?'190,215,255':'235,240,255'},${.25+R()*.7})`;const r=s>.985?3:s>.9?1.9:1.1;x.beginPath();x.arc(R()*1024,R()*1024,r,0,7);x.fill()}});
  t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(2.6,2.6);return BY.star=t}
function byBuild(key,seed){const g=room.g,th=D.THEMES[key],C=PT.cfg.themes[key]||PT.cfg.themes.crypt,R=seeded(seed*31+7),rr=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)],sky=key==='sky',out=th.kind==='outdoor'||key==='desert';
  for(const o of BY.geo)o.dispose();BY.geo.length=0;
  // 拿掉整片的側牆與北牆上方的倒影
  const drop=['sd'+key,'wu'+key,'fade'].map(k=>PT_MATS[k]).filter(Boolean);for(const m of [...g.children])if(drop.includes(m.material)||sky&&m.material===MB(th.fog))g.remove(m);
  const WM=PT.meta['wall_'+key],SM=PT.meta['side_'+key],ww=RW+2.6,wh=ww*WM.h/WM.w,sh=wh*.86,sl=RD+3;
  const wt=PT.tex['wall_'+key],st=PT.tex['side_'+key],ft=PT.tex['floor_'+key];

  /* 殘牆：上緣高低不齊，每側一到兩個缺口；加一點厚度 */
  const S=byQ(),n1=byNoise(R);
  for(const sx of[-1,1]){const gaps=[];for(let i=0,n=R()<.5?3:2;i<n;i++)gaps.push([rr(-HZ+3.5,HZ-4),rr(1.7,3),rr(.5,.62)]);
    const ph=rr(0,40),top=z=>{let k=.56+.34*n1(z*.42+ph);for(const[c,w,d]of gaps){const u=clamp(1-Math.abs(z-c)/w,0,1);k-=d*clamp(u*1.8,0,1)}return Math.max(.12,k+(n1(z*2.7+ph+9)-.5)*.13)};
    const X=sx*(HX+.45),X2=sx*(HX+.95),z0=1-sl/2,N=Math.round(sl/.42),dz=sl/N;let a=top(z0);
    for(let i=0;i<N;i++){const za=z0+i*dz,zb=za+dz,b=top(zb),ua=i/N,ub=(i+1)/N,l=.74;
      byAdd(S,[[X,a*sh,za],[X,b*sh,zb],[X,0,za],[X,0,zb]],[[ua,a],[ub,b],[ua,0],[ub,0]],[[l,1],[l,1],[l*.8,1],[l*.8,1]]);
      if(!sky&&!out||a<.7)byAdd(S,[[X,a*sh,za],[X,b*sh,zb],[X2,a*sh*.96,za],[X2,b*sh*.96,zb]],[[ua,a*.94],[ub,b*.94],[ua,a*.8],[ub,b*.8]],[[.62,1],[.62,1],[.36,1],[.36,1]]);a=b}
    // 缺口下的碎石
    for(const[c]of gaps)BY.rub=(BY.rub||[]).concat([[sx,c]])}
  byMesh(g,S,byMat('s'+key,st,{alphaTest:.3}));

  /* 外面的地板 */
  const pad=2.4,uv=(x,z)=>[(x+(RW+1)/2)/(RW+1),((RD+2)/2-(z-.5))/(RD+2)];
  if(!sky){const F=byQ(),n2=byNoise(R),n3=byNoise(R),al=(x,z)=>{const d=Math.hypot(Math.max(0,Math.abs(x)-HX),Math.max(0,-HZ-z,(z-HZ)*3.2));return z>HZ-1&&Math.abs(x)<HX+3?0:clamp(.95*Math.exp(-d/8.5)*(.62+.76*n2(x*.33+30)*n3(z*.33+30)*1.6),0,.86)};
    for(let x=-39;x<39;x+=pad)for(let z=-HZ-30;z<HZ+8;z+=pad){if(Math.abs(x+pad/2)<HX-pad&&z>-HZ+1&&z<HZ-pad)continue;const x2=x+pad,z2=z+pad;byAdd(F,[[x,-.03,z],[x2,-.03,z],[x,-.03,z2],[x2,-.03,z2]],[uv(x,z),uv(x2,z),uv(x,z2),uv(x2,z2)],[[1,al(x,z)],[1,al(x2,z)],[1,al(x,z2)],[1,al(x2,z2)]])}
    byMesh(g,F,byMat('f'+key,ft,{depthWrite:false}),-3)}
  else{const m=new T.Mesh(GEO.plane,ptCache('bystar',()=>new T.MeshBasicMaterial({map:byStars(),fog:false})));m.rotation.x=-Math.PI/2;m.position.set(0,-16,-14);m.scale.set(120,120,1);m.renderOrder=-4;g.add(m)}

  /* 牆面：北牆往兩側延伸、北邊更深處的房間、兩側的隔間 */
  const W=byQ(),n4=byNoise(R),oc=[],wall=(x0,x1,z,h,u0,u1,l0,l1,rag)=>{oc.push([Math.min(x0,x1),Math.max(x0,x1),z-.3,z+.4]);const N=Math.max(2,Math.round(Math.abs(x1-x0)/.6)),f=i=>rag?clamp(.86-rag*n4(i*.31+z*3+x0)-.1*n4(i*1.7+x0),.2,1):1;
      for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,xa=lerp(x0,x1,a),xb=lerp(x0,x1,b),ua=lerp(u0,u1,a),ub=lerp(u0,u1,b),la=lerp(l0,l1,a),lb=lerp(l0,l1,b),ta=f(i),tb=f(i+1);byAdd(W,[[xa,h*ta,z],[xb,h*tb,z],[xa,0,z],[xb,0,z]],[[ua,ta],[ub,tb],[ua,0],[ub,0]],[[la,1],[lb,1],[la*.75,1],[lb*.75,1]])}};
  const e=.34,ew=ww*e;
  for(const sx of[-1,1]){const u=sx<0?0:1,v=sx<0?e:1-e,x=sx*ww/2;
    wall(x,x+sx*ew,-HZ-.32,wh,u,v,.78,.5,sky?.6:.25);if(!sky){wall(x+sx*ew,x+sx*ew*2,-HZ-.32,wh,v,u,.5,.24,.4);wall(x+sx*ew*2,x+sx*ew*3,-HZ-.32,wh,u,v,.24,.05,.5)}}
  if(!sky){
    [[7.2,.46,rr(-3,3)],[14.5,.2,rr(-4,4)],[22,.09,0]].forEach(([d,l,ox],i)=>{const h=wh*(1.02+i*.05);for(const k of[-1,0,1]){const fl=k?-1:1,c=ox+k*ww,le=k?l*.45:l;wall(c-ww/2,c+ww/2,-HZ-d,h,fl>0?0:1,fl>0?1:0,k<0?le*.3:le,k>0?le*.3:le,i?.3:.16)}});
    for(const sx of[-1,1]){let z=-HZ+rr(2.5,5);while(z<HZ-1){const L=rr(6,10),x=sx*(HX+1.05),r=R()<.5;wall(x,x+sx*L*.55,z,wh*.92,sx<0?(r?.02:.98):(r?.98:.02),sx<0?(r?.3:.7):(r?.7:.3),.66,.34,.45);if(R()<.75)wall(x+sx*L*.8,x+sx*L*1.9,z,wh*.92,.05,.36,.28,.08,.5);z+=rr(6.5,10)}}}
  byMesh(g,W,byMat('w'+key,wt,{alphaTest:.3}));

  /* 外面的物件：合併成一個網格，越遠越暗；有火光的加一點微光 */
  const Q=byQ(),Mt=C.open?(key==='garden'?GD_M:key==='temple'?ZT_M:key==='rift'?RV_M:DK_M):PT.meta.props,lit=/brazier|candel|lantern|lamp|braz|glamp|zcand|zbraz|rbraz|rcoral|rring|rrub|tbraz|spore|icecry|starcl|teal|runeped|armil|saltar|pitcher|wtotem|bogcage|cage|spike/;let glows=0;
  const put=(k,x,y,z,s,l)=>{oc.push([x-.8,x+.8,z-.5,z+.5]);const f=Mt.f[k];if(!f)return;const h=((PT.cfg.props[k]||{}).h||2)*s,w=h*f[2]/f[3]/2*(R()<.5?-1:1),u0=f[0]/Mt.w,u1=(f[0]+f[2])/Mt.w,v1=1-f[1]/Mt.h,v0=1-(f[1]+f[3])/Mt.h;
    byAdd(Q,[[x-w,y+h,z],[x+w,y+h,z],[x-w,y,z],[x+w,y,z]],[[u0,v1],[u1,v1],[u0,v0],[u1,v0]],[[l,1],[l,1],[l*.7,1],[l*.7,1]]);
    if(lit.test(k)&&glows<9&&l>.12){glows++;const o=glow(th.torch,h*1.7,g,.12+l*.3);o.position.set(x,y+h*.7,z+.1)}};
  const all=C.deco.concat(C.ob,[C.boss]);
  if(sky){for(let i=0;i<30;i++){const sx=i%2?1:-1,far=R(),x=sx*(HX+1.8+far*15),z=rr(-HZ-3,HZ),y=-1.5-far*5*R();put(R()<.6?'frock':pk(['scol','sarch','starcl','smeteor']),x,y,z,rr(.7,1.5)*(1-far*.25),.95-far*.45)}
    for(let i=0;i<14;i++)put(R()<.65?'frock':'sarch',rr(-15,15),rr(-3,2.5),-HZ-rr(4,13),rr(.8,1.7),rr(.3,.6))}
  else{for(const[sx,c]of BY.rub||[])for(let i=0;i<2;i++)put(pk(['boulder','bones','skulls'].concat(C.deco)),sx*(HX+rr(1.1,1.7)),0,c+rr(-.9,.9),rr(.4,.6),.7);
    for(const sx of[-1,1])for(let z=-HZ+.5;z<HZ;z+=rr(1.5,2.6)){const far=R()*R(),x=sx*(HX+1.7+far*12);put(R()<.35?C.boss:pk(all),x,0,z,rr(.8,1.15),.64*Math.exp(-far*1.8))}
    for(let i=0;i<14;i++){const d=rr(5.6,13);put(R()<.4?C.boss:pk(all),rr(-13,13),0,-HZ-d,rr(.9,1.2),.52*Math.exp(-(d-5)*.12))}
    // 深處的火光
    for(let i=0;i<5;i++){const o=glow(th.torch,rr(2,4),g,rr(.1,.2));o.position.set(rr(-11,11),rr(1.4,2.6),-HZ-rr(6.4,14))}}
  if(key==='rift')rvPits(g,oc,rr);BY.rub=null;byMesh(g,Q,C.open?byMat(key==='garden'?'pgd':key==='temple'?'pzt':key==='rift'?'prv':'pdk',(key==='garden'?PT.tex.gdprops:key==='temple'?PT.tex.tmprops:key==='rift'?PT.tex.rvprops:PT.tex.dkprops)||PT.tex.props,{alphaTest:.35}):byMat('p',PT.tex.props,{alphaTest:.35}))}
const _byRoom=buildRoom;
buildRoom=function(key,seed,o){_byRoom(key,seed,o);if(BY.on&&PT.on()&&PT.tex['floor_'+key]&&PT.tex['wall_'+key]&&PT.tex['side_'+key])byBuild(key,seed)};
