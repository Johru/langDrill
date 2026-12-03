import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {english} from '../src/en.ts';
import {detectLocale,getLocale,setLocale,subscribeLocale,translate} from '../src/i18n.ts';
import {parseBundle} from '../src/engine.ts';
import {storageMessage} from '../src/importer.ts';

test('locale detection respects language priority and supported regional variants',()=>{
 assert.equal(detectLocale(['cs-CZ','en-US']),'cs');
 assert.equal(detectLocale(['en-GB','cs']),'en');
 assert.equal(detectLocale(['de-DE','cs-CZ']),'cs');
 assert.equal(detectLocale(['fr-FR']),'en');
 assert.equal(detectLocale([]),'en');
});

test('English translations retain interpolation placeholders and user text',()=>{
 const placeholders=(s:string)=>[...s.matchAll(/\{\d+\}/g)].map(m=>m[0]).sort();
 for(const [key,value]of Object.entries(english)){
  assert.ok(value.trim(),`Empty translation: ${key}`);
  assert.deepEqual(placeholders(value),placeholders(key),`Placeholders differ: ${key}`);
 }
 assert.equal(translate('Část {0}/{1}',[2,10],'en'),'Section 2/10');
 assert.equal(translate('Lekce „{0}“',['Moje česká lekce'],'en'),'Lesson “Moje česká lekce”');
 assert.equal(translate('Přidat lekce',[],'cs'),'Přidat lekce');
 assert.equal(translate('My imported content',[],'en'),'My imported content');
 assert.equal(translate('constructor',[],'en'),'constructor');
});

test('switching locale translates runtime validation and storage errors without changing lesson data',()=>{
 const before=getLocale();let notifications=0;const unsubscribe=subscribeLocale(()=>notifications++);
 try{
  setLocale('en');
  assert.match(storageMessage({name:'QuotaExceededError'}),/Browser storage is full/);
  assert.throws(()=>parseBundle({schemaVersion:2}),/not supported/);
  const result=parseBundle({schemaVersion:1,lessons:[{id:'cs.user',version:1,title:'Moje lekce',language:'Němčina',type:'flashcards',items:[{id:'a',front:'České zadání',back:'Hallo'}]},{id:'invalid',version:1,title:'Vadná',type:'fill-in-the-blank',items:[{id:'x',prompt:'Chybí mezera',acceptedAnswers:['a']}]}]});
  assert.equal(result.lessons[0].title,'Moje lekce');
  assert.equal(result.lessons[0].language,'Němčina');
  assert.match(result.errors[0],/Lesson “Vadná”: Question 1: The sentence must contain exactly one/);
  setLocale('cs');
  assert.match(storageMessage({name:'QuotaExceededError'}),/není dost místa/);
  assert.ok(notifications>=1);
 }finally{unsubscribe();setLocale(before);}
});

test('both language versions of AI instructions provide valid separate exercise examples and theory',()=>{
 for(const file of ['lessonInstructions.md','lessonInstructions.en.md']){
  const markdown=readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
  const examples=[...markdown.matchAll(/```json\s*\r?\n([\s\S]*?)```/g)];
  assert.equal(examples.length,1);
  const parsed=parseBundle(JSON.parse(examples[0][1]));
  assert.deepEqual(parsed.errors,[]);
  assert.deepEqual(parsed.lessons.map(l=>l.type),['flashcards','fill-in-the-blank']);
  assert.ok(parsed.lessons.every(l=>l.theory?.length));
 }
});
