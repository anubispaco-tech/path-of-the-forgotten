ev("()=>{for(let i=1;i<7;i++)SAVE.clear['c'+i]=2;SAVE.en={wave:20,win:1,runs:3,tr:2,kills:9};save();toHub()}");pg.wait_for_timeout(2500);ev("scTo(2,true)");pg.wait_for_timeout(300)
cd=pg.context.new_cdp_session(pg)
def sw(x,y,d,n=8,dt=16,w=1100):
    cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for k in range(1,n+1):cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+d*k/n,'y':y}]});pg.wait_for_timeout(dt)
    cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(w);return ev("[SC.i,+SC.x.toFixed(3),G.mode,$('modal').hidden]")
print('L',sw(330,400,-200));print('L short',sw(330,400,-90));print('flick',sw(300,400,-45,3,8));print('R',sw(90,400,150));print('tiny slow',sw(200,400,-25,5,60));print('on go btn',sw(300,690,-150));print('on side btn',sw(365,150,-150));print('vertical',sw(200,300,10))
sw(330,400,-120,6,12,60);print('catch',ev("[SC.x,SC.to]"),sw(330,400,-120))
ev("scTo(0,true)");print('edge',sw(90,400,250));ev("scTo(9,true)");print('edge',sw(300,400,-250))
ev("scTo(5,true)");pg.touchscreen if 0 else None
ev("document.querySelector('.scNext').click()");pg.wait_for_timeout(900);print('next',ev("SC.i"))
ev("()=>{window.__f=[];let l=performance.now();const t=()=>{const n=performance.now();__f.push(n-l);l=n;if(__f.length<60)requestAnimationFrame(t)};requestAnimationFrame(t);scTo(3)}");pg.wait_for_timeout(1800);print('anim ms/frame',ev("[__f.reduce((a,b)=>a+b,0)/__f.length,Math.max(...__f)]"),ev("SC.i"))
b=ev("()=>{const r=document.querySelector('.scS[data-id=c4] .scGo').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}");cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':b[0],'y':b[1]}]});cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(250);pg.screenshot(path='/tmp/go.png');pg.wait_for_timeout(9000);print('tap go',ev("[G.mode,RUN&&RUN.stage.id]"))
ev("()=>{RUN.ended=true;RUN.quit=true;toHub()}");pg.wait_for_timeout(2500);print('back',ev("[G.mode,SC.i,document.querySelector('.scX').className]"));pg.screenshot(path='/tmp/back.png')
