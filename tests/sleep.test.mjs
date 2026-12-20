import assert from 'node:assert/strict';
import {test} from 'node:test';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../src/lib/sleep.ts', import.meta.url),'utf8');
const js = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}}).outputText;
const {clockMinutes,sleepWindow,averageSleepWindow}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('parse 12-hour and 24-hour times',()=>{
    assert.equal(clockMinutes('12:00 AM'),0);
    assert.equal(clockMinutes('12:00 PM'),720);
    assert.equal(clockMinutes('11:30 pm'),1410);
    assert.equal(clockMinutes('07:15'),435);
});
test('reject invalid and ambiguous times',()=>{
    for(const value of ['','tomorrow','24:00','12:75','0:45 PM','14:20 AM','8']) assert.equal(clockMinutes(value),null);
});
test('calculate across midnight and ignore ambiguous equal times',()=>{
    assert.equal(sleepWindow('23:30','07:15'),465);
    assert.equal(sleepWindow('11:30 PM','7:15 AM'),465);
    assert.equal(sleepWindow('07:00','07:00'),null);
    assert.equal(sleepWindow('13:00','15:00'),120);
});
test('mean of valid recorded intervals only',()=>{
    assert.equal(averageSleepWindow([{sleepStart:'23:00',sleepEnd:'07:00'},{sleepStart:'22:00',sleepEnd:'04:30'},{sleepStart:'?',sleepEnd:'?'}]),'7h 15m');
    assert.equal(averageSleepWindow([]),'—');
});
