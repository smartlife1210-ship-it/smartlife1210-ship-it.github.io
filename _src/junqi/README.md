# 軍棋小兵團（陸軍棋網頁）原始碼

網站：https://smartlife1210-ship-it.github.io/junqi/ （這個資料夾以底線開頭，網站不會公開它）

- engine.js：規則與電腦對手（純邏輯，`node web/test.js` 跑 340 項測試）
- app.js：畫面、操作、連線對戰
- template.html：樣式與網頁骨架
- art.js：棋盤背景（由 gen_art.py 用 build.py／board3d.py／battle_bg.py 產生）
- sbroom.js：工作室網站版的連線（Supabase 即時頻道 presence）
- assemble.py：組成 index.html（Claude 試玩版）和 site.html（工作室網站版）

更新網站：
```
cd web && python3 gen_art.py   # 只有改棋盤背景才要
python3 assemble.py
cp site.html ../../../junqi/index.html && cp version.txt ../../../junqi/version.txt
```

測試：
```
cd web && node test.js                 # 規則與電腦 AI（340 項）
python3 assemble.py && python3 tests/sweep.py   # 7 種螢幕畫面全流程＋假房間連線（要 playwright）
```
