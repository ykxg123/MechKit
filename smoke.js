// Minimal DOM harness. Does not emulate browser layout or print.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes={},window={},inputs=[];
const document={documentElement:{},querySelectorAll:()=>inputs,querySelector:q=>{
 if(q==='#play'&&!nodes['#action']?.innerHTML)return null;
 if(q==='input[type=range]')return inputs[3];
 return nodes[q]??={};
}};
const context=vm.createContext({document,window,clearInterval,setInterval});
const run=code=>vm.runInContext(code,context);
nodes['#inputs']={set innerHTML(html){
 inputs.length=0;
 for(const field of html.matchAll(/<input [^>]+>|<select>.*?<\/select>/g)){
 const value=field[0].match(/value="([^"]*)" selected/)||field[0].match(/value="([^"]*)"/);
 inputs.push({value:value[1],validity:{valid:true}});
 }
}};
for(const file of ['core.js','app.js'])run(fs.readFileSync(file,'utf8'));
const contains=(q,s)=>assert.ok(nodes[q].innerHTML.includes(s),s);
contains('#metrics','72');
inputs[3].value='100';run('draw()');contains('#scene','已接触');
inputs[1].value='15';run('draw()');contains('#scene','行程不足');
inputs[0].value='20';run('draw()');assert.ok(nodes['#print'].disabled);
nodes['#reset'].onclick();
for(const i of [0,1,2,3]){
 run('change('+i+')');
 contains('#metrics',['72','52','125','0.1'][i]);
 for(let j=0;j<2;j++){
 nodes['#lang'].onclick();
 contains('#scene','</svg>');
 assert.doesNotMatch(nodes['#scene'].innerHTML,/undefined|NaN|Infinity/);
 }
}
run('category=3; memory[3]=null; mount()');contains('#metrics','1000000');
run('change(1); change(3); report()');contains('#metrics','1000000');
console.log('UI logic passed')
run('change(0)');
inputs[3].value='100';inputs[4].value='8';run('draw()');
contains('#scene','右爪接触');contains('#metrics','16');contains('#math','55%');
inputs[5].value='1';run('draw()');contains('#scene','双侧已接触');
nodes['#lang'].onclick();contains('#scene','Both contact');
inputs[4].value='40';run('draw()');assert.ok(nodes['#print'].disabled);
nodes['#reset'].onclick();assert.ok(!nodes['#print'].disabled);
console.log('Offset UI scenarios passed')
nodes['#lang'].onclick();
run('change(4)');
for(let j=0;j<13;j++){
 inputs[0].value=String(j);run('draw()');contains('#scene','M'+require('./core').bolts[j][0]);
}
run('change(5)');contains('#metrics','34');
inputs[1].value='2';run('draw()');contains('#scene','过渡配合');
let saved;
context.localStorage={setItem:(k,v)=>{saved=JSON.parse(v)}};
nodes['#save'].onclick();assert.equal(saved[0].v[1],2);
run('change(1); restore(0)');contains('#scene','过渡配合');
for(let i=0;i<31;i++)nodes['#save'].onclick();
assert.equal(saved.length,30);run('removeRecord(0)');assert.equal(saved.length,29);
run('change(1)');contains('#scene','id="driven"');contains('#metrics','-75');
let time=0,frameTick;
context.performance={now:()=>time};context.setInterval=fn=>{frameTick=fn;return 10};
for(const q of ['#driver','#driven'])nodes[q]={getAttribute:()=>360,setAttribute(k,v){this.rotation=parseFloat(v.slice(7))}};
run('play()');time=100;frameTick();
assert.ok(nodes['#driver'].rotation>0);
assert.equal(nodes['#driven'].rotation/nodes['#driver'].rotation,-.625);
run('stop()');
console.log('All bolt choices, offset history, fit restore, record limit and gear playback passed');
const prior=nodes['#driver'].rotation;
run('play()');time=150;frameTick();run('stop()');
assert.ok(nodes['#driver'].rotation>prior);
