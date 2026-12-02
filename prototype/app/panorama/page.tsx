'use client';

import Link from 'next/link';
import { withBasePath } from '../../lib/site-path';
import { useEffect, useRef, useState } from 'react';
import './panorama.css';

type Viewer = {
  destroy(): void;
  resize(): void;
  on(event: string, callback: (...args: unknown[]) => void): Viewer;
  lookAt(pitch: number, yaw: number, hfov?: number, animated?: number): Viewer;
  setHfov(hfov: number, animated?: number): Viewer;
  getHfov(): number;
  toggleFullscreen(): Viewer;
};
declare global {
  interface Window { pannellum?: { viewer(element: HTMLElement, config: Record<string, unknown>): Viewer }; }
}
type Mode = 'sphere' | 'front' | 'flat';
const imagePath = withBasePath('/panoramas/fengxian-v2.png');
const points = [
  { name: '主尊与比例', yaw: 0, pitch: 12, text: '比较头身、肩宽与躯干比例。这里展示的是艺术化生成图，细节不是实景记录。' },
  { name: '胁侍造像', yaw: -56, pitch: 2, text: '观察站立造像与主尊的相对大小。此处用于验证热点与画面的对应关系。' },
  { name: '护法与岩壁', yaw: 93, pitch: 0, text: '观察侧向观看时的拉伸、岩壁走向和造像形状；这些现象有助于判断素材是否适合全景。' },
];

function loadPlayer(): Promise<void> {
  if (window.pannellum) return Promise.resolve();
  if (!document.querySelector('link[data-panorama-css]')) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdn.pannellum.org/2.5/pannellum.css'; css.dataset.panoramaCss = 'true'; document.head.append(css);
  }
  return new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>('script[data-panorama-script]');
    const loaded = () => { cleanup(); window.pannellum ? resolve() : reject(new Error('播放器未初始化')); };
    const failed = () => { cleanup(); script?.remove(); reject(new Error('全景播放器下载失败，请检查网络后重试。')); };
    const timer = window.setTimeout(failed, 18000);
    const cleanup = () => { clearTimeout(timer); script?.removeEventListener('load', loaded); script?.removeEventListener('error', failed); };
    if (!script) { script = document.createElement('script'); script.src = 'https://cdn.pannellum.org/2.5/pannellum.js'; script.async = true; script.dataset.panoramaScript = 'true'; }
    script.addEventListener('load', loaded); script.addEventListener('error', failed);
    if (!script.isConnected) document.head.append(script);
  });
}

export default function PanoramaTest() {
  const container = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const ownedUrl = useRef<string | null>(null);
  const [image, setImage] = useState(imagePath);
  const [available, setAvailable] = useState(false);
  const [dimensions, setDimensions] = useState('');
  const [imageError, setImageError] = useState('');
  const [mode, setMode] = useState<Mode>('sphere');
  const [status, setStatus] = useState('正在准备图片……');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [help, setHelp] = useState(true);
  const [fileError, setFileError] = useState('');
  const [sourceLabel, setSourceLabel] = useState('已选定的奉先寺第二版样稿');

  useEffect(() => {
    let canceled = false; const img = new Image(); setAvailable(false); setImageError(''); setReady(false);
    img.onload = () => {
      if (canceled) return;
      setAvailable(true); setDimensions(`${img.width} × ${img.height}`);
      if (Math.abs(img.width / img.height - 2) > .03) setImageError('图片不是 2:1，仍可试投影，但比例可能进一步失真。');
    };
    img.onerror = () => { if (!canceled) { setImageError('当前没有找到样稿图片，请点击“选择本地图片”载入刚才生成的第二版。'); setStatus('等待载入样稿'); } };
    img.src = image;
    return () => { canceled = true; img.onload = null; img.onerror = null; };
  }, [image]);

  useEffect(() => () => { if (ownedUrl.current) URL.revokeObjectURL(ownedUrl.current); }, []);

  useEffect(() => {
    if (!available || mode === 'flat' || !container.current) return;
    let canceled = false; let local: Viewer | null = null; let observer: ResizeObserver | null = null;
    setReady(false); setError(''); setStatus('正在加载全景播放器……');
    loadPlayer().then(() => {
      if (canceled || !container.current || !window.pannellum) return;
      const factor = mode === 'front' ? .5 : 1;
      const config: Record<string, unknown> = {
        type: 'equirectangular', panorama: image, autoLoad: true, autoRotate: 0,
        pitch: 5, yaw: 0, hfov: 100, minHfov: 40, maxHfov: 120,
        showControls: false, mouseZoom: true, keyboardZoom: true, disableKeyboardCtrl: false,
        orientationOnByDefault: false, compass: false, friction: .18,
        minPitch: -65, maxPitch: 65, backgroundColor: [.12, .14, .12],
        strings: { loadingLabel: '正在载入样稿…', bylineLabel: '作者：%s' },
        hotSpots: points.map((p, index) => ({
          pitch: p.pitch * factor, yaw: p.yaw * factor, cssClass: 'fx-hotspot',
          createTooltipFunc: (div: HTMLDivElement) => {
            const button = document.createElement('button'); button.type = 'button'; button.textContent = `${index + 1}`;
            button.title = p.name; button.setAttribute('aria-label', `查看${p.name}`);
            button.addEventListener('click', event => { event.stopPropagation(); setSelected(index); }); div.append(button);
          },
        })),
      };
      if (mode === 'front') Object.assign(config, { haov: 180, vaov: 90, minYaw: -90, maxYaw: 90, minPitch: -45, maxPitch: 45, hfov: 85, maxHfov: 100, avoidShowingBackground: true });
      try {
        local = window.pannellum.viewer(container.current, config); viewer.current = local;
        local.on('load', () => { if (!canceled) { setReady(true); setStatus('拖动环顾 · 滚轮或双指缩放'); } });
        local.on('error', () => { if (!canceled) { setError('全景未能显示，可切到原图检查，或重试。设备可能不支持 WebGL。'); setReady(false); } });
        observer = new ResizeObserver(() => local?.resize()); observer.observe(container.current);
      } catch { setError('无法建立全景视图，请切到原图或重试。'); }
    }).catch(reason => { if (!canceled) setError(reason instanceof Error ? reason.message : '播放器加载失败'); });
    return () => { canceled = true; observer?.disconnect(); local?.destroy(); if (viewer.current === local) viewer.current = null; };
  }, [image, available, mode, retry]);

  function choose(file?: File) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setFileError('请选择 PNG、JPG 或 WebP 图片。'); return; }
    if (file.size > 40 * 1024 * 1024) { setFileError('请选择小于 40MB 的图片。'); return; }
    setFileError(''); const url = URL.createObjectURL(file); const old = ownedUrl.current; ownedUrl.current = url;
    setImage(url); setSourceLabel(file.name); setSelected(null); if (old) URL.revokeObjectURL(old);
  }
  function focusPoint(index: number) { setSelected(index); const p = points[index]; const f = mode === 'front' ? .5 : 1; viewer.current?.lookAt(p.pitch * f, p.yaw * f, 85, 650); }
  function switchMode(next: Mode) { setMode(next); setSelected(null); }

  return <main className="fx-page">
    <header className="fx-top"><Link href="/" className="fx-back">← 返回原型</Link><span className="fx-brand">iLuoyang <small>全景实验 01</small></span><label className="fx-upload">选择本地图片<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { choose(e.target.files?.[0]); e.target.value = ''; }} /></label></header>
    <div className="fx-title"><div><p>LONGMEN · FENGXIAN TEMPLE</p><h1>在石壁前，转一转视角。</h1></div><span>艺术化样稿 · 非实景复原</span></div>
    <div className="fx-tabs" role="group" aria-label="对比观看方式">{([{ id: 'sphere', label: '360° 试投影' }, { id: 'front', label: '正面 180° 试投影' }, { id: 'flat', label: '原图对照' }] as const).map(tab => <button key={tab.id} aria-pressed={mode === tab.id} className={mode === tab.id ? 'chosen' : ''} onClick={() => switchMode(tab.id)}>{tab.label}</button>)}<small>{dimensions || '图片待载入'}</small></div>
    {imageError && <p className="fx-warning" role="status">{imageError}</p>}{fileError && <p className="fx-warning" role="alert">{fileError}</p>}
    <section className={`fx-stage ${mode === 'flat' ? 'is-flat' : ''}`} aria-label="奉先寺全景试投影">
      {mode !== 'flat' && <div className="fx-canvas" ref={container} />}
      {mode === 'flat' && available && <img className="fx-flat-image" src={image} alt="奉先寺第二版生成样稿原图，用于对比造像比例" />}
      {!available && <div className="fx-stage-message"><span>洛</span><h2>载入刚才选定的样稿</h2><p>点击右上角“选择本地图片”，选择第二版生成图。图片只在当前浏览器内使用，不会上传。</p><small>也可把它保存为 prototype/public/panoramas/fengxian-v2.png，然后刷新页面。</small></div>}
      {available && mode !== 'flat' && !ready && !error && <div className="fx-loading" role="status">{status}</div>}
      {error && mode !== 'flat' && <div className="fx-stage-message"><h2>暂时没能进入全景</h2><p>{error}</p><div><button onClick={() => setRetry(r => r + 1)}>重新加载</button><button onClick={() => switchMode('flat')}>先看原图</button></div></div>}
      {ready && mode !== 'flat' && <><div className="fx-stage-label">奉先寺<span>{mode === 'sphere' ? '360° 映射测试' : '假设 180° 视场的对照测试'}</span></div><div className="fx-controls"><button aria-label="缩小" onClick={() => viewer.current?.setHfov(Math.min(120, (viewer.current?.getHfov() ?? 100) + 12), 200)}>−</button><button aria-label="放大" onClick={() => viewer.current?.setHfov(Math.max(40, (viewer.current?.getHfov() ?? 100) - 12), 200)}>＋</button><button onClick={() => viewer.current?.lookAt(5, 0, mode === 'front' ? 85 : 100, 650)}>复位</button><button onClick={() => viewer.current?.toggleFullscreen()}>全屏</button></div></>}
      {help && available && ready && mode !== 'flat' && <div className="fx-hint"><div><strong>按住拖动，环顾四周</strong><p>点击编号看观察提示；放大只是图片缩放，并非走近。</p></div><button onClick={() => setHelp(false)}>知道了</button></div>}
      {selected !== null && mode !== 'flat' && <aside className="fx-note" aria-label="热点观察提示"><button className="fx-note-close" aria-label="关闭观察提示" onClick={() => setSelected(null)}>×</button><small>观察点 0{selected + 1}</small><h2>{points[selected].name}</h2><p>{points[selected].text}</p><Link href="/?place=longmen&stop=fengxian">打开现有讲解与问答 →</Link></aside>}
    </section>
    <div className="fx-point-list" aria-label="观察点列表">{points.map((p, i) => <button key={p.name} disabled={!ready || mode === 'flat'} onClick={() => focusPoint(i)} className={selected === i ? 'chosen' : ''}><span>0{i + 1}</span>{p.name}<small>↗</small></button>)}</div>
    <section className="fx-explanation"><div><h2>这次重点看什么？</h2><p>先看主尊是否仍显得过宽，再转向两侧和背面，观察接缝与地面是否自然。180° 模式仅用于比较投影假设，不是自动修复；任何模式都不会恢复真实三维空间。</p></div><div><h2>关于这张素材</h2><p>这是基于实拍比例调整的 AI 艺术化样稿。2:1 尺寸不等于已通过全景校准。本页不接入真实 AI，也未替换现有首页。</p><small>当前图片：{sourceLabel}。播放器使用 Pannellum，首次加载需联网。</small></div></section>
  </main>;
}
