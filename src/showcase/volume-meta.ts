import { asset } from '../utils/asset';
import { detectWebGL, hasFinePointer, prefersReducedMotion } from '../utils/webgl';

export interface VolumeMeta {
  dataset: string;
  case: string;
  modality: string;
  labels: string;
  slices: number;
  grid: number;
  tumorSlices: number;
  files: { intensity: string; labels: string };
}

export const VOLUME_DIR = '/showcase/volume';
/** 与 scripts/prepare-volume.py 的 SLICES 一致；程序化兜底也用同一层数 */
export const VOLUME_SLICES = 64;

let metaPromise: Promise<VolumeMeta | null> | null = null;
const atlasImages = new Map<string, HTMLImageElement>();

function preloadAtlasImage(path: string): HTMLImageElement {
  const url = asset(path);
  const existing = atlasImages.get(url);
  if (existing) return existing;
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  atlasImages.set(url, image);
  return image;
}

/** 预置 Image 元素：命中 HTML preload 缓存，并把解码提前到场景创建之前 */
export function primeAtlasImages(meta: VolumeMeta): void {
  preloadAtlasImage(`${VOLUME_DIR}/${meta.files.intensity}`);
  preloadAtlasImage(`${VOLUME_DIR}/${meta.files.labels}`);
}

export function getAtlasImage(path: string): HTMLImageElement | undefined {
  return atlasImages.get(asset(path));
}

async function request(attempt: number): Promise<VolumeMeta | null> {
  try {
    // 重试才加 cache-buster；首次走 HTTP 缓存，重复访问不再重新下载
    const url = asset(attempt ? `${VOLUME_DIR}/brats-atlas.json?v=${Date.now()}` : `${VOLUME_DIR}/brats-atlas.json`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(String(response.status));
    return (await response.json()) as VolumeMeta;
  } catch {
    if (attempt >= 1) return null;
    await new Promise(resolve => window.setTimeout(resolve, 1200));
    return request(attempt + 1);
  }
}

/** 单例：入口预取与组件挂载共用同一个请求，避免串行等待 */
export function loadVolumeMeta(): Promise<VolumeMeta | null> {
  if (!metaPromise) metaPromise = request(0);
  return metaPromise;
}

/** 只在本站默认挂载体切片的运行条件下预取，移动端 / 减动效不浪费字节 */
export function primeVolumeStudy(): void {
  // 先判断指针 / 减动效，移动端不必为了预取去创建 WebGL 上下文
  if (prefersReducedMotion() || !hasFinePointer() || !detectWebGL()) return;
  void loadVolumeMeta().then(meta => {
    if (meta) primeAtlasImages(meta);
  });
}
