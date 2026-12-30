# 遊戲現在的主角：8 格表＋遊戲內的走路起伏
ev("()=>{SAVE.showGear=true}");pg.wait_for_timeout(500)
d=ev("""async()=>{await Promise.all([ptLoad('doll_0'),ptLoad('doll_parts')]);const C=PT.meta.c_hero_doll,c=document.createElement('canvas');c.width=C.w*C.n;c.height=C.h;await new Promise(r=>setTimeout(r,1500));dollDraw(c,{robe:'0_1',head:'hat1',weap:'staff1',back:'back1_2',wg:'',ag:''},[0,1,2,3,4,5,6,7]);return c.toDataURL()}""")
import base64;open('/home/claude/work/rig/cur.png','wb').write(base64.b64decode(d.split(',')[1]))
