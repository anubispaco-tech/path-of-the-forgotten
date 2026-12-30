exec(open('/home/claude/work/mu2.py').read())
ev("()=>{tkGo('mage',{s:3,w:4,hp:0,dm:0,rev:0,em:0,t:0,k:0,fb:['warden','magmaking','pharaoh','tombking']},{sch:'fire',ult:'comet',lvl:20,S:{fbolt:5},C:{},gear:{},K:{}})}");pg.wait_for_timeout(9000)
for k in(0,1,2):ev("k=>{EN.god=true;if(EN.boss)EN.boss.hp=EN.boss.max*[1,.6,.3][k]}",k);pg.wait_for_timeout(2500);print('rate',ev("()=>[BGM.k,EN.boss&&EN.boss.kp,bgmHeat(),BGM.cur&&+BGM.cur.s.playbackRate.value.toFixed(3)]"))
