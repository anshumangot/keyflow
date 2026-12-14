const assert = require('node:assert/strict');
const metrics = require('./metrics');
const cases = [
 [[150,160,60],{wpm:30,accuracy:94}],
 [[0,0,0],{wpm:0,accuracy:100}],
 [[25,50,30],{wpm:10,accuracy:50}],
 [[5,7,15,6],{wpm:4,accuracy:86}],
 [[0,3,15,0],{wpm:0,accuracy:0}],
 [[100,100,30],{wpm:40,accuracy:100}]
];
for(const [args,expected] of cases) assert.deepEqual(metrics(...args),expected);
console.log(`${cases.length} metric tests passed`);
const arcade=require('./arcade-core');
assert.deepEqual(arcade.streaks('abXde','abcde'),{current:2,best:2});
assert.equal(arcade.ghostDistance(60,30),150);
const a=arcade.dailySeed('2026-12-14'),b=arcade.dailySeed('2026-12-14');
assert.deepEqual(Array.from({length:20},a),Array.from({length:20},b));
console.log('3 arcade helper tests passed');
