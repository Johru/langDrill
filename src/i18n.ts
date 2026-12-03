import {english} from './en.ts';
export type Locale='cs'|'en';
const storageKey='slovicko-ui-language';
export function detectLocale(languages:readonly string[]):Locale{
 for(const language of languages){const code=language.toLowerCase().split('-')[0];if(code==='cs'||code==='en')return code;}
 return 'en';
}
function initialLocale():Locale{
 if(typeof window==='undefined')return 'cs';
 try{const saved=localStorage.getItem(storageKey);if(saved==='cs'||saved==='en')return saved;}catch{/* Storage may be disabled. */}
 return detectLocale(navigator.languages);
}
let locale=initialLocale();
const listeners=new Set<()=>void>();
export const getLocale=()=>locale;
export function setLocale(next:Locale){
 if(next!=='cs'&&next!=='en')return;
 try{if(typeof window!=='undefined')localStorage.setItem(storageKey,next);}catch{/* Switching still works for this visit. */}
 if(next===locale)return;locale=next;listeners.forEach(listener=>listener());
}
export function subscribeLocale(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function translate(message:string,values:readonly unknown[]=[],language:Locale=locale):string{
 const template=language==='en'&&Object.hasOwn(english,message)?english[message]:message;
 return template.replace(/\{(\d+)\}/g,(_,index)=>String(values[Number(index)]??''));
}
export const t=translate;
