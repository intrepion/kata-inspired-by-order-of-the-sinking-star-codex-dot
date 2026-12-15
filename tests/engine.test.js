import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,step,won} from '../src/engine.js';
const corridor={map:['#########','#.......#','#########'],heroes:[{role:'warden',pos:[2,1]}],crystals:[[3,1]],exits:[[6,1]]};
test('Warden pushes one object and never a chain; blocked input is a no-op',()=>{let s=createState(corridor);const next=step(corridor,s,'right');assert.deepEqual(next.heroes[0].pos,[3,1]);assert.deepEqual(next.crystals,[[4,1]]);assert.deepEqual(s.crystals,[[3,1]]);s.crystals.push([4,1]);assert.equal(step(corridor,s,'right'),s);});
test('Tether automatically pulls behind and cannot push ahead',()=>{const l={...corridor,heroes:[{role:'tether',pos:[4,1]}]};const s=createState(l);const next=step(l,s,'right');assert.deepEqual(next.crystals,[[4,1]]);assert.deepEqual(next.heroes[0].pos,[5,1]);assert.equal(step(l,s,'left'),s);});
test('Seer swaps with the first visible object, while walls stop rays',()=>{const l={...corridor,heroes:[{role:'seer',pos:[1,1]}],crystals:[[4,1],[6,1]]};const s=createState(l),n=step(l,s,'right');assert.deepEqual(n.heroes[0].pos,[4,1]);assert.deepEqual(n.crystals,[[1,1],[6,1]]);assert.equal(step(l,s,'up'),s);assert.equal(step(l,s,'left'),s);});
test('Heroes remain distinct objects and can be moved by another hero',()=>{const l={...corridor,heroes:[{role:'warden',pos:[1,1]},{role:'tether',pos:[2,1]}],crystals:[]};const s=step(l,createState(l),'right');assert.deepEqual(s.heroes[1],{role:'tether',pos:[3,1]});assert.equal(won(l,s),false);});
test('Win requires every hero on a separate exit',()=>{const l={...corridor,exits:[[1,1],[2,1]],heroes:[{role:'warden',pos:[1,1]},{role:'seer',pos:[3,1]}],crystals:[]};const s=createState(l);assert.equal(won(l,s),false);s.heroes[1].pos=[2,1];assert.equal(won(l,s),true);});
import {levels} from '../src/levels.js';
import {readFileSync} from 'node:fs';
const solutions=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url),'utf8'));
for(const [n,level] of levels.entries())test(`Passage ${n+1}: authored solution reaches every exit without blocked moves`,()=>{let s=createState(level);for(const [active,dir] of solutions[n]){const selected={...s,active};s=step(level,selected,dir);assert.notEqual(s,selected,`${dir} must succeed`);const cells=[...s.heroes.map(h=>h.pos),...s.crystals].map(p=>p.join(','));assert.equal(new Set(cells).size,cells.length,'objects may not overlap');}assert.equal(won(level,s),true);});
test('a watcher blocks its tile and sees every hero after a swap',()=>{
 const l={map:['########','#......#','#......#','#......#','########'],heroes:[{role:'seer',pos:[1,1]},{role:'warden',pos:[5,1]}],crystals:[],sentinels:[[1,2]],exits:[[5,1],[1,1]]};
 const s=createState(l);assert.equal(step(l,s,'down'),s);const moved=step(l,s,'right');assert.equal(moved.fallen,true);assert.equal(won(l,moved),false);
});

test('invalid directions and moves after watcher capture leave state untouched', () => {
  const watcher = levels.at(-1);
  const initial = createState(watcher);
  assert.equal(step(watcher, initial, 'diagonal'), initial);
  const approached = step(watcher, initial, 'right');
  const captured = step(watcher, approached, 'right');
  assert.equal(captured.fallen, true);
  assert.equal(step(watcher, captured, 'up'), captured);
});
