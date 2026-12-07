'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { places } from '../lib/content';
import { guideHref, guideMode } from '../lib/guide-navigation';
import { translate, type Language } from '../lib/immersive-language';
import './site-navigation.css';

export default function SiteNavigation({ currentPlace, currentStop, onOpen, language = 'zh' }: { language?: Language; currentPlace?: string; currentStop?: string; onOpen?: () => void }) {
  const tr = (text: string) => translate(text, language);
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
    <button ref={trigger} type="button" className="site-nav-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={launch}><span aria-hidden="true">⊞</span>{tr(" 全部景点")}</button>
    {portalTarget && createPortal(<dialog ref={dialog} className="site-nav-dialog" aria-labelledby="site-nav-title" onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation(); }} onCancel={e => { e.preventDefault(); close(); }} onClick={e => {
      if (e.target !== e.currentTarget) return;
      const box = e.currentTarget.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close();
    }}>
      <div className="site-nav-top"><div><small>CHOOSE YOUR NEXT CHAPTER</small><h2 id="site-nav-title">{tr("下一段风景，去哪里？")}</h2></div><button type="button" onClick={close} aria-label={tr("关闭全部景点")}>×</button></div>
      <div className="site-nav-tabs" role="tablist" aria-label={tr("选择景区")}>{places.map((p, i) => <button key={p.id} id={`area-tab-${p.id}`} data-area={p.id} role="tab" aria-selected={area === p.id} aria-controls="site-nav-destinations" tabIndex={area === p.id ? 0 : -1} onClick={() => setArea(p.id)} onKeyDown={e => {
        let next = i;
        if (e.key === 'ArrowRight') next = (i + 1) % places.length;
        else if (e.key === 'ArrowLeft') next = (i + places.length - 1) % places.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = places.length - 1;
        else return;
        e.preventDefault(); focusFirstTab.current = true; setArea(places[next].id);
      }}><small>0{i + 1}</small><span>{tr(p.title)}</span></button>)}</div>
      <section className="site-nav-body" id="site-nav-destinations" role="tabpanel" aria-labelledby={`area-tab-${place.id}`}>
        <p className="site-nav-description">{tr(place.intro)}</p>
        <div className="site-nav-stops">{place.stops.map(s => {
          const current = place.id === currentPlace && s.id === currentStop;
          const immersive = guideMode(place.id, s.id) === 'immersive';
          return <Link key={s.id} href={guideHref(place.id, s.id)} className={current ? 'is-current' : ''} aria-current={current ? 'page' : undefined} onClick={close}>
            <span className={`site-nav-format ${immersive ? 'is-immersive' : ''}`}>{immersive ? tr("沉浸导览") : tr("图文导览")}</span><div><strong>{tr(s.title)}</strong><small>{tr(s.subtitle)}</small></div><span className="site-nav-go">{current ? tr("返回当前") : tr("前往")} ↗</span>
          </Link>;
        })}</div>
        <p className="site-nav-note">{tr("龙门石窟提供三段沉浸导览；其他景区沿用已完成的场景与图文入口。")}</p>
      </section>
      <div className="site-nav-bottom"><Link href={{ pathname: '/', query: { lang: language, region: place.id } }} onClick={close}>{language === 'en' ? 'Back to area map ↗' : '返回景区地图 ↗'}</Link><Link href={{ pathname: '/', query: { lang: language } }} onClick={close}>{tr("四处风景总览 →")}</Link></div>
    </dialog>, portalTarget)}
  </>;
}
