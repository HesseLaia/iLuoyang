'use client';

import Link from 'next/link';
import { Suspense, useCallback, useRef, useState } from 'react';
import { places } from '../lib/content';
import { areaNotes, guideHref, guideMode } from '../lib/guide-navigation';
import { withBasePath } from '../lib/site-path';
import SiteNavigation from './SiteNavigation';
import UrlStateSync from './UrlStateSync';
import './home-gallery.css';

const sceneCovers: Record<string, string> = { longmen: '/panoramas/fengxian-v2.png', museum: '/scenes/songsilang-story-v3.png', temple: '/scenes/whitehorse-international.png', mountain: '/scenes/laojun-summit.png' };

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M3 12h18m-7-6 7 6-7 6'} /></svg>;
}

export default function HomeGallery() {
  const [active, setActive] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  const covers = useRef<Record<string, HTMLButtonElement | null>>({});
  const firstTopic = useRef<HTMLAnchorElement>(null);

  const syncUrl = useCallback((query: URLSearchParams) => {
    // Preserve links shared from the original prototype.
    if (query.has('place')) { window.location.replace(withBasePath(`/explore/?${query}`)); return; }
    const id = query.get('area');
    setActive(places.some(p => p.id === id) ? id : null);
  }, []);

  function select(id: string | null, keyboard = false) {
    const previous = active;
    setActive(id);
    const next = new URL(window.location.href);
    if (id) next.searchParams.set('area', id); else next.searchParams.delete('area');
    window.history.pushState({}, '', next.pathname + next.search);
    if (id) requestAnimationFrame(() => {
      if (window.matchMedia('(max-width: 760px)').matches) covers.current[id]?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (keyboard) firstTopic.current?.focus({ preventScroll: true });
    });
    else if (!id && previous) covers.current[previous]?.focus({ preventScroll: true });
  }

  return <main className="overview" onKeyDown={e => {
    if (e.key === 'Escape' && active) { e.preventDefault(); select(null); }
  }}>
    <Suspense fallback={null}><UrlStateSync onChange={syncUrl} /></Suspense>
    <header className="overview-header">
      <Link href="/" className="overview-brand site-brand" aria-label="iLuoyang 首页"><span>洛</span><div>iLuoyang<small>洛阳文化漫游</small></div></Link>
      <span className="overview-header-line">一城山水 · 四段时光</span>
      <div className="overview-header-actions"><SiteNavigation currentPlace={active ?? undefined} /></div>
    </header>

    <section className="overview-intro">
      <div><span className="overview-kicker">A CITY, MANY WAYS TO WANDER</span><h1>{active ? '风景展开，故事就在其中。' : <>循着风景，<span>走进洛阳。</span></>}</h1></div>
      <div className="overview-intro-aside">{active ? <button onClick={() => select(null)}><span>←</span> 返回四处风景</button> : <p>从一处心动的风景开始，<br />读一段故事，听一声回响。</p>}<small>{active ? '选择下方景点或导览主题，继续这段旅程。' : '点击画卷，展开这处风景。'}</small></div>
    </section>

    <section className={`overview-gallery ${active ? 'has-selection' : ''}`} aria-label="四个景区，点击展开" data-active-area={active ?? ''}>
      {places.map((place, index) => {
        const expanded = active === place.id;
        const note = areaNotes[place.id];
        const stops = [...place.stops].sort((a, b) => Number(guideMode(place.id, b.id) === 'immersive') - Number(guideMode(place.id, a.id) === 'immersive'));
        return <article key={place.id} className={`overview-column area-${place.id} ${expanded ? 'is-expanded' : ''}`} style={{ '--area-tint': note.tint } as React.CSSProperties}>
          <button ref={el => { covers.current[place.id] = el; }} className="overview-cover" aria-expanded={expanded} aria-controls={`area-content-${place.id}`} aria-label={`${expanded ? '收起' : '展开'}${place.title}`} onClick={e => select(expanded ? null : place.id, e.detail === 0)}>
            <span className="overview-number">0{index + 1}<i /></span>
            <span className="overview-art" aria-hidden="true"><img src={withBasePath(sceneCovers[place.id])} alt="" draggable={false} /></span>
            <span className="overview-poem" aria-hidden="true">{note.poem}</span>
            <span className="overview-name"><small>{place.english}</small><strong>{place.id === 'museum' ? '古墓博物馆' : place.title}</strong><span>{place.tag}</span></span>
            <span className="overview-open"><span>{expanded ? '收起画卷' : '展开这处风景'}</span><Arrow diagonal={!expanded} /></span>
          </button>
          {expanded && <div id={`area-content-${place.id}`} className="overview-expanded">
            <div className="overview-area-intro"><span className="overview-kicker">TAKE A CLOSER LOOK</span><h2>{note.line}</h2><p>{place.intro}</p></div>
            <div className="overview-topics" aria-label={`${place.title}的景点与导览主题`}>{stops.map((stop, i) => {
              const immersive = guideMode(place.id, stop.id) === 'immersive';
              return <Link key={stop.id} ref={i === 0 ? firstTopic : undefined} className={`overview-topic ${immersive ? 'is-immersive' : ''}`} href={guideHref(place.id, stop.id)}>
                <span className="overview-topic-art" aria-hidden="true"><img src={withBasePath(place.id === 'longmen' && immersive ? '/panoramas/fengxian-close.png' : sceneCovers[place.id])} alt="" draggable={false} />
                  <span className="overview-topic-format">{immersive ? '沉浸导览' : '图文导览'}</span>
                </span>
                <span className="overview-topic-copy"><small>0{i + 1}</small><strong>{stop.title}</strong><span>{stop.subtitle}</span><i><span>{immersive ? '走进场景' : '阅读故事'}</span><Arrow /></i></span>
              </Link>;
            })}</div>
            <div className="overview-area-foot"><span>每个景区提供一处沉浸场景，其余主题可阅读图文讲解。</span><a href={place.source.url} target="_blank" rel="noreferrer">景区资料 ↗</a></div>
          </div>}
        </article>;
      })}
    </section>

    <footer className="overview-footer"><span>LUOYANG · A CULTURAL WALK</span><button onClick={() => setNotice(!notice)} aria-expanded={notice} aria-controls="overview-about">关于这次漫游 <span>{notice ? '−' : '+'}</span></button><span>慢一点，看见更多。</span></footer>
    {notice && <section className="overview-about" id="overview-about"><h2>让历史，离我们近一点。</h2><p>iLuoyang 是课程文化导览原型。四个景区各提供一处沉浸场景，背景为 AI 艺术化示意，非精确复原；宋四郎墓讲解另附真实壁画照片。其他主题提供图文内容，部分入口是导览主题，并非独立景点。问答目前采用预设回复。</p><button onClick={() => setNotice(false)}>收起说明 ↑</button></section>}
  </main>;
}
