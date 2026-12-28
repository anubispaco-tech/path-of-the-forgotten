# 標題、結尾與字幕條
import base64
from playwright.sync_api import sync_playwright
A='/home/claude/path-of-the-forgotten/assets/paint/';b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
CAP=dict(B='拖曳移動，停下就自動攻擊',C='升級三選一，每局都不一樣',D='技能越疊，場面越誇張',E='看懂預警，找到安全的位置',F='國王下令：停步，還是奔走？',G='換裝備，角色跟著變',H='十章主線，每週換首領的競技場')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':720,'height':130})
    for k,t in CAP.items():
        g.set_content(f'''<body style="margin:0;height:130px;background:#0c0a12;display:grid;place-items:center;border-bottom:2px solid #6a4f28;box-sizing:border-box"><b style="font:900 46px 'Noto Serif CJK TC';color:#ffe9b0;letter-spacing:.03em;white-space:nowrap">{t}</b>''');g.screenshot(path=f'cap_{k}.png')
    g=b.new_page(viewport={'width':720,'height':1280});T=b64(A+'title.webp')
    g.set_content(f'''<body style="margin:0;height:1280px;background:#0a0810 url(data:image/webp;base64,{T}) 50% 0/auto 1280px;font-family:'Noto Serif CJK TC';text-align:center"><div style="position:absolute;inset:0;background:linear-gradient(#0000 40%,#0a0810e8 72%,#0a0810)"></div><div style="position:absolute;top:800px;left:0;right:0"><div style="font-size:92px;font-weight:900;color:#efe4c8;letter-spacing:.03em;text-shadow:0 6px 0 #000">被遺忘者之路</div><div style="margin-top:14px;font-size:25px;letter-spacing:.24em;color:#8fe36a">PATH OF THE FORGOTTEN</div></div>''');g.wait_for_timeout(500);g.screenshot(path='A.png')
    g.set_content(f'''<body style="margin:0;height:1280px;background:#0a0810 url(data:image/webp;base64,{T}) 50% 0/auto 1280px;font-family:'Noto Sans CJK TC';text-align:center"><div style="position:absolute;inset:0;background:#0a0810cc"></div><div style="position:absolute;top:400px;left:0;right:0;color:#f2ead8"><div style="font:900 88px 'Noto Serif CJK TC';color:#efe4c8;text-shadow:0 6px 0 #000">被遺忘者之路</div><div style="margin:60px auto 0;font-size:46px;font-weight:700;line-height:1.6">打開網頁就能玩<br>免安裝、免註冊</div><div style="margin:64px 44px 0;padding:26px 8px;border:3px solid #e2b84d;border-radius:18px;background:#000a;font-size:31px;font-weight:700;line-height:1.5;color:#ffe9b0">anubispaco-tech.github.io<br>/path-of-the-forgotten</div></div>''');g.wait_for_timeout(500);g.screenshot(path='Z.png');b.close()
