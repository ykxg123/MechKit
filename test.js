const {jaw,gear,life,convert}=require('./core');
const assert=require('node:assert/strict');
assert.equal(jaw(100,40,40,35).width,72);
assert.equal(jaw(100,40,40,100).travel,30);
assert.equal(jaw(100,40,40,75).contact,true);
assert.equal(jaw(100,30,20,100).gap,10);
assert.equal(jaw(100,30,20,100).reachable,false);
assert.equal(jaw(100,0,100,0).contact,true);
assert.throws(()=>jaw(10,10,5,0));
assert.throws(()=>jaw(40,10,50,0));
assert.deepEqual(gear(2,20,32),[40,64,52,1.6,44,35,2*Math.PI]);
assert.deepEqual(life(20,2,1000,3),[1000,1e6/60]);
assert.ok(Math.abs(life(8,1,500,10/3)[0]-1024)<1e-9);
assert.equal(convert(1,25.4,1),25.4);
assert.equal(convert(1000,.001,1),1);
console.log('13 checks passed');
const fixed=jaw(100,40,40,100,8);
assert.deepEqual([fixed.first,fixed.left,fixed.right,fixed.width,fixed.canClose],[22,16,0,56,false]);
const sliding=jaw(100,40,40,65,8,1);
assert.deepEqual([sliding.left,sliding.right,sliding.center],[8,0,4]);
assert.equal(jaw(100,40,40,75,-8,1).both,true);
assert.equal(jaw(100,0,40,0,30,1).right,0);
assert.throws(()=>jaw(100,20,40,0,-31));
let cases=0;
for(const e of [-30,-8,0,8,30])
for(const mode of [0,1])
for(const S of [0,15,22,29,30,40,50])
for(let u=0;u<=100;u++){
 const a=jaw(100,S,40,u,e,mode),mirror=jaw(100,S,40,u,-e,mode);
 assert.ok(a.left>=0 && a.right>=0 && a.travel<=S);
 assert.ok(Math.abs(a.width-40-a.left-a.right)<1e-8);
 assert.equal(a.left,mirror.right);
 assert.equal(a.right,mirror.left);
 if(u===100)assert.equal(a.both,Boolean(a.canClose));
 cases++;
}
console.log(cases,'offset scenarios passed')
const {fit,bolts,grades,speeds}=require('./core');
assert.equal(speeds(20,32,120),-75);
assert.equal(speeds(32,20,75),-120);
assert.deepEqual(bolts[5],[10,1.5,16,6.4]);
assert.equal(bolts.length,13);
assert.throws(()=>fit(3,'h6'));assert.throws(()=>fit(50.01,'p6'));
assert.throws(()=>fit(20,'k6'));
for(const [d,H] of [[6,12],[10,15],[18,18],[30,21],[50,25]]){
 for(const g of grades){
  const x=fit(d,g);
  assert.equal(x.H,H);assert.equal(x.kind,({f7:0,h6:0,n6:1,p6:2})[g]);
  assert.ok(x.lo<x.hi && x.min<x.max);
 }
 if(d!==50)assert.ok(fit(d+.001,'h6').H>H);
}
assert.deepEqual(fit(20,'h6'),{H:21,lo:-13,hi:0,min:0,max:34,kind:0});
assert.deepEqual(fit(20,'n6'),{H:21,lo:15,hi:28,min:-28,max:6,kind:1});
assert.deepEqual(fit(20,'p6'),{H:21,lo:22,hi:35,min:-35,max:-1,kind:2});
console.log('Size boundaries, fit types and speed ratio passed');
