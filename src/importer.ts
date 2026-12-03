import {t} from './i18n.ts';
import {z} from 'zod';
import {db} from './db.ts';
import {mergeProgress,parseBundle,type Progress} from './engine.ts';
import {isValidFlashcardProgress} from './flashcards.ts';
export type ImportReport={filename:string,added:number,updated:number,skipped:number,errors:string[],status:'success'|'partial'|'error'};
export function storageMessage(error:unknown):string {
 let e=error;for(let i=0;i<5&&e&&typeof e==='object';i++){
  const name='name'in e?String(e.name):'';
  if(name==='QuotaExceededError')return t("V úložišti prohlížeče není dost místa. Ulož si zálohu, smaž nepotřebné lekce a import zopakuj.");
  if(['SecurityError','InvalidStateError','DatabaseClosedError','OpenFailedError'].includes(name))return t("Prohlížeč nepovolil přístup k místnímu úložišti. Zkontroluj nastavení dat webu a zkus aplikaci otevřít v běžném okně.");
  e='inner'in e?e.inner:undefined;
 }
 return t("Změny se nepodařilo uložit do tohoto zařízení. Zkus obnovit stránku a import zopakovat. Pokud problém trvá, zkontroluj volné místo a nastavení prohlížeče.");
}
const cardRunSchema=z.object({pool:z.array(z.string()),queue:z.array(z.string()),pending:z.array(z.string()),learned:z.array(z.string()),run:z.number().int().positive()});
const flashcardPlanSchema=z.object({sessionSize:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),deckSize:z.number().int().positive().max(Number.MAX_SAFE_INTEGER),sessionIndex:z.number().int().nonnegative(),order:z.array(z.string()),mixed:z.boolean(),sessions:z.record(z.string(),cardRunSchema)});
const backupProgressSchema=z.object({flashcards:flashcardPlanSchema.optional(),lessonId:z.string(),version:z.number().int().positive(),queue:z.array(z.string()),deferred:z.array(z.string()),mastered:z.array(z.string()),round:z.number().int().positive(),attempts:z.number().int().nonnegative(),correct:z.number().int().nonnegative(),updatedAt:z.number().finite()});
export async function importText(filename:string,content:string,restore=false):Promise<ImportReport>{
 const result:ImportReport={filename,added:0,updated:0,skipped:0,errors:[],status:'error'};
 if(!content.trim()){result.errors.push(t("Soubor je prázdný. Zkus ho stáhnout znovu nebo vyber jiný balíček lekcí."));return result;}
 let raw:unknown;try{raw=JSON.parse(content.replace(/^\uFEFF/,''));}catch{result.errors.push(t("Soubor nelze přečíst jako JSON. Může být neúplný nebo obsahovat chybu v zápisu (například chybějící čárku či uvozovku). Zkus ho stáhnout znovu nebo požádej autora o opravený soubor."));return result;}
 let parsed:ReturnType<typeof parseBundle>;
 try{parsed=parseBundle(raw);}catch(e){result.errors.push(e instanceof Error?e.message:t("Soubor nemá očekávaný formát balíčku lekcí."));return result;}
 result.errors.push(...parsed.errors);
 if(!parsed.lessons.length){result.errors.unshift(t("Žádnou lekci z tohoto souboru se nepodařilo načíst. Ostatní uložené lekce zůstaly zachované."));return result;}
 const restored:Progress[]=[];
 if(restore){
  if(!raw||typeof raw!=='object'||!('kind'in raw)||raw.kind!=='slovicko-backup'||!('progress'in raw)||!Array.isArray(raw.progress)){result.errors.push(t("Toto není úplná záloha aplikace Slovíčko. Pro běžný modul použij tlačítko Přidat lekce."));return result;}
  if(parsed.errors.length){result.errors.push(t("Záloha je neúplná nebo poškozená. Obnovení jsme neprovedli, aby zůstal zachovaný dosavadní pokrok."));return result;}
  const seen=new Set<string>();
  for(const value of raw.progress){
   const valid=backupProgressSchema.safeParse(value);if(!valid.success){result.errors.push(t("Záloha obsahuje neplatný pokrok. Vyber jinou zálohu; dosavadní data se nezměnila."));return result;}
   const p=valid.data;const l=parsed.lessons.find(l=>l.id===p.lessonId);const all=[...p.queue,...p.deferred,...p.mastered];
   if(!l||p.version!==l.version||seen.has(p.lessonId)||p.correct>p.attempts||(p.flashcards?!isValidFlashcardProgress(l,p):((!p.queue.length&&p.deferred.length)||all.length!==l.items.length||new Set(all).size!==l.items.length||all.some(id=>!l.items.some(i=>i.id===id))))){result.errors.push(t("Pokrok v záloze neodpovídá jejím lekcím. Vyber jinou zálohu; dosavadní data se nezměnila."));return result;}
   seen.add(p.lessonId);restored.push(p);
  }
 }
 let counts={added:0,updated:0,skipped:0};
 try{
  await db.transaction('rw',db.lessons,db.progress,async()=>{
   for(const l of parsed.lessons){
    const old=await db.lessons.get(l.id);
    if(old&&old.version>=l.version&&!restore){counts.skipped++;continue;}
    if(old&&old.version>l.version&&restore)throw new Error('BACKUP_OLDER');
    const p=await db.progress.get(l.id);
    if(old&&p&&!restore)await db.progress.put(mergeProgress(old,l,p));
    await db.lessons.put(l);if(old)counts.updated++;else counts.added++;
   }
   if(restore){await db.progress.bulkDelete(parsed.lessons.map(l=>l.id));await db.progress.bulkPut(restored);}
  });
  Object.assign(result,counts);result.status=result.errors.length?'partial':'success';
 }catch(e){result.errors.push(e instanceof Error&&e.message==='BACKUP_OLDER'?t("Záloha obsahuje starší verzi lekce, než máš v aplikaci. Vyber novější zálohu. Dosavadní data se nezměnila."):storageMessage(e));result.errors.push(t("Z tohoto souboru se neuložila žádná změna."));}
 return result;
}
export async function deleteLesson(id:string){await db.transaction('rw',db.lessons,db.progress,async()=>{await db.progress.delete(id);await db.lessons.delete(id);});}
