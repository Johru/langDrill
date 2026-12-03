import {t} from './i18n.ts';
import {useEffect,useRef,useState} from 'react';
import {BookOpen,X} from 'lucide-react';
import type {TheoryBlock} from './engine';

function SvgFigure({block}:{block:Extract<TheoryBlock,{type:'svg'}>}) {
  const [failed,setFailed]=useState(false);
  return <figure className="theory-figure">{failed?<p role="alert">{t("Obrázek se nepodařilo zobrazit.")}</p>:<img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(block.svg)}`} alt={block.alt} onError={()=>setFailed(true)}/>}{block.caption&&<figcaption>{block.caption}</figcaption>}</figure>;
}
function TheoryContent({blocks}:{blocks:TheoryBlock[]}) {
  return <div className="theory-content">{blocks.map((block,index)=><section className="theory-block" key={index}>{block.title&&<h3>{block.title}</h3>}{block.type==='text'?<p className="theory-text">{block.text}</p>:block.type==='table'?<div className="theory-table-wrap" tabIndex={0} role="region" aria-label={block.title||t("Přehledová tabulka")}><table>{block.caption&&<caption>{block.caption}</caption>}<thead><tr>{block.columns.map((column,i)=><th scope="col" key={i}>{column}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>:<SvgFigure block={block}/>}</section>)}</div>;
}
export function TheoryPanel({blocks,onClose}:{blocks:TheoryBlock[],onClose:()=>void}) {
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width: 760px)').matches);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const mq=window.matchMedia('(max-width: 760px)');const change=()=>setMobile(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[]);
  useEffect(()=>{if(mobile){const el=dialog.current;el?.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{el?.close();document.body.style.overflow=previous;};}const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[mobile,onClose]);
  const contents=<><div className="theory-heading"><div><span className="theory-kicker"><BookOpen size={16}/>{t("OPORA PŘI UČENÍ")}</span><h2 id="theory-title">{t("Nápověda a teorie")}</h2></div><button className="icon-btn" aria-label={t("Zavřít teorii")} onClick={onClose} autoFocus={mobile}><X size={21}/></button></div><TheoryContent blocks={blocks}/></>;
  return mobile?<dialog id="lesson-theory" className="theory-dialog" ref={dialog} aria-labelledby="theory-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget){const rect=e.currentTarget.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)onClose();}}}>{contents}</dialog>:<aside id="lesson-theory" className="theory-panel" aria-labelledby="theory-title">{contents}</aside>;
}
