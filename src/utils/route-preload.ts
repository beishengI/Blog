/**
 * 页面级动态 import 的唯一入口：App 的 lazy() 与悬停/空闲预取共用同一批 chunk。
 * 目标不是「所有页都先下」：只有用户表露意图（悬停/聚焦/触摸）或主链路空闲时，
 * 才提前拉下一页；弱网 / 省流量环境会自动放弃空闲预取。
 */
export const pageLoaders = {
  articleList: () => import('../pages/ArticleList'),
  articleDetail: () => import('../pages/ArticleDetailPage'),
  about: () => import('../pages/About'),
  tagArchive: () => import('../pages/TagArchive'),
  archive: () => import('../pages/ArchivePage'),
  wiki: () => import('../pages/Wiki'),
  wikiDetail: () => import('../pages/WikiDetail'),
  admin: () => import('../pages/AdminPage'),
  editor: () => import('../pages/EditorPage'),
  notFound: () => import('../pages/NotFoundPage'),
  resume: () => import('../pages/ResumePage'),
  work: () => import('../pages/WorkPage'),
  workDetail: () => import('../pages/WorkDetailPage'),
} as const;

export type PageLoaderKey = keyof typeof pageLoaders;

/** 空闲时预取的主链路（不含管理台，也不含内容各异的长尾详情页）。 */
const PRIMARY_PREFETCH: PageLoaderKey[] = ['work', 'wiki', 'articleList', 'resume', 'about'];
const warmed = new Set<PageLoaderKey>();
let idleStarted = false;

function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  let path = pathname;
  if (base && (path === base || path.startsWith(base + '/'))) path = path.slice(base.length) || '/';
  return path.replace(/\/+$/, '') || '/';
}

export function loaderForPath(rawPath: string): PageLoaderKey | null {
  const path = stripBase(rawPath);
  if (path === '/posts') return 'articleList';
  if (path.startsWith('/posts/')) return 'articleDetail';
  if (path === '/work') return 'work';
  if (path.startsWith('/work/')) return 'workDetail';
  if (path === '/wiki') return 'wiki';
  if (path.startsWith('/wiki/')) return 'wikiDetail';
  if (path === '/about') return 'about';
  if (path === '/resume') return 'resume';
  if (path === '/archive') return 'archive';
  if (path === '/tags') return 'tagArchive';
  if (path.startsWith('/tags/')) return 'articleList';
  if (path === '/admin/new' || path.startsWith('/admin/edit/')) return 'editor';
  if (path === '/admin') return 'admin';
  return null;
}

/** 预取单个页面 chunk；失败静默，不干扰真正的导航。 */
export function preloadPage(key: PageLoaderKey): Promise<void> {
  if (warmed.has(key)) return Promise.resolve();
  warmed.add(key);
  return pageLoaders[key]().then(
    () => undefined,
    () => { warmed.delete(key); }
  );
}

function prefetchFromAnchor(event: Event): void {
  const target = event.target as Element | null;
  const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
  if (anchor.origin !== window.location.origin) return;
  const key = loaderForPath(anchor.pathname);
  if (key) void preloadPage(key);
}

function idlePrefetch(): void {
  if (idleStarted || typeof window === 'undefined') return;
  idleStarted = true;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData || connection?.effectiveType === 'slow-2g' || connection?.effectiveType === '2g') return;
  // 空闲预取只给桌面精细指针：手机留在触摸/悬停意图时再取，避免抢首屏后的 CPU 与流量。
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const run = () => {
    if (document.visibilityState === 'hidden') return;
    const queue = [...PRIMARY_PREFETCH];
    const next = () => {
      const key = queue.shift();
      if (!key) return;
      void preloadPage(key).then(() => window.setTimeout(next, 140));
    };
    next();
  };

  const idle = (window as Window & {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
  }).requestIdleCallback;
  if (typeof idle === 'function') idle(run, { timeout: 2600 });
  else window.setTimeout(run, 1600);
}

/** 挂在 Layout 一次：委托监听站内链接意图 + 首屏稳定后低速预热主链路。 */
export function setupRoutePrefetch(): () => void {
  document.addEventListener('pointerover', prefetchFromAnchor, { passive: true });
  document.addEventListener('focusin', prefetchFromAnchor);
  document.addEventListener('touchstart', prefetchFromAnchor, { passive: true });
  const startIdle = () => window.setTimeout(idlePrefetch, 400);
  if (document.readyState === 'complete') startIdle();
  else window.addEventListener('load', startIdle, { once: true });
  return () => {
    document.removeEventListener('pointerover', prefetchFromAnchor);
    document.removeEventListener('focusin', prefetchFromAnchor);
    document.removeEventListener('touchstart', prefetchFromAnchor);
    window.removeEventListener('load', startIdle);
  };
}
