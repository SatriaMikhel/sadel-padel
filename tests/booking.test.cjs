const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validate}=require('../booking-rules.js');
const now=new Date('2026-01-01T12:00:00');
const good={name:'Demo',contact:'081234567890',date:'2026-01-02',time:'21:30',duration:90,service:'Court rental',players:'4'};
test('valid session ending at closing',()=>assert.equal(validate(good,now),''));
for(const [name,patch] of Object.entries({'blank name':{name:'  '},'invalid contact':{contact:'abc'},'past date':{date:'2025-12-31'},'past time today':{date:'2026-01-01',time:'11:00'},'after closing':{time:'22:00',duration:120},'bad interval':{time:'10:15'},'bad service':{service:'invalid'}})){
 test(name,()=>assert.notEqual(validate({...good,...patch},now),''));
}
