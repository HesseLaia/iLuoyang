'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import UrlStateSync from '../../components/UrlStateSync';
import { guideMode } from '../../lib/guide-navigation';
import ImmersiveScene from './ImmersiveScene';

export default function ImmersiveRoute() {
  const [destination, setDestination] = useState<string | null>(null);
  const syncUrl = useCallback((params: URLSearchParams) => {
    const placeId = params.get('place') ?? 'longmen';
    const stopId = params.get('stop') ?? (placeId === 'longmen' ? 'fengxian' : '');
    setDestination(guideMode(placeId, stopId) === 'immersive' ? placeId : 'invalid');
  }, []);
  useEffect(() => { syncUrl(new URLSearchParams(window.location.search)); }, [syncUrl]);
  return <>
    <Suspense fallback={null}><UrlStateSync onChange={syncUrl} /></Suspense>
    {destination === null ? <main className="page-width" role="status">正在展开这段风景…</main> : destination === 'invalid' ?
      <main className="page-width"><h1>这处主题尚未提供沉浸场景</h1><Link href="/">返回首页选择景区 →</Link></main> :
      <ImmersiveScene key={destination} guideId={destination} />}
  </>;
}
