import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useConfig } from '../context/ConfigContext';
import { useSEO } from '../hooks/useSEO';
import { Reveal } from '../components/report/primitives';
import Hero from './Hero';
import {
  CapabilityMap,
  Contact,
  EvidenceBand,
  EvidenceTicker,
  Experience,
  Positioning,
  SelectedWorks,
  WritingIndex,
} from './sections';
import { CINEMA_PIN_VH } from '../data/chapters';
import NumberBand from './NumberBand';
import ReportRail from './ReportRail';
import { detectWebGL, hasFinePointer, prefersReducedMotion } from '../utils/webgl';

const ChapterCinema = lazy(() => import('./ChapterCinema'));

/** 桌面且支持 WebGL 时默认展示签名主视觉；其余情况保持介绍片优先 */
function initialStudy(): string {
  if (prefersReducedMotion() || !hasFinePointer()) return 'film';
  return detectWebGL() ? 'volume' : 'film';
}

/** 影院低于首屏且含 5 章长 DOM：桌面滚到附近再挂载，按同一 vh 常数占位避免布局跳动。 */
function CinemaPlaceholder({ pinned }: { pinned: boolean }) {
  return (
    <section
      className={`cinema cinema--placeholder${pinned ? ' is-pinned' : ''}`}
      style={pinned ? { height: `${CINEMA_PIN_VH}vh` } : undefined}
      aria-label="能力链路电影院"
      aria-busy="true"
    >
      <div className="cinema__stage">
        <div className="cinema__topbar shell">
          <div className="cinema__legend">
            <span className="mono-label">CHAIN / 五章</span>
            <h2 className="cinema__title">能力链路电影院</h2>
          </div>
          <span className="mono-label cinema__loading-note">底片入盒中 / LOADING</span>
        </div>
        <div className="cinema__loading-scan" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}

function LazyCinema({ pinned }: { pinned: boolean }) {
  const [near, setNear] = useState(() => !pinned);
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (near) return;
    const node = holderRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [near]);

  return (
    <div ref={holderRef}>
      {near ? (
        <Suspense fallback={<CinemaPlaceholder pinned={pinned} />}>
          <ChapterCinema />
        </Suspense>
      ) : (
        <CinemaPlaceholder pinned={pinned} />
      )}
    </div>
  );
}

export default function ShowcasePage() {
  const { config } = useConfig();
  const { site } = config;
  const [active, setActive] = useState(initialStudy);
  const [cinemaPinned] = useState(
    () => window.matchMedia('(min-width: 1024px)').matches && !prefersReducedMotion()
  );

  useSEO({
    description:
      '张栋栋 · 智能医学工程 2027 届，全栈开发 / AI 应用。7 项工程作品：医学影像分割、32B 推理服务、合同预审智能体、SCP 取数、MES、低代码迁移与在线教育平台。',
    keywords: [
      '张栋栋',
      '全栈开发',
      'AI 应用',
      '医学影像',
      'Agent',
      'RAG',
      '模型部署',
      'MES',
      '低代码',
      '作品集',
    ],
    image: `${site.url?.replace(/\/+$/, '') ?? ''}/showcase/og-cover.jpg`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: site.name,
      alternateName: site.handle,
      jobTitle: '全栈开发工程师 · AI 应用',
      description: site.bio,
      url: site.url,
      sameAs: [`https://github.com/${site.github}`],
      alumniOf: { '@type': 'CollegeOrUniversity', name: '湖北医药学院' },
      knowsAbout: [
        'AI Agent',
        'RAG',
        '模型推理服务',
        '医学影像分割',
        'MES',
        '低代码平台',
        'RPA',
        '数据迁移',
      ],
    },
  });

  return (
    <>
      <Hero active={active} onChange={setActive} />
      <EvidenceTicker />
      <ReportRail />
      <div className="home-sections shell">
        <Reveal><EvidenceBand /></Reveal>
        <Reveal><Positioning /></Reveal>
        <Reveal><NumberBand /></Reveal>
        <Reveal><SelectedWorks /></Reveal>
      </div>
      <LazyCinema pinned={cinemaPinned} />
      <div className="home-sections shell">
        <Reveal><CapabilityMap /></Reveal>
        <Reveal><Experience /></Reveal>
        <Reveal><WritingIndex /></Reveal>
        <Reveal><Contact /></Reveal>
      </div>
    </>
  );
}
