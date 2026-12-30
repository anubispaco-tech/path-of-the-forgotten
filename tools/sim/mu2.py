ev("()=>{SAVE.bgm=true;SAVE.en={wave:20,win:1};SAVE.enL={wave:20,win:1}}")
pg.mouse.click(200,300);pg.wait_for_timeout(300)
def w(n):
    pg.wait_for_timeout(2600);print(n,ev("()=>[bgmWant(),BGM.k,BGM.use.join('+'),SFX.ctx&&SFX.ctx.state]"))
w('hub')
for c in('c1','c6','c10'):
    ev("c=>startRun(c,{diff:'normal'})",c);pg.wait_for_timeout(4000);w(c);print('  boss',ev("()=>{const e=enemies[0]||{};const o=e.boss;e.boss=1;const r=[bgmWant(),bgmWant()];e.boss=o;return r}"))
ev("()=>{clearRun();toHub()}");w('hub2')
ev("()=>{RG.sel='desert';enStart('mage')}");pg.wait_for_timeout(4000);w('desert');print('  boss',ev("()=>{EN.boss={};const a=bgmWant();EN.wave++;const b=bgmWant();EN.wave--;EN.boss=null;return[a,b]}"))
ev("()=>{enClean();dgStart()}");pg.wait_for_timeout(4000);w('dodge')
ev("()=>{enClean();tkGo('mage',{s:3,w:1,hp:0,dm:0,rev:0,em:0,t:0,k:0,fb:['warden','magmaking','pharaoh','tombking']},{sch:'fire',ult:'comet',lvl:20,S:{fbolt:5},C:{},gear:{},K:{}})}");pg.wait_for_timeout(4000);w('throne')
ev("()=>{enClean();toHub()}");w('hub3')
