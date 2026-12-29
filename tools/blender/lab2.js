/* 只給對照用：Blender 場景與技能 */
window.__ld=u=>new Promise(r=>new T.TextureLoader().load('/__lab/'+u,t=>{t.encoding=PT.tex.fx1.encoding;r(t)}));
window.__bg=async(k)=>{const[tp,to]=await Promise.all([__ld('bg_'+k+'_p.png'),__ld('bg_'+k+'_o.png')]);
 const cam=new T.PerspectiveCamera(28,432/690,.5,220);cam.position.set(0,29.78595181716534,37.424743541532735);cam.quaternion.set(-.30505863644344355,0,0,.9523335698857133);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 for(const c of room.g.children)c.visible=false;const g=new T.Group();scene.add(g);
 const d=47.83,h=2*d*Math.tan(14*Math.PI/180),m=new T.Mesh(new T.PlaneGeometry(h*432/690,h),new T.MeshBasicMaterial({map:tp,depthTest:false,depthWrite:false,fog:false}));m.position.copy(cam.position).add(new T.Vector3(0,0,-d).applyQuaternion(cam.quaternion));m.quaternion.copy(cam.quaternion);m.renderOrder=-100;m.frustumCulled=false;g.add(m);
 const C={c:[[2.5,-3.55],[3.5,-.05],[-1,-3.05]],s:[[-3.6,-4.55],[3.6,-4.55],[-3.6,3.95],[3.6,3.95]]}[k];room.coll.length=0;for(const[x,z]of C)addColl(x,z-.05,.62);
 const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,new T.Matrix4().copy(cam.matrixWorld).invert()),mt=new T.ShaderMaterial({uniforms:{vp:{value:vp},t:{value:to}},vertexShader:'uniform mat4 vp;varying vec4 q;void main(){vec4 w=modelMatrix*vec4(position,1.);q=vp*w;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform sampler2D t;varying vec4 q;void main(){vec4 c=texture2D(t,q.xy/q.w*.5+.5);if(c.a<.6)discard;gl_FragColor=vec4(c.rgb,1.);}'});
 for(const[x,z]of C){const o=new T.Mesh(new T.PlaneGeometry(3.2,4.6),mt);o.position.set(x,1.3,z+.12);o.renderOrder=-50;g.add(o)}
 if(k==='c'){const G=[];for(const[x,y,z,s]of[[-2.35,2.9,-10,5],[2.35,2.9,-10,5]]){const s0=glow('#7dff8a',s,g,.3);s0.position.set(x,y,z);G.push([s0,s])}const _u=updWorld;updWorld=function(dt){_u(dt);G.forEach(([a,s],i)=>a.scale.setScalar(s*(1+.12*Math.sin(G_t()*13+i*4)+.08*Math.sin(G_t()*31+i))))};}
 return 1};
const G_t=()=>G.time;
window.__fx=async()=>{const J={m:[7.4,20,1.15,900],i:[9.4,20,.2,1.2],h:[6.2,22,1,1.3],v:[9.4,16,.55,1.2]},X=[];
 for(const k in J){const t=await __ld('f2_'+k+'.png'),[w,n]=J[k],cols=6,rows=Math.ceil(n/6);J[k].t=t;J[k].g=Array.from({length:n},(_,f)=>{const g=new T.PlaneGeometry(w,w),u=g.attributes.uv,a=f%cols/cols,b=a+1/cols,v1=1-Math.floor(f/cols)/rows,v0=v1-1/rows;u.setXY(0,a,v1);u.setXY(1,b,v1);u.setXY(2,a,v0);u.setXY(3,b,v0);return g})}
 const add=(k,x,z,d,s=1)=>{const j=J[k],m=new T.Mesh(j.g[0],new T.MeshBasicMaterial({map:j.t,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.scale.setScalar(s);m.position.set(x,j[2]*s,z);m.quaternion.copy(camera.quaternion);m.renderOrder=j[3];scene.add(m);X.push({m,j,t:0,d});return{m}};
 const _p=ptFx;ptFx=function(k,x,z,s,o){if(k==='co'&&casts.some(c=>c.id==='meteor'))return add('m',x,z,1.75);if(k==='fireX'&&casts.some(c=>c.id==='meteor'))return 1;if(k==='frost'&&s===8)return add('i',x,z,1.7);if(k==='ci')return 1;if(k==='pillar')return add('h',x,z-.1,2.2,1.5);if(k==='cg'&&s===7.5)return 1;return _p(k,x,z,s,o)};
 const _c=castMesh2;castMesh2=function(k,s){return k==='bf'?null:_c(k,s)};
 const _t=tele;tele=function(k,x,z,o,T_,f){if(o&&o.col==='#b080ff')add('v',x,z,T_*1.12,1.08);return _t(k,x,z,o,T_,f)};
 const _u=updPfx;updPfx=function(dt){_u(dt);for(let i=X.length-1;i>=0;i--){const x=X[i];x.t+=dt;const f=Math.floor(x.t/x.d*x.j[1]);if(f>=x.j[1]){scene.remove(x.m);x.m.material.dispose();X.splice(i,1)}else x.m.geometry=x.j.g[f]}};return 1};
window.__cast=id=>{const a=RUN.acts;RUN.acts=[{id,t:0}];castActive(0);RUN.acts=a};
