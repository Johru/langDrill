import {t} from './i18n.ts';
import { z } from 'zod';
import {ensureFlashcards,advanceFlashcard,reconcileFlashcards,type FlashcardPlan} from './flashcards.ts';
const text=z.string().trim().min(1);
const title={title:text.optional()};
export const theoryBlockSchema=z.discriminatedUnion('type',[
 z.object({...title,type:z.literal('text'),text:text}),
 z.object({...title,type:z.literal('table'),caption:text.optional(),columns:z.array(text).min(1),rows:z.array(z.array(z.string())).min(1)}).refine(b=>b.rows.every(row=>row.length===b.columns.length),'Každý řádek tabulky musí mít stejný počet buněk jako záhlaví.'),
 z.object({...title,type:z.literal('svg'),alt:text,caption:text.optional(),svg:text.max(1000000).refine(s=>{
   if(!/^<svg[\s>]/i.test(s)||!/<\/svg>\s*$/i.test(s)||/<!DOCTYPE|<!ENTITY/i.test(s))return false;
   if(typeof DOMParser==='undefined')return true;
   const doc=new DOMParser().parseFromString(s,'image/svg+xml');
   return !doc.querySelector('parsererror')&&doc.documentElement.localName==='svg'&&doc.documentElement.namespaceURI==='http://www.w3.org/2000/svg';
 },'Obrázek musí obsahovat platné SVG s xmlns="http://www.w3.org/2000/svg" bez DOCTYPE a ENTITY.')})
]);
export type TheoryBlock=z.infer<typeof theoryBlockSchema>;
const base={theory:z.array(theoryBlockSchema).optional(),id:text,version:z.number().int().positive(),title:text,language:text.default('Němčina'),description:z.string().default(''),level:z.string().default('A1')};
export const lessonSchema=z.discriminatedUnion('type',[
 z.object({...base,type:z.literal('flashcards'),items:z.array(z.object({id:text,front:text,back:text})).min(1)}),
 z.object({...base,type:z.literal('fill-in-the-blank'),items:z.array(z.object({id:text,prompt:text.refine(s=>s.split('___').length===2,'Věta musí obsahovat právě jednu mezeru ___.'),acceptedAnswers:z.array(text).min(1),hint:z.string().optional(),explanation:z.string().optional(),caseSensitive:z.boolean().default(false)})).min(1)})
]).superRefine((l,ctx)=>{if(new Set(l.items.map(i=>i.id)).size!==l.items.length)ctx.addIssue({code:'custom',message:'ID otázek se nesmějí opakovat.'});});
export type Lesson=z.infer<typeof lessonSchema>;
export type Progress={flashcards?:FlashcardPlan,lessonId:string,version:number,queue:string[],deferred:string[],mastered:string[],round:number,attempts:number,correct:number,updatedAt:number};
export function shuffle<T>(a:T[]):T[]{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
export function fresh(l:Lesson):Progress{const p:Progress={lessonId:l.id,version:l.version,queue:shuffle(l.items.map(i=>i.id)),deferred:[],mastered:[],round:1,attempts:0,correct:0,updatedAt:Date.now()};return ensureFlashcards(l,p);}
export function advance(p:Progress,ok:boolean):Progress{if(p.flashcards)return advanceFlashcard(p,ok);if(!p.queue.length)return p;const [id,...rest]=p.queue;let deferred=ok?[...p.deferred]:[...p.deferred,id];let queue=rest;let round=p.round;if(!queue.length&&deferred.length){queue=shuffle(deferred);deferred=[];round++;}return {...p,queue,deferred,round,mastered:ok?[...p.mastered,id]:p.mastered,attempts:p.attempts+1,correct:p.correct+Number(ok),updatedAt:Date.now()};}
export type AnswerOptions={ignoreCase:boolean,ignorePunctuation:boolean};
export const defaultAnswerOptions:AnswerOptions={ignoreCase:true,ignorePunctuation:false};
export function answerMatches(value:string,answers:string[],options:AnswerOptions=defaultAnswerOptions){
 const norm=(s:string)=>{
  let t=s.normalize('NFC');
  if(options.ignorePunctuation)t=t.replace(/\p{P}/gu,'');
  t=t.trim().replace(/\s+/g,' ');
  return options.ignoreCase?t.toLocaleLowerCase('de'):t;
 };
 const normalized=norm(value);
 return normalized.length>0&&answers.some(a=>norm(a)===normalized);
}
export function mergeProgress(old:Lesson,next:Lesson,p:Progress):Progress{const oldItems=new Map(old.items.map(i=>[i.id,JSON.stringify(i)]));const same=new Set(next.items.filter(i=>oldItems.get(i.id)===JSON.stringify(i)).map(i=>i.id));const mastered=p.mastered.filter(id=>same.has(id));if(next.type==='flashcards')return reconcileFlashcards(old,next,p,mastered);return {...fresh(next),mastered,queue:shuffle(next.items.filter(i=>!mastered.includes(i.id)).map(i=>i.id)),attempts:p.attempts,correct:p.correct};}
function describeIssue(issue:z.core.$ZodIssue):string {
 const path=issue.path;const field=String(path[path.length-1]??'');
 let where='';
 const itemIndex=path.indexOf('items');const theoryIndex=path.indexOf('theory');
 if(itemIndex>=0&&typeof path[itemIndex+1]==='number')where=t("Otázka {0}: ",[Number(path[itemIndex+1])+1]);
 if(theoryIndex>=0&&typeof path[theoryIndex+1]==='number')where=t("Blok teorie {0}: ",[Number(path[theoryIndex+1])+1]);
 if(issue.code==='custom')return where+t(issue.message);
 if(field==='type')return where+(theoryIndex>=0?t("Neznámý typ teorie. Podporujeme text, tabulky a obrázky SVG."):t("Neznámý typ cvičení. Aplikace podporuje kartičky a doplňování slov. Požádej autora o opravu typu lekce."));
 const fields:Record<string,string>={id:t("identifikátor (id)"),title:t("název lekce"),version:t("verze lekce"),language:t("jazyk"),level:t("úroveň"),description:t("popis"),items:t("seznam otázek"),theory:t("seznam bloků teorie"),front:t("zadání kartičky"),back:t("odpověď kartičky"),prompt:t("věta k doplnění"),acceptedAnswers:t("seznam správných odpovědí"),hint:t("nápověda"),explanation:t("vysvětlení"),caseSensitive:t("rozlišování velkých písmen"),text:t("text teorie"),columns:t("záhlaví tabulky"),rows:t("řádky tabulky"),svg:t("SVG obrázek"),alt:t("slovní popis obrázku"),caption:t("popisek")};
 const label=fields[field]??(path.includes('acceptedAnswers')?t("správná odpověď"):path.includes('rows')?t("buňka tabulky"):t("údaj v lekci"));
 if(field==='version')return where+t("Verze lekce musí být celé číslo alespoň 1.");
 if(issue.code==='too_small')return where+t("Pole „{0}“ nesmí být prázdné.",[label]);
 if(issue.code==='too_big')return where+t("Pole „{0}“ je příliš dlouhé. SVG může mít nejvýše milion znaků.",[label]);
 return where+t("Pole „{0}“ chybí nebo má nesprávný formát. Zkontroluj jej v JSON souboru, případně požádej autora o opravu.",[label]);
}
export function parseBundle(raw:unknown):{lessons:Lesson[],errors:string[]}{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new Error(t("Soubor neobsahuje balíček lekcí. Vyber JSON vytvořený pro aplikaci Slovíčko."));
 const obj=raw as Record<string,unknown>;
 if(obj.schemaVersion!==1)throw new Error(obj.schemaVersion===undefined?t("V souboru chybí označení formátu schemaVersion: 1. Požádej autora o balíček pro Slovíčko."):t("Tuto verzi formátu balíčku aplikace zatím nepodporuje. Potřebuje schemaVersion: 1."));
 if(!Array.isArray(obj.lessons))throw new Error(t("V souboru chybí seznam lekcí (lessons). Vyber celý balíček, ne samostatnou otázku."));
 if(!obj.lessons.length)throw new Error(t("Balíček je prázdný – neobsahuje žádné lekce."));
 const lessons:Lesson[]=[];const errors:string[]=[];
 for(const [index,item]of obj.lessons.entries()){
  const label=item&&typeof item==='object'&&'title'in item&&typeof item.title==='string'?t("Lekce „{0}“",[item.title]):t("Lekce {0}",[index+1]);
  const result=lessonSchema.safeParse(item);
  if(result.success){if(lessons.some(l=>l.id===result.data.id))errors.push(t("{0}: stejné ID už používá jiná lekce v tomto souboru. Přidali jsme jen první výskyt.",[label]));else lessons.push(result.data);}
  else{const descriptions=[...new Set(result.error.issues.map(describeIssue))];errors.push(`${label}: ${descriptions.slice(0,3).join(' ')}${descriptions.length>3?t(" A dalších {0} problémů.",[descriptions.length-3]):''}`);}
 }
 return {lessons,errors};
}
