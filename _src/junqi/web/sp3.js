const J=require('./engine.js');
let r={0:0,1:0,d:0},pl=0;
for(let i=0;i<60;i++){const g=J.newGame({seed:500+i*13,rail:'three'});const b=[J.newBrain(g,0),J.newBrain(g,1)];
 while(!g.over){const ev=J.play(g,J.chooseMove(g,b[g.turn],g.turn?'easy':'normal'));J.observe(b[0],g,ev);J.observe(b[1],g,ev);}
 pl+=g.ply; if(g.over.winner===null)r.d++; else r[g.over.winner]++;}
console.log('說明書規則 normal vs easy',r,'平均步數',Math.round(pl/60));
