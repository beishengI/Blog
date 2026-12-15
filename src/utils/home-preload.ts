import { asset } from './asset';
import { detectWebGL, hasFinePointer, prefersReducedMotion } from './webgl';

/** SPA 的 index.html 被所有路由共用：首屏预取必须按路由判断，避免文章页白下体切片资产 */
export function isHomeRoute(): boolean {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === base;
}

function preloadImage(href: string, type: string): void {
  const url = asset(href);
  const existing = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="image"]'));
  if (existing.some(link => link.getAttribute('href') === url)) return;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.type = type;
  link.href = url;
  document.head.appendChild(link);
}

export function primeHomeAssets(): void {
  if (typeof window === 'undefined' || !isHomeRoute()) return;
  // 窄屏主视觉是介绍片海报（桌面默认体切片，海报在 CSS 里隐藏）
  if (window.matchMedia('(max-width: 899px)').matches) {
    preloadImage('/showcase/poster.webp', 'image/webp');
  }
  // 桌面默认体切片：图集与 three 分包并行下载
  if (!prefersReducedMotion() && hasFinePointer() && detectWebGL()) {
    preloadImage('/showcase/volume/brats-intensity.webp', 'image/webp');
    preloadImage('/showcase/volume/brats-labels.png', 'image/png');
  }
}
