import sys,subprocess
s=open('/home/claude/work/dk.py').read()
s=s.replace("    print(E);","""    ev("()=>{closeModal();SAVE.en={wave:20,win:1,runs:3,tr:2,kills:9};SAVE.enL={wave:20,win:1,runs:3,tr:2,kills:9};SAVE.trk={n:1,win:0,far:1,best:22,last:22,t:0,c:{}}}")
    for nm,js in(('en','enEntry()'),('tk','tkEntry()'),('dg','dgEntry()'),('ar',"regionModal('ar')")):
        if len(only)>1 and nm not in only:continue
        ev(js);pg.wait_for_timeout(1300);pg.screenshot(path=f'dk_{tag}_{nm}.png');q=ev("()=>{const b=$('modalBox'),r=b.getBoundingClientRect(),w=document.querySelector('.scn>.scW').getBoundingClientRect();return[b.scrollHeight-b.clientHeight,Math.round(r.left-w.left),Math.round(r.width-w.width),Math.round(r.top),Math.round(innerHeight-r.bottom)]}");print(nm,q);ev('closeModal()')
    if 'hud' in only:
        ev("__en.start('necro')");pg.wait_for_timeout(6000);ev("()=>{EN.hp*=.8}");pg.wait_for_timeout(400);pg.screenshot(path=f'dk_{tag}_hud.png')
    print(E);""",1)
exec(compile(s,'dkm','exec'))
