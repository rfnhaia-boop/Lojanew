const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const assert=require('node:assert/strict');
const ctx={saved:{},futureDate:()=> '2026-12-02',storeDelivery:{fee:6.9},app:{addEventListener(){}},cart:[]};
runInNewContext(readFileSync(require('node:path').join(__dirname,'../juices.js'),'utf8')+'\nthis.api={calculateJuice,juiceAddDays,juiceCartShipping,juiceFlavors,juiceFrequencies};',ctx);
const {calculateJuice,juiceAddDays,juiceCartShipping,juiceFlavors,juiceFrequencies}=ctx.api;
let cases=0;
for(const frequency of Object.keys(juiceFrequencies))for(let cups=1;cups<=4;cups++)for(let mask=1;mask<64;mask++){
 const flavors=juiceFlavors.filter((_,i)=>mask&(1<<i)).map(f=>f.id);
 const r=calculateJuice({frequency,cups,flavors,date:'2026-12-20'});
 assert.equal(r.portions.reduce((s,p)=>s+p.count,0),r.totalCups);
 assert.equal(r.deliveries.reduce((s,d)=>s+d.cups,0),r.totalCups);
 assert.equal(r.deliveries.length,frequency==='monthly'?2:1);
 const amounts={},flavorCounts={};
 for(const d of r.deliveries){
  assert.equal(Object.values(d.flavors).reduce((s,n)=>s+n,0),d.cups);
  for(const [name,g] of Object.entries(d.ingredients)){assert(g>0);amounts[name]=(amounts[name]||0)+g;}
  for(const [id,n] of Object.entries(d.flavors))flavorCounts[id]=(flavorCounts[id]||0)+n;
 }
 assert.equal(JSON.stringify(amounts),JSON.stringify(r.ingredients));
 for(const p of r.portions)assert.equal(flavorCounts[p.id]||0,p.count);
 assert.equal(Math.round(r.total*100),Math.round(r.subtotal*100)+Math.round(r.freight*100));
 if(frequency==='monthly')assert.equal(r.deliveries[1].date,'2027-01-04');
 cases++;
}
assert.equal(juiceAddDays('2028-02-20',15),'2028-03-06');
assert.equal(juiceAddDays('2026-12-20',15),'2027-01-04');
ctx.cart=[{juice:{deliveries:2}}];assert.equal(juiceCartShipping(),13.8);
ctx.cart.push({name:'Banana'});assert.equal(Math.round(juiceCartShipping()*100),2070);
ctx.cart=[];assert.equal(juiceCartShipping(),0);
console.log(`PASS: ${cases} combinations, calendar boundaries and delivery fees.`);
