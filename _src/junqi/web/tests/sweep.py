import json, sys
from playwright.sync_api import sync_playwright
import os
HERE=os.path.dirname(os.path.abspath(__file__))
URL='file://'+os.path.join(HERE,'..','index.html')  # 先在 web/ 跑 python3 assemble.py
SIZES={'SE':(375,667),'i14':(390,844),'max':(430,932),'ipad':(820,1180),'pc':(1280,800),'fhd':(1920,1080),'ipadL':(1180,820)}
FAKE=open(os.path.join(HERE,'fakeroom.js')).read()
CHK="""(tag)=>{const W=innerWidth,H=innerHeight,b=[];
 for(const el of document.querySelectorAll('button,input,.lab,.sub,.foot,.msg,.tag,.nm b,.sub2,.cnt,.turn,.et,.ew,.er,.unl,.stl b,.stl em,.rh,.lnk,.toast.on,.logo')){
  const r=el.getBoundingClientRect(); if(!r.width||getComputedStyle(el).visibility==='hidden')continue;
  if((r.right>W+1||r.left<-1)&&!el.closest('.tray'))b.push('out:'+(el.id||el.textContent.slice(0,10)));
  if(el.scrollWidth>el.clientWidth+1&&!el.matches('.stl button,.stl em,input,.tray button'))b.push('clip:'+el.textContent.slice(0,12));
  if(el.tagName==='BUTTON'&&(r.height<40||r.width<40)&&!el.closest('.zoom'))b.push('small:'+el.textContent.slice(0,8)+':'+Math.round(r.width)+'x'+Math.round(r.height));
  if(el.tagName==='BUTTON'){const cx=r.left+r.width/2,cy=r.top+r.height/2; if(cy>0&&cy<H){const t=document.elementFromPoint(cx,cy); if(t&&!el.contains(t)&&!t.contains(el)&&!(t.closest('.ov')&&!el.closest('.ov')))b.push('covered:'+el.textContent.slice(0,8)+'<-'+(t.className||t.tagName))}}
  const fs=parseFloat(getComputedStyle(el).fontSize); if(fs<11)b.push('tiny:'+el.textContent.slice(0,8)+fs);
 } return b}"""
res={}; errs=[]
def shot(pg,name,step):
    pg.screenshot(path=f'/tmp/jq_{name}_{step}.png'); res.setdefault(name,{})[step]=pg.evaluate(CHK,step)
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,(w,h) in SIZES.items():
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=w<800)
        ctx.add_init_script('window.__fast=1;'+FAKE)
        pg=ctx.new_page(); pg.on('pageerror',lambda e,n=name:errs.append(n+':'+str(e))); pg.on('console',lambda m,n=name:m.type=='error' and errs.append(n+':'+m.text))
        pg.goto(URL); pg.wait_for_timeout(700)
        shot(pg,name,'01home')
        pg.click('#rules1'); pg.wait_for_timeout(200); shot(pg,name,'02rules'); pg.click('#rclose')
        pg.click('#rec1'); pg.wait_for_timeout(200); shot(pg,name,'03rec')
        pg.click('#xout'); pg.wait_for_timeout(200); shot(pg,name,'03xout'); pg.click('#xclose'); pg.wait_for_timeout(100)
        pg.click('#xin'); pg.wait_for_timeout(200); shot(pg,name,'03xin'); pg.click('#xclose'); pg.wait_for_timeout(100)
        pg.click('#rclose'); pg.wait_for_timeout(100)
        res[name]['foot_link']=pg.get_attribute('.foot a.home','href')
        pg.click('#go'); pg.wait_for_timeout(400); shot(pg,name,'04askname')
        pg.fill('#nm1','小明'); pg.click('#nmok'); pg.wait_for_timeout(300); shot(pg,name,'04stage')
        res[name]['who']=pg.inner_text('#who')
        pg.click('#mtab button[data-m="free"]'); pg.wait_for_timeout(200); shot(pg,name,'05free')
        pg.click('#mtab button[data-m="stage"]'); pg.click('.stl button[data-n="1"]'); pg.wait_for_timeout(400); shot(pg,name,'06setup')
        # 換位
        mine=pg.evaluate("__jq.S.g.pieces.filter(p=>p.side===0).map(p=>p.at)")
        pg.click(f'.pc[data-n="{mine[0]}"]',force=True); pg.wait_for_timeout(200); shot(pg,name,'07swapsel')
        pg.click('.pm button[data-p="manual"]'); pg.wait_for_timeout(300); shot(pg,name,'07manual')
        pg.click('.tray .tk[data-k="軍旗"]'); pg.wait_for_timeout(150); pg.locator('.tg.pl').first.click(force=True); pg.wait_for_timeout(150)
        pg.click('#fillr'); pg.wait_for_timeout(200); shot(pg,name,'07filled')
        pg.click('.pm button[data-p="auto"]'); pg.wait_for_timeout(200)
        pg.click('#rnd'); pg.wait_for_timeout(200)
        pg.click('#fight'); pg.wait_for_timeout(600)
        for i in range(60):
            if pg.evaluate('__jq.S.g.turn===0 && !__jq.S.busy'): break
            pg.wait_for_timeout(150)
        shot(pg,name,'08play')
        n=pg.evaluate("(()=>{const S=__jq.S,J=__jq.J;const p=S.g.pieces.find(q=>q.side===0&&q.alive&&J.movesFrom(S.g,q.at).length);return p.at})()")
        pg.click(f'.pc[data-n="{n}"]',force=True); pg.wait_for_timeout(300); shot(pg,name,'09select')
        # 打到有交鋒：自動下直到有人被吃
        pg.evaluate("__jq.S.sel=null;__jq.S.moves=[];__jq.render()")
        clash=False
        for i in range(200):
            st=pg.evaluate("""(()=>{const S=__jq.S,J=__jq.J,g=S.g;if(g.over)return 'over';if(g.turn!==0||S.busy)return 'wait';
              const ms=[];for(const q of g.pieces)if(q.side===0&&q.alive)for(const m of J.movesFrom(g,q.at))ms.push(m);const a=ms.filter(m=>m.attack);
              if(a.length){window.__fast=1;__jq.humanMove(a[0]);return 'atk'}__jq.humanMove(ms[Math.floor(Math.random()*ms.length)]);return 'mv'})()""")
            if st=='atk':
                pg.evaluate("window.__fast=0.6"); pg.wait_for_timeout(900); shot(pg,name,'10clash'); pg.evaluate("window.__fast=1"); clash=True; break
            if st=='over': break
            pg.wait_for_timeout(40)
        for i in range(60):
            if pg.evaluate('__jq.S.g.over || (__jq.S.g.turn===0 && !__jq.S.busy)'): break
            pg.wait_for_timeout(150)
        if pg.is_visible('#fal'): pg.click('#fal'); pg.wait_for_timeout(200); shot(pg,name,'11fallen'); pg.click('#fclose')
        else: shot(pg,name,'11side')
        pg.click('#zfit'); pg.wait_for_timeout(200); shot(pg,name,'12zoomall'); pg.click('#zme'); pg.wait_for_timeout(200)
        pg.click('#quit'); pg.wait_for_timeout(200); shot(pg,name,'13quitask'); pg.click('#qyes'); pg.wait_for_timeout(900); shot(pg,name,'13end')
        pg.click('#look'); pg.wait_for_timeout(300); shot(pg,name,'14look')
        pg.click('#home2'); pg.wait_for_timeout(300); pg.click('#back'); pg.wait_for_timeout(200)
        # 連線
        pg.click('#net'); pg.wait_for_timeout(300); shot(pg,name,'15lobby')
        pg.fill('#nick','小明'); pg.click('#mk'); pg.wait_for_timeout(500); shot(pg,name,'16wait')
        code=pg.evaluate('__jq.S.online && __jq.S.online.code')
        g2=ctx.new_page(); g2.on('pageerror',lambda e,n=name:errs.append(n+'(guest):'+str(e)))
        g2.goto(URL+'?r='+code); g2.wait_for_timeout(500); g2.click('#net'); g2.wait_for_timeout(300)
        res[name]['guest_code']=g2.input_value('#code'); g2.fill('#nick','阿華'); g2.click('#jn'); g2.wait_for_timeout(1200)
        shot(pg,name,'17netsetup')
        g2.evaluate("document.querySelector('.pm button[data-p=manual]').click()"); g2.wait_for_timeout(200); g2.evaluate("document.querySelector('#fillr').click()"); g2.wait_for_timeout(200)
        pg.click('#fight'); g2.evaluate("document.querySelector('#fight').click()"); pg.wait_for_timeout(1500)
        shot(pg,name,'18netplay')
        res[name]['net_both_play']=[pg.evaluate('__jq.S.phase'),g2.evaluate('__jq.S.phase')]
        # 雙方各走 4 步
        for k in range(8):
            for P in (pg,g2):
                P.evaluate("""(()=>{const S=__jq.S,J=__jq.J,g=S.g;if(g.over||g.turn!==0||S.busy)return;const ms=[];for(const q of g.pieces)if(q.side===0&&q.alive)for(const m of J.movesFrom(g,q.at))if(!m.attack)ms.push(m);if(ms.length)__jq.humanMove(ms[0])})()""")
                P.wait_for_timeout(500)
        res[name]['net_ply']=[pg.evaluate('__jq.S.g.ply'),g2.evaluate('__jq.S.g.ply')]
        g2.evaluate("document.querySelector('#quit').click()"); g2.wait_for_timeout(200); g2.evaluate("document.querySelector('#qyes').click()"); pg.bring_to_front(); pg.wait_for_timeout(1500); shot(pg,name,'19netend')
        res[name]['net_end']=pg.inner_text('.end .ew') if pg.query_selector('.end') else 'none'
        pg.click('#again'); pg.wait_for_timeout(300); g2.evaluate("document.querySelector('#again').click()"); pg.bring_to_front(); pg.wait_for_timeout(1200)
        shot(pg,name,'20rematch'); res[name]['rematch']=[pg.evaluate('__jq.S.online&&__jq.S.online.round'),pg.evaluate('__jq.S.phase'),g2.evaluate('__jq.S.phase')]
        ctx.close()
    b.close()
bad={n:{k:v for k,v in r.items() if v and k[0].isdigit()} for n,r in res.items()}
print(json.dumps(bad,ensure_ascii=False,indent=0))
print(json.dumps({n:{k:v for k,v in r.items() if not k[0].isdigit()} for n,r in res.items()},ensure_ascii=False))
print('errors',errs[:20])
