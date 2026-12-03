import {t} from './i18n.ts';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Check,Copy,Download,X} from 'lucide-react';
import czechInstructions from './lessonInstructions.md?raw';
import englishInstructions from './lessonInstructions.en.md?raw';
import {useLocale} from './useLocale';

export function LessonInstructions({onClose}:{onClose:()=>void}){
 const locale=useLocale();
 const instructions=locale==='en'?englishInstructions:czechInstructions;
 const dialog=useRef<HTMLDialogElement>(null),preview=useRef<HTMLTextAreaElement>(null);
 const [copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false);
 const downloadUrl=useMemo(()=>URL.createObjectURL(new Blob([instructions],{type:'text/markdown;charset=utf-8'})),[instructions]);
 useEffect(()=>()=>URL.revokeObjectURL(downloadUrl),[downloadUrl]);
 useEffect(()=>{setCopied(false);setCopyError(false);},[locale]);
 useEffect(()=>{
  const el=dialog.current;el?.showModal();
  return()=>{el?.close();};
 },[]);
 async function copy(){
  setCopied(false);setCopyError(false);
  try{await navigator.clipboard.writeText(instructions);setCopied(true);}
  catch{setCopyError(true);preview.current?.focus();preview.current?.select();}
 }
 return <dialog ref={dialog} className="instructions-dialog" aria-labelledby="instructions-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}>
  <div className="modal-title"><h2 id="instructions-title">{t("Instrukce pro AI")}</h2><button className="icon-btn" aria-label={t("Zavřít instrukce")} autoFocus onClick={onClose}><X/></button></div>
  <p>{t("Zkopíruj návod do své AI nebo jí přilož soubor Markdown. Doplň jazyk, téma a počet otázek. Vytvořený JSON pak nahraj přes Přidat lekce.")}</p>
  <div className="instructions-actions"><button className="primary" onClick={()=>void copy()}>{copied?<Check size={18}/>:<Copy size={18}/>}{t("Zkopírovat instrukce")}</button><a className="secondary" href={downloadUrl} download={locale==='en'?'slovicko-ai-instructions.md':'slovicko-instrukce-pro-ai.md'}><Download size={18}/>{t("Stáhnout .md")}</a></div>
  <div role="status" className="instructions-status">{copied?t("Instrukce jsou ve schránce."):copyError?t("Kopírování se nepodařilo. Text je označený; zkopíruj ho ručně nebo stáhni soubor .md."):''}</div>
  <label htmlFor="instructions-preview">{t("Náhled instrukcí")}</label><textarea ref={preview} id="instructions-preview" readOnly value={instructions} spellCheck={false}/>
 </dialog>;
}
