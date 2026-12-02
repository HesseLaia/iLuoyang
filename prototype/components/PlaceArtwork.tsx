'use client';

import { useId } from 'react';
import { places } from '../lib/content';

export default function PlaceArtwork({ kind, large = false }: { kind: string; large?: boolean }) {
  const uid = useId().replaceAll(':', '');
  return <svg className={`landscape ${large ? 'large' : ''}`} viewBox="0 0 800 500" role="img" aria-label={`${places.find(p => p.id === kind)?.title ?? '洛阳'}景观示意插画，非现场照片`} preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`sky${uid}`} x2="0" y2="1"><stop stopColor={kind === 'mountain' ? '#b8c7bc' : '#e6dbc6'} /><stop offset="1" stopColor="#f3eadb" /></linearGradient>
      <linearGradient id={`rock${uid}`} x2="1" y2="1"><stop stopColor="#ac9f82" /><stop offset="1" stopColor="#6c7566" /></linearGradient>
      <pattern id={`lines${uid}`} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" stroke="#fff" opacity=".06" /></pattern>
    </defs>
    <rect width="800" height="500" fill={`url(#sky${uid})`} />
    <circle cx="633" cy="103" r="46" fill="#f5eee0" opacity=".85" />
    <path d="M0 310 92 195 170 264 287 107 420 280 530 162 665 285 744 211 800 251V500H0Z" fill="#9eafa0" opacity=".36" />
    <path d="M0 390 130 263 248 330 357 227 472 319 574 260 800 340V500H0Z" fill="#718c7d" opacity=".28" />
    {kind === 'longmen' && <>
      <path d="M65 500 82 164 120 128 167 149 197 99 251 115 271 71 350 109 390 91 464 119 518 100 583 151 620 143 694 233 734 500Z" fill={`url(#rock${uid})`} />
      {[145, 230, 552, 628].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? 253 : 225})`} fill="#4d5d51"><path d="M-24 128V20a24 24 0 0 1 48 0v108Z" opacity=".65" /><circle cy="21" r="9" fill="#c5b79b" /><path d="M-15 54Q0 35 15 54l9 64h-48Z" fill="#b2a58a" /></g>)}
      <path d="M301 409V200a88 88 0 0 1 176 0v209Z" fill="#46584e" opacity=".48" />
      <ellipse cx="389" cy="222" rx="40" ry="46" fill="#c8ba9b" /><path d="M349 205q0-55 40-53 40 0 40 53-39-21-80 0" fill="#6c7461" />
      <path d="M349 271Q389 251 429 271l27 115H322Z" fill="#c8ba9b" /><path d="m360 281 29 81 27-81m-58 24 56 45m-68-17 68 33" fill="none" stroke="#8b9077" strokeWidth="4" />
      <ellipse cx="389" cy="390" rx="83" ry="22" fill="#c0b398" /><path d="M311 411h157v20H311Z" fill="#92977d" />
      <path d="M0 450q180-35 300 3t500-5v52H0Z" fill="#d6d7c5" />
    </>}
    {kind === 'museum' && <>
      <path d="M0 430q185-92 400-7t400-5v82H0Z" fill="#81917a" />
      <rect x="185" y="266" width="430" height="170" fill="#b1a486" /><path d="M143 272q82-22 123-84h268q41 62 123 84Z" fill="#536a5b" /><path d="M191 250h418M245 224h310" stroke="#86947a" strokeWidth="5" />
      <rect x="341" y="313" width="118" height="123" rx="58" fill="#4e6153" />
      {[224, 278, 514, 568].map(x => <g key={x}><rect x={x} y="300" width="18" height="136" fill="#706e52" /><path d={`M${x-4} 307h26`} stroke="#dac8a2" strokeWidth="7" /></g>)}
      <path d="M350 435h100l70 65H280Z" fill="#d8c8ab" />
    </>}
    {kind === 'temple' && <>
      <path d="M104 500V252h592v248" fill="#b47960" />
      <path d="M54 268q137-35 203-115h286q66 80 203 115Z" fill="#4d6858" /><path d="M120 245h560M177 221h446M220 195h360" stroke="#8e9676" strokeWidth="5" />
      <rect x="346" y="299" width="108" height="159" fill="#314d42" /><rect x="353" y="277" width="94" height="33" fill="#454e3d" />
      <text x="400" y="300" textAnchor="middle" fontSize="22" fill="#d3c297" fontFamily="serif">白馬寺</text>
      <path d="M366 458h68l69 42H297Z" fill="#d7c5a8" />
      {[190,570].map(x => <g key={x} fill="#c4bfa4"><ellipse cx={x+20} cy="426" rx="31" ry="15" /><path d={`M${x} 429v-35q-11-25 12-29l16 28 25 6v30Z`} /><rect x={x-10} y="440" width="75" height="14" /></g>)}
    </>}
    {kind === 'mountain' && <>
      <path d="m239 500 36-102 41-13 24-81 50-31 29-129 34 71 25 38 18 76 38 40 24 131Z" fill="#567666" />
      <path d="m461 500 43-141 40-18 23-143 32-89 28 103 19 54 39 79 21 155Z" fill="#688673" />
      {[{x:391,y:218,s:1},{x:588,y:199,s:.72}].map(p => <g key={p.x} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}><rect x="-37" y="-23" width="74" height="65" fill="#b9a070" /><path d="M-64-24Q-24-36 0-70 24-36 64-24Z" fill="#b99753" /><path d="M-51-21h102" stroke="#e0cc91" strokeWidth="4" /><path d="M-17 42V8h34v34" fill="#62735b" /><path d="M0-72v-15" stroke="#b99753" strokeWidth="4" /></g>)}
      <path d="M0 428q120-32 251 15t291-2 258-5v64H0Z" fill="#eceadd" opacity=".9" /><path d="M0 465q220-32 420 0t380-4" stroke="#f7f2e7" strokeWidth="30" fill="none" opacity=".8" />
    </>}
    <rect width="800" height="500" fill={`url(#lines${uid})`} />
    <path d="M46 77q40-14 74 0m-40-13q33-10 60 0" stroke="#fff" strokeWidth="2" opacity=".4" fill="none" />
    <g fill="#526f5d" opacity=".75"><path d="M0 500V333q30 23 39 63 22-8 36 2-33 7-30 39 24-3 33 11-32 6-33 52Z" /><path d="M800 500V355q-26 10-37 48-27-8-42 4 33 7 34 40-27-4-40 10 32 7 37 43Z" /></g>
  </svg>;
}

