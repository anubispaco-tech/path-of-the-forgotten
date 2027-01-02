exec(open('fl0.py').read().split('print(ev')[0])
ev("()=>{const a=genGear(40,'neck',null,{r:5});}")
def sw(x0,x1,n,sel=None):
    pg.mouse.move(x0,200);pg.mouse.down()
    for i in range(8):pg.mouse.move(x0+(x1-x0)*(i+1)/8,202);pg.wait_for_timeout(16)
    if n:pg.wait_for_timeout(250);pg.screenshot(path=f'/home/claude/work/q{n}.png')
    pg.mouse.up();pg.wait_for_timeout(900)
sw(250,170,2);pg.screenshot(path='/home/claude/work/q3.png');print(ev('()=>[TURN.p,hubChar.back]'));sw(170,300,0);print(ev('()=>[TURN.p,hubChar.back]'))
sw(300,200,0);ev("()=>{SAVE.mog=Object.assign(SAVE.mog||{},{neck:'backx_'+Object.keys(LW_T)[0]});rebuildHero();renderLook()}");pg.wait_for_timeout(1500);pg.screenshot(path='/home/claude/work/q4.png');ev("()=>switchTab('tabStage')");pg.wait_for_timeout(800);ev("()=>switchTab('tabGear')");pg.wait_for_timeout(500);print(ev('()=>[TURN.p,hubChar.back]'))
