import {useEffect,useRef,useState} from 'react';
import {Check,Copy,Download,X} from 'lucide-react';
import instructions from './lessonInstructions.md?raw';

export function LessonInstructions({onClose}:{onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),preview=useRef<HTMLTextAreaElement>(null);
 const [copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false);
 const [downloadUrl]=useState(()=>URL.createObjectURL(new Blob([instructions],{type:'text/markdown;charset=utf-8'})));
 useEffect(()=>{
  const el=dialog.current;el?.showModal();
  return()=>{el?.close();URL.revokeObjectURL(downloadUrl);};
 },[downloadUrl]);
 async function copy(){
  setCopied(false);setCopyError(false);
  try{await navigator.clipboard.writeText(instructions);setCopied(true);}
  catch{setCopyError(true);preview.current?.focus();preview.current?.select();}
 }
 return <dialog ref={dialog} className="instructions-dialog" aria-labelledby="instructions-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}>
  <div className="modal-title"><h2 id="instructions-title">Instrukce pro AI</h2><button className="icon-btn" aria-label="Zavřít instrukce" autoFocus onClick={onClose}><X/></button></div>
  <p>Zkopíruj návod do své AI nebo jí přilož soubor Markdown. Doplň jazyk, téma a počet otázek. Vytvořený JSON pak nahraj přes Přidat lekce.</p>
  <div className="instructions-actions"><button className="primary" onClick={()=>void copy()}>{copied?<Check size={18}/>:<Copy size={18}/>}Zkopírovat instrukce</button><a className="secondary" href={downloadUrl} download="slovicko-instrukce-pro-ai.md"><Download size={18}/>Stáhnout .md</a></div>
  <div role="status" className="instructions-status">{copied?'Instrukce jsou ve schránce.':copyError?'Kopírování se nepodařilo. Text je označený; zkopíruj ho ručně nebo stáhni soubor .md.':''}</div>
  <label htmlFor="instructions-preview">Náhled instrukcí</label><textarea ref={preview} id="instructions-preview" readOnly value={instructions} spellCheck={false}/>
 </dialog>;
}
