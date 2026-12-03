import {t} from './i18n.ts';
import type {Lesson,Progress} from './engine.ts';
import {shuffle} from './engine.ts';
export type CardRun={pool:string[],queue:string[],pending:string[],learned:string[],run:number};
export type FlashcardPlan={sessionSize:number,deckSize:number,sessionIndex:number,order:string[],mixed:boolean,sessions:Record<string,CardRun>};
const positive=(n:number)=>Number.isSafeInteger(n)&&n>0;
export function sessionCount(f:FlashcardPlan){return Math.ceil(f.order.length/f.sessionSize);}
export function sessionPool(f:FlashcardPlan,index:number){return f.order.slice(index*f.sessionSize,(index+1)*f.sessionSize);}
export function currentRun(p:Progress){const f=p.flashcards;return f?.sessions[String(f.sessionIndex)];}
function createRun(pool:string[],deckSize:number,learned:string[]=[],run=1):CardRun{
 const known=pool.filter(id=>learned.includes(id));const available=shuffle(pool.filter(id=>!known.includes(id)));
 return {pool:[...pool],queue:available.slice(0,deckSize),pending:available.slice(deckSize),learned:known,run};
}
function sync(p:Progress,f:FlashcardPlan):Progress{const run=f.sessions[String(f.sessionIndex)];return {...p,flashcards:f,queue:[...run.queue],deferred:[],round:run.run,updatedAt:Date.now()};}
function makePlan(p:Progress,order:string[],sessionSize:number,deckSize:number,mixed:boolean,known:string[]=[]):Progress{
 if(!positive(sessionSize)||!positive(deckSize)||deckSize>sessionSize)throw new Error(t("Zadej celé kladné počty. Velikost balíčku nesmí být větší než počet karet v jedné části."));
 const f:FlashcardPlan={sessionSize,deckSize,sessionIndex:0,order:[...order],mixed,sessions:{}};
 for(let i=0;i<sessionCount(f);i++)f.sessions[String(i)]=createRun(sessionPool(f,i),deckSize,known);
 return sync(p,f);
}
export function ensureFlashcards(l:Lesson,p:Progress):Progress{
 if(l.type!=='flashcards'||p.flashcards)return p;
 const next=makePlan(p,l.items.map(i=>i.id),50,15,false,p.mastered);
 const f=next.flashcards!;const first=Object.keys(f.sessions).find(k=>f.sessions[k].queue.length);
 return first===undefined?next:selectSession(next,Number(first));
}
export function configureFlashcards(p:Progress,sessionSize:number,deckSize:number):Progress{
 const f=p.flashcards;if(!f)throw new Error(t("Nejdřív otevři kartičkovou lekci."));
 if(!positive(sessionSize)||!positive(deckSize)||deckSize>sessionSize)throw new Error(t("Zadej celé kladné počty. Velikost balíčku nesmí být větší než počet karet v jedné části."));
 if(f.sessionSize!==sessionSize)return makePlan(p,shuffle(f.order),sessionSize,deckSize,true);
 const sessions=Object.fromEntries(Object.entries(f.sessions).map(([key,s])=>{const remaining=[...s.queue,...s.pending];return [key,{...s,queue:remaining.slice(0,deckSize),pending:remaining.slice(deckSize)}];}));
 return sync(p,{...f,deckSize,sessions});
}
export function selectSession(p:Progress,index:number):Progress{
 const f=p.flashcards;if(!f||!Number.isInteger(index)||index<0||index>=sessionCount(f))throw new Error(t("Tato část není v lekci dostupná."));
 return sync(p,{...f,sessionIndex:index});
}
export function repeatSession(p:Progress):Progress{
 const f=p.flashcards;if(!f)return p;const s=currentRun(p)!;
 const next=createRun(s.pool,f.deckSize,[],s.run+1);
 return sync(p,{...f,sessions:{...f.sessions,[String(f.sessionIndex)]:next}});
}
export function shuffleLesson(p:Progress):Progress{
 const f=p.flashcards;if(!f)return p;
 return makePlan(p,shuffle(f.order),f.sessionSize,f.deckSize,true);
}
export function advanceFlashcard(p:Progress,ok:boolean):Progress{
 const f=p.flashcards;const s=currentRun(p);if(!f||!s?.queue.length)return p;
 const [id,...rest]=s.queue;const pending=[...s.pending];const queue=ok?rest:[...rest,id];
 while(queue.length<f.deckSize&&pending.length)queue.push(pending.shift()!);
 const next={...s,queue,pending,learned:ok?[...s.learned,id]:s.learned};
 const mastered=p.mastered.filter(i=>i!==id);if(ok)mastered.push(id);
 return sync({...p,mastered,attempts:p.attempts+1,correct:p.correct+Number(ok)},{...f,sessions:{...f.sessions,[String(f.sessionIndex)]:next}});
}
export function reconcileFlashcards(old:Lesson,next:Lesson,p:Progress,mastered:string[]):Progress{
 if(next.type!=='flashcards')throw new Error(t("Tato lekce není kartičková."));
 const oldF=p.flashcards;const available=next.items.map(i=>i.id);const valid=new Set(available);
 const previousOrder=oldF?.order??old.items.map(i=>i.id);const order=[...previousOrder.filter(id=>valid.has(id)),...available.filter(id=>!previousOrder.includes(id))];
 const base={...p,version:next.version,mastered};
 let result=makePlan(base,order,oldF?.sessionSize??50,oldF?.deckSize??15,oldF?.mixed??false,mastered);
 if(oldF){
  const oldItems=new Map(old.items.map(i=>[i.id,JSON.stringify(i)]));const unchanged=new Set(next.items.filter(i=>oldItems.get(i.id)===JSON.stringify(i)).map(i=>i.id));
  const f=result.flashcards!;
  for(const [key,run]of Object.entries(f.sessions)){
   const before=oldF.sessions[key];
   if(before&&JSON.stringify(before.pool)===JSON.stringify(run.pool)&&run.pool.every(id=>unchanged.has(id)))f.sessions[key]=structuredClone(before);
  }
  f.sessionIndex=Math.min(oldF.sessionIndex,sessionCount(f)-1);result=sync(result,f);
 }
 return result;
}
/** Structural types have already been validated by the backup schema. */
export function isValidFlashcardProgress(l:Lesson,p:Progress):boolean{
 const f=p.flashcards;if(l.type!=='flashcards'||!f||f.deckSize>f.sessionSize)return false;
 const ids=new Set(l.items.map(i=>i.id));
 if(f.order.length!==ids.size||new Set(f.order).size!==ids.size||f.order.some(id=>!ids.has(id))||new Set(p.mastered).size!==p.mastered.length||p.mastered.some(id=>!ids.has(id)))return false;
 const count=sessionCount(f);if(f.sessionIndex>=count||Object.keys(f.sessions).length!==count)return false;
 for(let i=0;i<count;i++){
  const s=f.sessions[String(i)];if(!s||JSON.stringify(s.pool)!==JSON.stringify(sessionPool(f,i)))return false;
  const all=[...s.queue,...s.pending,...s.learned];const pool=new Set(s.pool);
  if(all.length!==pool.size||new Set(all).size!==pool.size||all.some(id=>!pool.has(id))||s.queue.length!==Math.min(f.deckSize,s.queue.length+s.pending.length))return false;
 }
 const active=f.sessions[String(f.sessionIndex)];
 return !p.deferred.length&&p.round===active.run&&JSON.stringify(p.queue)===JSON.stringify(active.queue);
}
