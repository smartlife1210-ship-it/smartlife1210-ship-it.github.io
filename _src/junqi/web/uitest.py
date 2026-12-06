import sys, json
from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/junqi/web/index.html'); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/w1.png')
    pg.click('#go'); pg.wait_for_timeout(800); pg.screenshot(path='/tmp/w2.png')
    pg.click('#fight'); pg.wait_for_timeout(1500)
    # 等到輪到玩家
    for i in range(40):
        if pg.evaluate('__jq.S.g.turn===0 && !__jq.S.busy'): break
        pg.wait_for_timeout(300)
    # 點一顆可以走的棋子
    n = pg.evaluate("(()=>{const S=__jq.S,J=__jq.J;const p=S.g.pieces.find(q=>q.side===0&&q.alive&&J.movesFrom(S.g,q.at).length&&J.toLocal(q.at).r===0);return p.at})()")
    pg.click('.pc[data-n="%d"]'%n, force=True); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/w3.png')
    # 選一個攻擊目標（如果有）否則移動
    has_atk = pg.evaluate("__jq.S.moves.some(m=>m.attack)")
    sel = '.tg.atk' if has_atk else '.tg.mv'
    pg.click(sel, force=True)
    pg.wait_for_timeout(1700); pg.screenshot(path='/tmp/w4.png')
    pg.wait_for_timeout(1500); pg.screenshot(path='/tmp/w5.png')
    print('errors', errs)
    b.close()
