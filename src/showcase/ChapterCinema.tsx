import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { chapters, CINEMA_PIN_VH } from '../data/chapters';
import { projectWorks, type Work } from '../data/works';
import { asset } from './parts';

function chapterWorks(slugs: string[]): Work[] {
  return slugs
    .map(slug => projectWorks.find(work => work.slug === slug))
    .filter((work): work is Work => Boolean(work));
}

/**
 * Scroll-driven chapter reel — 能力链路五章判读。
 * 与 CaseDeck 的「7 件卷宗索引」分工：这里只回答“这五章各证明了什么”，
 * 不再重复七张项目卡；每章用一句判决 + 4 个读数 + 原文卷宗入口。
 * Desktop (>=1024px): sticky + horizontal scroll. Mobile / reduced motion: stacked.
 */
export default function ChapterCinema() {
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pinned, setPinned] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPinned(mq.matches && !reduced.matches);
    update();
    mq.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const pin = pinRef.current;
    const track = trackRef.current;
    if (!pin || !track) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const rect = pin.getBoundingClientRect();
        const total = pin.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        const scrolled = Math.min(Math.max(-rect.top, 0), total);
        const ratio = scrolled / total;
        const maxShift = track.scrollWidth - window.innerWidth;
        track.style.transform = `translate3d(${-ratio * Math.max(0, maxShift)}px, 0, 0)`;
        setProgress(ratio);
        const panels = track.querySelectorAll<HTMLElement>('[data-panel]');
        const viewCenter = ratio * Math.max(0, maxShift) + window.innerWidth / 2;
        let index = 0;
        let nearest = Number.POSITIVE_INFINITY;
        panels.forEach((panel, i) => {
          const center = panel.offsetLeft + panel.offsetWidth / 2;
          const distance = Math.abs(center - viewCenter);
          // <= 让“正好停在两章中点”时归到下一章，避免页内导航差一帧/差一章。
          if (distance <= nearest) {
            nearest = distance;
            index = i;
          }
        });
        setActiveIndex(Math.min(index, chapters.length - 1));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      track.style.transform = '';
    };
  }, [pinned]);

  const jumpTo = (index: number) => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' as const : 'smooth' as const;
    if (!pinned) {
      document.getElementById(`cine-panel-${index}`)?.scrollIntoView({ behavior, block: 'start' });
      return;
    }
    const pin = pinRef.current;
    if (!pin) return;
    const total = pin.offsetHeight - window.innerHeight;
    const panels = trackRef.current?.querySelectorAll<HTMLElement>('[data-panel]');
    if (!panels || panels.length === 0) return;
    const maxShift = (trackRef.current?.scrollWidth ?? 0) - window.innerWidth;
    const target = panels[index].offsetLeft;
    const ratio = maxShift > 0 ? target / maxShift : 0;
    const top = pin.offsetTop + total * Math.min(1, Math.max(0, ratio));
    window.scrollTo({ top, behavior });
  };

  return (
    <section
      className={`cinema ${pinned ? 'is-pinned' : ''}`}
      id="studies-cinema"
      aria-labelledby="cinema-title"
      ref={pinRef}
      style={pinned ? { height: `${CINEMA_PIN_VH}vh` } : undefined}
    >
      <div className="cinema__stage">
        <div className="cinema__topbar shell">
          <div className="cinema__legend">
            <span className="mono-label">CHAIN / 五章判读</span>
            <h2 className="cinema__title" id="cinema-title">能力链路电影院</h2>
          </div>
          <nav className="cinema__nav" aria-label="章节跳转">
            {chapters.map((chapter, index) => (
              <button
                key={chapter.no}
                type="button"
                className={activeIndex === index ? 'is-active' : ''}
                aria-current={activeIndex === index ? 'true' : undefined}
                onClick={() => jumpTo(index)}
              >
                <b>{chapter.no}</b>
                <span>{chapter.title}</span>
              </button>
            ))}
          </nav>
          <div className="cinema__counter" aria-hidden="true">
            <b>{chapters[activeIndex]?.no ?? '01'}</b>
            <span>/ {String(chapters.length).padStart(2, '0')}</span>
          </div>
          <a className="cine-skip" href="#protocols" aria-label="跳过五章判读，去扫描协议">跳过影院 ↓</a>
        </div>

        <div className="cinema__viewport">
          <div className="cinema__track" ref={trackRef}>
            {chapters.map((chapter, index) => {
              const works = chapterWorks(chapter.slugs);
              const ghost = works[0]?.evidence.find(item => item.src && !item.src.endsWith('.svg'));
              return (
                <article className="cine-panel" data-panel key={chapter.no} id={`cine-panel-${index}`}>
                  <div className="cine-panel__rail" aria-hidden="true">{chapter.no}</div>
                  <header className="cine-panel__head">
                    <span className="cine-panel__no">{chapter.no}</span>
                    <div>
                      <h3 className="cine-panel__title">{chapter.title}</h3>
                      <span className="cine-panel__en">{chapter.en}</span>
                    </div>
                  </header>
                  <p className="cine-panel__lede">{chapter.lede}</p>

                  <div className="cine-verdict">
                    {ghost?.src && (
                      <div className="cine-verdict__ghost" aria-hidden="true">
                        <img src={asset(ghost.src)} alt="" loading="lazy" decoding="async" />
                      </div>
                    )}
                    <span className="cine-verdict__kicker"><i aria-hidden="true" />本章判读 / VERDICT</span>
                    <p className="cine-verdict__quote">{chapter.verdict}</p>
                    <div className="cine-verdict__metrics">
                      {chapter.metrics.map(metric => (
                        <div className="cine-metric" key={metric.label}>
                          <b>{metric.value}</b>
                          <small>
                            {metric.label}
                            {metric.note && <em>{metric.note}</em>}
                          </small>
                        </div>
                      ))}
                    </div>
                    <div className="cine-verdict__refs">
                      {works.map(work => (
                        <Link key={work.slug} to={`/work/${work.slug}`} className="cine-ref">
                          <span className="cine-ref__no">{work.no}</span>
                          <span className="cine-ref__title">{work.shortTitle ?? work.title}</span>
                          <span className="cine-ref__arrow" aria-hidden="true">调阅卷宗 →</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="cine-panel__foot">
                    <span className="mono-label">CH. {chapter.no} / 05</span>
                    <span className="mono-label">{chapter.en} · {works.length} 份卷宗</span>
                    <a className="mono-label cine-panel__back" href="#studies">↑ 回看 7 项索引</a>
                  </div>
                </article>
              );
            })}

            <article className="cine-panel cine-panel--end" data-panel>
              <div className="cine-panel__rail" aria-hidden="true">完</div>
              <div className="cine-end">
                <span className="mono-label">END OF CHAIN</span>
                <p>
                  五章走完，
                  <br />
                  一条链路。
                </p>
                <div className="cine-end__actions">
                  <Link to="/work" className="btn btn--primary">查看全部项目 →</Link>
                  <Link to="/resume" className="btn btn--ghost">简历 →</Link>
                </div>
              </div>
            </article>
          </div>
        </div>

        {pinned && (
          <div className="cinema__progress" aria-hidden="true">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        )}
      </div>
    </section>
  );
}
