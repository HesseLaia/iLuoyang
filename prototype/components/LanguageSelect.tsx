'use client';
import type { Language } from '../lib/immersive-language';

export default function LanguageSelect({ value, onChange }: { value: Language; onChange: (language: Language) => void }) {
  return <label className="im-language"><span aria-hidden="true">◎</span><select aria-label="语言 / Language" value={value} onChange={event => onChange(event.target.value as Language)}><option value="zh">中文</option><option value="en">English</option></select></label>;
}
