'use client';

import Link from 'next/link';
import { flushSync } from 'react-dom';
import { useEffect, useState, type MouseEvent, type PointerEvent } from 'react';
import { places } from '../lib/content';
import { immersiveGuideKey } from '../lib/guide-navigation';
import { withBasePath } from '../lib/site-path';
import BrushTitle from './BrushTitle';
import LanguageSelect from './LanguageSelect';
import './map-journey.css';

type Pin = readonly [id: string, english: string, x: number, y: number];
type SitePin = readonly [id: string, chinese: string, english: string, x: number, y: number];
type MapInfo = { image: string; pins: SitePin[] };

const overview: { image: string; pins: Pin[] } = {
  image: 'luoyang-atlas.png',
  pins: [
    ['museum', 'Ancient Tomb Museum', 26, 30],
    ['temple', 'White Horse Temple', 83, 27],
    ['mountain', 'Laojun Mountain', 25, 77],
    ['longmen', 'Longmen Grottoes', 82, 79],
  ],
};

const maps: Record<string, MapInfo> = {
  longmen: { image: 'longmen-locations-atlas.png', pins: [
    ['fengxian', '奉先寺造像群', 'Fengxian Temple Sculptures', 23, 53],
    ['binyang', '宾阳中洞', 'Middle Binyang Cave', 66, 56],
    ['lotus', '莲花洞', 'Lotus Cave', 46, 54],
  ] },
  museum: { image: 'museum-locations-atlas.png', pins: [
    ['murals', '北宋宋四郎墓', 'Northern Song Tomb of Song Silang', 59, 39],
    ['jingling', '北魏宣武帝景陵地宫', 'Jingling Underground Palace of Emperor Xuanwu', 34, 58],
    ['bu-qianqiu', '西汉卜千秋壁画墓', 'Western Han Mural Tomb of Bu Qianqiu', 77, 63],
  ] },
  temple: { image: 'temple-locations-atlas.png', pins: [
    ['gate', '山门与石马', 'Entrance Gate and Stone Horses', 56, 85],
    ['forecourt', '天王殿前院', 'Hall of Heavenly Kings Forecourt', 56, 73],
    ['exchange', '国际佛殿区', 'International Buddhist Temple Zone', 29, 47],
  ] },
  mountain: { image: 'mountain-locations-atlas.png', pins: [
    ['summit', '金顶道观群', 'Golden Summit Temple Complex', 75, 17],
    ['ten-mile', '十里画屏', 'Ten-Mile Gallery', 59, 52],
    ['laozi-plaza', '老子文化苑广场', 'Laozi Culture Park Plaza', 42, 78],
  ] },
};

const introductions: Record<string, Record<'zh' | 'en', { title: string; subtitle: string; body: string }>> = {
  longmen: {
    zh: {
      title: '龙门石窟',
      subtitle: '石壁上的千年：在造像之间，读懂时代的神情',
      body: '伊水静静流过，两岸崖壁上的造像，将千年的信仰与审美留在石间。从宾阳中洞的衣纹与姿态，到奉先寺恢宏的群像，我们沿着洞窟慢慢走近，观察面容、雕刻与空间的变化。在一尊尊造像前，感受不同时代的人们如何理解庄严、慈悲与美。',
    },
    en: {
      title: 'Longmen Grottoes',
      subtitle: 'Centuries in Stone: Discovering the Spirit of an Age Through Sculpture',
      body: 'The Yi River flows quietly between cliffs where Buddhist carvings preserve centuries of faith and artistic expression. From the flowing robes and poised figures of the Middle Binyang Cave to the monumental ensemble at Fengxian Temple, explore changing faces, forms, and spaces. Each encounter reveals how people across different eras gave shape to dignity, compassion, and beauty.',
    },
  },
  museum: {
    zh: {
      title: '洛阳古墓博物馆',
      subtitle: '地下的人间：从墓室与壁画，寻找古人的生活回响',
      body: '走入地下，历史有了另一种展开的方式。砖石构成居所，壁画描绘宴饮与出行，随葬器物寄托着对另一个世界的想象。从墓室的结构，到墙上的故事与身边的器物，我们循着这些留下的痕迹，走近古人的日常，也理解他们如何安放思念、表达对生命的眷恋。',
    },
    en: {
      title: 'Luoyang Ancient Tombs Museum',
      subtitle: 'Life Beneath the Earth: Tracing the Past Through Tombs and Murals',
      body: 'Below ground, history unfolds in a different way. Brick and stone form dwellings, murals depict banquets and journeys, and burial objects express hopes for another world. Through tomb architecture, painted stories, and everyday objects, discover how people once lived—and how they preserved memories, expressed affection, and imagined life beyond death.',
    },
  },
  temple: {
    zh: {
      title: '白马寺',
      subtitle: '一寺千年：在院落与殿堂间，循迹文化的相逢',
      body: '从山门前的石马开始，一段关于佛经远来、文化相遇的故事缓缓展开。沿着院落与殿堂前行，古树、屋檐与碑刻串起寺院悠长的记忆；走向国际佛殿区，不同风格的穹顶、屋脊与佛塔又带来新的风景。在这里，看见佛教在中国的扎根，也看见跨越地域的交流与延续。',
    },
    en: {
      title: 'White Horse Temple',
      subtitle: 'A Temple Across Time: Following the Paths of Cultural Encounter',
      body: 'Beginning with the stone horses outside the entrance, a story of travelling scriptures and meeting cultures gradually unfolds. Walk through courtyards and halls, where ancient trees, rooflines, and inscriptions connect the temple’s long history. In the International Buddhist Temple Zone, distinctive domes, roofs, and pagodas reveal new perspectives. Here, discover Buddhism’s roots in China and the exchanges that continue across borders.',
    },
  },
  mountain: {
    zh: {
      title: '老君山',
      subtitle: '云山之间：循着峰林与金顶，感受山水中的道意',
      body: '群峰在云雾中层层展开，栈道沿着山势伸向远处，金色屋顶在峰巅显出轮廓。从十里画屏的岩壁与峰林，到山间道观与金顶建筑，我们循着风景登高，也听见与老子有关的地方传说。让脚步慢下来，在山与殿、云与石之间，体会自然景观与道教文化的相映成趣。',
    },
    en: {
      title: 'Laojun Mountain',
      subtitle: 'Among Clouds and Peaks: Exploring Nature and Taoist Tradition',
      body: 'Peaks emerge in layers through drifting mist, cliffside paths follow the mountain’s contours, and golden roofs gleam above the ridges. From the rock formations of the Ten-Mile Gallery to mountain temples and the Golden Summit, follow the scenery upward while discovering local legends associated with Laozi. Slow your pace and experience the meeting of mountain landscapes and Taoist culture.',
    },
  },
};

type Language = 'zh' | 'en';
type Journey = { language: Language | null; region: string | null };

const homeTitle = '洛阳文化漫游';
const entranceCopy = {
  zh: {
    title: '在洛阳，与千年相遇',
    lead: '循着石窟、古墓、寺院与云山，走近一座古都的文化记忆。',
    body: '洛阳的故事，藏在石壁的神情里、墓室的画面中，也延续在寺院的屋檐与山间的云影之间。我们以龙门石窟、洛阳古墓博物馆、白马寺和老君山为起点，结合沉浸式场景与图文讲解，邀请你自由探索、驻足细看。从一处风景、一件器物、一个细节开始，发现历史与生活的联系，开启属于你的洛阳之旅。',
    button: '开启洛阳之旅',
  },
  en: {
    title: 'iLuoyang · Where Centuries Meet',
    lead: 'Explore the cultural memories of an ancient capital through grottoes, tombs, temples, and mountains.',
    body: 'Luoyang’s stories live in the expressions of stone figures, the paintings within ancient tombs, the rooflines of temples, and the clouds drifting between mountain peaks. Through immersive scenes and illustrated guides, you can explore Longmen Grottoes, Luoyang Ancient Tombs Museum, White Horse Temple, and Laojun Mountain at your own pace. Begin with a landscape, an object, or a small detail, and discover the connections between history and everyday life.',
    button: 'Begin Your Luoyang Journey',
  },
};

function readJourney(): Journey {
  const params = new URLSearchParams(window.location.search);
  const region = params.get('region') ?? params.get('area');
  return {
    language: params.get('lang') === 'en' ? 'en' : params.get('lang') === 'zh' ? 'zh' : null,
    region: places.some(place => place.id === region) ? region : null,
  };
}

export default function MapJourney() {
  const [journey, setJourney] = useState<Journey>({ language: null, region: null });
  const [entranceLanguage, setEntranceLanguage] = useState<Language>('zh');
  const [revealedPin, setRevealedPin] = useState<string | null>(null);
  const [pendingPin, setPendingPin] = useState<string | null>(null);
  const { language, region } = journey;
  const english = (language ?? entranceLanguage) === 'en';
  const entrance = entranceCopy[english ? 'en' : 'zh'];
  const place = places.find(item => item.id === region);
  const introduction = place && introductions[place.id][english ? 'en' : 'zh'];
  const map = place ? maps[place.id] : overview;
  const sitePins = place ? maps[place.id].pins : [];

  useEffect(() => {
    function sync() {
      const next = readJourney();
      if (next.region || window.history.state?.iluoyangEntered) {
        setJourney({ ...next, language: next.language ?? 'zh' });
      } else {
        setEntranceLanguage(next.language ?? 'zh');
        setJourney({ language: null, region: null });
      }
      setRevealedPin(null);
      setPendingPin(null);
    }

    // A fresh overview load requires an explicit entry click, even after a refresh.
    // Keep the history flag for back/forward navigation within the current visit.
    if (!readJourney().region && window.history.state?.iluoyangEntered) {
      window.history.replaceState({ ...window.history.state, iluoyangEntered: false }, '', window.location.href);
    }
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    if (!language) return;
    const images = [overview, ...Object.values(maps)].map(item => {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = withBasePath('/maps/' + item.image);
      return image;
    });
    return () => {
      for (const image of images) image.removeAttribute('src');
    };
  }, [language]);

  function navigate(next: Journey) {
    const url = new URL(window.location.href);
    url.searchParams.delete('area');
    if (next.language) url.searchParams.set('lang', next.language);
    if (next.region) url.searchParams.set('region', next.region);
    else url.searchParams.delete('region');
    const update = () => {
      window.history.pushState({ iluoyangEntered: true }, '', url);
      setJourney(next);
      setRevealedPin(null);
      setPendingPin(null);
    };
    const animate = next.region !== region &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate && document.startViewTransition) {
      document.startViewTransition(() => flushSync(update));
    } else {
      update();
    }
  }

  function revealPin(event: MouseEvent<HTMLElement>, id: string) {
    if (event.detail === 0 || !window.matchMedia('(hover: none)').matches || revealedPin === id) return false;
    event.preventDefault();
    setRevealedPin(id);
    return true;
  }

  function floatCharacter(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ink = event.currentTarget.firstElementChild;
    if (!ink || ink.getAnimations().some(animation => animation.playState === 'running')) return;
    ink.animate([
      { transform: 'translateY(0)', easing: 'cubic-bezier(.18,.72,.25,1)' },
      { transform: 'translateY(-11px)', offset: .36, easing: 'ease-in-out' },
      { transform: 'translateY(0)' },
    ], { duration: 620 });
  }

  return (
    <main className={language ? 'map-journey' : 'map-journey map-awaiting-entry'} lang={english ? 'en' : 'zh-CN'}>
      <header className="map-toolbar">
        {place ? <button className="map-brand site-brand" onClick={() => navigate({ language, region: null })}>
          <span className="map-brand-seal" aria-hidden="true">洛</span>
          <span>iLuoyang<small>{english ? 'Back to Luoyang map' : '返回洛阳总览'}</small></span>
        </button> : <div className="map-brand site-brand">
          <span className="map-brand-seal" aria-hidden="true">洛</span>
          <span>iLuoyang<small>{english ? 'Luoyang Cultural Atlas' : '洛阳文化漫游'}</small></span>
        </div>}
        <div className="map-toolbar-actions">
          <LanguageSelect value={english ? 'en' : 'zh'} onChange={nextLanguage => {
            if (language) navigate({ language: nextLanguage, region });
            else setEntranceLanguage(nextLanguage);
          }} />
        </div>
      </header>
      <div className={`map-spread map-spread-${place?.id ?? 'overview'}`}>
        <aside className="map-index" aria-label={english ? 'Destinations' : '景区介绍'}>
          {introduction ? <>
            <h1 className="brush-title">{english ? <span className="brush-title-fallback" style={{ fontSize: `min(1em, ${155 / introduction.title.length}cqw)` }}>{introduction.title}</span> : <BrushTitle text={introduction.title} />}</h1>
            <p className="map-index-subtitle">{introduction.subtitle}</p>
            <p>{introduction.body}</p>
            <p className="map-index-hint">{english ? 'Choose a marked point on the map to enter the scene.' : '点击地图上的标记进入沉浸导览。'}</p>
          </> : <>
            {english ? <h1 className="brush-title"><span className="brush-title-fallback" style={{ fontSize: 'min(1em, 8.25cqw)' }}>Luoyang Cultural Atlas</span></h1> : (
              <h1 className="map-home-title" aria-label={homeTitle}>
                {Array.from(homeTitle, (character, index) => (
                  <span key={character} aria-hidden="true"
                    className={index < 2 ? 'map-home-character map-home-character-city' : 'map-home-character'}
                    onPointerEnter={floatCharacter}><span>{character}</span></span>
                ))}
              </h1>
            )}
            <h2 className="map-intro-heading">{entrance.title}</h2>
            <p className="map-intro-lead">{entrance.lead}</p>
            <p className="map-intro-body">{entrance.body}</p>
            <button className="map-start-button" disabled={Boolean(language)}
              onClick={() => navigate({ language: entranceLanguage, region: null })}>{entrance.button}</button>
          </>}
        </aside>
        <figure className="map-viewport" inert={!language}>
        <div className="journey-map">
          <div className="journey-map-paper" aria-hidden="true"
            style={{ backgroundImage: `url("${withBasePath('/maps/' + map.image)}")` }} />
          {!place && overview.pins.map(([id, en, x, y]) => {
            const title = english ? en : places.find(item => item.id === id)?.title;
            const style = { left: x + '%', top: y + '%' };
            const className = 'journey-pin' + (revealedPin === id ? ' is-revealed' : '');
            return <button key={id} className={className} style={style}
              onClick={event => { if (!revealPin(event, id)) navigate({ language, region: id }); }}>
              <span className="journey-pin-dot" aria-hidden="true" /><span className="journey-pin-name">{title}</span>
            </button>;
          })}
          {place && sitePins.map(([id, zh, en, x, y]) => {
            const title = english ? en : zh;
            const style = { left: x + '%', top: y + '%' };
            const className = 'journey-pin' + (revealedPin === id || pendingPin === id ? ' is-revealed' : '');
            const label = <><span className="journey-pin-dot" aria-hidden="true" /><span className="journey-pin-name">{title}</span></>;
            if (immersiveGuideKey(place.id, id)) return <Link key={id} className={className} style={style}
              onClick={event => { revealPin(event, id); }}
              href={{ pathname: '/immersive/', query: { place: place.id, stop: id, lang: language } }}>{label}</Link>;
            return <button key={id} className={className} style={style} onClick={event => {
              if (!revealPin(event, id)) setPendingPin(current => current === id ? null : id);
            }}>{label}</button>;
          })}
        </div>
        {pendingPin && <p className="map-pin-notice" role="status">
          {english ? 'Immersive scene in preparation' : '此地点的沉浸场景准备中'}
        </p>}
        </figure>
      </div>
    </main>
  );
}
