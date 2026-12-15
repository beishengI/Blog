import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CommandPalette from './CommandPalette';
import { setupRoutePrefetch } from '../utils/route-preload';

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const flush = pathname === '/';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  /* 全站只装一次：悬停/聚焦/触摸站内链接时预取对应页面 chunk，空闲时预热主链路。 */
  useEffect(() => setupRoutePrefetch(), []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a className="skip-link" href="#main">跳到正文</a>
      <Header />
      <CommandPalette />
      <main id="main" className={flush ? 'home-main' : 'shell page-main'} style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
