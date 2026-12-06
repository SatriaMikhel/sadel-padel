const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validate}=require('../booking-rules.js');
const now=new Date('2026-01-01T12:00:00');
const good={name:'Demo',contact:'081234567890',date:'2026-01-02',time:'21:30',duration:90,service:'Court rental',players:'4'};
test('valid session ending at closing',()=>assert.equal(validate(good,now),''));
for(const [name,patch] of Object.entries({'blank name':{name:'  '},'invalid contact':{contact:'abc'},'past date':{date:'2025-12-31'},'past time today':{date:'2026-01-01',time:'11:00'},'after closing':{time:'22:00',duration:120},'bad interval':{time:'10:15'},'bad service':{service:'invalid'}})){
 test(name,()=>assert.notEqual(validate({...good,...patch},now),''));
}

test('reject non-existent calendar dates', () => {
  for (const date of ['2026-02-29', '2026-02-30', '2026-04-31', '2026-13-01', '2026-00-01']) {
    assert.notEqual(validate({...good, date}, now), '', date);
  }
});
test('accept real leap day', () => assert.equal(validate({...good, date:'2028-02-29'}, now), ''));
test('opening boundary', () => assert.equal(validate({...good, time:'06:00', duration:120}, now), ''));
test('before opening', () => assert.notEqual(validate({...good, time:'05:30'}, now), ''));
test('latest start ending at closing', () => assert.equal(validate({...good, time:'22:00', duration:60}, now), ''));
test('unsupported duration', () => assert.notEqual(validate({...good, duration:30}, now), ''));
test('unsupported player count', () => assert.notEqual(validate({...good, players:'6'}, now), ''));
test('reject invalid minute', () => assert.notEqual(validate({...good, time:'10:60'}, now), ''));

// Live timing and validation share exactly the same time rules.
const { sessionTiming } = require('../booking-rules.js');
test('timing opening boundary', () => assert.deepEqual(sessionTiming('06:00',60), {error:'',start:360,end:420}));
test('timing closing boundary', () => assert.deepEqual(sessionTiming('21:30',90), {error:'',start:1290,end:1380}));
test('timing rejects overrun', () => assert.match(sessionTiming('21:30',120).error,/melewati/));
test('timing rejects malformed input', () => assert.notEqual(sessionTiming('10:60',60).error,''));
test('timing rejects unsupported duration', () => assert.notEqual(sessionTiming('10:00',45).error,''));
