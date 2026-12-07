import { backendLocation, type BackendLocation } from './backend-location';
export type RagSource = { chunkId: string; title: string; url: string; checkedAt?: string; publishedAt?: string | null; validityVerified?: boolean };
export type RagAction = { id: string; type: 'ask' | 'open_url' | 'show_info'; label: string; question?: string; url?: string; text?: string; description?: string; sourceUrl?: string; verifiedAt?: string };
export type RagAnswer = { status: 'ok' | 'insufficient_evidence'; text: string; answerLanguage: 'zh' | 'en'; sources: RagSource[]; actions: RagAction[]; answerMode?: 'knowledge_base' | 'model_supplement' | 'official_live' | 'official_unavailable'; checkedAt?: string };
export type RagMessage = BackendLocation & { role: 'user' | 'assistant'; content: string };
export class RagError extends Error {
  constructor(public code: string) { super(code); this.name = 'RagError'; }
}
export function safeWebUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try { const url = new URL(value); return ['http:','https:'].includes(url.protocol) && !url.username && !url.password ? url.href : null; } catch { return null; }
}
// Anchors and trailing slashes identify the same document; query IDs do not.
export function sourceIdentity(value: string): string {
  try {
    const url=new URL(value);url.hash='';url.pathname=url.pathname.replace(/\/+$/,'')||'/';url.searchParams.sort();
    if (['www.lmsk.cn','www.gumumuseum.com','www.laojunshan.cn'].includes(url.hostname)) url.hostname=url.hostname.slice(4);
    return url.href;
  } catch { return value; }
}
export function sourceTitle(source: RagSource, english: boolean): string {
  const url=new URL(source.url);
  if (['lmsk.cn','www.lmsk.cn'].includes(url.hostname)) {
    const names: Record<string,[string,string]>={
      '/Pwxx_id_2.html':['龙门石窟 · 票务信息','Longmen · Ticket information'],
      '/Pwxx_id_1.html':['龙门石窟 · 开放时间','Longmen · Opening hours'],
      '/Pwxx_id_4.html':['龙门石窟 · 参观须知','Longmen · Visitor information'],
    };
    if(names[url.pathname]) return names[url.pathname][english?1:0];
  }
  return source.title;
}
export function apiBase(configured: string | undefined, hostname: string): string {
  if (configured?.trim()) {
    const url = safeWebUrl(configured.trim());
    if (!url) throw new RagError('not_configured');
    return url.replace(/\/+$/, '');
  }
  if (['localhost','127.0.0.1','[::1]','::1'].includes(hostname)) return 'http://127.0.0.1:8000';
  throw new RagError('not_configured');
}
export function requestLocation(area: string, stop: string): BackendLocation {
  const result = backendLocation(area, stop);
  if (!result) throw new RagError('invalid_input');
  return result;
}
export function boundedHistory(messages: RagMessage[]): RagMessage[] {
  return messages.slice(-6).map(({role,content,areaId,locationId}) => ({role,content:content.slice(0,1000),areaId,locationId}));
}
export function readAnswer(data: unknown): RagAnswer {
  const result = data as Partial<RagAnswer> | null;
  if (!result || !['ok','insufficient_evidence'].includes(result.status ?? '') || typeof result.text !== 'string' || !['zh','en'].includes(result.answerLanguage ?? '')) throw new RagError('invalid_response');
  const sources = Array.isArray(result.sources) ? result.sources.filter(s => s && typeof s.chunkId === 'string' && typeof s.title === 'string' && safeWebUrl(s.url)).map(s => ({chunkId:s.chunkId,title:s.title,url:safeWebUrl(s.url)!,checkedAt:typeof s.checkedAt==='string'?s.checkedAt:undefined,publishedAt:typeof s.publishedAt==='string'?s.publishedAt:null,validityVerified:s.validityVerified===true})) : [];
  const actions = Array.isArray(result.actions) ? result.actions.filter(a => a && typeof a.id === 'string' && typeof a.label === 'string' && (
    a.type === 'ask' ? typeof a.question === 'string' && Boolean(a.question.trim()) && a.question.length <= 1000 :
    a.type === 'open_url' ? Boolean(safeWebUrl(a.url)) : a.type === 'show_info' && typeof a.text === 'string'
  )).map(a => ({id:a.id,type:a.type,label:a.label,question:typeof a.question==='string'?a.question:undefined,text:typeof a.text==='string'?a.text:undefined,description:typeof a.description==='string'?a.description:undefined,verifiedAt:typeof a.verifiedAt==='string'?a.verifiedAt:undefined,url:safeWebUrl(a.url) ?? undefined,sourceUrl:safeWebUrl(a.sourceUrl) ?? undefined})) : [];
  return {...result,status:result.status!,text:result.text,answerLanguage:result.answerLanguage!,sources,actions,answerMode:['knowledge_base','model_supplement','official_live','official_unavailable'].includes(result.answerMode??'')?result.answerMode:undefined,checkedAt:typeof result.checkedAt==='string'?result.checkedAt:undefined};
}
export async function jsonRequest(base: string, path: string, signal: AbortSignal, body?: object): Promise<unknown> {
  let response: Response;
  try { response = await fetch(base + path, {method:body ? 'POST' : 'GET',headers:body ? {'Content-Type':'application/json'} : undefined,body:body ? JSON.stringify(body) : undefined,signal,credentials:'omit'}); }
  catch (error) { if (signal.aborted) throw error; throw new RagError('network'); }
  let result: unknown;
  try { result = await response.json(); } catch { throw new RagError('invalid_response'); }
  if (!response.ok) {
    const code = (result as {errorCode?:unknown})?.errorCode;
    throw new RagError(typeof code === 'string' ? code : 'service_unavailable');
  }
  return result;
}
