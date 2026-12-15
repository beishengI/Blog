import { useEffect, useRef, useState } from 'react';
import { playScanTone } from '../../utils/sound';

const STORAGE_KEY = 'bs-reader-slip-v1';

interface StampRecord {
  date: string;
  no: string;
}

function todayStamp(): StampRecord {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = now.getFullYear();
  const m = pad(now.getMonth() + 1);
  const d = pad(now.getDate());
  return { date: `${y}.${m}.${d}`, no: `BS-${y}${m}${d}` };
}

function readStamp(): StampRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StampRecord> | null;
    if (parsed && typeof parsed.date === 'string' && typeof parsed.no === 'string') {
      return { date: parsed.date, no: parsed.no };
    }
  } catch {
    /* 隐私模式 / 损坏数据：当作没盖过章即可 */
  }
  return null;
}

/**
 * 读者回执：整份报告读到最后，留一枚只属于本机的「已阅」章。
 * 不是表单、不收集任何信息；只是给完整读完的人一个可以带走的小仪式。
 */
export default function ReaderSlip() {
  const [stamp, setStamp] = useState<StampRecord | null>(readStamp);
  const [fresh, setFresh] = useState(false);
  const stampRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (fresh) stampRef.current?.focus();
  }, [fresh]);

  const stampNow = () => {
    const next = todayStamp();
    setStamp(next);
    setFresh(true);
    playScanTone('stamp');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* 不可写也能在当前页完成盖章 */
    }
  };

  const clearStamp = () => {
    setStamp(null);
    setFresh(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    window.requestAnimationFrame(() => buttonRef.current?.focus());
  };

  return (
    <aside className={`reader-slip${stamp ? ' is-stamped' : ''}${fresh ? ' is-fresh' : ''}`} aria-labelledby="reader-slip-title" data-reader-slip>
      <div className="reader-slip__copy">
        <span className="reader-slip__eyebrow">READER&apos;S SLIP / 读片回执</span>
        <h3 className="reader-slip__title" id="reader-slip-title">
          读到这一页，<em>盖个章再走。</em>
        </h3>
        <p className="reader-slip__text">
          这份读片报告由张栋栋签发。回执只盖在你的浏览器里——不记名、不上传，只证明你来过。
        </p>
        <div className="reader-slip__meta" aria-hidden="true">
          <span>FORM · BS-07</span>
          <span>READING · 07 / 07</span>
          <span>VOL.07 · 2026 秋</span>
        </div>
      </div>

      <div className="reader-slip__zone">
        {stamp ? (
          <div
            className="reader-slip__stamp"
            role="img"
            aria-label={`已阅回执，${stamp.date}`}
            ref={stampRef}
            tabIndex={-1}
          >
            <span className="reader-slip__stamp-zh">已阅</span>
            <span className="reader-slip__stamp-date">{stamp.date}</span>
            <span className="reader-slip__stamp-no">{stamp.no} · READ</span>
          </div>
        ) : (
          <button type="button" className="reader-slip__btn" onClick={stampNow} ref={buttonRef}>
            <span className="reader-slip__btn-seal" aria-hidden="true">盖</span>
            <span className="reader-slip__btn-copy">
              <b>在此盖章</b>
              <small>已阅 · 留作回执</small>
            </span>
          </button>
        )}
        <p className="reader-slip__hint" role="status" aria-live="polite">
          {stamp
            ? `已留档 ${stamp.date} · 仅存本机`
            : '读到这里，给自己留个章。'}
        </p>
        {stamp && (
          <button type="button" className="reader-slip__redo" onClick={clearStamp}>
            擦掉重盖
          </button>
        )}
      </div>
    </aside>
  );
}
