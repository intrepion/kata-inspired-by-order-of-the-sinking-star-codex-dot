import assert from 'node:assert/strict';
import fs from 'node:fs';

function dom(saved='[]'){
 const nodes=new Map(),dirs=['up','down','left','right','invalid'];
 class N extends EventTarget{
  style={};attrs={};classes=new Set;dataset={};children=[];
  classList={add:k=>this.classes.add(k)};
  setAttribute(k,v){this.attrs[k]=v}replaceChildren(...x){this.children=x}append(...x){this.children.push(...x)}
  matches(s){return s==='input,textarea,select'&&this.input===true;}click(){if(!this.disabled)this.onclick?.();}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new N);return nodes.get(id);};
 const buttons=dirs.map(d=>{const n=get('dir-'+d);n.dataset.dir=d;return n;});
 const window=new EventTarget(),writes=[];
 Object.assign(globalThis,{document:{getElementById:get,createElement:()=>new N,querySelectorAll:()=>buttons},window,Element:N,localStorage:{getItem:()=>saved,setItem:(k,v)=>writes.push([k,JSON.parse(v)])}});
 const key=(key,target)=>{const e=Object.assign(new Event('keydown',{cancelable:true}),{key});if(target)Object.defineProperty(e,'target',{value:target});window.dispatchEvent(e);return e;};
 return {get,key,writes};
}
const f=dom(process.argv[2]==='absent' ? null :
  process.argv[2]==='non-array' ? '{"completed":[0]}' : '[99,"1",-1,1.5,1]');
await import('../../src/app.js');
const {get,key,writes}=f;
assert.equal(get('levels').children[0].attrs['aria-current'],'step');
if(process.argv[2]){
 assert.ok(get('levels').children.every(button=>!button.innerHTML.includes('✓')));
 assert.deepEqual(writes,[]);
 console.log('unusable saved progress falls back to an uncompleted passage list');
 process.exit(0);
}
assert.match(get('levels').children[1].innerHTML,/✓/);
assert.equal(get('levels').children.filter(button=>button.innerHTML.includes('✓')).length,1);
assert.equal(get('undo').disabled,true);
assert.equal(key('z').defaultPrevented,true);
assert.equal(get('moves').textContent,'0');
assert.equal(key('3').defaultPrevented,true);
assert.equal(get('heroes').children[0].attrs['aria-pressed'],'true');
assert.equal(key('Tab',get('hint')).defaultPrevented,false);
get('hint').click();assert.ok(get('status').textContent.length>12);
assert.equal(key('D',Object.assign(get('editor'),{input:true})).defaultPrevented,false);
assert.equal(get('moves').textContent,'0');
get('dir-invalid').click();assert.equal(get('moves').textContent,'0');
assert.equal(key('ArrowUp').defaultPrevented,true);
assert.match(get('status').textContent,/blocked/i);assert.equal(get('moves').textContent,'0');
const solutions=JSON.parse(fs.readFileSync('tests/solutions.json','utf8'));
const first=solutions[0][0];
get('heroes').children[first[0]].click();get('dir-'+first[1]).click();assert.equal(get('moves').textContent,'1');assert.equal(get('undo').disabled,false);
key('z');assert.equal(get('moves').textContent,'0');assert.match(get('status').textContent,/unwound/);
for(let i=0;i<solutions.length;i++){
 assert.equal(get('levels').children[i].attrs['aria-current'],'step');
 if(get('heroes').children.length>1){
   const boardItem=get('board').children.find(e=>e.attrs['aria-label']?.includes('Warden'));
   if(boardItem)boardItem.click();
   assert.equal(key('Tab',get('board')).defaultPrevented,true);
 }
 for(const [hero,dir] of solutions[i]){key(String(hero+1));get('dir-'+dir).click();}
 assert.equal(get('completion').hidden,false,'passage '+i);
 const before=get('moves').textContent;get('dir-right').click();assert.equal(get('moves').textContent,before);
 get('next').click();
}
assert.equal(get('levels').children[0].attrs['aria-current'],'step');
assert.equal(writes.at(-1)[1].length,solutions.length);
get('levels').children.at(-1).click();
key('ArrowRight');
key('ArrowRight');
assert.match(get('status').textContent,/watcher caught/i);
const caughtMoves=get('moves').textContent;
assert.equal(caughtMoves,'2');
key('ArrowUp');
assert.equal(get('moves').textContent,caughtMoves);
assert.match(get('status').textContent,/watcher caught/i);
get('undo').click();
assert.equal(get('moves').textContent,'1');
key('ArrowUp');
assert.equal(get('moves').textContent,'2');
assert.equal(get('status').textContent,'');
key('R');assert.equal(get('moves').textContent,'0');assert.equal(get('completion').hidden,true);
console.log('actual puzzle inputs, all solutions, undo/hint, hero selection, progression and revisit verified');

