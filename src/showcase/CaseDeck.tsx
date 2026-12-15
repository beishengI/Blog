import '../styles/design/case-deck.css';
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { projectWorks, workLayerLabels } from '../data/works';
import { StatusStamp, TagRow } from '../components/report/primitives';
import DataPlate from '../components/report/DataPlate';
import { asset } from './parts';
import { playScanTone } from '../utils/sound';

const pad = (value: number) => String(value).padStart(2, '0');
const HOVER_INTENT_MS = 140;

/** 把项目原始来源压成可读的短标签；完整来源留在 title / aria-label 里。 */
function shortSource(source?: string): string {
  if (!source) return '项目记录';
  if (source.includes('待复核')) return '项目记录 · 待复核';
  if (source.includes('简历')) return '简历 PDF';
  if (source.includes('CODEBUDDY')) return 'CODEBUDDY.md';
  if (source.includes('MVP')) return 'MVP 方案';
  if (source.includes('Code-Wiki')) return 'Code-Wiki';
  if (source.includes('MES')) return 'MES 项目文档';
  return source;
}

/**
 * CASE DECK / 检查项切换台
 *
 * 作品集里最像「翻卷宗」的一步：左边是 7 个检查项的索引，右边是单件卷宗的封面、
 * 读数与调阅入口。桌面悬停（140ms intent）/ 方向键换片，手机横向索引 + 上一件/下一件。
 * 交互语义是 WAI-ARIA tabs：只有当前 tab 在 Tab 序列里，方向键走 roving focus。
 */
export default function CaseDeck() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [active, setActive] = useState(0);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [announced, setAnnounced] = useState(() => {
    const first = projectWorks[0];
    return `${first.no} · ${first.title} · ${first.tagline}`;
  });
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches
  );
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | null>(null);
  const total = projectWorks.length;
  const work = projectWorks[active];
  const image = work.evidence.find(item => item.src && !item.src.endsWith('.svg'));
  const imageSrc = image?.src;
  const showImage = Boolean(imageSrc && failedSrc !== imageSrc);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => () => {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
  }, []);

  const clearHover = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const revealTab = (index: number) => {
    const tab = tabsRef.current[index];
    const list = listRef.current;
    if (!tab || !list || list.scrollWidth <= list.clientWidth + 1) return;
    const tr = tab.getBoundingClientRect();
    const lr = list.getBoundingClientRect();
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (tr.left < lr.left) list.scrollBy({ left: tr.left - lr.left - 12, behavior });
    else if (tr.right > lr.right) list.scrollBy({ left: tr.right - lr.right + 12, behavior });
  };

  const select = (next: number, options: { focus?: boolean; sound?: boolean; reveal?: boolean; quiet?: boolean } = {}) => {
    const index = ((next % total) + total) % total;
    if (index !== active) {
      setActive(index);
      setQuiet(Boolean(options.quiet));
      if (options.sound) playScanTone('tick');
    }
    if (options.sound) {
      const nextWork = projectWorks[index];
      setAnnounced(`${nextWork.no} · ${nextWork.title} · ${nextWork.tagline}`);
    }
    if (options.focus) tabsRef.current[index]?.focus();
    if (options.reveal) window.requestAnimationFrame(() => revealTab(index));
  };

  /** 悬停不是立刻切：给指针 140ms 的意图窗口，快速扫过不会翻完七张底片。 */
  const previewOnHover = (index: number) => {
    clearHover();
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = null;
      const focusInside = Boolean(deckRef.current?.contains(document.activeElement));
      select(index, { focus: focusInside, quiet: true });
    }, HOVER_INTENT_MS);
  };

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = active + 1;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = active - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = total - 1;
    else return;
    event.preventDefault();
    clearHover();
    select(next, { focus: true, sound: true, reveal: true });
  };

  return (
    <div className="case-deck" data-case-deck data-active={active} ref={deckRef}>
      <div className="case-deck__index-wrap">
        <div className="case-deck__index-head">
          <span className="mono-label">CASE INDEX / 检查项索引</span>
          <span className="case-deck__count"><b>{pad(active + 1)}</b> / {pad(total)}</span>
        </div>
        <div
          className="case-deck__tabs"
          role="tablist"
          aria-label="项目检查项"
          aria-orientation={isDesktop ? 'vertical' : 'horizontal'}
          ref={listRef}
          onKeyDown={onTabKeyDown}
        >
          {projectWorks.map((item, index) => {
            const current = index === active;
            return (
              <button
                key={item.slug}
                ref={el => { tabsRef.current[index] = el; }}
                id={`${uid}-tab-${index}`}
                type="button"
                role="tab"
                className={`case-deck__tab${current ? ' is-active' : ''}`}
                aria-selected={current}
                aria-controls={`${uid}-panel`}
                tabIndex={current ? 0 : -1}
                onClick={() => { clearHover(); select(index, { sound: true, reveal: true }); }}
                onPointerEnter={event => { if (event.pointerType === 'mouse') previewOnHover(index); }}
                onPointerLeave={clearHover}
                onFocus={() => select(index)}
              >
                <span className="case-deck__tab-no">{item.no}</span>
                <span className="case-deck__tab-title">{item.shortTitle ?? item.title}</span>
                <span className="case-deck__tab-layer">{workLayerLabels[item.layer]}</span>
                <span className="case-deck__tab-dot" aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <p className="case-deck__hint">
          <span className="case-deck__hint-keys"><kbd>↑</kbd><kbd>↓</kbd> 或 <kbd>←</kbd><kbd>→</kbd> 巡片</span>
          <span className="case-deck__hint-mouse">悬停预览 · 点击封面调阅卷宗</span>
          <span className="case-deck__hint-touch">← 左右滑动查看 7 项索引，点选即换片 →</span>
        </p>
      </div>

      <div
        className={`case-deck__stage${quiet ? ' is-quiet' : ''}`}
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${active}`}
        key={work.slug}
      >
        <Link to={`/work/${work.slug}`} className="case-deck__shot" aria-label={`调阅卷宗：${work.title}`}>
          <span className="case-deck__shot-frame">
            {showImage && imageSrc ? (
              <img
                src={asset(imageSrc)}
                alt={image?.caption ?? `${work.title} 证据图`}
                loading="lazy"
                decoding="async"
                onLoad={event => event.currentTarget.classList.add('is-loaded')}
                onError={() => setFailedSrc(imageSrc)}
              />
            ) : (
              <DataPlate work={work} />
            )}
            <span className="case-deck__shot-corner case-deck__shot-corner--tl" aria-hidden="true" />
            <span className="case-deck__shot-corner case-deck__shot-corner--br" aria-hidden="true" />
            <span className="case-deck__sweep" aria-hidden="true" />
          </span>
        </Link>

        <div className="case-deck__info">
          <div className="case-deck__meta">
            <span className="mono-label">{work.no}</span>
            <StatusStamp status={work.status} />
            <span className="mono-label">{workLayerLabels[work.layer]}</span>
            <span className="mono-label">{work.period}</span>
          </div>
          <h3 className="case-deck__title">
            <Link to={`/work/${work.slug}`}>{work.title}</Link>
          </h3>
          <p className="case-deck__tagline">{work.tagline}</p>
          <p className="case-deck__role"><span className="mono-label">我的角色 / ROLE</span><span>{work.role}</span></p>
          <div className="case-deck__metrics">
            {work.metrics.slice(0, 3).map(metric => {
              const pending = Boolean(metric.pending) || Boolean(metric.source?.includes('待复核'));
              return (
                <span
                  className={`case-deck__metric${pending ? ' case-deck__metric--pending' : ''}`}
                  key={metric.label}
                  title={`来源：${metric.source ?? '项目记录'}`}
                  aria-label={`${metric.value} · ${metric.label} · 来源：${metric.source ?? '项目记录'}${pending ? ' · 待复核' : ''}`}
                >
                  <b>{metric.value}</b>
                  <small>{metric.label}</small>
                  <i className="case-deck__metric-src">来源 · {shortSource(metric.source)}</i>
                </span>
              );
            })}
          </div>
          <div className="case-deck__foot">
            <TagRow items={work.stack.slice(0, 4)} />
            <div className="case-deck__actions">
              <button type="button" className="case-deck__step" onClick={() => select(active - 1, { focus: true, sound: true, reveal: true })} aria-label={`上一个项目：${projectWorks[(active - 1 + total) % total].title}`}>←</button>
              <button type="button" className="case-deck__step" onClick={() => select(active + 1, { focus: true, sound: true, reveal: true })} aria-label={`下一个项目：${projectWorks[(active + 1) % total].title}`}>→</button>
              <Link to={`/work/${work.slug}`} className="btn btn--primary case-deck__cta" aria-label={`调阅卷宗：${work.title}`}>调阅卷宗 <span className="btn__arrow">→</span></Link>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{announced}</p>
    </div>
  );
}
