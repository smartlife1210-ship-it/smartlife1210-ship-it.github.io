import asyncio,json
from playwright.async_api import async_playwright
P='/home/claude/pz11/puzzle-app/'
h=open(P+'game/puzzle_app.html').read()
J='''()=>{
 const rel=n=>POOL.includes(n)||npChars().includes(n);
 const img=n=>{const m=(VFULL[n]&&JSON.stringify(VFULL[n]).match(/ai:(c\\d+)_6/));return m?m[1]:null};
 const cards=Object.keys(CARDS).filter(rel).map(n=>({n,np:!!CARDS[n].np,attr:CARDS[n].attr,tag:CARDS[n].tag,hp:CARDS[n].hp,atk:CARDS[n].atk,rcv:CARDS[n].rcv,ver:CARDS[n].ver,lead:CARDS[n].lead,act:CARDS[n].act,team:CARDS[n].team,fact:CARDS[n].fact,img:img(n)}));
 const foes=Object.entries(FOE).filter(([k,f])=>/^boss\\d*$/.test(k)).map(([k,f])=>({k,n:f.n,ch:f.ch,attr:f.attr,sk:f.sk,ph:f.ph,resist:f.resist,quiet:f.quiet}));
 let st=null; try{ st=STAGES.slice(0,140).map(s=>({id:s.id,n:s.n,ch:s.ch,waves:s.waves})) }catch(e){ st=String(e) }
 return {cards,foes,terms:TERMS,chapters:CHAPTERS,st,attr:ATTR,hid:Object.keys(CARDS).filter(n=>!rel(n)),runes:Object.fromEntries(RT.map(k=>[k,runeSVG(k)]))};
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=await b.new_page()
    async def rt(r):
      if r.request.url=='http://game.test/': await r.fulfill(body=h,content_type='text/html')
      else: await r.abort()
    await pg.route('**/*',rt); await pg.goto('http://game.test/',timeout=60000); await pg.wait_for_timeout(2500)
    d=await pg.evaluate(J); 
    # 這個倉庫是公開的：還沒開放的角色和章節不要存進來（OPEN 跟 build.py 一樣）
    OPEN=14
    for k in ('hid','st','terms'): d.pop(k,None)
    d['foes']=[f for f in d['foes'] if f['ch']<OPEN]; d['chapters']=d['chapters'][:OPEN]
    for c in d['cards']: c.pop('fact',None)
    json.dump(d,open('/home/claude/site/src/data.json','w'),ensure_ascii=False,indent=1); await b.close()
    print(len(d['cards']),'位角色')
asyncio.run(main())
