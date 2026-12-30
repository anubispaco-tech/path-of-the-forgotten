for w,h_ in((1805,946),(1440,900),(1920,1080),(1366,650),(2560,1080),(844,390)):
    pg.set_viewport_size({'width':w,'height':h_});pg.wait_for_timeout(300)
    if w==1805:ev("()=>startRun('c1',{})");pg.wait_for_timeout(5000)
    pg.wait_for_timeout(700)
    print(w,h_,ev("()=>[document.body.classList.contains('desk'),camMin.toFixed(1),camMax.toFixed(1),'頂',((1-ndc(0,3.2,-HZ-.6).y)/2*VH).toFixed(0),'底',((1-ndc(0,0,HZ+.8).y)/2*VH).toFixed(0),'高',VH]"))
    if w in(1805,1366):pg.screenshot(path=f'/tmp/c{w}.png')
