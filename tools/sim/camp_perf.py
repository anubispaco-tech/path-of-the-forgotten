g.wait_for_timeout(2500)
M="""async(mv)=>{const o=cpDraw;let js=0,n=0;cpDraw=function(){const t=performance.now();o();js+=performance.now()-t;n++};const I=[];let last=performance.now(),t0=last,k=0;keys.clear();await new Promise(r=>{(function f(){const t=performance.now();I.push(t-last);last=t;if(mv){keys.clear();keys.add(['a','s','d','w'][Math.floor((t-t0)/900)%4])}t-t0<6000?requestAnimationFrame(f):r()})()});keys.clear();cpDraw=o;I.sort((a,b)=>a-b);return{mv,fps:+(I.length/6).toFixed(1),p95:Math.round(I[Math.floor(I.length*.95)]),js:+(js/n).toFixed(1),d:CP.d,lv:typeof AQ!=='undefined'?AQ.lv:'-'}}"""
for i in range(3):print(ev(M,False),ev(M,True))
S('9')
