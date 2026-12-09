import json
t=open('template.html').read()
art=open('art.js').read()
defs=json.loads(art[len('window.ART='):-1])['defs']
t=t.replace('%%DEFS%%',defs).replace('%%ART%%',art).replace('%%ENGINE%%',open('engine.js').read()).replace('%%APP%%',open('app.js').read())
open('index.html','w').write(t)
print(len(t)//1024,'KB')
# 工作室網站版（Supabase 連線）
site=t.replace('<title>軍棋小兵團・試玩版</title>','<title>軍棋小兵團｜思潮行者工作室</title><meta name="description" content="免費線上陸軍棋：跟電腦對戰，或傳代碼給朋友連線對戰。"><meta property="og:title" content="軍棋小兵團｜免費線上陸軍棋"><meta property="og:description" content="跟電腦對戰，或傳代碼給朋友連線對戰，不用註冊。">',1)
import time
BUILD=str(int(time.time()))
open('version.txt','w').write(BUILD)
ck='<script>(function(){var B="'+BUILD+'";try{fetch("version.txt?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(function(v){v=v.trim();if(v&&v!==B&&new URL(location.href).searchParams.get("v")!==v){var u=new URL(location.href);u.searchParams.set("v",v);location.replace(u)}}).catch(function(){})}catch(e){}})();</script>'
site=site.replace('<script>window.ART=','<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script><script>'+open('sbroom.js').read()+'</script><script>window.ART=',1)
site=site.replace('<script>window.ART=',ck+'<script>window.ART=',1)
# 正式網站底部不寫「試玩版」
site=site.replace('<div class="foot">試玩版・<a class="home"','<div class="foot"><a class="home"')
open('site.html','w').write(site)
print('site',len(site)//1024,'KB')

# 安全檢查：產生的網頁裡每一段程式都要能被瀏覽器解析，不然整個網頁會壞掉
import subprocess, sys
chk = r"""const fs=require('fs');for(const f of process.argv.slice(1)){const h=fs.readFileSync(f,'utf8');for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){console.error('語法錯誤 '+f+'：'+e.message);process.exit(1)}}}"""
if subprocess.run(['node', '-e', chk, 'index.html', 'site.html']).returncode:
    sys.exit('網頁程式有語法錯誤，先不要上傳！')
print('語法檢查 OK')
