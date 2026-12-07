'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import LanguageSelect from './LanguageSelect';
import type { Language } from '../lib/immersive-language';
import { sourceIdentity, sourceTitle, apiBase, boundedHistory, jsonRequest, RagError, readAnswer, requestLocation, type RagAction, type RagAnswer, type RagMessage } from '../lib/rag-client';
import './rag-guide.css';

type Props = { open: boolean; onClose: () => void; areaId: string; stopId: string; title: string; language: Language; onLanguageChange: (language: Language) => void };
type Exchange = { question: string; answer: RagAnswer };
type Operation = { mode: 'narration' | 'chat'; question?: string };

export function Answer({ answer, english, onAsk, busy }: { answer: RagAnswer; english: boolean; onAsk: (question: string) => void; busy: boolean }) {
  const [info, setInfo] = useState<RagAction | null>(null);
  const sources = answer.sources.filter((s,i,all) => all.findIndex(other=>sourceIdentity(other.url)===sourceIdentity(s.url))===i);
  const publishedDates = Array.from(new Set(sources.map(s=>s.publishedAt??'')));
  const checkedAt = answer.checkedAt ?? sources.map(s=>s.checkedAt).filter((s):s is string=>Boolean(s)).sort()[0];
  const byChunk = new Map(answer.sources.map(s=>[s.chunkId,{...s,number:sources.findIndex(item=>sourceIdentity(item.url)===sourceIdentity(s.url))+1}]));
  return <div className="rag-answer" lang={answer.answerLanguage === 'en' ? 'en' : 'zh-CN'}>
    {answer.status === 'insufficient_evidence' && !['official_unavailable','model_supplement'].includes(answer.answerMode??'') && <p className="rag-evidence">{english ? 'The knowledge base does not have enough evidence for a complete answer.' : '现有知识库资料不足，暂时不能完整回答。'}</p>}
    {answer.answerMode === 'official_live' && <div className="rag-provenance"><strong>{english?'Official page information':'官方页面信息'}</strong><p>{english?'The check date is not the date a price or schedule takes effect. See the period stated in the answer; unspecified periods are not confirmed as valid today.':'查询日期不代表票价或开放时间的生效日期。适用期见正文；未注明时，不能认定为当日有效。'}</p></div>}
    {answer.answerMode === 'official_unavailable' && answer.checkedAt && <p className="rag-provenance">{english?'Official check attempted (Beijing time): ':'官方查询尝试时间（北京时间）：'}{answer.checkedAt.replace('T',' ')}</p>}
    <div className="rag-prose">{answer.text.split(/(\[[^\[\]]+\])/g).map((part,i) => {
      const source = byChunk.get(part.slice(1,-1));
      return source && part.startsWith('[') ? <a className="rag-citation" key={i} href={source.url} target="_blank" rel="noopener noreferrer" title={source.title}>[{source.number}]</a> : <Fragment key={i}>{part}</Fragment>;
    })}</div>
    {answer.answerMode === 'official_live' && <div className="rag-official-summary"><small>{english?'Checked (Beijing time): ':'查询时间（北京时间）：'}{checkedAt?.replace('T',' ')??'—'}</small><small>{english?'Published: ':'原文发布日期：'}{publishedDates.length===1 ? (publishedDates[0]||(english?'Not specified on this page':'该页未注明')) : (english?'Varies by source; see source details':'各页不同，见来源详情')}</small></div>}
    {sources.length > 0 && <details className="rag-sources"><summary>{english ? 'Sources' : '资料来源'} ({sources.length})</summary><ol>{sources.map(s=><li key={sourceIdentity(s.url)}><a href={s.url} target="_blank" rel="noopener noreferrer">{sourceTitle(s,english)}</a>{answer.answerMode==='official_live' && <div className="rag-source-meta"><small>{new URL(s.url).hostname}{new URL(s.url).pathname}{new URL(s.url).search}</small><small>{english?'Checked: ':'查询：'}{s.checkedAt?.replace('T',' ')??'—'} · {english?'Published: ':'发布：'}{s.publishedAt??(english?'Not specified':'未注明')}</small></div>}</li>)}</ol></details>}
    {answer.actions.length > 0 && <div className="rag-actions" aria-label={english ? 'Related information and questions' : '相关信息与问题'}>{answer.actions.map(a=>a.type==='open_url' ? <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" title={a.description}>{a.label} ↗</a> : <button key={a.id} type="button" disabled={a.type==='ask' && busy} onClick={()=>a.type==='ask' ? onAsk(a.question!) : setInfo(a)}>{a.label}</button>)}</div>}
    {info && <div className="rag-info"><button type="button" aria-label={english ? 'Close information' : '关闭信息'} onClick={()=>setInfo(null)}>×</button><p>{info.text}</p>{info.sourceUrl && <a href={info.sourceUrl} target="_blank" rel="noopener noreferrer">{english ? 'Information source' : '信息来源'} ↗</a>}{info.verifiedAt && <small>{english ? 'Checked: ' : '核验日期：'}{info.verifiedAt}</small>}</div>}
  </div>;
}

function errorText(code: string, en: boolean): string {
  const messages: Record<string,[string,string]> = {
    index_missing:['讲解资料尚未准备好，请稍后再试。','The guide materials are not ready yet. Please try again later.'],
    index_stale:['讲解资料正在更新，请稍后再试。','The guide materials are being updated. Please try again later.'],
    not_configured:['AI 讲解服务暂未开放，请稍后再试。','The AI guide is not available yet. Please try again later.'],
    network:['暂时无法连接讲解服务，请稍后重试。','Unable to connect to the guide service. Please try again later.'],
    busy:['上一段讲解仍在处理中，请稍后重试。','A previous guide request is still being processed. Please retry shortly.'],
    demo_limit:['本次演示的讲解次数已用完，请稍后再试。','The demonstration request limit has been reached.'],
    timeout:['等待讲解的时间较长，请重试。','The guide took too long to respond. Please retry.'],
    invalid_input:['暂时无法为这个地点提供讲解。','A guide is currently unavailable for this location.'],
  };
  return (messages[code] ?? ['讲解暂时不可用，请稍后重试。','The guide is temporarily unavailable. Please try again later.'])[en ? 1 : 0];
}

export default function RagGuide({open,onClose,areaId,stopId,title,language,onLanguageChange}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const cache = useRef(new Map<string,RagAnswer>());
  const request = useRef<AbortController | null>(null);
  const version = useRef(0);
  const active = useRef(false);
  const props = useRef({areaId,stopId,language});
  props.current = {areaId,stopId,language};
  const [narration,setNarration] = useState<RagAnswer | null>(null);
  const [exchanges,setExchanges] = useState<Exchange[]>([]);
  const exchangesRef = useRef<Exchange[]>([]);
  const narrationRef = useRef<RagAnswer | null>(null);
  const [draft,setDraft] = useState('');
  const [pending,setPending] = useState<Operation | null>(null);
  const [failure,setFailure] = useState<{code:string;operation:Operation} | null>(null);
  const lastContext = useRef('');
  const en = language === 'en';

  function cancel() { active.current=false;version.current++;request.current?.abort();request.current=null;setPending(null); }
  async function run(operation: Operation) {
    if (active.current) return;
    active.current=true;
    const current=props.current;
    const sequence=++version.current;
    const controller=new AbortController();request.current=controller;
    const timer=setTimeout(()=>controller.abort(),115000);
    setPending(operation);setFailure(null);
    try {
      const location=requestLocation(current.areaId,current.stopId);
      const base=apiBase(process.env.NEXT_PUBLIC_RAG_API_BASE_URL,window.location.hostname);
      // This model-free check avoids consuming demo quota while the local index is absent.
      if (operation.mode==='narration') {
        const health=await jsonRequest(base,'/health',controller.signal) as {indexExists?:boolean};
        if (!health.indexExists) throw new RagError('index_missing');
      }
      const history: RagMessage[]=[];
      if (narrationRef.current) history.push({...location,role:'assistant',content:narrationRef.current.text});
      for (const item of exchangesRef.current) history.push({...location,role:'user',content:item.question},{...location,role:'assistant',content:item.answer.text});
      const payload=operation.mode==='narration' ? {...location,narrationLanguage:current.language} : {...location,question:operation.question!,history:boundedHistory(history)};
      const answer=readAnswer(await jsonRequest(base,operation.mode==='narration'?'/narration':'/chat',controller.signal,payload));
      if (sequence!==version.current) return;
      if (operation.mode==='narration') {
        cache.current.set(`${current.areaId}/${current.stopId}/${current.language}`,answer);
        narrationRef.current=answer;setNarration(answer);
      } else {
        const updated=[...exchangesRef.current,{question:operation.question!,answer}];
        exchangesRef.current=updated;setExchanges(updated);setDraft('');
      }
    } catch (error) {
      if (sequence!==version.current) return;
      setFailure({code:controller.signal.aborted?'timeout':error instanceof RagError?error.code:'service_unavailable',operation});
    } finally {
      clearTimeout(timer);
      if (sequence===version.current) {active.current=false;request.current=null;setPending(null);}
    }
  }
  const context=`${areaId}/${stopId}/${language}`;
  useEffect(()=>{
    if (!open) { cancel();dialog.current?.close();return; }
    const modal=dialog.current;
    if (!modal?.open) modal?.showModal();
    if (lastContext.current!==context) {
      cancel();lastContext.current=context;
      exchangesRef.current=[];setExchanges([]);setDraft('');setFailure(null);
      const saved=cache.current.get(context)??null;
      narrationRef.current=saved;setNarration(saved);
    }
    if (!narrationRef.current) void run({mode:'narration'});
    return ()=>{version.current++;request.current?.abort();active.current=false;};
    // Camera/view changes do not form part of the RAG location or trigger a new request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[open,context]);
  useEffect(()=>{body.current?.scrollTo({top:body.current.scrollHeight,behavior:'instant'});},[pending,exchanges,failure]);
  useEffect(()=>()=>{version.current++;request.current?.abort();},[]);
  function close() {cancel();onClose();}
  function ask(question: string) {const text=question.trim();if (!text || text.length>1000 || active.current)return;setDraft(text);void run({mode:'chat',question:text});}

  return <dialog ref={dialog} className="rag-dialog" aria-labelledby="rag-title" onCancel={event=>{event.preventDefault();event.stopPropagation();close();}} onKeyDown={event=>{if(event.key==='Escape')event.stopPropagation();}} onClick={event=>{if(event.target!==event.currentTarget)return;const box=event.currentTarget.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)close();}}>
    <div className="rag-shell" lang={en?'en':'zh-CN'}>
      <header className="rag-header"><div><small>{title}</small><h2 id="rag-title">{en?'AI Guide':'AI 讲解'}</h2></div><LanguageSelect value={language} onChange={onLanguageChange}/><button className="rag-close" type="button" onClick={close} aria-label={en?'Close AI guide':'关闭 AI 讲解'}>×</button></header>
      <div className="rag-reading" ref={body} aria-busy={Boolean(pending)}>
        {narration && <section aria-label={en?'Introduction':'地点讲解'}><Answer answer={narration} english={en} onAsk={ask} busy={Boolean(pending)}/></section>}
        {exchanges.map((item,i)=><section className="rag-exchange" key={i}><p className="rag-user">{item.question}</p><Answer answer={item.answer} english={en} onAsk={ask} busy={Boolean(pending)}/></section>)}
        {pending && <p className="rag-pending" role="status">{pending.mode==='narration'?(en?'Finding sources and preparing your introduction…':'正在检索资料，整理这里的讲解…'):(en?'Finding sources for your question…':'正在检索资料，回答你的问题…')}</p>}
        {failure && <div className="rag-error" role="alert"><p>{errorText(failure.code,en)}</p><button type="button" onClick={()=>void run(failure.operation)}>{en?'Retry':'重试'}</button></div>}
        {narration && !pending && <button className="rag-regenerate" type="button" onClick={()=>void run({mode:'narration'})}>{en?'Generate another introduction':'重新生成讲解'}</button>}
      </div>
      <form className="rag-compose" onSubmit={event=>{event.preventDefault();ask(draft);}}><label htmlFor="rag-question">{en?'Ask a question':'单独提问'}</label><div><textarea id="rag-question" value={draft} maxLength={1000} rows={2} placeholder={en?'Ask in Chinese or English…':'输入你想了解的问题…'} disabled={Boolean(pending)} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing&&event.nativeEvent.keyCode!==229){event.preventDefault();ask(draft);}}}/><button disabled={Boolean(pending)||!draft.trim()} type="submit">{en?'Send':'发送'}</button></div><small>{en?'Model supplements are labelled; visitor information includes official check dates.':'模型补充会单独标注，参观信息附官方查询日期。'}</small></form>
    </div>
  </dialog>;
}
