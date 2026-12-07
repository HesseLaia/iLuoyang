'use client';

import Link from 'next/link';
import SiteNavigation from '../../components/SiteNavigation';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { demoReply, places, type Stop } from '../../lib/content';
import { boundCamera, type CameraPose as Pose } from '../../lib/scene-camera';
import { withBasePath } from '../../lib/site-path';
import { LANGUAGE_KEY, localizeGuide, translate, type Language } from '../../lib/immersive-language';
import LanguageSelect from '../../components/LanguageSelect';
import RagGuide from '../../components/RagGuide';
import './scene.css';
import './refined.css';

import { immersiveGuides, type Point, type Scene } from '../../lib/immersive-guides';
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function Glyph({ kind }: { kind: 'sun' | 'reset' | 'full' | 'sound' | 'arrow' }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
    {kind === 'sun' && <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
    {kind === 'reset' && <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />}
    {kind === 'full' && <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" />}
    {kind === 'sound' && <><path d="m11 5-5 4H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>}
    {kind === 'arrow' && <path d="M4 12h16m-6-6 6 6-6 6" />}
  </svg>;
}

export default function ImmersiveScene({ guideId = 'longmen', initialSceneId = '', mapPoint }: { guideId?: string; initialSceneId?: string; mapPoint?: string | null }) {
  const [language, setLanguage] = useState<Language>('zh');
  const [ragOpen, setRagOpen] = useState(false);
  function openRag() { stopAudio(); stopWheel(); setRagOpen(true); }
  const guide = useMemo(() => localizeGuide(immersiveGuides[guideId] ?? immersiveGuides.longmen, language), [guideId, language]);
  const mountainPhoto = guide.placeId === 'mountain';
  const templePhoto = guide.placeId === 'temple';
  const compactGuide = mountainPhoto || templePhoto || guide.placeId === 'longmen' || guide.placeId === 'museum';
  const tr = (text: string) => translate(text, language);
  useEffect(() => {
    try {
      const requested = new URLSearchParams(window.location.search).get('lang');
      const saved = requested ?? localStorage.getItem(LANGUAGE_KEY);
      if (saved === 'en' || saved === 'zh') setLanguage(saved);
    } catch { /* Storage may be disabled; switching still works in this page. */ }
    const previous = document.documentElement.lang;
    return () => { document.documentElement.lang = previous; };
  }, []);
  useEffect(() => { document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN'; }, [language]);
  function changeLanguage(next: Language) {
    stopAudio(); setAudioNotice(''); setAnswer(''); setQuestion(''); setStatus(''); setLanguage(next);
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* In-memory choice remains available. */ }
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); window.history.replaceState(null, '', url); }
  }
  const place = places.find(p => p.id === guide.placeId)!;
  const introduction = place.stops.find(s => s.id === guide.stopId)!;
  const scenes = guide.scenes;
  const initialView = Math.max(0, scenes.findIndex(s => s.id === initialSceneId));
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const sceneImage = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const storyBody = useRef<HTMLDivElement>(null);
  const lastHotspot = useRef<HTMLButtonElement | null>(null);
  const returnPose = useRef<Pose | null>(null);
  const remembered = useRef(scenes.map(s => s.initial));
  const gesture = useRef<{ id: number; x: number; y: number; pose: Pose } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelActive = useRef(false);
  const switching = useRef(false);
  const loadVersion = useRef(0);
  const restoreFocus = useRef(false);
  const audioTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [size, setSize] = useState({ w: 1200, h: 800 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [lit, setLit] = useState(false);
  const [pose, setPose] = useState<Pose>(scenes[initialView].initial);
  const [dragging, setDragging] = useState(false);
  const [selectedPoint, setSelected] = useState<Point | null>(null);
  const [view, setView] = useState(initialView);
  const [changing, setChanging] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState('');
  const [detailZoom, setDetailZoom] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);
  const scene = scenes[view];
  const selected = selectedPoint ? scene.points.find(p => p.id === selectedPoint.id) ?? null : null;
  const reconstructionNotice = scene.notice ?? guide.sceneNotice ?? (guide.placeId === 'museum' ? tr("AI 辅助复原示意 · 非考古复原；人物、色彩及磨损为艺术化演绎。") : null);
  const imageSrc = withBasePath(scene.image) + (attempt ? `?retry=${attempt}` : '');
  const worldClass = templePhoto ? 'im-world im-world-photo im-world-whitehorse' :
    mountainPhoto ? 'im-world im-world-photo im-world-laojun' : guide.placeId !== 'museum' ? 'im-world' :
    'im-world im-world-museum im-world-photo';
  const baseWidth = Math.max(size.w, size.h * 2);
  const worldW = baseWidth * pose.zoom, worldH = worldW / 2;
  const left = clamp(size.w / 2 - pose.x * worldW, size.w - worldW, 0);
  const top = clamp(size.h / 2 - pose.y * worldH, size.h - worldH, 0);
  const nextView = (view + 1) % scenes.length;

  useEffect(() => {
    const img = sceneImage.current;
    if (!img) return;
    const version = ++loadVersion.current;
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let reveal: ReturnType<typeof setTimeout> | undefined;
    function loaded() {
      if (!active || version !== loadVersion.current || !img?.naturalWidth) return;
      clearTimeout(timeout); setReady(true); setFailed(false);
      reveal = setTimeout(() => { if (active && version === loadVersion.current) { switching.current = false; setChanging(false); } }, 120);
    }
    function error() {
      if (!active || version !== loadVersion.current) return;
      clearTimeout(timeout); clearTimeout(reveal); switching.current = false;
      stopAudio(); stopWheel(); setSelected(null); returnPose.current = null;
      setReady(false); setFailed(true); setChanging(false);
    }
    img.addEventListener('load', loaded); img.addEventListener('error', error);
    if (img.complete) { if (img.naturalWidth) loaded(); else error(); }
    else timeout = setTimeout(error, 20000);
    return () => { active = false; clearTimeout(timeout); clearTimeout(reveal); img.removeEventListener('load', loaded); img.removeEventListener('error', error); };
  }, [imageSrc]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    if (stage.current) observer.observe(stage.current);
    // Prepare only this destination’s scene assets in the background.
    const preload = scenes.map(s => { const image = new Image(); image.src = withBasePath(s.image); return image; });
    return () => { observer.disconnect(); for (const image of preload) image.onload = null; };
  }, []);
  useEffect(() => () => { timers.current.forEach(clearTimeout); if (wheelTimer.current) clearTimeout(wheelTimer.current); if (audioTimer.current) clearTimeout(audioTimer.current); speech.current = null; window.speechSynthesis?.cancel(); }, []);
  useEffect(() => {
    if (selected) {
      closeButton.current?.focus({ preventScroll: true });
      storyBody.current?.scrollTo({ top: 0 });
    }
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      const target = lastHotspot.current?.isConnected ? lastHotspot.current : stage.current;
      target?.focus({ preventScroll: true });
    }
  }, [selected?.id]);
  useEffect(() => {
    const finishDrag = () => { gesture.current = null; stopWheel(); };
    const pauseWhenHidden = () => { if (document.hidden) { finishDrag(); stopAudio(); } };
    window.addEventListener('blur', finishDrag);
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => { window.removeEventListener('blur', finishDrag); document.removeEventListener('visibilitychange', pauseWhenHidden); };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // A native non-passive listener lets two-finger trackpad scrolling pan the
    // scene without scrolling the document. Ctrl+wheel remains browser zoom.
    const pan = (event: WheelEvent) => {
      if (!lit || !ready || changing || selected || gesture.current || event.ctrlKey || !event.cancelable) return;
      event.preventDefault();
      if (!wheelActive.current) setPose(actualPose());
      wheelActive.current = true;
      setDragging(true);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.h : 1;
      const dx = clamp(event.deltaX * unit, -120, 120);
      const dy = clamp(event.deltaY * unit, -120, 120);
      setPose(p => {
        const width = baseWidth * p.zoom;
        return bounded({ ...p, x: p.x + dx / width, y: p.y + dy / (width / 2) });
      });
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      wheelTimer.current = setTimeout(() => { wheelActive.current = false; if (!gesture.current) setDragging(false); }, 140);
    };
    const preventSelection = (event: Event) => event.preventDefault();
    el.addEventListener('wheel', pan, { passive: false });
    el.addEventListener('selectstart', preventSelection);
    return () => { el.removeEventListener('wheel', pan); el.removeEventListener('selectstart', preventSelection); };
    // Camera coordinates come from the current DOM at gesture start, then from
    // functional state updates, so changing pose does not reattach this listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit, ready, changing, selected, baseWidth, size.w, size.h]);

  function later(action: () => void, ms: number) { const timer = setTimeout(action, ms); timers.current.push(timer); }
  function stopAudio() { if (audioTimer.current) clearTimeout(audioTimer.current); speech.current = null; window.speechSynthesis?.cancel(); setSpeaking(false); }
  function stopWheel() { if (wheelTimer.current) clearTimeout(wheelTimer.current); wheelActive.current = false; setDragging(false); }
  function bounded(p: Pose, target: Scene = scene): Pose { return boundCamera(p, size, target.minZoom, target.maxZoom); }
  function actualPose(): Pose {
    const bounds = world.current?.getBoundingClientRect();
    const viewport = stage.current?.getBoundingClientRect();
    if (bounds && viewport && bounds.width > 0 && bounds.height > 0) {
      return { x: (viewport.width / 2 - (bounds.left - viewport.left)) / bounds.width, y: (viewport.height / 2 - (bounds.top - viewport.top)) / bounds.height, zoom: bounds.width / baseWidth };
    }
    return { x: (size.w / 2 - left) / worldW, y: (size.h / 2 - top) / worldH, zoom: pose.zoom };
  }
  function closePanel(restore = true, focus = true) {
    restoreFocus.current = Boolean(selected) && focus;
    stopAudio(); setSelected(null); setAnswer(''); setQuestion('');
    if (restore && returnPose.current) setPose(bounded(returnPose.current));
    returnPose.current = null;
  }
  function openPoint(p: Point, button: HTMLButtonElement | null) {
    if (!ready || changing) return;
    stopWheel();
    if (!selected) returnPose.current = actualPose();
    if (button) lastHotspot.current = button;
    stopAudio(); setAudioNotice(''); setDetailZoom(false); setMediaFailed(false); setSelected(p); setAnswer(''); setQuestion('');
    setVisited(current => current.includes(p.id) ? current : [...current, p.id]);
    const zoom = Math.min(scene.maxZoom, Math.max(pose.zoom, view === 0 ? 1.33 : 1.16));
    const w = baseWidth * zoom, h = w / 2;
    // Put the subject in the remaining visible area instead of underneath the panel.
    const shiftX = size.w > 760 ? Math.min(385, size.w * .32) / (2 * w) : 0;
    const shiftY = size.w <= 760 ? size.h * .24 / h : 0;
    setPose(bounded({ x: p.x + shiftX, y: p.y + shiftY, zoom }));
  }
  function switchView(index: number) {
    if (switching.current || index === view || !scenes[index]) return;
    switching.current = true;
    ++loadVersion.current;
    stopWheel();
    remembered.current[view] = returnPose.current ?? actualPose();
    closePanel(false, false); setChanging(true); gesture.current = null; setDragging(false);
    later(() => {
      setReady(false); setFailed(false); setView(index); setAttempt(0); setPose(bounded(remembered.current[index], scenes[index]));
      setStatus(`${tr("已到达")}${scenes[index].title}`);
      stage.current?.focus({ preventScroll: true });
    }, 380);
  }
  function retry() { ++loadVersion.current; switching.current = true; setChanging(lit); setFailed(false); setReady(false); setAttempt(n => n + 1); }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!lit || !ready || changing || selected || (e.target as HTMLElement).closest('button,a') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    stopWheel();
    e.currentTarget.focus({ preventScroll: true });
    const start = actualPose();
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pose: start };
    // Freeze an in-flight camera animation at its visible position before dragging.
    setPose(start);
    e.currentTarget.setPointerCapture(e.pointerId); setDragging(true);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const width = baseWidth * g.pose.zoom;
    setPose(bounded({ ...g.pose, x: g.pose.x - (e.clientX - g.x) / width, y: g.pose.y - (e.clientY - g.y) / (width / 2) }));
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id !== e.pointerId) return;
    gesture.current = null; setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function pointContext(p: Point): Stop { return { ...introduction, title: p.title, text: p.body, look: p.look, question: p.question }; }
  function ask(text: string) { if (selected && text.trim()) setAnswer(language === 'en' ? `Demo response based on this hotspot. No live AI is connected.\n\n${selected.body}` : demoReply(text.trim(), place, pointContext(selected))); }
  function narrate() {
    if (speaking) { stopAudio(); return; }
    if (!selected) return;
    if (!('speechSynthesis' in window)) { setAudioNotice(tr("当前浏览器暂不支持朗读。")); return; }
    stopAudio(); setAudioNotice('');
    const utterance = new SpeechSynthesisUtterance(`${selected.title}。${selected.body}${compactGuide ? '' : `。${selected.look}`}`);
    speech.current = utterance; utterance.lang = language === 'en' ? 'en-US' : 'zh-CN'; utterance.rate = .88;
    const voice = window.speechSynthesis.getVoices().find(v => (language === 'en' ? /^en(?:-|_)/i : /^zh(?:-|_)/i).test(v.lang));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => { if (audioTimer.current) clearTimeout(audioTimer.current); };
    utterance.onend = () => { if (speech.current === utterance) { setSpeaking(false); speech.current = null; } };
    utterance.onerror = () => { if (speech.current === utterance) { setSpeaking(false); setAudioNotice(tr("朗读未能开始，请检查设备语音设置。")); speech.current = null; } };
    setSpeaking(true);
    audioTimer.current = setTimeout(() => {
      if (speech.current === utterance) { stopAudio(); setAudioNotice(tr("朗读未能开始。可重试，或直接阅读上方文字。")); }
    }, 12000);
    try { window.speechSynthesis.speak(utterance); }
    catch { stopAudio(); setAudioNotice(tr("当前设备无法启动朗读，可直接阅读文字。")); }
  }
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await root.current?.requestFullscreen(); }
    catch { setStatus(tr("当前浏览器不支持全屏，可使用浏览器全屏快捷键。")); }
  }

  return <main lang={language === 'en' ? 'en' : 'zh-CN'} data-guide={guide.placeId} ref={root} aria-busy={changing || (!ready && !failed)} className={`im-scene im-refined ${lit ? 'is-lit' : ''} ${selected ? 'has-panel' : ''} ${changing ? 'is-changing' : ''} ${view === 1 ? 'is-close' : ''}`} onPointerMove={e => {
    if (lit || e.pointerType === 'touch' || !root.current) return;
    const box = root.current.getBoundingClientRect();
    root.current.style.setProperty('--light-x', `${e.clientX - box.left}px`);
    root.current.style.setProperty('--light-y', `${e.clientY - box.top}px`);
  }} onKeyDown={e => {
    if (e.key === 'Escape') { if (ragOpen) return; if (selected) closePanel(); else { stage.current?.focus({ preventScroll: true }); } }
  }}>
    <div ref={stage} inert={!lit || Boolean(selected) || ragOpen || changing || failed} className={`im-stage ${dragging ? 'is-dragging' : ''}`} tabIndex={lit && ready && !selected && !changing ? 0 : -1} aria-label={`${guide.title}${tr("场景，按住拖动、触控板双指滑动或用方向键探索，光点可打开讲解")}`} onDragStart={e => e.preventDefault()} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={() => { gesture.current = null; setDragging(false); }} onKeyDown={e => {
      if (!lit || selected || changing || !ready || e.target !== e.currentTarget) return;
      const delta: Record<string, [number, number]> = { ArrowLeft: [-.025, 0], ArrowRight: [.025, 0], ArrowUp: [0, -.025], ArrowDown: [0, .025] };
      if (delta[e.key]) { e.preventDefault(); const [dx, dy] = delta[e.key]; setPose(p => bounded({ ...p, x: p.x + dx, y: p.y + dy })); }
    }}>
      <div ref={world} className={worldClass} style={{ width: worldW, height: worldH, transform: `translate3d(${left}px, ${top}px, 0)` }}>
        {/* Rectilinear scene backgrounds are never wrapped onto a sphere. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={imageSrc} ref={sceneImage} src={imageSrc} alt={scene.alt} draggable={false} fetchPriority="high" />
        {lit && ready && scene.points.map((p, i) => <button key={p.id} tabIndex={!selected && !changing && left + p.x * worldW > 16 && left + p.x * worldW < size.w - 16 && top + p.y * worldH > 80 && top + p.y * worldH < size.h - 90 ? 0 : -1} className={`im-hotspot ${selected?.id === p.id ? 'is-selected' : ''} ${visited.includes(p.id) ? 'is-visited' : ''}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, '--delay': `${i * .7}s` } as CSSProperties} onClick={e => openPoint(p, e.currentTarget)} aria-label={`${tr("查看讲解：")}${p.title}`} aria-expanded={selected?.id === p.id} aria-controls="im-story">
          <span className="im-pin"><span /></span><span className="im-pin-label"><small>0{i + 1}</small>{p.title}<span>↗</span></span>
        </button>)}
      </div>
    </div>
    <div className="im-shade" aria-hidden="true" /><div className="im-light" aria-hidden="true" /><div className="im-transition" aria-hidden="true" />
    {changing && <div className="im-travel-status" role="status"><span>◈</span>{tr("移步之间，换一眼风景")}</div>}

    <header className="im-header" inert={Boolean(selected)}>
      <Link href={{ pathname: '/', query: { lang: language, region: guide.placeId } }} className="im-brand site-brand"><span>{tr("洛")}</span><div>iLuoyang<small>{language === 'en' ? 'Back to map' : '返回景区地图'}</small></div></Link>
      <div className="im-location"><span>{tr(place.title)}</span><i /><span>{guide.title} · {scene.short}</span></div>
      <div className="im-header-actions"><SiteNavigation language={language} currentPlace={guide.placeId} currentStop={guide.stopId} onOpen={() => { stopAudio(); stopWheel(); }} /><button className="rag-trigger" type="button" onClick={openRag}>✧ {language === 'en' ? 'AI Guide' : 'AI 讲解'}</button><LanguageSelect value={language} onChange={changeLanguage} /><button aria-label={lit ? tr("调暗场景") : tr("点亮场景")} onClick={() => { if (ready && !failed && !changing) { if (lit) closePanel(); setLit(!lit); } }} disabled={!ready || failed || changing} title={tr("切换光影")}><Glyph kind="sun" /></button></div>
    </header>

    {!lit && <section className="im-entrance" aria-label={`${tr("进入")}${guide.title}`}>
      <span className="im-kicker">{guide.kicker}</span><div className="im-title-mark" aria-hidden="true">◈</div>
      <h1>{guide.motto}</h1><span className="im-entrance-subtitle">{guide.title}</span><p>{guide.line}</p>
      {reconstructionNotice && <p className="im-reconstruction-note">{reconstructionNotice}</p>}
      <button className="im-enter" disabled={!ready && !failed} onClick={() => {
        if (failed) { retry(); return; }
        setLit(true);
        const point = scene.points.find(item => item.id === mapPoint);
        if (point) openPoint(point, null);
        else later(() => stage.current?.focus({ preventScroll: true }), 80);
      }}><Glyph kind="sun" /><span>{failed ? tr("画面未能加载，点击重试") : ready ? `${tr("点亮")}${guide.title}` : tr("正在准备这段旅程…")}</span><span>→</span></button>
      <small><span className="im-mouse-hint">{tr("移动鼠标，让光先走一步 · ")}</span>{tr("点击点亮，开始探索")}</small>
    </section>}

    {lit && <>
      <section className="im-heading" aria-label={tr("场景介绍")}><span className="im-kicker">{`${String(view + 1).padStart(2, '0')} / ${guide.kicker.split(' / ')[0]}`}</span><h1>{scene.title}</h1><p>{scene.subtitle ?? (guide.placeId !== 'longmen' ? reconstructionNotice : view === 0 ? tr("先看群像，再把目光交给细节。") : tr("在面容与衣纹之间，停留片刻。"))}</p></section>
      {!selected && ready && scenes.length > 1 && <button className={`im-waypoint ${view === 1 ? 'return' : ''}`} disabled={changing} onClick={() => switchView(nextView)} aria-label={`${tr("切换场景至")}${scenes[nextView].title}`}><span className="im-waypoint-ring"><Glyph kind="arrow" /></span><span><small>{scene.travelLabel ?? (view === 0 ? tr("移步近观") : tr("回到崖前"))}</small>{scenes[nextView].title}</span></button>}
      <footer className="im-bottom" inert={Boolean(selected) || changing}>
        <div className="im-drag-hint"><span>↔</span><div>{tr("双指滑动，或按住拖动")}<small>{tr("光点听故事 · 箭头换位置")}</small></div></div>
        <nav className="im-views" aria-label={tr("选择观察位置")}>{scenes.map((s, i) => <button key={s.title} className={view === i ? 'active' : ''} disabled={changing} onClick={() => switchView(i)} aria-current={view === i ? 'location' : undefined}><small>0{i + 1}</small><span>{s.short}</span><i /></button>)}</nav>
        <div className="im-tools" aria-label={tr("场景工具")}>
          <button aria-label={tr("放大场景")} disabled={changing || !ready || pose.zoom >= scene.maxZoom} onClick={() => setPose(p => bounded({ ...p, zoom: Math.min(scene.maxZoom, +(p.zoom + .08).toFixed(2)) }))}>＋</button>
          <button aria-label={tr("缩小场景")} disabled={changing || !ready || pose.zoom <= scene.minZoom} onClick={() => setPose(p => bounded({ ...p, zoom: Math.max(scene.minZoom, +(p.zoom - .08).toFixed(2)) }))}>−</button>
          <button aria-label={tr("恢复当前场景视角")} disabled={changing || !ready} onClick={() => { closePanel(false); setPose(bounded(scene.initial)); }}><Glyph kind="reset" /></button>
          <button aria-label={tr("切换全屏")} onClick={fullscreen}><Glyph kind="full" /></button>
        </div>
      </footer>

    </>}

    {lit && failed && <section className="im-error" role="alert"><h2>{tr("这处风景还没准备好")}</h2><p>{tr("图片加载失败或等待超时，可以重试。")}</p><button className="im-enter" onClick={retry}>{tr("重新加载 →")}</button>{view !== 0 && <button onClick={() => switchView(0)}>{tr("返回")}{scenes[0].short}</button>}</section>}

    {lit && selected && <aside id="im-story" className="im-story" role="dialog" aria-modal="true" aria-labelledby="im-story-title" onKeyDown={e => {
      if (e.key !== 'Tab') return;
      const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex="0"]')).filter(el => el.getClientRects().length > 0);
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }}>
      <div className="im-story-top"><span>{guide.title} / 0{scene.points.indexOf(selected) + 1}</span><LanguageSelect value={language} onChange={changeLanguage} /><button className="rag-trigger" type="button" onClick={openRag}>{language === 'en' ? 'AI Guide' : 'AI 讲解'}</button><button ref={closeButton} onClick={() => closePanel()} aria-label={tr("关闭讲解，回到刚才的视角")}>×</button></div>
      <div ref={storyBody} className="im-story-scroll"><span className="im-kicker">{selected.en}</span><h2 id="im-story-title">{selected.title}</h2><p className="im-story-subtitle">{selected.note}</p><div className="im-story-rule"><span>◈</span></div>
        {compactGuide && <div className="im-fengxian-prose">{selected.body.split('\n\n').map((paragraph, index) => <p className="im-story-text" key={`${selected.id}-${index}`}>{paragraph}</p>)}</div>}
        {selected.media?.map(media => <figure key={media.image} className="im-media">
          <figcaption><strong>{media.caption ?? tr("真实影像 · 实拍资料")}</strong><span>{media.credit}</span></figcaption>
          {mediaFailed ? <p role="alert">{tr("实拍图片加载失败，请查看下方图片来源。")}</p> : <>
            <button className="im-media-zoom" aria-pressed={detailZoom} onClick={() => setDetailZoom(!detailZoom)}>{media.crop ? (detailZoom ? (language === 'en' ? 'Return to detail' : '返回局部图') : (language === 'en' ? 'View complete original' : '查看完整原图')) : (detailZoom ? tr("缩回全图") : tr("放大细看"))}<span>{detailZoom ? '−' : '+'}</span></button>
            <div className={`im-media-viewport ${detailZoom ? 'is-zoomed' : ''} ${media.crop ? 'has-crop' : ''}`} tabIndex={0} aria-label={`${media.alt}${tr("；放大后可在此区域滚动查看")}`}>
              {media.crop && !detailZoom ? <div className="im-media-crop-frame" style={{ aspectRatio: `${media.crop.width}/${media.crop.height}` }}>
                {/* Preserve the actual photograph; this is a reversible view window, not AI editing. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={withBasePath(media.image)} alt={media.alt} loading="lazy" onError={() => setMediaFailed(true)} style={{ width: `${media.crop.originalWidth / media.crop.width * 100}%`, left: `${-media.crop.x / media.crop.width * 100}%`, top: `${-media.crop.y / media.crop.height * 100}%` }} />
              </div> : <img src={withBasePath(media.image)} alt={media.alt} loading="lazy" onError={() => setMediaFailed(true)} />}
            </div>
          </>}
          <a href={withBasePath(media.url)} target="_blank" rel="noreferrer">{tr("图片来源与原图 ↗")}</a>
        </figure>)}
        {!compactGuide && <p className="im-story-text">{selected.body}</p>}
        {compactGuide && selected.sources?.map(source => <a className="im-source" href={source.url} key={source.url} target="_blank" rel="noreferrer">{tr("讲解依据 · ")}{source.title} ↗</a>)}
        {!compactGuide && <div className="im-observe"><small>{tr("不妨这样看")}</small><p>{selected.look}</p></div>}
        <button className={`im-listen ${speaking ? 'speaking' : ''}`} onClick={narrate}><Glyph kind="sound" /><span>{speaking ? tr("停止朗读") : tr("听听这段故事")}</span><small>{tr("浏览器语音")}</small></button>{audioNotice && <p className="im-audio-notice" role="status">{audioNotice}</p>}
        {!compactGuide && <div className="im-ask"><div><span>✧</span><h3>{tr("再问一句")}</h3></div><small>{tr("预设回答演示 · 尚未接入 AI")}</small><button className="im-suggest" onClick={() => ask(selected.question)}>{selected.question}<span>↗</span></button>
          <form onSubmit={e => { e.preventDefault(); ask(question); setQuestion(''); }}><input aria-label={`${tr("询问")}${selected.title}`} placeholder={tr("关于这里，你还想知道…")} value={question} maxLength={300} onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)) e.preventDefault(); }} /><button aria-label={tr("发送问题")} disabled={!question.trim()}>↑</button></form>{answer && <p className="im-answer" aria-live="polite">{answer}</p>}
        </div>}
        {guide.placeId === 'longmen' ? (
          guide.stopId !== 'fengxian' && <Link className="im-source"
            href={{ pathname: '/', query: { region: guide.placeId, lang: language } }}>{tr("返回龙门石窟，继续下一段导览 →")}</Link>
        ) : !compactGuide && <>
          <Link className="im-source" href={`/explore/?${new URLSearchParams({place:guide.placeId,stop:guide.stopId})}`}>{tr("查看本主题的图文讲解 →")}</Link>
          <a className="im-source" href={guide.source.url} target="_blank" rel="noreferrer">{tr("景点资料 · ")}{guide.source.title} ↗</a>
        </>}
        <p className="im-disclaimer">{reconstructionNotice ?? tr("背景为 AI 艺术化示意，非精确复原。")}{tr(" 实拍资料另行标注，热点位置仅用于讲解。")}</p>
      </div>
      {scene.points.length > 1 && <button className="im-continue" onClick={() => openPoint(scene.points[(scene.points.indexOf(selected) + 1) % scene.points.length], lastHotspot.current)}>{tr("下一处 · ")}{scene.points[(scene.points.indexOf(selected) + 1) % scene.points.length].title}<Glyph kind="arrow" /></button>}
    </aside>}
    <RagGuide open={ragOpen} onClose={() => setRagOpen(false)} areaId={guide.placeId} stopId={guide.stopId} title={guide.title} language={language} onLanguageChange={changeLanguage} />
    <div className="im-credit">{scene.credit ?? guide.sceneCredit ?? (reconstructionNotice ? tr("AI 辅助复原示意（非考古复原）") : tr("AI 艺术化场景"))} · {guide.title} · <a href={withBasePath(guide.materialSource ?? '/scenes/CREDITS.md')} target="_blank" rel="noreferrer">{tr("素材说明 ↗")}</a></div>
    <span className="im-sr" role="status" aria-live="polite">{status}</span>
  </main>;
}
