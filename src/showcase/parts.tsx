import { lazy, Suspense, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { film, type FilmMeta } from '../data/showcase';
import { projectWorks, type Work } from '../data/works';
import { playScanTone } from '../utils/sound';
import { asset } from '../utils/asset';
import Icon from '../components/Icon';
import { Tag } from '../components/report/primitives';

// three 只在本组件首次挂载时经独立 chunk 下载，首屏零 WebGL 成本
const VolumeSlicer = lazy(() => import('./VolumeSlicer'));

export { asset };

type CursorPos = { x: number; y: number } | null;

function useCursor() {
  const [pos, setPos] = useState<CursorPos>(null);
  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPos({
      x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    });
  };
  return { pos, onPointerMove, onPointerLeave: () => setPos(null) };
}

function Crosshair({ pos }: { pos: CursorPos }) {
  if (!pos) return null;
  return (
    <>
      <span className="media-cross media-cross--x" style={{ left: `${pos.x}%` }} aria-hidden="true" />
      <span className="media-cross media-cross--y" style={{ top: `${pos.y}%` }} aria-hidden="true" />
      <span className="media-cross__coord" aria-hidden="true">
        X {String(Math.round(pos.x)).padStart(2, '0')} / Y {String(Math.round(pos.y)).padStart(2, '0')}
      </span>
    </>
  );
}

export function FilmPlayer({ meta = film }: { meta?: FilmMeta }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleId = useId();
  const cursor = useCursor();

  useEffect(() => {
    if (!playing) return;
    const video = videoRef.current;
    if (!video) return;
    const attempt = video.play();
    if (attempt) attempt.catch(() => { /* 用户点击已授权；失败时保留 controls */ });
  }, [playing]);

  // Hero / mobile poster can request playback from outside the player.
  useEffect(() => {
    const handler = () => {
      if (!meta.available) return;
      setFailed(false);
      setPlaying(true);
    };
    window.addEventListener('bs-play-film', handler);
    return () => window.removeEventListener('bs-play-film', handler);
  }, [meta.available]);

  const start = () => {
    if (!meta.available) return;
    setPlaying(true);
    playScanTone('open');
  };

  return (
    <div
      className="lightbox"
      id="hero-viewer"
      aria-labelledby={titleId}
      onPointerMove={cursor.onPointerMove}
      onPointerLeave={cursor.onPointerLeave}
    >
      {!playing || failed ? (
        <img
          className="lightbox__poster"
          src={asset(meta.poster)}
          alt={`${meta.title} · 影片海报`}
          width={1600}
          height={900}
          decoding="async"
        />
      ) : (
        <video
          ref={videoRef}
          className="lightbox__video"
          controls
          autoPlay
          playsInline
          preload="metadata"
          poster={asset(meta.poster)}
          aria-label={`${meta.title}，${meta.duration}`}
          onError={() => setFailed(true)}
        >
          <source src={asset(meta.src)} type="video/mp4" />
          你的浏览器不支持 HTML5 视频。
        </video>
      )}

      <div className="lightbox__veil" aria-hidden="true" />
      <div className="lightbox__scan" aria-hidden="true" />
      {!playing && <Crosshair pos={cursor.pos} />}
      <span className="lightbox__corner lightbox__corner--tl" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--tr" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--bl" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--br" aria-hidden="true" />

      <div className="lightbox__top">
        <span id={titleId}>P-00 · INTRO FILM</span>
        <span>{meta.subtitle}</span>
      </div>

      {!playing && (
        <button
          type="button"
          className="lightbox__play"
          onClick={start}
          disabled={!meta.available}
          aria-label={meta.available ? `播放介绍片，${meta.duration}` : '介绍片正在渲染'}
        >
          <span className="lightbox__play-icon">
            <Icon name={meta.available ? 'play' : 'film'} size={22} />
          </span>
          <span className="lightbox__play-label">
            {meta.available ? `播放介绍片 ${meta.duration}` : '影片渲染中'}
          </span>
          <span className="lightbox__play-sub">
            {meta.available ? '音效设计 · 可暂停 / 全屏' : '稍后再来'}
          </span>
        </button>
      )}

      <div className="lightbox__meta">
        <span><b>张栋栋</b> / ZHANG DONGDONG</span>
        <span>STUDY P-00</span>
        <span>{meta.available ? 'SOUND ON · CLICK TO PLAY' : 'POSTER ONLY · VIDEO PENDING'}</span>
      </div>
    </div>
  );
}

/** 体切片挂载前的轻量骨架：与真实灯箱同尺寸，首屏先出一块可读的「体积」 */
function VolumeSkeleton() {
  return (
    <div className="volume volume--loading" role="status" aria-live="polite" aria-label="体切片扫描器加载中">
      <div className="volume__fallback" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} style={{ transform: `translateY(${(index - 3) * 14}px)` }} />
        ))}
        <i />
      </div>
      <span className="lightbox__corner lightbox__corner--tl" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--tr" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--bl" aria-hidden="true" />
      <span className="lightbox__corner lightbox__corner--br" aria-hidden="true" />
      <div className="lightbox__top">
        <span>W-00 · VOLUME STUDY</span>
        <span>LOADING / WEBGL</span>
      </div>
      <div className="volume__hud">
        <span className="mono-label">LOADING / 正在装载体数据</span>
      </div>
    </div>
  );
}

type ActiveStudy = 'film' | 'volume';

export function HeroViewer({
  active,
  onChange,
}: {
  active: string;
  onChange: (next: ActiveStudy) => void;
}) {
  const baseId = useId();
  const [volumeReady, setVolumeReady] = useState(false);
  const current: ActiveStudy = active === 'volume' ? 'volume' : 'film';
  // three 分包在首帧绘制之后再加载：首屏文字不被 500KB 的 WebGL 运行时挡住
  useEffect(() => {
    if (current !== 'volume' || volumeReady) return;
    let cancelled = false;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        if (!cancelled) setVolumeReady(true);
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [current, volumeReady]);

  const tabs: Array<{ id: ActiveStudy; no: string; label: string }> = [
    { id: 'volume', no: 'W-00', label: '体切片 / WEBGL' },
    { id: 'film', no: 'P-00', label: '介绍片' },
  ];
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, tabs.findIndex(tab => tab.id === current));

  const select = (index: number) => {
    const next = tabs[index];
    if (!next) return;
    onChange(next.id);
    playScanTone('tick');
    tabRefs.current[index]?.focus();
  };

  return (
    <div className="hero__viewer">
      <div
        className="study-tabs"
        role="tablist"
        aria-label="签名主视觉：体切片与个人介绍片"
        onKeyDown={event => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            select((activeIndex + 1) % tabs.length);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            select((activeIndex - 1 + tabs.length) % tabs.length);
          } else if (event.key === 'Home') {
            event.preventDefault();
            select(0);
          } else if (event.key === 'End') {
            event.preventDefault();
            select(tabs.length - 1);
          }
        }}
      >
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={node => { tabRefs.current[index] = node; }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={tab.id === current}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab.id === current ? 0 : -1}
            className="study-tab"
            onClick={() => select(index)}
          >
            <span className="study-tab__no">{tab.no}</span>
            {tab.label}
          </button>
        ))}
        <span className="study-tabs__note" aria-hidden="true">SIGNATURE / 读片台 · W-00 + P-00</span>
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${activeIndex}`}
        className="hero__panel"
      >
        {current === 'volume' ? (
          volumeReady ? (
            <Suspense fallback={<VolumeSkeleton />}>
              <VolumeSlicer />
            </Suspense>
          ) : (
            <VolumeSkeleton />
          )
        ) : (
          <FilmPlayer />
        )}
      </div>

      {current === 'film' ? (
        <div className="hero-findings">
          <div className="hero-findings__top">
            <h3 className="hero-findings__title">{film.title}</h3>
            <span className="stamp stamp--red">{film.duration} · 介绍片</span>
          </div>
          <p className="hero-findings__text">{film.summary}</p>
          <ol className="film-chapters" aria-label="影片章节">
            {film.chapters.map(chapter => (
              <li key={chapter.time}>
                <span>{chapter.time}</span>
                {chapter.label}
              </li>
            ))}
          </ol>
          {film.audio && (
            <details className="audio-note">
              <summary>只听音频版 / 打开文字稿</summary>
              <p className="mono-label">音频 · {film.duration}</p>
              <audio controls preload="none" src={asset(film.audio)}>
                你的浏览器不支持音频播放。可打开文字稿。
              </audio>
              {film.transcript && (
                <a href={asset(film.transcript)} className="text-link" target="_blank" rel="noreferrer">
                  完整文字稿 →
                </a>
              )}
            </details>
          )}
          <div className="hero-findings__foot">
            <div className="tag-row">
              <Tag>音效设计</Tag>
              <Tag>无配音</Tag>
              <Tag>可暂停</Tag>
            </div>
            {film.transcript && (
              <a href={asset(film.transcript)} className="text-link" target="_blank" rel="noreferrer">
                打开文字稿 →
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="hero-findings">
          <div className="hero-findings__top">
            <h3 className="hero-findings__title">体切片扫描器</h3>
            <span className="stamp stamp--red">WEBGL · 本站</span>
          </div>
          <p className="hero-findings__text">
            真实 BraTS2023 T1c 切片与 Lite-Mamba 预测掩码，64 层堆成一块体积。滑杆切到哪一层，
            就露出那一层的影像与肿瘤区——绿为 NET、黄为 ED、朱红为 ET。公开脱敏数据，无患者身份信息。
          </p>
          <div className="hero-findings__metrics">
            <span className="metric"><span className="metric__value metric__value--sm">64</span><span className="metric__label">层真实切片</span></span>
            <span className="metric"><span className="metric__value metric__value--sm">1</span><span className="metric__label">次实例化绘制</span></span>
            <span className="metric"><span className="metric__value metric__value--sm">3</span><span className="metric__label">级降级</span></span>
          </div>
          <div className="hero-findings__foot">
            <span className="mono-label">Three.js · GLSL · 按需分包</span>
            <Link to="/work/lite-mamba" className="btn btn--sm">
              调阅卷宗 <span className="btn__arrow">→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
