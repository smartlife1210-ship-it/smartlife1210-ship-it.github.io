(function(){
var C=6,R=5,N=30,K=6,cv=document.getElementById('bd'),g=cv.getContext('2d'),W=0,S=0,D=1;
var im=RUNES.map(function(s){var i=new Image();i.onload=function(){need=1};i.src='data:image/svg+xml,'+encodeURIComponent(s);return i});
var $=function(i){return document.getElementById(i)};
var bd=[],start=[],st='idle',held=null,trail=[],steps=0,tEnd=0,lim=0,sky=false,an=[],pops=[],combo=0,need=1,ptr={x:0,y:0},demoN=0,tok=0;
var best=0;try{best=+localStorage.getItem('lp_best')||0}catch(e){}
function P(i){return {x:(i%C+.5)*S,y:((i/C|0)+.5)*S}}
// 找出要消的珠子，回傳一組一組
function find(b){
  var m=new Uint8Array(N),r,c,i,out=[];
  for(r=0;r<R;r++)for(c=0;c<C-2;c++){i=r*C+c;if(b[i]>=0&&b[i]===b[i+1]&&b[i]===b[i+2])m[i]=m[i+1]=m[i+2]=1}
  for(c=0;c<C;c++)for(r=0;r<R-2;r++){i=r*C+c;if(b[i]>=0&&b[i]===b[i+C]&&b[i]===b[i+2*C])m[i]=m[i+C]=m[i+2*C]=1}
  for(i=0;i<N;i++)if(m[i]===1){var q=[i],G=[],t=b[i];m[i]=2;while(q.length){var j=q.pop();G.push(j);
    var x=j%C;[x>0?j-1:-1,x<C-1?j+1:-1,j-C,j+C].forEach(function(n){if(n>=0&&n<N&&m[n]===1&&b[n]===t){m[n]=2;q.push(n)}})}out.push(G)}
  return out}
function fall(b){var mv=[];for(var c=0;c<C;c++){var w=R-1;for(var r=R-1;r>=0;r--){var i=r*C+c;if(b[i]>=0){var k=w*C+c;if(k!==i){b[k]=b[i];b[i]=-1;mv.push([i,k])}w--}}}return mv}
function count(b){b=b.slice();var n=0,G;while((G=find(b)).length){n+=G.length;G.forEach(function(q){q.forEach(function(i){b[i]=-1})});fall(b)}return n}
function maxC(b){var n=[0,0,0,0,0,0];b.forEach(function(v){n[v]++});return n.reduce(function(a,v){return a+(v/3|0)},0)}
function fresh(){var b;do{b=[];for(var i=0;i<N;i++)b.push(Math.random()*K|0)}while(find(b).length||maxC(b)<7);return b}
function newBd(){tok++;start=fresh();again()}
function again(){tok++;bd=start.slice();st='idle';held=null;trail=[];an=[];pops=[];steps=0;combo=0;need=1;
  msg('按住一顆珠子拖著走，放開就消除','這盤最多約 '+maxC(bd)+' 連');bar(0)}
function msg(a,b){$('m1').textContent=a;$('m2').textContent=b||''}
function bar(p){$('tb').style.transform='scaleX('+p+')'}
function size(){W=cv.clientWidth;D=Math.min(3,window.devicePixelRatio||1);S=W/C;cv.width=Math.round(W*D);cv.height=Math.round(S*R*D);need=1}
function draw(now){
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,S*R);
  for(var i=0;i<N;i++){var x=i%C,y=i/C|0;g.fillStyle=(x+y)%2?'#1B1238':'#221746';g.fillRect(x*S,y*S,S,S)}
  if(trail.length>1){g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(255,210,74,.55)';g.lineWidth=S*.09;g.beginPath();
    trail.forEach(function(t,k){var p=P(t);k?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.stroke()}
  var live=false;
  for(i=0;i<N;i++){if(bd[i]<0||(held&&held.i===i))continue;var p=P(i),a=an[i],px=p.x,py=p.y;
    if(a){var k=Math.min(1,(now-a.t)/a.d);if(k<1){live=true;k=1-(1-k)*(1-k);px=a.x+(p.x-a.x)*k;py=a.y+(p.y-a.y)*k}else an[i]=null}
    orb(bd[i],px,py,S*.92,1)}
  pops=pops.filter(function(o){return now-o.t<620});
  pops.forEach(function(o){live=true;var k=(now-o.t)/620;if(k<0)return;
    if(k<.45)o.q.forEach(function(j){var p=P(j);orb(o.v,p.x,p.y,S*.92*(1+k*.5),1-k/.45)});
    g.globalAlpha=k<.7?1:(1-k)/.3;g.font='900 '+Math.round(S*.42)+'px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';g.textAlign='center';g.lineWidth=S*.1;g.strokeStyle='#160D2A';g.fillStyle='#FFD24A';
    var tx=Math.max(S*.75,Math.min(W-S*.75,o.x)),ty=Math.max(S*.5,o.y-S*.35*k);g.strokeText(o.n+' 連',tx,ty);g.fillText(o.n+' 連',tx,ty);g.globalAlpha=1});
  if(held)orb(bd[held.i],ptr.x,ptr.y-(held.demo?0:S*.12),S*1.12,1);
  return live}
function orb(v,x,y,s,al){if(!im[v].complete||!im[v].naturalWidth)return;g.globalAlpha=al;g.drawImage(im[v],x-s/2,y-s/2,s,s);g.globalAlpha=1}
function loop(now){
  if(tEnd&&held&&!held.demo){var p=Math.max(0,(tEnd-now)/lim);bar(p);if(!p)drop()}
  if(need||held||st==='go'){var l=draw(now);need=l||held||st==='go'?1:0}
  requestAnimationFrame(loop)}
function step(n){var h=held.i,p=P(n);an[h]={x:p.x,y:p.y,t:performance.now(),d:90};var t=bd[h];bd[h]=bd[n];bd[n]=t;held.i=n;trail.push(n);steps++;
  if(!tEnd&&lim&&!held.demo)tEnd=performance.now()+lim}
function mv(e){var r=cv.getBoundingClientRect();ptr.x=Math.max(S*.3,Math.min(W-S*.3,e.clientX-r.left));ptr.y=Math.max(S*.3,Math.min(S*R-S*.3,e.clientY-r.top))}
cv.addEventListener('pointerdown',function(e){if(st==='done'){again();}if(st!=='idle')return;e.preventDefault();mv(e);
  var i=(ptr.y/S|0)*C+(ptr.x/S|0);held={i:i};trail=[i];st='drag';steps=0;tEnd=0;lim=+$('lim').dataset.v*1000;need=1;
  try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',function(e){if(st!=='drag')return;
  (e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(function(v){if(!held)return;mv(v);
    var fx=ptr.x/S,fy=ptr.y/S,c=Math.min(C-1,fx|0),r=Math.min(R-1,fy|0);
    if(Math.abs(fx-c-.5)>.42||Math.abs(fy-r-.5)>.42)return;
    for(;;){var hc=held.i%C,hr=held.i/C|0;if(hc===c&&hr===r)break;step((hr+Math.sign(r-hr))*C+hc+Math.sign(c-hc))}})});
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
function drop(){if(st!=='drag')return;var p=held.i;held=null;tEnd=0;
  if(!steps){st='idle';trail=[];need=1;return}
  an[p]={x:ptr.x,y:ptr.y,t:performance.now(),d:90};solve(false)}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
async function solve(demo){
  var my=++tok;st='go';combo=0;await wait(200);if(my!==tok)return;trail=[];
  for(;;){var G=find(bd);if(!G.length)break;
    G.sort(function(a,b){return Math.max.apply(0,b)-Math.max.apply(0,a)});
    for(var k=0;k<G.length;k++){var q=G[k],sx=0,sy=0;q.forEach(function(j){var p=P(j);sx+=p.x;sy+=p.y});combo++;
      pops.push({q:q,v:bd[q[0]],t:performance.now(),n:combo,x:sx/q.length,y:sy/q.length});q.forEach(function(j){bd[j]=-1});
      msg(combo+' 連！','');await wait(260);if(my!==tok)return}
    var t=performance.now(),mvd=fall(bd);mvd.forEach(function(m){var p=P(m[0]);an[m[1]]={x:p.x,y:p.y,t:t,d:220}});
    if(sky)for(var c=0;c<C;c++){var e=0;for(var r=0;r<R;r++)if(bd[r*C+c]<0)e++;for(r=0;r<e;r++){bd[r*C+c]=Math.random()*K|0;an[r*C+c]={x:(c+.5)*S,y:(r-e+.5)*S,t:t,d:260}}}
    await wait(300);if(my!==tok)return}
  st='done';need=1;var mul=(1+.25*(combo-1))*(combo>=10?2:1);
  if(demo)return msg('示範轉了 '+combo+' 連，走 '+steps+' 步','換你了：按「同一盤再試」，照著走一次');
  if(!combo)return msg('這次沒有連到','三顆同色排成一直線才會消，再試一次');
  if(!sky&&combo>best){best=combo;try{localStorage.setItem('lp_best',best)}catch(e){}$('bs').textContent=best}
  var w=combo>=10?'漲停！':combo>=8?'高手！':combo>=6?'很順！':combo>=4?'不錯！':'';
  msg(w+combo+' 連，走了 '+steps+' 步','在遊戲裡傷害是 ×'+(+mul.toFixed(2)))}
// 電腦示範：每一步只留最好的幾百種走法
function value(b){var s=count(b)*100;for(var i=0;i<N;i++){var x=i%C,v=b[i];if(x<C-1&&b[i+1]===v)s+=3;if(i+C<N&&b[i+C]===v)s+=3;if(x<C-2&&b[i+2]===v)s+=1;if(i+2*C<N&&b[i+2*C]===v)s+=1}return s}
async function plan(b,my){
  var beam=[],top=null,goal=maxC(b);for(var i=0;i<N;i++)beam.push({b:b,p:i,w:[i],v:value(b)});
  for(var d=0;d<34;d++){var nx=[],seen=new Set();
    for(var k=0;k<beam.length;k++){var n=beam[k],x=n.p%C,L=n.w.length,back=L>1?n.w[L-2]:-1,to=[x>0?n.p-1:-1,x<C-1?n.p+1:-1,n.p-C,n.p+C];
      for(var z=0;z<4;z++){var q=to[z];if(q<0||q>=N||q===back)continue;var a=n.b.slice();a[n.p]=a[q];a[q]=n.b[n.p];var key=a.join('')+q;if(seen.has(key))continue;seen.add(key);
        nx.push({b:a,p:q,w:n.w.concat(q),v:value(a)})}}
    nx.sort(function(a,b){return b.v-a.v});beam=nx.slice(0,220);
    if(!top||(beam[0].v/100|0)>(top.v/100|0))top=beam[0];
    if(count(top.b)>=goal)break;
    msg('電腦正在找路線…','');await wait(0);if(my!==tok)return null}
  return top}
async function demo(){if(st==='go'||st==='plan')return;again();var my=++tok;st='plan';msg('電腦正在找路線…','');await wait(30);
  var t=await plan(bd,my);if(!t||my!==tok)return;var w=t.w;held={i:w[0],demo:1};trail=[w[0]];steps=0;ptr=P(w[0]);need=1;msg('看電腦示範，跟著黃線走','');await wait(350);
  for(var k=1;k<w.length;k++){if(my!==tok)return;var a=P(w[k-1]),b=P(w[k]);step(w[k]);
    for(var f=1;f<=6;f++){ptr={x:a.x+(b.x-a.x)*f/6,y:a.y+(b.y-a.y)*f/6};await wait(26);if(my!==tok)return}}
  held=null;solve(true)}
$('nw').onclick=newBd;$('ag').onclick=again;$('dm').onclick=demo;$('bs').textContent=best||'–';
var LM=[[0,'不限時間'],[10,'10 秒'],[5,'5 秒']],li=0;
$('lim').onclick=function(){li=(li+1)%3;this.dataset.v=LM[li][0];this.querySelector('b').textContent=LM[li][1];$('tw').style.visibility=li?'visible':'hidden';again()};
$('sky').onclick=function(){sky=!sky;this.querySelector('b').textContent=sky?'開':'關';again()};
window.addEventListener('resize',size);size();newBd();requestAnimationFrame(loop);
window.__t={find:find,count:count,maxC:maxC,get bd(){return bd},get st(){return st},get combo(){return combo}};
})();
