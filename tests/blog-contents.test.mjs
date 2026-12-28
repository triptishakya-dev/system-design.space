import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/blog/_components/contents-model.ts','utf8');
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const exports = {};
vm.runInNewContext(compiled,{exports});
const select = exports.currentSectionIndex;
test('chooses the last section above the reading line in either scroll direction', () => {
 assert.equal(select([200,600,900],100,false),-1);
 assert.equal(select([-250,90,430],100,false),1);
 assert.equal(select([-900,-500,80],100,false),2);
 assert.equal(select([-250,101,430],100,false),0);
});
test('reaches a short final section at the article end', () => {
 assert.equal(select([-500,-100,300],100,true),2);
 assert.equal(select([],100,true),-1);
});
