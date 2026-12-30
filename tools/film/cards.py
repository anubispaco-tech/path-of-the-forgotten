import base64
from playwright.sync_api import sync_playwright
A='/home/claude/path-of-the-forgotten/assets/paint/';b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
CAP=dict(B=('8 把神兵、6 對羽翼','打出來就能換上'),C=('拖曳走位，停下自動開火','技能越疊，場面越誇張'),I=('十章主線','首領各有招式，看懂才活得下來'),D=('無盡模式','4 職業、8 派別，每局從零開始'),E=('怪潮之中，首領降臨','衝刺閃招，抓空檔反擊'),F=('雪原、火山、沙漠','三個地區，怪物與機制都不同'),G=('走位生存','不能攻擊，只有 3 顆心'),H=('遠征的盡頭','萬墓之主 · 索爾維恩'))
F1="'Noto Serif CJK TC'";F2="'Noto Sans CJK TC'"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':250})
    for k,(t,s) in CAP.items():
        bg='transparent' if k=='B' else 'linear-gradient(#171122,#0a0810)';bd='0' if k=='B' else '3px solid #7a5b2c'
        g.set_content(f'''<body style="margin:0;height:250px;box-sizing:border-box;background:{bg};border-top:{bd};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;white-space:nowrap"><b style="font:900 72px {F1};color:#ffe9b0;letter-spacing:.04em;text-shadow:0 4px 0 #000">{t}</b><span style="font:700 40px {F2};color:#cbbfd8;letter-spacing:.04em">{s}</span>''');g.wait_for_timeout(150);g.screenshot(path=f'cap_{k}.png',omit_background=True)
    g=b.new_page(viewport={'width':1080,'height':1920});T=b64(A+'title.webp')
    base=f'margin:0;height:1920px;background:#0a0810 url(data:image/webp;base64,{T}) 50% 0/auto 1920px;text-align:center'
    g.set_content(f'''<body style="{base}"><div style="position:absolute;inset:0;background:linear-gradient(#0000 45%,#0a0810d0 72%,#0a0810)"></div><div style="position:absolute;bottom:250px;left:0;right:0"><div style="font:900 148px {F1};color:#f3e6c4;text-shadow:0 8px 0 #000,0 0 50px #7dff9a55">被遺忘者之路</div><div style="font:700 50px {F2};color:#cbbfd8;margin-top:34px;letter-spacing:.12em">亡者醒來，拿回自己的名字</div></div>''');g.wait_for_timeout(500);g.screenshot(path='A.png')
    g.set_content(f'''<body style="{base}"><div style="position:absolute;inset:0;background:#0a0810c4"></div><div style="position:absolute;top:600px;left:0;right:0"><div style="font:900 140px {F1};color:#f3e6c4;text-shadow:0 8px 0 #000">被遺忘者之路</div><div style="margin:80px auto 0;font:700 66px/1.6 {F2};color:#f2ead8">點連結，直接開玩</div><div style="margin:50px auto 0;width:760px;padding:34px 0;border:4px solid #e2b84d;border-radius:26px;background:#000a;font:700 50px/1.6 {F2};color:#ffe9b0">免安裝、免註冊、免費<br>手機和電腦都能玩</div></div>''');g.wait_for_timeout(500);g.screenshot(path='Z.png');b.close()
