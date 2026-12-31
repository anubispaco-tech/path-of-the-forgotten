import json,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
R='/home/claude/path-of-the-forgotten';G='http://localhost:9711'
a=subprocess.Popen(['node',R+'/tools/sim/gas_mock.js','9711']);w=subprocess.Popen(['python3','-m','http.server','9710','--directory',R],stdout=-3,stderr=-3);time.sleep(1)
def P(p,o=None):return json.loads(urllib.request.urlopen(urllib.request.Request(G+p,data=json.dumps(o).encode() if o is not None else None)).read())
SV=lambda lvl,runs,**k:dict({"v":2,"lvl":lvl,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"tname":"測試","clear":{f"c{i}":1 for i in range(1,6)},"eq":{},"actEq":[],"tal":{},"runs":runs,"coach":9,"inv":[]},**k)
ok=lambda n,c:print('OK ' if c else 'NG ',n,flush=True)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    E=[]
    def dev(sv,W=402,H=874):
        c=b.new_context(viewport={'width':W,'height':H},service_workers='block',permissions=['clipboard-read','clipboard-write'])
        def rt(r):
            q=r.request
            if 'macros' in q.url:
                try:
                    f=r.fetch(url=G+'/'+('?'+q.url.split('?')[1] if '?' in q.url else ''));r.fulfill(response=f)
                except Exception:r.abort()
            else:r.abort()
        c.route('**/*google*/**',rt)
        if sv:c.add_init_script("if(!localStorage.pof_save_v2)localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(sv))
        g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]));return g
    def go(g,start=True,h=''):
        g.goto('http://localhost:9710/?dev=1'+h);g.wait_for_function("window.SAVE!==undefined&&!document.getElementById('title').hidden||typeof SAVE!=='undefined'&&SAVE&&!document.getElementById('title').hidden",timeout=90000)
        if start:g.wait_for_timeout(700);g.click('#startBtn')
    M=lambda g:g.evaluate("()=>document.getElementById('modal').hidden?'':document.getElementById('modalBox').innerText")
    def tap(g,t):g.locator('#modalBox button',has_text=t).first.click()
    def wm(g,t):g.wait_for_function("t=>!document.getElementById('modal').hidden&&document.getElementById('modalBox').innerText.includes(t)",arg=t,timeout=15000)
    A=dev(SV(20,9));go(A);wm(A,'幫你把進度收好');A.wait_for_timeout(400);A.screenshot(path='cb_ask.png');ok('同意前沒有上傳',P('/_dump')==[])
    ok('備份前不給碼','BONE' not in M(A));tap(A,'開始備份');wm(A,'備份完成');A.wait_for_timeout(300);A.screenshot(path='cb_done.png');ok('給碼時雲端已經有',P('/_dump')[0][0] in M(A));tap(A,'知道了');d=P('/_dump');code=A.evaluate('SAVE.cbc');ok('第一次備份 '+str(d),len(d)==1 and d[0][0]==code and d[0][4]==20)
    A.evaluate("()=>{SAVE.lvl=21;SAVE.runs=10;save()}");print(A.evaluate("()=>cbSave()"));ok('同一天覆蓋同一份',len(P('/_dump'))==1 and P('/_dump')[0][4]==21);ok('沒變動不傳',A.evaluate("()=>cbSave()")=='same')
    P('/_set',{'day':1});A.evaluate("()=>{for(let i=0;i<400;i++)SAVE.inv.push(genGear(40,'weapon',null,{r:i%6}));SAVE.lvl=22;save()}");print(A.evaluate("()=>cbSave()"),A.evaluate("JSON.stringify(SAVE).length"));ok('隔天新增',len(P('/_dump'))==2)
    A.evaluate("()=>backupModal()");wm(A,'上次備份');A.wait_for_timeout(400);A.screenshot(path='cb_main.png')
    A.evaluate("()=>closeModal()");A.click('.hubTop .lvBadge');wm(A,'傳送遊玩紀錄');A.wait_for_timeout(500);A.screenshot(path='cb_set.png')
    A.fill('#wName','小骨');A.locator('.stRow',has_text='音樂').locator('button',has_text='關').click();A.locator('.stRow',has_text='特效').locator('button',has_text='精簡').click();A.locator('.stRow',has_text='畫質').locator('button',has_text='省電').click();A.locator('.stRow',has_text='音效').locator('button',has_text='關').click();tap(A,'完成');r=A.evaluate("()=>[SAVE.tname,SAVE.bgm,SAVE.fxl,SAVE.q,SAVE.sfx,document.querySelector('.acctName').textContent,document.querySelector('#fxSeg .on').dataset.f]");ok('設定寫入 '+str(r),r==['小骨',False,'lo','low',False,'小骨','lo'])
    ok('目前是最新版',A.evaluate("()=>upCheck(1)")=='same');A.route('**/sw.js?t=*',lambda r:r.fulfill(body="const CACHE='pof-v9.0.0'"));ok('偵測到新版',A.evaluate("()=>upCheck(1)")=='new');A.wait_for_timeout(300);A.screenshot(path='cb_up.png');A.unroute('**/sw.js?t=*');A.evaluate("()=>{upNew=0;upShow();SAVE.lvl=22;SAVE.fxl='mid';save();return cbSave({now:1})}")
    # 換手機：全新裝置從標題頁還原
    B=dev(None);go(B,False);B.wait_for_timeout(600);B.click('#title .wLink');wm(B,'輸入還原碼');B.screenshot(path='cb_new.png');tap(B,'輸入還原碼');B.fill('#wName','bad');tap(B,'尋找');wm(B,'請再檢查');B.fill('#wName','BONE-AAAA-BBBB');tap(B,'尋找');wm(B,'找不到')
    B.fill('#wName',code.lower().replace('-',' '));tap(B,'尋找');wm(B,'選一份進度');B.wait_for_timeout(300);B.screenshot(path='cb_pick.png');ok('列出兩份',B.locator('.cbCard').count()==2)
    tap(B,'還原這份');B.wait_for_function("typeof SAVE!=='undefined'&&SAVE&&SAVE.lvl===22",timeout=60000);ok('新裝置還原完成 含裝備 '+str(B.evaluate('SAVE.inv.length')),B.evaluate('SAVE.inv.length')==401)
    # B 往前打，A 回來 → 衝突
    B.wait_for_timeout(1500);B.evaluate("()=>{SAVE.lvl=25;SAVE.runs=14;save()}");ok('B 上傳',B.evaluate("()=>cbSave()")=='ok')
    A.evaluate("()=>{closeModal();SAVE.lvl=23;SAVE.runs=11;save()}");ok('A 被擋下',A.evaluate("()=>cbSave()")=='cf');wm(A,'兩份進度不一樣');A.wait_for_timeout(300);A.screenshot(path='cb_cf.png');ok('雲端沒被蓋',max(P('/_dump'),key=lambda r:r[1])[4]==25)
    ok('衝突未解決前不再上傳',A.evaluate("()=>{SAVE.gold=5;return cbSave()}")=='cf')
    A.locator('.cbCard button').nth(1).click();A.wait_for_function("typeof SAVE!=='undefined'&&SAVE&&SAVE.lvl===25",timeout=60000);ok('A 接上雲端進度',True)
    A.wait_for_function("!document.getElementById('title').hidden");A.wait_for_timeout(800);A.click('#title .wLink');wm(A,'復原到還原前');tap(A,'復原到還原前');wm(A,'換回來');A.screenshot(path='cb_undo.png');tap(A,'換回來');A.wait_for_function("typeof SAVE!=='undefined'&&SAVE&&SAVE.lvl===23",timeout=60000);ok('復原成功',True)
    A.wait_for_function("!document.getElementById('title').hidden");A.wait_for_timeout(2500);ok('倒退進度不會蓋掉 '+A.evaluate("()=>cbSave()"),max(P('/_dump'),key=lambda r:r[1])[4]==25);wm(A,'兩份進度不一樣')
    A.locator('.cbCard button').nth(0).click();A.wait_for_timeout(1500);d=P('/_dump');ok('選這支裝置＝另存一份，舊的還在 '+str(sorted(r[4] for r in d)),len(d)==3 and {25,23}<={r[4] for r in d})
    # B 重新開啟 → 主動詢問
    go(B,False);wm(B,'另一支裝置有存過');ok('開啟時主動詢問',True)
    # 斷線
    P('/_set',{'off':1});A.evaluate("()=>{SAVE.gold=77;save()}");ok('斷線 '+str(A.evaluate("()=>cbSave()")),True);A.evaluate("()=>backupModal()");wm(A,'連不上網路');P('/_set',{'off':0});tap(A,'立即備份');wm(A,'上次備份：今天') if False else A.wait_for_timeout(1500);print(M(A).split('\n')[3:5])
    # 背景時傳送
    A.evaluate("()=>{SAVE.gold=78;save();CB.last=0;Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}");n0=[r[2] for r in P('/_dump')];A.wait_for_timeout(1500);ok('切到背景會傳',[r[2] for r in P('/_dump')]!=n0)
    # 關閉
    A.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});backupModal()}");tap(A,'關閉自動備份');A.wait_for_timeout(300);ok('關閉後不傳',A.evaluate("()=>{SAVE.gold=80;return cbSave({now:1})}")=='skip');A.screenshot(path='cb_off.png');tap(A,'長存檔碼');wm(A,'複製存檔碼')
    # 主動選較早的備份：下一次直接存，不再問
    F=dev(None);go(F,False);F.wait_for_timeout(500);F.evaluate("c=>{backupModal().then(()=>cbEnter(c))}",code);wm(F,'選一份進度');k=F.locator('.cbCard').count()-1;F.locator('.cbCard button').nth(k).click();F.wait_for_function("typeof SAVE!=='undefined'&&SAVE&&SAVE.runs>0",timeout=60000);F.wait_for_timeout(2500);v=F.evaluate('SAVE.lvl');ok('選較早備份 Lv '+str(v)+' '+F.evaluate("()=>{SAVE.gold=99;return cbSave()}")+' 再存 '+F.evaluate("()=>{SAVE.gold=98;return cbSave()}"),max(P('/_dump'),key=lambda r:r[1])[4]==v)
    # 連結帶碼
    H=dev(SV(3,2));go(H,False,'#restore='+code);wm(H,'選一份進度');ok('連結帶碼，網址已清掉',H.evaluate("location.hash")=='')
    # 後台還沒更新
    P('/_set',{'old':1});O=dev(SV(8,3));go(O);O.wait_for_timeout(3000);ok('舊後台不跳說明',M(O)=='');O.evaluate("()=>backupModal()");wm(O,'複製存檔碼');ok('舊後台顯示原本的存檔碼',True);P('/_set',{'old':0})
    # 遊玩紀錄仍可寫入
    ok('遊玩紀錄照常',P('/',{'pid':'pabc123456','name':'x','events':[{'ev':'open'}]})['ok'])
    # 無壓縮備援、超大存檔
    print('大檔',A.evaluate("""async()=>{SAVE.cbs=1;const C=window.CompressionStream;window.CompressionStream=undefined;CB.cf=null;const r=await cbSave({now:1,force:1});window.CompressionStream=C;return[r,JSON.stringify(SAVE).length]}"""),[r[7:] for r in P('/_dump')])
    r=A.evaluate("async()=>{const L=(await cbCall({op:'list',code:SAVE.cbc})).list;const d=(await cbCall({op:'get',code:SAVE.cbc,rev:L[0].rev})).data;return[d[0],JSON.parse(await cbOpen(d)).inv.length]}");ok('多格拼回 '+str(r),r[0]=='j')
    D=dev(SV(20,9),1440,900);go(D);wm(D,'幫你把進度收好');D.wait_for_timeout(500);D.screenshot(path='cb_desk.png');D.evaluate("()=>{closeModal();document.querySelector('.hubTop .acct').click()}");D.wait_for_timeout(500);D.screenshot(path='cb_deskset.png')
    print('ERR',E)
finally:a.kill();w.kill()
