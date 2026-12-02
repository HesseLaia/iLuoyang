'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/** Keep local views in sync with Link navigation, shared URLs and browser history. */
export default function UrlStateSync({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  useEffect(() => { onChange(new URLSearchParams(params.toString())); }, [params, onChange]);
  return null;
}
