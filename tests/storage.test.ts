import 'fake-indexeddb/auto';
import test from 'node:test';import assert from 'node:assert/strict';
import {db,initialize}from'../src/db.ts';
import {importText,deleteLesson,storageMessage}from'../src/importer.ts';
import {parseBundle,fresh,advance}from'../src/engine.ts';
import {example}from'../src/examples.ts';
import {repeatSession,currentRun}from'../src/flashcards.ts';

test('import and dashboard deletion preserve other lessons, handle failures honestly and keep deleted samples deleted',async()=>{
 await initialize();
 const sample=parseBundle(example).lessons[0];const other=parseBundle(example).lessons[1];
 const p=advance(fresh(sample),true);const otherP=advance(fresh(other),true);
 await db.progress.bulkPut([p,otherP]);
 const text=(lessons:unknown[])=>JSON.stringify({schemaVersion:1,lessons});
 const malformed=await importText('broken.json','{"lessons":');
 assert.equal(malformed.status,'error');assert.match(malformed.errors[0],/JSON/);assert.equal(await db.lessons.count(),2);
 const wrong=await importText('other.json','{"schemaVersion":1,"words":[]}');assert.match(wrong.errors[0],/seznam lekcí/);
 const empty=await importText('empty.json',text([]));assert.match(empty.errors[0],/prázdný/);
 const unknown=await importText('unknown.json',text([{...sample,id:'bad',type:'unsupported'}]));assert.match(unknown.errors.join(' '),/Neznámý typ cvičení/);
 const bad=structuredClone(sample) as any;bad.id='bad';delete bad.items[0].back;
 const valid={...sample,id:'qa.new',title:'Nová testovací lekce'};
 const partial=await importText('partial.json',text([valid,bad]));assert.equal(partial.status,'partial');assert.equal(partial.added,1);assert.match(partial.errors[0],/Otázka 1:.*odpověď kartičky/);
 const duplicate=await importText('same.json',text([valid]));assert.equal(duplicate.status,'success');assert.equal(duplicate.skipped,1);assert.deepEqual(await db.progress.get(sample.id),p);
 const updated={...sample,version:sample.version+1,title:'Aktualizovaná lekce'};
 const success=await importText('updated.json',text([updated]));assert.equal(success.updated,1);assert.deepEqual((await db.progress.get(sample.id))?.mastered,p.mastered);
 const backup={kind:'slovicko-backup',schemaVersion:1,lessons:[updated,other,valid],progress:[await db.progress.get(sample.id),otherP]};
 const malformedBackup=await importText('bad-backup.json',JSON.stringify({...backup,progress:[null]}),true);assert.equal(malformedBackup.status,'error');assert.ok(await db.progress.get(sample.id));
 const restored=await importText('backup.json',JSON.stringify(backup),true);assert.equal(restored.status,'success');assert.deepEqual(await db.progress.get(other.id),otherP);
 const repeated=repeatSession((await db.progress.get(sample.id))!);await db.progress.put(repeated);
 const repeatedBackup={...backup,progress:[repeated,otherP]};
 const restoreQueue=await importText('queue-backup.json',JSON.stringify(repeatedBackup),true);assert.equal(restoreQueue.status,'success');assert.deepEqual(await db.progress.get(sample.id),repeated);
 const invalidPool=structuredClone(repeatedBackup);invalidPool.progress[0]!.flashcards!.sessions['0'].pending.push('missing-id');
 const rejectPool=await importText('invalid-pool.json',JSON.stringify(invalidPool),true);assert.equal(rejectPool.status,'error');assert.deepEqual(await db.progress.get(sample.id),repeated);
 db.close();await db.open();assert.deepEqual(currentRun((await db.progress.get(sample.id))!),currentRun(repeated));
 const emptyFile=await importText('empty-file.json','  ');assert.match(emptyFile.errors[0],/Soubor je prázdný/);
 // A simulated disk-full failure after an earlier lesson write must roll back the entire file.
 const hook=()=>{throw new DOMException('full','QuotaExceededError');};
 db.lessons.hook('creating',hook);
 const failed=await importText('disk-full.json',text([{...updated,version:updated.version+1,title:'Must roll back'},{...valid,id:'new-on-full'}]));
 db.lessons.hook('creating').unsubscribe(hook);
 assert.equal(failed.status,'error');assert.equal(failed.added+failed.updated+failed.skipped,0);assert.match(failed.errors.join(' '),/není dost místa/);assert.equal((await db.lessons.get(sample.id))?.version,updated.version);
 // A failed deletion must not lose progress from the same transaction.
 const deleteHook=()=>{throw new Error('delete failed');};db.lessons.hook('deleting',deleteHook);
 await assert.rejects(deleteLesson(sample.id));db.lessons.hook('deleting').unsubscribe(deleteHook);
 assert.ok(await db.lessons.get(sample.id));assert.ok(await db.progress.get(sample.id));
 await deleteLesson(sample.id);assert.equal(await db.lessons.get(sample.id),undefined);assert.equal(await db.progress.get(sample.id),undefined);assert.deepEqual(await db.progress.get(other.id),otherP);assert.ok(await db.lessons.get(other.id));
 await initialize();assert.equal(await db.lessons.get(sample.id),undefined);
 await deleteLesson(other.id);await deleteLesson(valid.id);assert.equal(await db.lessons.count(),0);await initialize();assert.equal(await db.lessons.count(),0);
 db.close();await db.delete();
});
test('storage errors are translated without exposing low-level messages',()=>{
 assert.match(storageMessage({name:'DexieError',inner:{name:'QuotaExceededError'}}),/není dost místa/);
 assert.match(storageMessage({name:'SecurityError'}),/nepovolil přístup/);
 assert.doesNotMatch(storageMessage(new Error('secret technical trace')),/secret/);
});
