import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {answerMatches,defaultAnswerOptions,fresh,advance,parseBundle} from '../src/engine.ts';
import {db} from '../src/db.ts';
import {loadAnswerOptions,saveAnswerOptions} from '../src/answerSettings.ts';

test('global answer options control case and Unicode punctuation independently',()=>{
 const strict={ignoreCase:false,ignorePunctuation:false};
 const tolerant={ignoreCase:true,ignorePunctuation:true};
 assert.ok(answerMatches('  GUTEN   Morgen ',['guten Morgen']));
 assert.ok(!answerMatches('morgen',['Morgen'],strict));
 assert.ok(!answerMatches('Hallo!',['Hallo']));
 assert.ok(answerMatches('„HALLO!“',['Hallo'],tolerant));
 assert.ok(answerMatches('Guten,   Morgen!',['Guten Morgen'],tolerant));
 assert.ok(!answerMatches('Hallo!',['hallo'],{...strict,ignorePunctuation:true}));
 assert.ok(!answerMatches('!!!',['?'],tolerant));
 assert.ok(!answerMatches('schon',['schön'],tolerant));
 assert.ok(!answerMatches('heisse',['heiße'],tolerant));
 assert.ok(answerMatches('scho\u0308n',['schön'],strict));
 assert.ok(!answerMatches('2+2',['22'],tolerant));
});

test('user case preference overrides legacy lesson caseSensitive flags',()=>{
 for(const caseSensitive of [true,false]){
  const lesson=parseBundle({schemaVersion:1,lessons:[{id:'case',version:1,title:'Case',type:'fill-in-the-blank',items:[{id:'a',prompt:'Guten ___',acceptedAnswers:['Morgen'],caseSensitive}]}]}).lessons[0];
  if(lesson.type!=='fill-in-the-blank')throw Error('wrong lesson type');
  assert.ok(answerMatches('morgen',lesson.items[0].acceptedAnswers,defaultAnswerOptions));
  assert.ok(!answerMatches('morgen',lesson.items[0].acceptedAnswers,{...defaultAnswerOptions,ignoreCase:false}));
 }
});

test('manual acceptance records one correct answer and survives reopening the database',async()=>{
 const lesson=parseBundle({schemaVersion:1,lessons:[{id:'manual',version:1,title:'Manual',type:'fill-in-the-blank',items:[{id:'a',prompt:'Ich ___ Anna.',acceptedAnswers:['heiße']}]}]}).lessons[0];
 const before=fresh(lesson);
 assert.ok(!answerMatches('není v seznamu',['heiße']));
 const accepted=advance(before,true);
 await db.progress.put(accepted);
 db.close();await db.open();
 const stored=(await db.progress.get(lesson.id))!;
 assert.equal(stored.correct,1);assert.equal(stored.attempts,1);
 assert.deepEqual(stored.mastered,['a']);assert.deepEqual(stored.queue,[]);assert.deepEqual(stored.deferred,[]);
 await db.progress.delete(lesson.id);
});

test('answer preferences persist independently from lessons and fall back safely for invalid data',async()=>{
 assert.deepEqual(await loadAnswerOptions(),defaultAnswerOptions);
 const options={ignoreCase:false,ignorePunctuation:true};
 await saveAnswerOptions(options);
 db.close();await db.open();
 assert.deepEqual(await loadAnswerOptions(),options);
 await db.settings.put({key:'answer-options',value:'invalid json'});
 assert.deepEqual(await loadAnswerOptions(),defaultAnswerOptions);
 await db.settings.put({key:'answer-options',value:JSON.stringify({ignoreCase:'false'})});
 assert.deepEqual(await loadAnswerOptions(),defaultAnswerOptions);
 db.close();await db.delete();
});
