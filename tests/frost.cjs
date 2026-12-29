const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync('dist/game.js','utf8');
const logic=src.slice(src.indexOf('  let frost=null;'),src.indexOf('  function drawFrost'));
const game=new Function(logic+'function drawFrost(){};return {newFrost,frostStep,pathToHome,state:()=>frost}')();
for(let level=0;level<3;level++)for(let i=0;i<100;i++){
  game.newFrost(level);
  const g=game.state(),path=game.pathToHome(g,k=>!g.mines.has(k));
  assert(path);
  assert.equal(g.mines.size,g.total);
  const mine=[...g.mines][0];
  if(i%2){
    game.frostStep(mine);
    assert.equal(g.hit,mine);
    assert(g.result);
  }else{
    g.mode='lamp';
    game.frostStep(mine);
    assert(g.flags.has(mine));
    for(const k of path.reverse())game.frostStep(k);
    assert(g.result&&g.route);
  }
}
console.log('PASS 300 snow routes');
