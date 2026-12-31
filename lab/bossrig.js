/* 首領拆件動作（樣品）：一張圖集、一次繪製；頂點由 CPU 依關節推動
 * brNew(名稱) → {geo, pose(S)}；S={t, mv 走路 0~1, ph 步伐, act:'swing'|'cast'|'', p 0~1, hit} */
'use strict';
const brC=(v,a,b)=>v<a?a:v>b?b:v,brS=(v,a,b)=>{v=brC((v-a)/(b-a),0,1);return v*v*(3-2*v)},brR=(P,x,y,a)=>{const c=Math.cos(a),s=Math.sin(a),dx=P[0]-x,dy=P[1]-y;P[0]=x+dx*c-dy*s;P[1]=y+dx*s+dy*c;return P};
const brE=p=>1-Math.pow(1-p,3),brB=(p,k=1.9)=>1+(k+1)*Math.pow(p-1,3)+k*Math.pow(p-1,2);
/* 每位首領：state() 算這一格的關節角度，v() 推動頂點 */
const BRIG={
warden:{cell:15,st(S){const t=S.t,b=Math.sin(t*2.2),w=S.ph,m=S.mv,q={};let up=0,ln=0,cr=0,ch=0;
    if(S.act==='swing'){if(S.p<.24){const k=brE(S.p/.24);up=k;ln=-.07*k;cr=5*Math.sin(S.p/.24*Math.PI)}else if(S.p>.78){const k=1-brB((S.p-.78)/.22,1.4);up=-.22*k;ln=.13*k;cr=7*k}}
    if(S.act==='cast'){if(S.p<.24){const k=brE(S.p/.24);up=.75*k;ln=-.05*k;ch=k}else if(S.p>.8){const k=1-brE((S.p-.8)/.2);up=.75*k;ch=k}}
    q.b=b;q.dy=-Math.abs(Math.cos(w))*7*m+cr;q.dx=Math.cos(w)*6*m;   // 重心移到踩地的那隻腳
    q.ln=ln+Math.sin(w)*.028*m+S.hit*-.1+Math.sin(t*1.1)*.007;q.hd=Math.sin(t*1.1+.8)*.026-q.ln*.7+Math.sin(w+.6)*.03*m-S.hit*.12-ch*.1;
    q.ar=up*1.18+b*.022+Math.sin(w)*.1*m+S.hit*.12;q.wr=-up*.78-b*.014-Math.sin(w-.5)*.07*m;q.sh=-b*.012-Math.sin(w+.4)*.055*m-up*.07-ch*.12;q.shy=b*1.3-ch*8;
    q.l1=(-.11-Math.sin(w)*.1)*m;q.l2=(.15+Math.sin(w)*.1)*m;q.u1=Math.max(0,Math.cos(w))*21*m;q.u2=Math.max(0,-Math.cos(w))*21*m;   // 抬起時往前、踩地時往後；兩腳往內收
    q.t=t;q.m=m;q.tr=ln*1.6;return q},
  tor(P,q){const k=brC((312-P[1])/170,0,1);P[1]-=q.b*2.6*k;P[0]+=(P[0]-165)*q.b*.008*brS(P[1],270,190);brR(P,165,312,q.ln*brS(P[1],330,250));P[0]+=q.dx*brS(P[1],330,280);P[1]+=q.dy;return P},
  v(l,P,q){const x=P[0],y=P[1];
    if(l==='legL'||l==='legR'){const L=l==='legL',px=L?126:216,a=L?q.l1:q.l2,u=L?q.u1:q.u2;P[1]-=u*brS(y,300,350);brR(P,px,296,a*brS(y,290,340));P[1]+=q.dy*brS(y,390,300);P[0]+=q.dx*brS(y,340,290);return P}
    if(l==='cape'){const k=brS(y,220,350);P[0]+=(Math.sin(q.t*1.7-y*.03)*7-6*q.m+Math.sin(q.t*4.1-y*.05)*4*q.m-q.tr*60)*k;P[1]+=Math.sin(q.t*1.7+1-y*.02)*2*k;return this.tor(P,q)}
    if(l==='tab'){const k=brS(y,275,375);P[0]+=(Math.sin(q.t*1.9-y*.025+x*.02)*4.5+Math.sin(q.t*5-y*.04)*4*q.m-q.tr*40)*k;return this.tor(P,q)}
    if(l==='head'){brR(P,170,166,q.hd);return this.tor(P,q)}
    if(l==='shield'){brR(P,250,190,q.sh);P[1]+=q.shy;return this.tor(P,q)}
    if(l==='axe')brR(P,67,243,q.wr);if(l==='axe'||l==='arm'){brR(P,112,198,q.ar);return this.tor(P,q)}
    return this.tor(P,q)}},
wyrm:{cell:11,st(S){const t=S.t,b=Math.sin(t*1.8),w=S.ph,m=S.mv,q={};let rs=0,jw=0,fl=0,cr=0;
    if(S.act==='swing'){if(S.p<.24){const k=brE(S.p/.24);rs=k;fl=k;jw=.35*k;cr=6*Math.sin(S.p/.24*Math.PI)}else if(S.p>.78){const k=1-brE((S.p-.78)/.22);rs=-.55*k;fl=.3*k;jw=.4*k;cr=6*k}}
    if(S.act==='cast'){if(S.p<.26){const k=brE(S.p/.26);rs=.85*k;jw=-.1*k;fl=.8*k}else if(S.p>.82){const k=1-brE((S.p-.82)/.18);rs=.3*k;jw=.8*k;fl=.5*k}}
    q.b=b;q.t=t;q.m=m;q.dy=-Math.abs(Math.sin(w))*5*m+cr;q.rk=Math.sin(w*2)*.012*m-rs*.1+S.hit*-.07;
    q.wg=(Math.sin(t*1.8-.7)*.085+Math.sin(w*1+.5)*.09*m)-fl*.3;q.wt=Math.sin(t*1.8-1.7)*.12+Math.sin(w-.6)*.12*m+fl*.2;
    q.hd=Math.sin(t*1.8-.5)*.028+Math.sin(w*1-.8)*.05*m-rs*.3-S.hit*.14;q.hx=-Math.sin(t*1.8-.5)*2-rs*9;q.jw=Math.max(-.02,.03+.045*Math.sin(t*1.8+.6)+jw*.3+S.hit*.2);
    q.l=[-Math.sin(w)*.24*m,Math.sin(w)*.24*m,Math.sin(w+.5)*.2*m];q.u=[Math.max(0,Math.cos(w)),Math.max(0,-Math.cos(w)),Math.max(0,-Math.cos(w+.5))].map(v=>v*16*m);return q},
  tor(P,q){const y=P[1],k=brS(y,330,230);P[1]-=q.b*2.8*k;P[0]+=(P[0]-250)*q.b*.007*k;brR(P,170,320,q.rk*brS(y,345,270));P[1]+=q.dy*brS(y,380,300);return P},
  v(l,P,q){const x=P[0],y=P[1];
    if(l==='wing'||l==='wingF'){const F=l==='wingF',px=F?286:228,py=F?196:204,d=Math.hypot(x-px,y-py),w=brS(d,20,F?90:120),tip=F?0:brS(d,95,215);brR(P,px,py,(F?-.8:1)*(-q.wg)*w);if(!F)brR(P,190,104,-q.wt*tip*1.1);return this.tor(P,q)}
    if(l==='head'||l==='jaw'){if(l==='jaw')brR(P,312,176,q.jw);const w=brS(Math.hypot(x-292,y-206),6,62);brR(P,292,206,q.hd*w);P[0]+=q.hx*w;return this.tor(P,q)}
    if(l==='tail'){const lo=brS(y,316,334),u=brC((152-x)/84,0,1)*.5,s=u*(1-lo)+(.5+.5*brC((x-66)/134,0,1))*lo,A=1+.7*q.m;P[1]+=Math.sin(q.t*1.6-s*3.2)*13*s*A*(.35+s*.65);P[0]+=Math.cos(q.t*1.6-s*3.2+.6)*9*s*s*A;if(s<.35)return this.tor(P,q);const a=P[0],b=P[1];this.tor(P,q);return P}
    const I=l==='leg'?0:l==='legFF'?1:l==='legB'?2:-1;if(I>=0){const px=[242,326,160][I],y0=[262,262,262][I],w=brS(y,y0,y0+80);brR(P,px,y0,q.l[I]*w);P[1]-=q.u[I]*brS(y,y0+20,y0+100);const k=brS(y,350,270),Q=[P[0],P[1]];this.tor(Q,q);P[0]+=(Q[0]-P[0])*k;P[1]+=(Q[1]-P[1])*k;return P}
    return this.tor(P,q)}}};
function brNew(T,name){const M=BR_M[name],B=BRIG[name],V=[],UV=[],ID=[],LY=[];for(const l of M.order){const[x,y,w,hh,X,Y]=M.p[l],nx=Math.max(1,Math.ceil(w/B.cell)),ny=Math.max(1,Math.ceil(hh/B.cell)),o=V.length/2;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=i/nx,b=j/ny;V.push(x+w*a,y+hh*b);UV.push((X+w*a)/M.aw,1-(Y+hh*b)/M.ah)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,c=a+nx+1;ID.push(a,c,a+1,a+1,c,c+1)}LY.push([l,o,V.length/2])}
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(V.length/2*3),3);pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(UV,2));geo.setIndex(ID);const P=[0,0];
  // 輸出座標：x 以圖中央為 0，y 以腳底為 0，單位是原圖像素
  return{geo,n:V.length/2,pose(S){const q=B.st(S),A=pos.array;for(const[l,a,b]of LY)for(let i=a;i<b;i++){P[0]=V[i*2];P[1]=V[i*2+1];B.v(l,P,q);A[i*3]=P[0]-M.w/2;A[i*3+1]=M.h-P[1]}pos.needsUpdate=true}}}
