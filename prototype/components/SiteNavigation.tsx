'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { places } from '../lib/content';
import { guideHref, guideMode, homeHref } from '../lib/guide-navigation';
import './site-navigation.css';

export default function SiteNavigation({ currentPlace, currentStop, onOpen }: { currentPlace?: string; currentStop?: string; onOpen?: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [area, setArea] = useState(currentPlace ?? places[0].id);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusFirstTab = useRef(false);
  const place = places.find(p => p.id === area) ?? places[0];

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const modal = dialog.current;
    if (!mounted || !modal || !open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!modal.open) modal.showModal();
    return () => { if (modal.open) modal.close(); document.body.style.overflow = previousOverflow; };
  }, [open, mounted]);
  useEffect(() => {
    if (!focusFirstTab.current) return;
    focusFirstTab.current = false;
    dialog.current?.querySelector<HTMLButtonElement>(`button[data-area="${area}"]`)?.focus();
  }, [area]);

  function close() { setOpen(false); trigger.current?.focus({ preventScroll: true }); }
  function launch() { onOpen?.(); setArea(currentPlace ?? places[0].id); setOpen(true); }
  const portalTarget = mounted ? document.fullscreenElement ?? document.body : null;

  return <>
    <button ref={trigger} type="button" className="site-nav-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={launch}><span aria-hidden="true">⊞</span> 全部景点</button>
    {portalTarget && createPortal(<dialog ref={dialog} className="site-nav-dialog" aria-labelledby="site-nav-title" onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }} onCancel={e => { e.preventDefault(); close(); }} onClick={e => {
      if (e.target !== e.currentTarget) return;
      const box = e.currentTarget.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close();
    }}>
      <div className="site-nav-top"><div><small>CHOOSE YOUR NEXT CHAPTER</small><h2 id="site-nav-title">下一段风景，去哪里？</h2></div><button type="button" onClick={close} aria-label="关闭全部景点">×</button></div>
      <div className="site-nav-tabs" role="tablist" aria-label="选择景区">{places.map((p, i) => <button key={p.id} id={`area-tab-${p.id}`} data-area={p.id} role="tab" aria-selected={area === p.id} aria-controls="site-nav-destinations" tabIndex={area === p.id ? 0 : -1} onClick={() => setArea(p.id)} onKeyDown={e => {
        let next = i;
        if (e.key === 'ArrowRight') next = (i + 1) % places.length;
        else if (e.key === 'ArrowLeft') next = (i + places.length - 1) % places.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = places.length - 1;
        else return;
        e.preventDefault(); focusFirstTab.current = true; setArea(places[next].id);
      }}><small>0{i + 1}</small><span>{p.title}</span></button>)}</div>
      <section className="site-nav-body" id="site-nav-destinations" role="tabpanel" aria-labelledby={`area-tab-${place.id}`}>
        <p className="site-nav-description">{place.intro}</p>
        <div className="site-nav-stops">{place.stops.map(s => {
          const current = place.id === currentPlace && s.id === currentStop;
          const immersive = guideMode(place.id, s.id) === 'immersive';
          return <Link key={s.id} href={guideHref(place.id, s.id)} className={current ? 'is-current' : ''} aria-current={current ? 'page' : undefined} onClick={close}>
            <span className={`site-nav-format ${immersive ? 'is-immersive' : ''}`}>{immersive ? '沉浸导览' : '图文导览'}</span><div><strong>{s.title}</strong><small>{s.subtitle}</small></div><span className="site-nav-go">{current ? '返回当前' : '前往'} ↗</span>
          </Link>;
        })}</div>
        <p className="site-nav-note">四个景区各有一处沉浸场景，其余入口提供图文内容。</p>
      </section>
      <div className="site-nav-bottom"><Link href={homeHref(place.id)} onClick={close}>回到景区展开页 ↗</Link><Link href="/" onClick={close}>四处风景总览 →</Link></div>
    </dialog>, portalTarget)}
  </>;
}
