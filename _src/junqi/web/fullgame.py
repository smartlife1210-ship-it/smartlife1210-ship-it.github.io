import sys
from playwright.sync_api import sync_playwright
errs=[]
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/junqi/web/index.html'); pg.wait_for_timeout(800)
    for game in range(int(sys.argv[1]) if len(sys.argv)>1 else 3):
        lv=['easy','normal','hard'][game%3]; rv=game%2==0
        pg.evaluate("window.__fast=true")
        if game==0:
            pg.click('#lv button[data-l="%s"]'%lv); pg.click('#rv button[data-r="%d"]'%(1 if rv else 0)); pg.click('#go')
        else:
            pg.evaluate("__jq.S.rail=['std','three'][Math.floor(Math.random()*2)];__jq.S.level='%s';__jq.S.reveal=%s;document.querySelector('#ov').className='ov';__jq.setupGame()"%(lv,'true' if rv else 'false'))
        pg.wait_for_timeout(200); pg.click('#fight'); 
        pg.evaluate("window.__hb=__jq.J.newBrain(__jq.S.g,0)")
        for step in range(800):
            st=pg.evaluate("""(()=>{const S=__jq.S,J=__jq.J;if(S.g.over)return 'over';if(S.busy||S.g.turn!==0)return 'wait';
              // 讓人類腦袋看過所有事件
              while((window.__seen||0)<S.g.log.length){J.observe(window.__hb,S.g,S.g.log[window.__seen||0]);window.__seen=(window.__seen||0)+1}
              const m=J.chooseMove(S.g,window.__hb,'normal'); if(!m) return 'none'; __jq.humanMove(m); return 'moved'})()""")
            if st=='over': break
            pg.wait_for_timeout(40)
        pg.wait_for_timeout(600)
        over=pg.evaluate("JSON.stringify(__jq.S.g.over)+' ply '+__jq.S.g.ply")
        res.append((lv,rv,over))
        pg.evaluate("window.__seen=0")
        if game==0: pg.evaluate("window.__fast=false"); pg.wait_for_timeout(800); pg.screenshot(path='/tmp/w_end.png')
    print(res); print('errors',errs[:5])
    b.close()
