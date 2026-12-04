import {t} from './i18n.ts';
import {useEffect,useRef,useState} from 'react';import {Shuffle,Layers,SlidersHorizontal,X} from 'lucide-react';
import type {Progress} from './engine';
import {configureFlashcards,currentRun,selectSession,sessionCount,shuffleLesson} from './flashcards';
type Change=(next:Progress,keepCard?:boolean)=>Promise<boolean>;
function ConfirmRepartition({size,total,deckSize,busy,kind,error,onCancel,onConfirm}:{size:number,total:number,deckSize:number,busy:boolean,error:string,kind:'resize'|'shuffle',onCancel:()=>void,onConfirm:()=>Promise<void>}){
 const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{const el=ref.current;el?.showModal();return()=>el?.close();},[]);
 return <dialog ref={ref} className="repartition-dialog" aria-labelledby="repartition-title" onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}><span className="repartition-icon"><Shuffle size={26}/></span><h2 id="repartition-title">{kind==='resize'?t("Změnit rozdělení lekce?"):t("Promíchat celou lekci?")}</h2><p>{t("Všech ")}<strong>{total} {t(" karet")}</strong> {t(" se znovu promíchá a rozdělí na části nejvýše po ")}<strong>{size} {t(" kartách")}</strong>{t(". Počet částí: ")}<strong>{Math.ceil(total/size)}</strong>.</p><p>{t("Rozehrané fronty a pokrok jednotlivých průchodů se nahradí. Celkový přehled známých karet i statistiky odpovědí zůstanou zachované.")}</p>{deckSize>size&&<p>{t("Velikost balíčku se současně zmenší z ")}{deckSize} {t(" na ")}{size} {t(" karet.")}</p>}{error&&<p className="session-error" role="alert">{error}</p>}<div className="repartition-actions"><button className="secondary" autoFocus disabled={busy} onClick={onCancel}>{t("Ponechat beze změny")}</button><button className="primary" disabled={busy} onClick={()=>void onConfirm()}>{busy?t("Ukládám…"):t("Promíchat a pokračovat")}</button></div></dialog>;
}
export function FlashcardControls({progress:p,busy,onChange}:{progress:Progress,busy:boolean,onChange:Change}){
 const f=p.flashcards!;const s=currentRun(p)!;
 const [settingsOpen,setSettingsOpen]=useState(false);
 const settingsDialog=useRef<HTMLDialogElement>(null),settingsButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!settingsOpen)return;const el=settingsDialog.current;el?.showModal();return()=>el?.close();},[settingsOpen]);
 function closeSettings(){setSettingsOpen(false);requestAnimationFrame(()=>settingsButton.current?.focus());}
 const [sessionSize,setSessionSize]=useState(String(f.sessionSize)),[deckSize,setDeckSize]=useState(String(f.deckSize)),[error,setError]=useState(''),[pending,setPending]=useState<{kind:'resize'|'shuffle',size:number}|null>(null),[dialogError,setDialogError]=useState('');
 const resizeInput=useRef<HTMLInputElement>(null),resizeButton=useRef<HTMLButtonElement>(null),shuffleButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{setSessionSize(String(f.sessionSize));setError('');},[f.sessionSize,p.lessonId]);
 useEffect(()=>{setDeckSize(String(f.deckSize));},[f.deckSize,p.lessonId]);
 const count=sessionCount(f),from=f.sessionIndex*f.sessionSize+1,to=Math.min(from+f.sessionSize-1,f.order.length);
 const complete=Object.values(f.sessions).filter(s=>s.learned.length===s.pool.length).length;
 const changed=Number(sessionSize)!==f.sessionSize;
 function requestResize(){const value=Number(sessionSize);if(!Number.isSafeInteger(value)||value<1){setError(t("Počet karet v jedné části musí být celé číslo alespoň 1."));return;}setError('');setDialogError('');setPending({kind:'resize',size:value});}
 async function resizeDeck(value:string){
  setDeckSize(value);if(!value)return;
  const n=Number(value);if(!Number.isSafeInteger(n)||n<1||n>f.sessionSize){setError(t("Balíček musí mít celé číslo od 1 do {0} karet. Pro větší balíček nejdřív změň velikost části lekce.",[f.sessionSize]));return;}
  setError('');if(n===f.deckSize)return;
  const saved=await onChange(configureFlashcards(p,f.sessionSize,n),true);if(!saved)setDeckSize(String(f.deckSize));
 }
 function cancel(){const kind=pending?.kind;setPending(null);setDialogError('');setSessionSize(String(f.sessionSize));requestAnimationFrame(()=>{(kind==='shuffle'?shuffleButton:resizeInput).current?.focus();});}
 async function confirm(){if(!pending)return;const next=pending.kind==='shuffle'?shuffleLesson(p):configureFlashcards(p,pending.size,Math.min(f.deckSize,pending.size));if(await onChange(next)){setPending(null);setDialogError('');setSessionSize(String(next.flashcards!.sessionSize));requestAnimationFrame(()=>(pending.kind==='shuffle'?shuffleButton:resizeInput).current?.focus());}else setDialogError(t("Změnu se nepodařilo uložit. Původní rozdělení zůstalo zachované. Zkus to znovu, nebo okno zavři."));}
 return <section className="session-controls" aria-label={t("Nastavení kartičkového procvičování")}>
  <div className="practice-toolbar">
   <div className="session-selector"><label htmlFor="session-select"><Layers size={16}/>{t("Vybrat část lekce")}</label><select id="session-select" value={f.sessionIndex} disabled={busy} onChange={e=>void onChange(selectSession(p,Number(e.target.value)))}>{Array.from({length:count},(_,i)=>{const run=f.sessions[String(i)];return <option key={i} value={i}>{t("Část ")}{i+1} · {i*f.sessionSize+1}–{Math.min((i+1)*f.sessionSize,f.order.length)} · {run.learned.length}/{run.pool.length} {t(" zvládnuto")}</option>;})}</select></div>
   <button ref={settingsButton} className="secondary card-settings-button" aria-haspopup="dialog" aria-expanded={settingsOpen} onClick={()=>setSettingsOpen(true)}><SlidersHorizontal size={17}/><span>{t("Nastavení kartiček")}</span><small>{f.sessionSize} / {f.deckSize}</small></button>
  </div>
  {settingsOpen&&<dialog ref={settingsDialog} className="card-settings-dialog" aria-labelledby="card-settings-title" onCancel={e=>{e.preventDefault();closeSettings();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSettings();}}}>
   <div className="modal-title"><h2 id="card-settings-title"><SlidersHorizontal size={20}/>{t("Nastavení kartiček")}</h2><button className="icon-btn" aria-label={t("Zavřít")} autoFocus onClick={closeSettings}><X size={20}/></button></div>
   <p className="settings-summary">{f.order.length}{t(" karet v lekci · Dokončené části: ")}{complete}/{count}</p>
   <div className="session-settings">
    <label>{t("Karet v balíčku")}<input type="number" min="1" max={f.sessionSize} step="1" inputMode="numeric" value={deckSize} onChange={e=>void resizeDeck(e.target.value)} onBlur={()=>{const n=Number(deckSize);if(!Number.isSafeInteger(n)||n<1||n>f.sessionSize)setDeckSize(String(f.deckSize));}} disabled={busy} aria-describedby="deck-help"/></label>
    <p className="session-explainer" id="deck-help">{t("Velikost balíčku se mění ihned. Aktuální karta a pokrok zůstanou zachované.")}</p>
    <form noValidate className="session-size-form" onSubmit={e=>{e.preventDefault();requestResize();}}><label>{t("Karet v jedné části")}<input ref={resizeInput} type="number" min="1" step="1" inputMode="numeric" value={sessionSize} onChange={e=>setSessionSize(e.target.value)} disabled={busy}/></label><button ref={resizeButton} className="secondary" disabled={busy||!changed} type="submit">{t("Změnit rozdělení")}</button></form>
   </div>
   {error&&<p className="session-error" role="alert">{error}</p>}
   <div className="session-pool-info"><span><strong>{t("Část ")}{f.sessionIndex+1}/{count}</strong>{t(" · pozice ")}{from}–{to}{t(" v ")}{f.mixed?t("promíchaném"):t("původním")}{t(" pořadí")}</span><span>{s.queue.length}{t(" v balíčku · ")}{s.pending.length}{t(" čeká v zásobě · ")}{s.learned.length}{t(" zvládnuto")}</span></div>
   <button ref={shuffleButton} className="secondary shuffle-button" disabled={busy} onClick={()=>{setDialogError('');setPending({kind:'shuffle',size:f.sessionSize});}}><Shuffle size={16}/>{t("Promíchat celou lekci")}</button>
   <details className="practice-help"><summary>{t("Jak procvičování funguje")}</summary><p>{t("„Umím“ přesune kartu mezi zvládnuté a doplní novou na konec fronty. „Procvičit znovu“ vrátí kartu na konec aktivního balíčku. Balíček se zmenšuje až po vyčerpání zásoby.")}</p><p>{t("Velikost balíčku se mění ihned za pochodu. Zůstává stejná karta i dosavadní pokrok. Změna velikosti části vyžaduje potvrzení a promíchá celou lekci.")}</p></details>
  </dialog>}
  {pending&&<ConfirmRepartition size={pending.size} total={f.order.length} deckSize={f.deckSize} busy={busy} kind={pending.kind} error={dialogError} onCancel={cancel} onConfirm={confirm}/>}
 </section>;
}
