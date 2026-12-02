import test from 'node:test';import assert from 'node:assert/strict';
import {advance,fresh,mergeProgress,type Lesson,type Progress} from '../src/engine.ts';
import {configureFlashcards,currentRun,ensureFlashcards,isValidFlashcardProgress,repeatSession,selectSession,sessionCount,shuffleLesson} from '../src/flashcards.ts';
const lesson=(n=500):Lesson=>({id:'de.large',version:1,title:'Velká lekce',language:'Němčina',description:'',level:'A1',type:'flashcards',items:Array.from({length:n},(_,i)=>({id:String(i+1),front:`Otázka ${i+1}`,back:`Antwort ${i+1}`}))});
function valid(l:Lesson,p:Progress){assert.ok(isValidFlashcardProgress(l,p));}
test('500 cards form ten stable sessions of 50 and an active deck of 15',()=>{
 const l=lesson();const p=fresh(l),f=p.flashcards!;assert.equal(sessionCount(f),10);assert.deepEqual(currentRun(p)!.pool,Array.from({length:50},(_,i)=>String(i+1)));assert.equal(p.queue.length,15);assert.equal(currentRun(p)!.pending.length,35);assert.equal(new Set(Object.values(f.sessions).flatMap(s=>s.pool)).size,500);valid(l,p);
});
test('unknown cards rotate to bottom without admitting new cards; known cards refill at bottom',()=>{
 const l=lesson();let p=fresh(l);const before=structuredClone(currentRun(p)!);p=advance(p,false);assert.deepEqual(p.queue,[...before.queue.slice(1),before.queue[0]]);assert.deepEqual(currentRun(p)!.pending,before.pending);assert.equal(p.mastered.length,0);valid(l,p);
 const q=[...p.queue];const nextNew=currentRun(p)!.pending[0];p=advance(p,true);assert.deepEqual(p.queue,[...q.slice(1),nextNew]);assert.equal(currentRun(p)!.pending.length,34);assert.equal(p.mastered.length,1);valid(l,p);
});
test('deck stays at 15 until the pool empties, then drops to zero and never draws from session 2',()=>{
 const l=lesson();let p=fresh(l);const pool=new Set(currentRun(p)!.pool);for(let learned=1;learned<=50;learned++){
  p=advance(p,true);assert.equal(p.queue.length,Math.min(15,50-learned));assert.equal(currentRun(p)!.pending.length,Math.max(0,35-learned));assert.equal(currentRun(p)!.learned.length,learned);assert.ok(p.queue.every(id=>pool.has(id)));valid(l,p);
 }
 assert.equal(p.queue.length,0);assert.equal(p.flashcards!.sessionIndex,0);assert.equal(p.mastered.length,50);assert.equal(currentRun(advance(p,false))!.learned.length,50);
});
test('repeat includes every card in the same 50-card pool both during and after completion',()=>{
 const l=lesson();let p=fresh(l);for(let i=0;i<12;i++)p=advance(p,true);const pool=[...currentRun(p)!.pool];const known=[...p.mastered];p=repeatSession(p);assert.equal(currentRun(p)!.learned.length,0);assert.equal(currentRun(p)!.run,2);assert.deepEqual(new Set([...p.queue,...currentRun(p)!.pending]),new Set(pool));assert.deepEqual(p.mastered,known);assert.equal(p.queue.length,15);valid(l,p);
 for(let i=0;i<50;i++)p=advance(p,true);assert.equal(p.queue.length,0);p=repeatSession(p);assert.equal(p.queue.length,15);assert.equal(currentRun(p)!.pending.length,35);assert.deepEqual(currentRun(p)!.pool,pool);valid(l,p);
});
test('switching sessions preserves both unfinished decks and does not duplicate mastered cards',()=>{
 const l=lesson();let p=fresh(l);p=advance(p,true);p=advance(p,false);const first=structuredClone(currentRun(p));p=selectSession(p,1);assert.deepEqual(currentRun(p)!.pool,Array.from({length:50},(_,i)=>String(i+51)));p=advance(p,true);const second=structuredClone(currentRun(p));p=selectSession(p,0);assert.deepEqual(currentRun(p),first);p=selectSession(p,1);assert.deepEqual(currentRun(p),second);valid(l,p);
});
test('last session and small lessons use available counts, deck sizes can be changed without losing run',()=>{
 const l=lesson(511);let p=fresh(l);p=selectSession(p,10);assert.equal(currentRun(p)!.pool.length,11);assert.equal(p.queue.length,11);valid(l,p);p=advance(p,true);const learned=[...currentRun(p)!.learned];p=configureFlashcards(p,50,3);assert.equal(p.queue.length,3);assert.equal(currentRun(p)!.pending.length,7);assert.deepEqual(currentRun(p)!.learned,learned);valid(l,p);p=configureFlashcards(p,50,15);assert.equal(p.queue.length,10);valid(l,p);
 const small=lesson(8);assert.equal(fresh(small).queue.length,8);assert.throws(()=>configureFlashcards(p,0,1));assert.throws(()=>configureFlashcards(p,50,51));assert.throws(()=>configureFlashcards(p,1.5,1));assert.throws(()=>selectSession(p,99));
});
test('changing session size and shuffling the lesson rebuild partitions while keeping global knowledge',()=>{
 const l=lesson();let p=advance(fresh(l),true);const known=[...p.mastered];p=configureFlashcards(p,80,20);assert.equal(sessionCount(p.flashcards!),7);assert.equal(p.queue.length,20);assert.deepEqual(p.mastered,known);p=shuffleLesson(p);assert.equal(p.flashcards!.mixed,true);assert.equal(p.flashcards!.sessionIndex,0);assert.deepEqual(p.mastered,known);assert.equal(new Set(p.flashcards!.order).size,500);assert.equal(Object.values(p.flashcards!.sessions).flatMap(s=>s.pool).length,500);assert.equal(currentRun(p)!.learned.length,0);valid(l,p);
});
test('old progress migrates preserving mastery; updates preserve unchanged queues, backups reject broken pools',()=>{
 const l=lesson();const legacy:Progress={lessonId:l.id,version:1,queue:l.items.slice(3).map(i=>i.id),deferred:[],mastered:['1','2','3'],round:1,attempts:3,correct:3,updatedAt:Date.now()};let p=ensureFlashcards(l,legacy);assert.deepEqual(p.mastered,['1','2','3']);assert.equal(currentRun(p)!.learned.length,3);valid(l,p);
 p=advance(p,false);const next=structuredClone(l);next.version=2;next.theory=[{type:'text',text:'Nová teorie'}];const merged=mergeProgress(l,next,p);assert.deepEqual(merged.flashcards,p.flashcards);assert.deepEqual(merged.queue,p.queue);valid(next,merged);
 const broken=structuredClone(p);broken.flashcards!.sessions['0'].pending.push('51');assert.equal(isValidFlashcardProgress(l,broken),false);
});

test('changing part size shuffles the whole lesson while resizing the active deck preserves all remaining order',()=>{
 const l=lesson();let p=advance(fresh(l),true);const f=p.flashcards!;const before=structuredClone(f);const first=p.queue[0];
 p=configureFlashcards(p,50,5);assert.equal(p.queue[0],first);assert.equal(p.queue.length,5);
 for(const [key,run]of Object.entries(p.flashcards!.sessions)){assert.deepEqual([...run.queue,...run.pending],[...before.sessions[key].queue,...before.sessions[key].pending]);assert.deepEqual(run.learned,before.sessions[key].learned);assert.deepEqual(run.pool,before.sessions[key].pool);}
 const random=Math.random;try{Math.random=()=>0;p=configureFlashcards(p,40,5);}finally{Math.random=random;}
 assert.equal(p.flashcards!.mixed,true);assert.notDeepEqual(p.flashcards!.order,before.order);assert.equal(sessionCount(p.flashcards!),13);assert.equal(p.mastered.length,1);assert.equal(currentRun(p)!.learned.length,0);valid(l,p);
});
