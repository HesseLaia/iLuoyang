'use client';

import Link from 'next/link';
import Landscape from '../../components/PlaceArtwork';
import SiteNavigation from '../../components/SiteNavigation';
import UrlStateSync from '../../components/UrlStateSync';
import { withBasePath } from '../../lib/site-path';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { demoReply, places, type Place, type Stop } from '../../lib/content';

type IconName = 'arrow' | 'back' | 'sound' | 'pause' | 'close' | 'spark' | 'book' | 'map' | 'bookmark' | 'check' | 'search' | 'external';
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M4 12h15M13 6l6 6-6 6" /></>,
    back: <><path d="M20 12H5m6-6-6 6 6 6" /></>,
    sound: <><path d="m11 4-5 4H3v8h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
    pause: <><path d="M8 5v14M16 5v14" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    spark: <><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4m-2-2h4" /></>,
    book: <><path d="M12 6v15M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z" /></>,
    map: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16" /></>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
    check: <path d="m5 12 4 4L19 6" />,
    search: <><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></>,
    external: <><path d="M14 3h7v7m0-7L10 14M10 4H4v16h16v-6" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

type Message = { role: 'user' | 'assistant'; text: string; source?: boolean };
type Route = { placeId?: string; stopId?: string };

export default function Home() {
  const [routeReady, setRouteReady] = useState(false);
  const [route, setRoute] = useState<Route>({});
  const [saved, setSaved] = useState<string[]>([]);
  const [chat, setChat] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState(1);
  const [toast, setToast] = useState('');
  const [dialog, setDialog] = useState<'about' | 'route' | null>(null);
  const answerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLElement>(null);
  const chatTrigger = useRef<HTMLButtonElement>(null);
  const place = places.find(p => p.id === route.placeId);
  const stop = place?.stops.find(s => s.id === route.stopId);
  const stopIndex = place?.stops.findIndex(s => s.id === stop?.id) ?? 0;

  function stopSpeech() { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); setSpeaking(false); }

  const syncUrl = useCallback((q: URLSearchParams) => {
    const p = places.find(x => x.id === q.get('place'));
    if (!p) { setRouteReady(false); window.location.replace(withBasePath('/')); return; }
    const s = p.stops.find(x => x.id === q.get('stop'));
    setRoute({ placeId: p?.id, stopId: s?.id });
    setRouteReady(true);
  }, []);

  useEffect(() => {
    const readRoute = () => {
      const q = new URLSearchParams(window.location.search);
      syncUrl(q);
    };
    readRoute();
    try { const stored: unknown = JSON.parse(localStorage.getItem('iluoyang-saved') ?? '[]'); if (Array.isArray(stored)) setSaved(stored.filter((x): x is string => typeof x === 'string' && places.some(p => p.id === x))); } catch { /* Optional persistence. */ }
    window.addEventListener('popstate', readRoute);
    return () => { window.removeEventListener('popstate', readRoute); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };
  }, [syncUrl]);

  useEffect(() => {
    stopSpeech(); setChat(false); setMessages([]); setBusy(false); setInput(''); setDialog(null);
    if (answerTimer.current) clearTimeout(answerTimer.current);
    return () => { if (answerTimer.current) clearTimeout(answerTimer.current); };
  }, [route.placeId, route.stopId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3500); return () => clearTimeout(t); }, [toast]);

  useEffect(() => {
    if (!chat && !dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => modalRef.current?.querySelector<HTMLElement>('button, input, a')?.focus());
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setChat(false); setDialog(null); }
      if (e.key === 'Tab') {
        const nodes = modalRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled)');
        if (!nodes?.length) return;
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = overflow; document.removeEventListener('keydown', key); previous?.focus(); };
  }, [chat, dialog]);

  function navigate(p?: string, s?: string) {
    stopSpeech(); setChat(false); setDialog(null);
    if (!p) { window.location.assign(withBasePath('/')); return; }
    const q = new URLSearchParams(); if (p) q.set('place', p); if (s) q.set('stop', s);
    window.history.pushState({}, '', q.size ? `?${q}` : window.location.pathname);
    setRoute({ placeId: p, stopId: s }); window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function toggleSave(id: string) {
    const next = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; setSaved(next);
    try { localStorage.setItem('iluoyang-saved', JSON.stringify(next)); } catch { setToast('当前浏览器无法保存收藏，收藏仅在本次浏览保留。'); }
  }
  function speak() {
    if (!stop) return;
    if (!('speechSynthesis' in window)) { setToast('当前浏览器不支持朗读，请阅读下方文字。'); return; }
    if (speaking) { stopSpeech(); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${stop.title}。${stop.text}。观察提示：${stop.look}`);
    utterance.lang = 'zh-CN'; utterance.rate = rate;
    const voice = window.speechSynthesis.getVoices().find(v => /^zh[-_]/i.test(v.lang)); if (voice) utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => { setSpeaking(false); if (!['canceled', 'interrupted'].includes(event.error)) setToast('朗读未能完成，请检查浏览器语音支持或继续阅读文字。'); };
    window.speechSynthesis.speak(utterance); setSpeaking(true);
  }
  function ask(question: string) {
    if (!place || !stop || busy || !question.trim()) return;
    const trimmed = question.trim().slice(0, 500);
    setInput(''); setMessages(m => [...m, { role: 'user', text: trimmed }]); setBusy(true);
    answerTimer.current = setTimeout(() => { setMessages(m => [...m, { role: 'assistant', text: demoReply(trimmed, place, stop), source: true }]); setBusy(false); }, 650);
  }

  const mapUrl = place ? `https://uri.amap.com/search?keyword=${encodeURIComponent(place.title)}&city=洛阳&view=map` : '#';

  if (!routeReady) return <main className="page-width" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }} role="status">正在展开这段风景…</main>;

  return <>
    <Suspense fallback={null}><UrlStateSync onChange={syncUrl} /></Suspense>
    <header className="header guide-header">
      <Link className="brand site-brand" href="/" aria-label="iLuoyang 首页"><span className="seal">洛</span><span>iLuoyang<small>洛阳文化漫游</small></span></Link>
      <nav aria-label="主导航"><Link href="/">探索洛阳</Link><button onClick={() => setDialog('about')}>关于漫游</button></nav>
      <SiteNavigation currentPlace={place?.id} currentStop={stop?.id} onOpen={stopSpeech} />
    </header>

    <main id="main">
      {place && <div className="page-width detail-page">
        <div className="breadcrumbs"><button onClick={() => navigate()}>探索洛阳</button><span>/</span>{stop ? <><button onClick={() => navigate(place.id)}>{place.title}</button><span>/</span><span>{stop.title}</span></> : <span>{place.title}</span>}</div>
        {!stop ? <>
          <section className="place-hero"><div className="place-hero-art"><Landscape kind={place.id} large /><span className="image-note">景观示意插画 · 非现场照片</span></div><div className="place-intro"><div className="eyebrow">{place.english}</div><div className="intro-title"><h1>{place.title}</h1><button className={`round-button ${saved.includes(place.id) ? 'is-saved' : ''}`} onClick={() => toggleSave(place.id)} aria-label={saved.includes(place.id) ? '取消收藏' : '收藏景点'} aria-pressed={saved.includes(place.id)}><Icon name={saved.includes(place.id) ? 'check' : 'bookmark'} /></button></div><span className="inline-tag">{place.tag} / {place.era}</span><p>{place.intro}</p><div className="intro-facts"><span><Icon name="map" size={17} />{place.region}</span><span><Icon name="book" size={17} />{place.stops.length} 个讲解点</span></div><button className="primary" onClick={() => navigate(place.id, place.stops[0].id)}>开始听讲解 <Icon name="arrow" /></button><small className="subtle">以下为内容结构演示，非正式推荐游览路线。</small></div></section>
          <section className="overview-body"><div><div className="section-heading"><div><div className="eyebrow">FOLLOW YOUR CURIOSITY</div><h2>从这里，走近{place.tag}。</h2></div></div><div className="stop-list">{place.stops.map((s, i) => <button key={s.id} onClick={() => navigate(place.id, s.id)}><span className="stop-number">0{i + 1}</span><div><h3>{s.title}</h3><p>{s.subtitle}</p></div><span className="stop-action">进入讲解 <Icon name="arrow" size={18} /></span></button>)}</div></div><aside className="visit-card"><span className="eyebrow">BEFORE YOUR VISIT</span><h3>出发前，先了解</h3><p>开放时间、预约与票务可能调整，请以景区最新公告为准。</p><a href={place.source.url} target="_blank" rel="noreferrer">查看官方资料 <Icon name="external" size={17} /></a><a href={mapUrl} target="_blank" rel="noreferrer">在高德地图中查找 <Icon name="map" size={17} /></a><small>基础资料检索于 2026.11.25<br />本原型未接入实时票务与导航。</small></aside></section>
        </> : <>
          <div className="guide-heading"><div><div className="eyebrow">{place.english} / AUDIO WALK</div><h1>{stop.title}</h1><p>{stop.subtitle}</p></div><button className="secondary" onClick={() => navigate(place.id)}><Icon name="back" size={17} />景点概览</button></div>
          <div className="guide-layout"><aside className="route-card"><div className="route-title"><span>本次文化漫游</span><small>{stopIndex + 1} / {place.stops.length}</small></div><div className="route-progress"><span style={{ width: `${((stopIndex + 1) / place.stops.length) * 100}%` }} /></div><ol>{place.stops.map((s, i) => <li key={s.id}><button className={s.id === stop.id ? 'current' : ''} aria-current={s.id === stop.id ? 'step' : undefined} onClick={() => navigate(place.id, s.id)}><span>0{i + 1}</span><div>{s.title}<small>{s.subtitle}</small></div>{s.id === stop.id && <span className="route-dot" />}</button></li>)}</ol><button className="route-map" onClick={() => setDialog('route')}><Icon name="map" size={18} />查看讲解路线 <Icon name="arrow" size={16} /></button><p>可自由选择讲解点，无需依次完成。</p></aside>
          <article className="guide-content"><div className="guide-art"><Landscape kind={place.id} large /><div className="image-caption"><span>{place.title} · {stop.title}</span><small>主题示意插画，非本讲解点现场辨认图</small></div></div>
          <div className="audio-player"><div className="audio-label"><Icon name="sound" size={17} /><span>听一段讲解</span><small>浏览器语音</small></div><div className="audio-controls"><button className={`play-button ${speaking ? 'playing' : ''}`} onClick={speak} aria-label={speaking ? '停止讲解' : '播放讲解'}>{speaking ? <Icon name="pause" size={22} /> : <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 12 8-12 8Z" fill="currentColor" /></svg>}</button><div className="audio-state"><strong>{speaking ? '正在朗读，慢慢欣赏' : '让讲解，陪你看懂风景'}</strong><span>{speaking ? '再次点击可停止；切换讲解点会自动停止。' : '也可以继续阅读下方文字'}</span></div><button className="speed-button" aria-label={`朗读速度 ${rate} 倍，点击切换`} onClick={() => { stopSpeech(); setRate(r => r === 1 ? 1.25 : r === 1.25 ? .85 : 1); }}>{rate}×</button></div></div>
          <section className="story"><div className="eyebrow">A CLOSER LOOK</div><h2>把目光，停在这里。</h2><p>{stop.text}</p><div className="look-note"><Icon name="search" size={20} /><div><strong>试着这样看</strong><p>{stop.look}</p></div></div><a className="source-link" href={place.source.url} target="_blank" rel="noreferrer">资料来源：{place.source.title} <Icon name="external" size={14} /></a><small className="content-note">讲解为基于公开资料的简短改写与观察建议，后续需进一步核对。插画仅辅助布局展示。</small></section>
          <section className="ask-card"><div className="ask-icon"><Icon name="spark" size={25} /></div><div><h3>好奇心，不妨再走一步。</h3><p>关于「{stop.title}」，你还想知道什么？</p></div><button className="primary" ref={chatTrigger} onClick={() => setChat(true)}>问问导游 <Icon name="arrow" size={18} /></button></section>
          <div className="prev-next"><button disabled={stopIndex === 0} onClick={() => navigate(place.id, place.stops[stopIndex - 1].id)}><Icon name="back" size={18} /><span>上一讲解点</span></button><button onClick={() => stopIndex < place.stops.length - 1 ? navigate(place.id, place.stops[stopIndex + 1].id) : navigate(place.id)}><span>{stopIndex < place.stops.length - 1 ? `下一站 · ${place.stops[stopIndex + 1].title}` : '完成漫游 · 返回概览'}</span><Icon name="arrow" size={18} /></button></div></article></div>
          <button className="floating-chat" onClick={() => setChat(true)} aria-label="打开导游问答演示"><Icon name="spark" /><span>导游问答</span><small>演示</small></button>
        </>}
      </div>}
    </main>

    <footer className="footer page-width"><div><span className="footer-brand">iLuoyang</span><span>一城风景，慢慢读懂。</span></div><p>CSS5120 课程交互原型 · 图文参考公开资料 · AI 为预设演示</p><button onClick={() => setDialog('about')}>原型说明 <Icon name="arrow" size={15} /></button></footer>
    {toast && <div className="toast" role="status">{toast}</div>}

    {chat && place && stop && <div className="modal-backdrop" onClick={() => setChat(false)}><section ref={modalRef} className="chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-title" onClick={e => e.stopPropagation()}><div className="chat-header"><div className="ask-icon"><Icon name="spark" /></div><div><h2 id="chat-title">你的文化导游</h2><span>{place.title} / {stop.title}</span></div><button className="round-button" onClick={() => setChat(false)} aria-label="关闭导游面板"><Icon name="close" /></button></div><div className="demo-notice"><span />预设回答演示 · 尚未接入 AI / RAG</div><div className="chat-messages" aria-live="polite"><div className="chat-welcome"><span className="eyebrow">LET CURIOSITY LEAD</span><h3>多问一句，<br />风景就多一层。</h3><p>试试下方问题，体验围绕当前讲解点的问答流程。</p></div>{messages.map((m, i) => <div className={`message ${m.role}`} key={i}><small>{m.role === 'assistant' ? '文化导游 · 演示' : '你'}</small><p>{m.text}</p>{m.source && <a href={place.source.url} target="_blank" rel="noreferrer">参考资料 · {place.source.title}<Icon name="external" size={13} /></a>}</div>)}{busy && <div className="thinking" role="status">正在准备演示回答<span>···</span></div>}<div ref={bottomRef} /></div><div className="chat-bottom"><div className="question-chips">{[stop.question, '我应该观察哪些细节？'].map(q => <button disabled={busy} key={q} onClick={() => ask(q)}>{q}<span>↗</span></button>)}</div><form onSubmit={e => { e.preventDefault(); ask(input); }}><input aria-label="向导游提问" placeholder={`聊聊${stop.title}……`} maxLength={500} value={input} onChange={e => setInput(e.target.value)} disabled={busy} /><button disabled={!input.trim() || busy} aria-label="发送问题"><Icon name="arrow" /></button></form><small>可测试输入与追问交互；演示不具备真实语言理解能力。</small></div></section></div>}

    {dialog && <div className="modal-backdrop center" onClick={() => setDialog(null)}><section ref={modalRef} className="info-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={e => e.stopPropagation()}><button className="round-button dialog-close" aria-label="关闭弹窗" onClick={() => setDialog(null)}><Icon name="close" /></button>{dialog === 'about' ? <><span className="seal">洛</span><div className="eyebrow">A LITTLE MORE ABOUT THIS WALK</div><h2 id="dialog-title">让历史，离我们近一点。</h2><p>iLuoyang 是 CSS5120 课程的文化导览原型，用来讨论页面、内容层级和交互流程。</p><ul><li>四个景点均可进入，讲解点为示例选题，未构成正式游览路线。</li><li>插画为原创景观示意，不是实景照片或展品复原图。</li><li>朗读使用浏览器语音，效果与可用性取决于设备。</li><li>AI 面板使用预设回答，尚未连接模型或知识检索。</li><li>目前为中文原型，中英切换留待后续实现。</li></ul><button className="primary" onClick={() => setDialog(null)}>继续漫游 <Icon name="arrow" /></button></> : place && <><div className="eyebrow">YOUR CULTURAL WALK</div><h2 id="dialog-title">{place.title} · 讲解路线</h2><p>这是页面流程示意，不代表景区真实距离、方位或步行路线。</p><div className="diagram-route">{place.stops.map((s, i) => <button key={s.id} onClick={() => navigate(place.id, s.id)} className={s.id === stop?.id ? 'current' : ''}><span>0{i + 1}</span><div><strong>{s.title}</strong><small>{s.subtitle}</small></div><Icon name="arrow" size={18} /></button>)}</div><a className="secondary" href={mapUrl} target="_blank" rel="noreferrer">打开实际地图 <Icon name="external" size={17} /></a></>}</section></div>}
  </>;
}
