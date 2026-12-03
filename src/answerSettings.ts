import {z} from 'zod';
import {db} from './db.ts';
import {defaultAnswerOptions,type AnswerOptions} from './engine.ts';

const key='answer-options';
const optionsSchema=z.object({ignoreCase:z.boolean(),ignorePunctuation:z.boolean()});

export async function loadAnswerOptions():Promise<AnswerOptions>{
 const row=await db.settings.get(key);
 if(row){
  try{
   const parsed=optionsSchema.safeParse(JSON.parse(row.value));
   if(parsed.success)return parsed.data;
  }catch{/* An invalid preference must not prevent opening lessons. */}
 }
 return {...defaultAnswerOptions};
}

export async function saveAnswerOptions(options:AnswerOptions){
 const validated=optionsSchema.parse(options);
 await db.settings.put({key,value:JSON.stringify(validated)});
}
