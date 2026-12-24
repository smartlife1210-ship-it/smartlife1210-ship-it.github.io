"""畫「歷年股災圖」：直式（手機）、橫式（電腦）、分享圖。資料 taiex.json（證交所每日收盤，約兩週一點）。
用法：python3 chart.py <輸出資料夾>"""
import json,math,sys,os,asyncio,io
from datetime import date
from PIL import Image
from playwright.async_api import async_playwright
R=[(date.fromisoformat(d),v) for d,v in json.load(open('taiex.json'))]
# 谷底日期、名稱、跌幅、字放的位置（年, 指數）：橫式、直式
EV=[('1990-10-01','1990 泡沫破掉','−80%',(1993.1,2150),(1994.4,2080)),
('1995-08-14','1995 飛彈危機','−37%',(1995.3,3350),(1995.5,3250)),
('1999-02-05','1997 亞洲金融風暴','−46%',(1998.6,17500),(1998.6,18500)),
('2001-10-03','2000 網路泡沫','−66%',(2001.75,2600),(2002.2,2480)),
('2008-11-20','2008 金融海嘯','−58%',(2008.9,3150),(2009,2950)),
('2011-12-19','2011 歐債','−27%',(2011.95,4700),(2011.6,17000)),
('2015-08-24','2015 全球股災','−26%',(2015.65,5700),(2014.9,5400)),
('2020-03-19','2020 疫情','−29%',(2020.2,6500),(2019.7,6000)),
('2022-10-25','2022 升息','−32%',(2022.8,9300),(2023.5,8300)),
('2025-04-09','2025 關稅','−29%',(2025.55,12600),(2024.9,11300)),
('2026-11-20','2026 AI 修正','−28%',(2023.6,46000),(2021.3,47000))]
def svg(W,H,L,Rm,T,B,fs,mob,title=''):
  t0,t1=date(1990,1,1),date(2027,3,1); lo,hi=math.log(1650),math.log(62000)
  X=lambda d:L+(d-t0).days/(t1-t0).days*(W-L-Rm); Y=lambda v:T+(hi-math.log(v))/(hi-lo)*(H-T-B)
  o=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Noto Sans CJK TC,Noto Sans TC,Microsoft JhengHei,sans-serif"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD24A" stop-opacity=".34"/><stop offset="1" stop-color="#FFD24A" stop-opacity="0"/></linearGradient></defs><rect width="{W}" height="{H}" fill="#1B1236"/>'
  if title: o+=title
  for v in (2500,5000,10000,20000,40000):
    o+=f'<line x1="{L}" x2="{W-Rm}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="#3A2A66" stroke-width="1.5"/><text x="{L-10}" y="{Y(v)+fs*.32:.1f}" text-anchor="end" font-size="{fs*.82}" fill="#B3A6DC">{v:,}</text>'
  for y in ((1990,2000,2010,2020) if mob else (1990,1995,2000,2005,2010,2015,2020,2025)):
    x=X(date(y,1,1)); o+=f'<text x="{x:.1f}" y="{H-B+fs*1.35:.1f}" text-anchor="{"start" if y==1990 else "middle"}" font-size="{fs*.86}" fill="#B3A6DC">{y}</text>'
  pt=' '.join(f'{X(d):.1f},{Y(v):.1f}' for d,v in R)
  o+=f'<polygon points="{X(R[0][0]):.1f},{H-B} {pt} {X(R[-1][0]):.1f},{H-B}" fill="url(#a)"/><polyline points="{pt}" fill="none" stroke="#FFD24A" stroke-width="{3.4 if mob else 3}" stroke-linejoin="round"/>'
  D=dict(R)
  for d,n,p,a,b in EV:
    yr,v=b if mob else a; d=date.fromisoformat(d); x,y=X(d),Y(D[d]); lx=X(date(1990,1,1))+(yr-1990)*(X(date(2020,1,1))-X(date(1990,1,1)))/30; ty=Y(v); an='middle'
    if ty>y: ex,ey=lx,ty-fs*.95
    elif abs(lx-x)>fs*3: ex,ey=lx+fs*3,ty
    else: ex,ey=lx,ty+fs*1.3
    o+=f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="#5EE397" stroke-width="2"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{fs*.36}" fill="#1F9B52" stroke="#fff" stroke-width="2.5"/>'
    st='paint-order="stroke" stroke="#1B1236" stroke-width="6" stroke-linejoin="round"'
    nm=n if not mob else n.replace(' 全球股災','').replace(' AI 修正',' AI').replace(' 亞洲金融風暴',' 亞洲').replace(' 泡沫破掉',' 泡沫').replace(' 飛彈危機',' 飛彈').replace(' 網路泡沫',' 網路').replace(' 金融海嘯',' 海嘯').replace(' 升息','').replace(' 疫情','').replace(' 關稅','').replace(' 歐債','')
    o+=f'<text x="{lx:.1f}" y="{ty:.1f}" text-anchor="{an}" font-size="{fs*.86}" fill="#fff" font-weight="500" {st}>{nm}</text><text x="{lx:.1f}" y="{ty+fs*1.02:.1f}" text-anchor="{an}" font-size="{fs}" fill="#5EE397" font-weight="900" {st}>{p}</text>'
  return o+'</svg>'
def ttl(W): return f'<text x="50" y="86" font-size="56" font-weight="900" fill="#fff">台股崩盤歷史：12 次股災，跌多少？</text><text x="50" y="132" font-size="27" fill="#D3C8F3">1990～2026 加權指數，綠點是每一次的谷底</text><text x="1166" y="132" text-anchor="end" font-size="21" fill="#B3A6DC">韭菜轉珠網站整理・資料：臺灣證券交易所</text>'
async def main(out):
  os.makedirs(out,exist_ok=True)
  J=[('chart-m',svg(780,860,92,22,30,60,29,True)),('chart',svg(1400,700,90,30,26,54,22,False)),('og',svg(1200,630,84,34,150,58,19,False,ttl(1200)))]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,s in J:
      w,h=[int(x) for x in s.split('viewBox="0 0 ')[1].split('"')[0].split()]
      pg=await b.new_page(viewport=dict(width=w,height=h)); await pg.set_content(f'<body style="margin:0">{s}'); r=await pg.screenshot(); im=Image.open(io.BytesIO(r)).convert('RGB')
      if n=='og': im.save(f'{out}/og.jpg',quality=88)
      else: im.save(f'{out}/taiex-crash-{n}.webp',quality=88,method=4)
    await b.close()
asyncio.run(main(sys.argv[1]))
