import Dexie,{type EntityTable} from 'dexie';
import {example} from './examples.ts';
import {parseBundle,type Lesson,type Progress} from './engine.ts';
export const db=new Dexie('slovicko-v1') as Dexie&{lessons:EntityTable<Lesson,'id'>,progress:EntityTable<Progress,'lessonId'>,settings:EntityTable<{key:string,value:string},'key'>};
db.version(1).stores({lessons:'id,type,language',progress:'lessonId',settings:'key'});
export async function initialize(){
 await db.open();
 await db.transaction('rw',db.settings,db.lessons,db.progress,async()=>{
  const samples=parseBundle(example).lessons;
  if(!await db.settings.get('initialized')){
   await db.lessons.bulkPut(samples);
   await db.settings.put({key:'initialized',value:'yes'});
  }else if(!await db.settings.get('sample-theory-v2')){
   for(const next of samples){
    const old=await db.lessons.get(next.id);
    if(old&&old.version<next.version){
     const p=await db.progress.get(next.id);
     if(p)await db.progress.put({...p,version:next.version});
     await db.lessons.put(next);
    }
   }
  }
  await db.settings.put({key:'sample-theory-v2',value:'yes'});
 });
}
