import type { Metadata } from 'next';
import SitePressMotion from './SitePressMotion';
import './globals.css';

export const metadata: Metadata = {
  title: 'iLuoyang · 在洛阳，读懂千年',
  description: '洛阳文化导览交互原型：探索景点、听取讲解、体验导游问答。',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body><SitePressMotion />{children}</body></html>;
}
