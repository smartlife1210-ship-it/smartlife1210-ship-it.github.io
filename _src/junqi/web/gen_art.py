import sys, json
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
from chars import *
DEF = DEFS.replace('</defs>', '<linearGradient id="jqpt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E7F34"/><stop offset="1" stop-color="#3F5A22"/></linearGradient></defs>')
out = {'defs': DEF, 'face': {}, 'faceko': {}, 'full': {}}
for team, tn in ((RED, 'r'), (BLUE, 'b')):
    for k in KINDS:
        out['face'][k + tn] = '<g filter="url(#jqol)">' + art(k, team) + '</g>'
        out['faceko'][k + tn] = '<g filter="url(#jqol)">' + art(k, team, 'ko', 'o') + '</g>'
        if k not in ('炸彈', '地雷', '軍旗'):
            for pose, face, mood in (('fight', 'normal', 'grin'), ('win', 'normal', 'grin'), ('ko', 'ko', 'o'), ('run', 'normal', 'smile')):
                out['full'][k + tn + pose] = '<g filter="url(#jqol)">' + fullbody(k, team, 'stand' if pose == 'ko' else pose, face, mood, 'r' if pose == 'run' else '') + '</g>'
open('art.js', 'w').write('window.ART=' + json.dumps(out, ensure_ascii=False) + ';')
print(len(open('art.js').read()) // 1024, 'KB')

# 棋盤背景（沒有棋子）
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
import build
from board3d import scene
cam = build.CAM_P
from battle_bg import battlefield
content = battlefield(cam, build.HC, 118)
fx, fy, fs = cam.p(0, -1.7)
content += build.fortress(fx, fy, fs * 1.45)
content += scene(cam, {}, {}, H=build.HC)
out['board'] = content
out['HC'] = build.HC
open('art.js', 'w').write('window.ART=' + json.dumps(out, ensure_ascii=False) + ';')
print(len(open('art.js').read()) // 1024, 'KB')
