import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { wikiGraph, type WikiGraphNode } from '../../content/wiki/graph';
import { writingPaths } from '../../data/showcase';

/**
 * 知识灯箱 / Knowledge Graph
 *
 * 节点 = 一篇 wiki；连线 = 正文互链；层 = 同心环（内→外：理论 → 工具 → 方法论 → 规范封装 → 作战）。
 * 三个视图：分层环 RINGS / 关系网 LINKS / 路径 PATHS。
 * 节律系统：环向慢旋 + 径向行波 + 中心脉冲，全部由恒定周期驱动，不含随机抖动。
 *
 * SVG 走命令式渲染（40 节点 / 162 连线每帧更新），面板与顶栏走 React。
 */

type Mode = 'rings' | 'force' | 'paths';
interface Pos { x: number; y: number }

const { layers: LAYERS, nodes: NODES, edges: EDGES } = wikiGraph;
const BY_SLUG: Record<string, WikiGraphNode> = Object.fromEntries(NODES.map((n) => [n.slug, n]));
const ADJ: Record<string, { out: string[]; in: string[] }> = Object.fromEntries(
  NODES.map((n) => [n.slug, { out: [], in: [] }])
);
EDGES.forEach(([a, b]) => {
  ADJ[a].out.push(b);
  ADJ[b].in.push(a);
});
/** 阅读路径：过滤掉图谱里不存在的站点，保证路线不会断。 */
const PATHS = writingPaths.map((p) => ({ ...p, slugs: p.slugs.filter((s) => BY_SLUG[s.slug]) }));
const ROUTE_TONE = ['a', 'b', 'c'] as const;
const HUB_IN = 8;

const SVGNS = 'http://www.w3.org/2000/svg';
const CX = 380;
const CY = 320;
const RADII = [86, 138, 200, 246, 284];
const AXIS = (-42 * Math.PI) / 180;
const TICK_COUNT = [24, 36, 48, 60, 72];

/* 节律参数：三个恒定周期 */
const RING_OMEGA = [0.052, -0.038, 0.029, -0.023, 0.018]; // rad/s，逐层反向
const WAVE = { amp: [4, 4.5, 5, 5, 5.5], period: 5.4, loops: 2 };
const PING = { period: 4.6, dur: 3.0, max: 340 };

const radiusOf = (n: WikiGraphNode) => Math.max(5, Math.min(14, 4.8 + (n.in + n.out) * 0.45));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- 布局 ---------- */
function ringsPositions(): Record<string, Pos> {
  const pos: Record<string, Pos> = {};
  LAYERS.forEach((_, li) => {
    const list = NODES.filter((n) => n.layerIdx === li).sort((a, b) => b.in + b.out - (a.in + a.out));
    const r = RADII[li];
    const step = (Math.PI * 2) / list.length;
    const start = AXIS + step / 2;
    list.forEach((n, i) => {
      const a = start + i * step;
      pos[n.slug] = { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
      n.ringIdx = i;
      n.ringCount = list.length;
    });
  });
  return pos;
}

function forcePositions(seed: Record<string, Pos>): Record<string, Pos> {
  const p: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
  NODES.forEach((n) => {
    p[n.slug] = { x: seed[n.slug].x, y: seed[n.slug].y, vx: 0, vy: 0 };
  });
  const REP = 7000;
  const REST = 78;
  const K = 0.022;
  const G = 0.018;
  const MIN = 30;
  for (let it = 0; it < 600; it++) {
    for (let i = 0; i < NODES.length; i++) {
      for (let j = i + 1; j < NODES.length; j++) {
        const a = p[NODES[i].slug];
        const b = p[NODES[j].slug];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy || 0.01;
        const d = Math.sqrt(d2);
        let f = REP / d2;
        if (d < MIN) f += (MIN - d) * 0.6;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }
    EDGES.forEach(([s, t]) => {
      const a = p[s];
      const b = p[t];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const f = (d - REST) * K;
      const fx = (dx / d) * f;
      const fy = (dy / d) * f;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    });
    NODES.forEach((n) => {
      const q = p[n.slug];
      q.vx += (CX - q.x) * G;
      q.vy += (CY - q.y) * G;
      q.vx = clamp(q.vx * 0.85, -14, 14);
      q.vy = clamp(q.vy * 0.85, -14, 14);
      q.x += q.vx;
      q.y += q.vy;
    });
  }
  const mx = NODES.reduce((s, n) => s + p[n.slug].x, 0) / NODES.length;
  const my = NODES.reduce((s, n) => s + p[n.slug].y, 0) / NODES.length;
  const dists = NODES.map((n) => Math.hypot(p[n.slug].x - mx, p[n.slug].y - my)).sort((a, b) => a - b);
  const ref = dists[Math.floor(dists.length * 0.9)] || 1;
  const s = 270 / ref;
  const out: Record<string, Pos> = {};
  NODES.forEach((n) => {
    out[n.slug] = {
      x: clamp((p[n.slug].x - mx) * s + CX, 28, 732),
      y: clamp((p[n.slug].y - my) * s + CY, 28, 612),
    };
  });
  return out;
}

NODES.forEach((n, i) => {
  n.idx = i;
});
const RINGS = ringsPositions();
let FORCE_CACHE: Record<string, Pos> | null = null;

/** 形状即层：圆 / 方 / 菱 / 三角 / 六边。红色只留给枢纽、选中与路径。 */
function shapeFor(n: WikiGraphNode, r: number): { tag: string; attrs: Record<string, string | number> } {
  const li = n.layerIdx;
  if (li === 0) return { tag: 'circle', attrs: { r } };
  if (li === 1) return { tag: 'rect', attrs: { x: -r * 0.88, y: -r * 0.88, width: r * 1.76, height: r * 1.76 } };
  if (li === 2) return { tag: 'polygon', attrs: { points: `0,${-r * 1.18} ${r * 1.18},0 0,${r * 1.18} ${-r * 1.18},0` } };
  if (li === 3) return { tag: 'polygon', attrs: { points: `0,${-r * 1.25} ${r * 1.15},${r * 0.95} ${-r * 1.15},${r * 0.95}` } };
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    pts.push(`${(r * 1.12 * Math.cos(a)).toFixed(2)},${(r * 1.12 * Math.sin(a)).toFixed(2)}`);
  }
  return { tag: 'polygon', attrs: { points: pts.join(' ') } };
}

const GLYPHS = [
  <circle key="g0" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.2" />,
  <rect key="g1" x="-3.3" y="-3.3" width="6.6" height="6.6" fill="none" stroke="currentColor" strokeWidth="1.2" />,
  <polygon key="g2" points="0,-4.2 4.2,0 0,4.2 -4.2,0" fill="none" stroke="currentColor" strokeWidth="1.2" />,
  <polygon key="g3" points="0,-4.2 4,-3.4 -4,-3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />,
  <polygon key="g4" points="0,-4.2 3.6,-2.1 3.6,2.1 0,4.2 -3.6,2.1 -3.6,-2.1" fill="none" stroke="currentColor" strokeWidth="1.2" />,
];

const arcPath = (r: number, a0: number, a1: number) => {
  const x0 = CX + r * Math.cos(a0);
  const y0 = CY + r * Math.sin(a0);
  const x1 = CX + r * Math.cos(a1);
  const y1 = CY + r * Math.sin(a1);
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 ${a1 > a0 ? 1 : 0} ${x1.toFixed(1)},${y1.toFixed(1)}`;
};

const mk = (tag: string, attrs: Record<string, string | number> = {}, parent?: Element) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
};

interface GraphRefs {
  nodes: Record<string, SVGGElement>;
  trails: Record<string, SVGPathElement>;
  edges: { el: SVGPathElement; a: string; b: string }[];
  routes: { el: SVGPathElement; pi: number }[];
  steps: { el: SVGGElement; pi: number; slug: string }[];
  ticks: { el: SVGCircleElement; li: number }[];
  rings: SVGCircleElement[];
  ping: SVGCircleElement | null;
  core: SVGGElement | null;
  base: Record<string, Pos>;
  cur: Record<string, Pos>;
  frame: number;
}

interface Props {
  /** 由外部（分层目录的「在图谱中查看」）控制的图层筛选 */
  activeLayer: number | null;
  onLayerChange: (layer: number | null) => void;
  /** 由外部（阅读路径卡）控制的路线高亮 */
  activePath: number | null;
  onPathChange: (path: number | null) => void;
}

export default function KnowledgeGraph({ activeLayer, onLayerChange, activePath, onPathChange }: Props) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('rings');
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [labels, setLabels] = useState<'hubs' | 'all'>('hubs');
  const [motion, setMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    // 触屏 / 粗指针设备默认静态：节律是可选项，别让 162 条边的逐帧重绘耗在手机上。
    return (
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
      window.matchMedia('(pointer: fine)').matches
    );
  });

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  const stateRef = useRef({ mode, selected, layer: activeLayer, path: activePath, query, labels, motion });
  stateRef.current = { mode, selected, layer: activeLayer, path: activePath, query, labels, motion };

  const hoverRef = useRef<string | null>(null);
  /** roving tabindex：整张图只在 Tab 序列里占一站，方向键在未过滤节点间巡片。 */
  const rovingRef = useRef<string | null>(null);
  const t0Ref = useRef(performance.now());
  const viewRef = useRef({ zoom: 1, pan: { x: 0, y: 0 } });
  const graphRef = useRef<GraphRefs>({
    nodes: {},
    trails: {},
    edges: [],
    routes: [],
    steps: [],
    ticks: [],
    rings: [],
    ping: null,
    core: null,
    base: RINGS,
    cur: RINGS,
    frame: 0,
  });

  const hubs = useMemo(() => NODES.slice().sort((a, b) => b.in - a.in).slice(0, 5), []);
  const topHub = hubs[0];

  /* ---------- 图元高亮 / 降噪 ---------- */
  const matches = (n: WikiGraphNode) => {
    const q = stateRef.current.query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.description.toLowerCase().includes(q) ||
      n.layer.toLowerCase().includes(q) ||
      n.slug.toLowerCase().includes(q)
    );
  };

  const focusableNodes = () => {
    const { layer, path, query: q, mode: m } = stateRef.current;
    const pathSlugs = m === 'paths' && path !== null ? new Set(PATHS[path].slugs.map((s) => s.slug)) : null;
    return NODES.filter(
      (n) =>
        (layer === null || n.layerIdx === layer) &&
        (!q.trim() || matches(n)) &&
        (!pathSlugs || pathSlugs.has(n.slug))
    );
  };

  const paint = () => {
    const g = graphRef.current;
    const { selected: sel, layer, path, query: q } = stateRef.current;
    const focus = sel || hoverRef.current;
    const pathSlugs =
      stateRef.current.mode === 'paths' && path !== null ? new Set(PATHS[path].slugs.map((s) => s.slug)) : null;
    const anyQuery = q.trim().length > 0;
    const candidates: WikiGraphNode[] = [];

    NODES.forEach((n) => {
      const el = g.nodes[n.slug];
      if (!el) return;
      const structuralDim =
        (layer !== null && n.layerIdx !== layer) ||
        (anyQuery && !matches(n)) ||
        (pathSlugs !== null && !pathSlugs.has(n.slug));
      let dim = structuralDim;
      let neighbor = false;
      let focusOn = false;
      if (!pathSlugs && focus) {
        focusOn = n.slug === focus;
        neighbor = !focusOn && (ADJ[focus].out.includes(n.slug) || ADJ[focus].in.includes(n.slug));
        if (!focusOn && !neighbor) dim = true;
      }
      if (!structuralDim) candidates.push(n);
      el.classList.toggle('is-dim', dim);
      el.classList.toggle('is-focus', focusOn);
      el.classList.toggle('is-neighbor', neighbor && !dim);
      el.classList.toggle('is-match', anyQuery && matches(n));
      el.setAttribute('aria-pressed', sel === n.slug ? 'true' : 'false');
      g.trails[n.slug]?.classList.toggle('is-dim', dim);
    });

    const tabTarget =
      candidates.find((n) => n.slug === sel) ??
      candidates.find((n) => n.slug === rovingRef.current) ??
      candidates[0] ??
      null;
    if (tabTarget) rovingRef.current = tabTarget.slug;
    NODES.forEach((n) => {
      const el = g.nodes[n.slug];
      if (el) el.setAttribute('tabindex', tabTarget && tabTarget.slug === n.slug ? '0' : '-1');
    });

    g.edges.forEach(({ el, a, b }) => {
      let cls = 'kedge';
      if (pathSlugs) {
        if (!(pathSlugs.has(a) && pathSlugs.has(b))) cls += ' is-dim';
      } else if (focus) {
        if (a === focus) cls += ' is-out';
        else if (b === focus) cls += ' is-in';
        else cls += ' is-dim';
      } else if (layer !== null) {
        if (BY_SLUG[a].layerIdx !== layer || BY_SLUG[b].layerIdx !== layer) cls += ' is-dim';
      } else if (anyQuery) {
        if (!matches(BY_SLUG[a]) && !matches(BY_SLUG[b])) cls += ' is-dim';
      }
      el.setAttribute('class', cls);
    });

    g.routes.forEach(({ el, pi }) => el.classList.toggle('is-dim', path !== null && path !== pi));
    g.steps.forEach(({ el, pi }) => el.classList.toggle('is-dim', path !== null && path !== pi));
    g.rings.forEach((c, i) => c.classList.toggle('is-on', layer === i));
  };

  /* ---------- 标签避让：按度数从高到低放置，冲突者隐藏 ---------- */
  const placeLabels = (pos: Record<string, Pos>) => {
    const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
    NODES.slice()
      .sort((a, b) => b.in + b.out - (a.in + a.out))
      .forEach((n) => {
        const el = graphRef.current.nodes[n.slug];
        if (!el) return;
        const label = el.querySelector('.knode__label');
        if (!label) return;
        const p = pos[n.slug];
        const r = radiusOf(n);
        const w = n.title.length * 11.6;
        let right = p.x >= CX;
        if (right && p.x + r + 7 + w > 748) right = false;
        if (!right && p.x - r - 7 - w < 12) right = true;
        label.setAttribute('x', String(right ? r + 7 : -(r + 7)));
        label.setAttribute('text-anchor', right ? 'start' : 'end');
        const x0 = right ? p.x + r + 7 : p.x - r - 7 - w;
        const box = { x0, x1: x0 + w, y0: p.y - 9, y1: p.y + 7 };
        const hit = placed.some((b) => !(box.x1 < b.x0 || box.x0 > b.x1 || box.y1 < b.y0 || box.y0 > b.y1));
        el.classList.toggle('is-label-hidden', hit);
        if (!hit) placed.push(box);
      });
  };

  /* ---------- 每帧节律 ---------- */
  const applyMotion = (rawT: number) => {
    // rAF 时间戳可能略早于 t0Ref 的 performance.now()，负数会让 r 属性变成负值。
    const t = Math.max(0, rawT);
    const g = graphRef.current;
    const { mode: m, motion: live } = stateRef.current;
    const pos: Record<string, Pos> = {};
    NODES.forEach((n) => {
      const base = g.base[n.slug];
      let p = base;
      if (live) {
        if (m === 'force') {
          const ph = (n.idx ?? 0) * 0.87;
          p = {
            x: base.x + Math.sin(t * 0.52 + ph) * 5 + Math.sin(t * 0.21 + ph * 1.7) * 3,
            y: base.y + Math.cos(t * 0.46 + ph * 1.3) * 5 + Math.sin(t * 0.29 + ph) * 3,
          };
        } else {
          const li = n.layerIdx;
          const dx = base.x - CX;
          const dy = base.y - CY;
          const r0 = Math.hypot(dx, dy);
          const a = Math.atan2(dy, dx) + RING_OMEGA[li] * t;
          const wave =
            Math.sin(
              (t / WAVE.period) * Math.PI * 2 -
                ((n.ringIdx ?? 0) / (n.ringCount ?? 1)) * Math.PI * 2 * WAVE.loops +
                li * 0.9
            ) * WAVE.amp[li];
          const r = r0 + wave;
          p = { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
        }
      }
      pos[n.slug] = p;
      g.nodes[n.slug]?.setAttribute('transform', `translate(${p.x.toFixed(2)},${p.y.toFixed(2)})`);
    });
    g.cur = pos;

    g.edges.forEach(({ el, a, b }) => {
      const p = pos[a];
      const q = pos[b];
      el.setAttribute('d', `M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}`);
    });
    g.routes.forEach(({ el, pi }) => {
      el.setAttribute(
        'd',
        PATHS[pi].slugs
          .map((s, i) => `${i ? 'L' : 'M'}${pos[s.slug].x.toFixed(1)},${pos[s.slug].y.toFixed(1)}`)
          .join(' ')
      );
    });
    g.steps.forEach(({ el, slug }) => {
      const p = pos[slug];
      el.setAttribute('transform', `translate(${(p.x + 15).toFixed(1)},${(p.y - 15).toFixed(1)})`);
    });
    NODES.forEach((n) => {
      const tr = g.trails[n.slug];
      if (!tr) return;
      if (m === 'force' || !live) {
        tr.setAttribute('d', '');
        return;
      }
      const p = pos[n.slug];
      const li = n.layerIdx;
      const r = Math.hypot(p.x - CX, p.y - CY);
      const a = Math.atan2(p.y - CY, p.x - CX);
      tr.setAttribute('d', arcPath(r, a, a - Math.sign(RING_OMEGA[li]) * Math.abs(RING_OMEGA[li]) * 3.6));
    });
    g.ticks.forEach(({ el, li }) => {
      const deg = live ? (RING_OMEGA[li] * t * 180) / Math.PI : 0;
      el.setAttribute('transform', `rotate(${deg.toFixed(3)} ${CX} ${CY})`);
    });

    /* 中心脉冲：扫过节点时提亮并微放大（CSS 变量 --b） */
    let waveR = -999;
    if (g.ping) {
      const ph = live ? (t % PING.period) / PING.dur : 2;
      if (ph <= 1) {
        waveR = Math.max(0, ph * PING.max);
        g.ping.setAttribute('r', waveR.toFixed(1));
        g.ping.setAttribute('opacity', ((1 - ph) * 0.5).toFixed(3));
      } else {
        g.ping.setAttribute('opacity', '0');
      }
      g.core?.classList.toggle('is-ping', ph < 0.12);
    }
    NODES.forEach((n) => {
      const el = g.nodes[n.slug];
      if (!el) return;
      const p = pos[n.slug];
      const d = Math.abs(Math.hypot(p.x - CX, p.y - CY) - waveR);
      el.style.setProperty('--b', (d < 40 ? 1 - d / 40 : 0).toFixed(3));
    });

    if (hoverRef.current) positionTip(hoverRef.current);
    if (++g.frame % 30 === 0) placeLabels(pos);
  };

  const positionTip = (slug: string) => {
    const stage = stageRef.current;
    const tip = tipRef.current;
    const p = graphRef.current.cur[slug];
    if (!stage || !tip || !p) return;
    const rect = stage.getBoundingClientRect();
    const s = Math.min(rect.width / 760, rect.height / 640);
    const ox = (rect.width - 760 * s) / 2;
    const oy = (rect.height - 640 * s) / 2;
    const { zoom, pan } = viewRef.current;
    const vx = (p.x - CX) * zoom + CX + pan.x;
    const vy = (p.y - CY) * zoom + CY + pan.y;
    tip.style.left = `${ox + vx * s}px`;
    tip.style.top = `${oy + vy * s}px`;
  };

  const showTip = (n: WikiGraphNode) => {
    const tip = tipRef.current;
    if (!tip) return;
    tip.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = n.title;
    const span = document.createElement('span');
    span.textContent = `${n.layer} · 入链 ${n.in} · 出链 ${n.out}`;
    tip.append(b, span);
    positionTip(n.slug);
    tip.classList.add('is-on');
  };
  const hideTip = () => tipRef.current?.classList.remove('is-on');

  const applyView = () => {
    const svg = svgRef.current;
    const vp = svg?.querySelector('#kviewport');
    if (!vp) return;
    const { zoom, pan } = viewRef.current;
    vp.setAttribute('transform', `translate(${CX + pan.x},${CY + pan.y}) scale(${zoom}) translate(${-CX},${-CY})`);
    if (coordRef.current) {
      coordRef.current.textContent = `X ${String(Math.round(pan.x)).padStart(4, '0')} · Y ${String(
        Math.round(pan.y)
      ).padStart(4, '0')} · Z ${zoom.toFixed(2)}`;
    }
  };

  /* ---------- 建图（切换视图时重建） ---------- */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let cancelled = false;
    const build = () => {
      if (cancelled) return;
    const g = graphRef.current;
    svg.innerHTML = '';
    g.nodes = {};
    g.trails = {};
    g.edges = [];
    g.routes = [];
    g.steps = [];
    g.ticks = [];
    g.rings = [];
    g.ping = null;
    g.core = null;

    const pos = mode === 'force' ? (FORCE_CACHE ??= forcePositions(RINGS)) : RINGS;
    g.base = pos;
    g.cur = pos;

    const root = mk('g', { id: 'kviewport' }, svg);
    const gRing = mk('g', {}, root);
    const gEdge = mk('g', {}, root);
    const gTrail = mk('g', {}, root);
    const gRoute = mk('g', {}, root);
    const gNode = mk('g', {}, root);

    if (mode !== 'force') {
      RADII.forEach((r, i) => {
        const c = mk('circle', { class: 'kring', cx: CX, cy: CY, r }, gRing) as SVGCircleElement;
        c.dataset.layer = String(i);
        g.rings.push(c);
      });
      /* 刻度环：与该层节点同角速度旋转，像灯箱上的角度刻度盘 */
      RADII.forEach((r, i) => {
        const gap = (Math.PI * 2 * (r + 13)) / TICK_COUNT[i];
        const c = mk(
          'circle',
          { class: 'kticks', cx: CX, cy: CY, r: r + 13, 'stroke-dasharray': `1 ${(gap - 1).toFixed(2)}` },
          gRing
        ) as SVGCircleElement;
        g.ticks.push({ el: c, li: i });
      });
      mk('line', { class: 'kaxis', x1: CX, y1: CY, x2: CX + 300 * Math.cos(AXIS), y2: CY + 300 * Math.sin(AXIS) }, gRing);
      RADII.forEach((r, i) => {
        const x = CX + r * Math.cos(AXIS);
        const y = CY + r * Math.sin(AXIS);
        mk('text', { class: 'kaxis-tick', x: x + 5, y: y - 5 }, gRing).textContent = String(i + 1).padStart(2, '0');
      });
    }
    g.ping = mk('circle', { class: 'kping', cx: CX, cy: CY, r: 0, opacity: 0 }, gRing) as SVGCircleElement;

    EDGES.forEach(([a, b]) => {
      const p = pos[a];
      const q = pos[b];
      const el = mk('path', { class: 'kedge', d: `M${p.x.toFixed(1)},${p.y.toFixed(1)} L${q.x.toFixed(1)},${q.y.toFixed(1)}` }, gEdge) as SVGPathElement;
      g.edges.push({ el, a, b });
    });

    if (mode === 'paths') {
      PATHS.forEach((path, pi) => {
        const tone = ROUTE_TONE[pi % ROUTE_TONE.length];
        const d = path.slugs
          .map((s, i) => `${i ? 'L' : 'M'}${pos[s.slug].x.toFixed(1)},${pos[s.slug].y.toFixed(1)}`)
          .join(' ');
        const el = mk('path', { class: `kroute kroute--${tone}`, d }, gRoute) as SVGPathElement;
        g.routes.push({ el, pi });
        path.slugs.forEach((s, i) => {
          const p = pos[s.slug];
          const step = mk(
            'g',
            { class: `kstep kstep--${tone}`, transform: `translate(${(p.x + 15).toFixed(1)},${(p.y - 15).toFixed(1)})` },
            gRoute
          ) as SVGGElement;
          mk('circle', { r: 7.5 }, step);
          mk('text', {}, step).textContent = String(i + 1);
          g.steps.push({ el: step, pi, slug: s.slug });
        });
      });
    }

    NODES.forEach((n) => {
      const p = pos[n.slug];
      const r = radiusOf(n);
      const hub = n.in >= HUB_IN;
      const el = mk(
        'g',
        {
          class: `knode${hub ? ' is-hub' : ''}`,
          transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`,
          tabindex: '-1',
          role: 'button',
          'aria-pressed': 'false',
          'aria-label': `${n.title}，${n.layer}，入链 ${n.in}，出链 ${n.out}`,
        },
        gNode
      ) as SVGGElement;
      mk('circle', { class: 'knode__glow', r: r + 3.5 }, el);
      if (hub) mk('circle', { class: 'knode__pulse', r: r + 2, style: `animation-delay:${(-((n.ringIdx ?? 0) * 0.24)).toFixed(2)}s` }, el);
      mk('circle', { class: 'knode__halo', r: r + 5 }, el);
      // 透明扩大的命中圆：小图形也容易点中（键盘/读屏仍以整组为一个按钮）。
      mk('circle', { class: 'knode__hit', r: Math.max(18, r + 7) }, el);
      const sh = shapeFor(n, r);
      mk(sh.tag, { class: 'knode__shape', ...sh.attrs }, el);
      mk('text', { class: 'knode__label', x: r + 7, y: 4, 'text-anchor': 'start' }, el).textContent = n.title;

      el.addEventListener('pointerenter', () => {
        hoverRef.current = n.slug;
        paint();
        showTip(n);
      });
      el.addEventListener('pointerleave', () => {
        if (hoverRef.current === n.slug) {
          hoverRef.current = null;
          paint();
          hideTip();
        }
      });
      el.addEventListener('focus', () => {
        rovingRef.current = n.slug;
        hoverRef.current = n.slug;
        paint();
      });
      el.addEventListener('blur', () => {
        if (hoverRef.current === n.slug) {
          hoverRef.current = null;
          paint();
        }
      });
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        rovingRef.current = n.slug;
        setSelected((prev) => (prev === n.slug ? null : n.slug));
      });
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          rovingRef.current = n.slug;
          setSelected((prev) => (prev === n.slug ? null : n.slug));
          return;
        }
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
          ev.preventDefault();
          const list = focusableNodes();
          if (list.length === 0) return;
          const at = Math.max(0, list.findIndex((item) => item.slug === n.slug));
          const step = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1;
          const next = list[(at + step + list.length) % list.length];
          rovingRef.current = next.slug;
          graphRef.current.nodes[next.slug]?.focus();
        }
      });
      g.nodes[n.slug] = el;
      g.trails[n.slug] = mk('path', { class: `ktrail${hub ? ' is-hub' : ''}` }, gTrail) as SVGPathElement;
    });

    placeLabels(pos);

    if (mode !== 'force') {
      const core = mk('g', { transform: `translate(${CX},${CY})` }, root) as SVGGElement;
      mk('rect', { class: 'kcore-frame', x: -23, y: -23, width: 46, height: 46 }, core);
      mk('path', { class: 'kcore-corner', d: 'M-23,-15 L-23,-23 L-15,-23' }, core);
      mk('line', { class: 'kcore-scan', x1: -21, x2: 21, y1: 0, y2: 0 }, core);
      mk('text', { class: 'kcore-no', y: 4 }, core).textContent = String(NODES.length);
      mk('text', { class: 'kcore-en', y: 16 }, core).textContent = 'SLICES';
      g.core = core;
    }

    applyView();
    paint();
    applyMotion((performance.now() - t0Ref.current) / 1000);
    };
    // 先让 PageHead 上屏：把 160+ 条 SVG 的构建放到下一个任务，避免首次绘制被它拖到数秒后。
    const timer = window.setTimeout(build, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  /* 状态变化 → 重新高亮 */
  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, activeLayer, activePath, query, mode]);

  /* 外部点亮路径时切到路径视图 */
  useEffect(() => {
    if (activePath !== null && mode !== 'paths') setMode('paths');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePath]);

  /* 节律循环 */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setMotion(false);
      return;
    }
    if (!motion) {
      // 关闭节律只落一帧静态读数；不再保持逐帧 SVG 更新。
      applyMotion((performance.now() - t0Ref.current) / 1000);
      return;
    }
    const t0 = t0Ref.current;
    let raf = 0;
    const loop = (now: number) => {
      const t = Math.max(0, (now - t0) / 1000);
      applyMotion(t);
      if (timeRef.current) {
        const s = Math.floor(t);
        timeRef.current.textContent = `T+${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(
          2,
          '0'
        )}.${Math.floor((t % 1) * 10)}`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion]);

  /* 缩放 / 平移 / 点空白取消锁定 */
  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;
    let drag: { x: number; y: number; px: number; py: number } | null = null;

    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      viewRef.current.zoom = clamp(viewRef.current.zoom * (ev.deltaY < 0 ? 1.12 : 0.9), 0.6, 3.2);
      applyView();
    };
    const onDown = (ev: PointerEvent) => {
      const target = ev.target as Element;
      if (target.closest('.knode') || target.closest('button')) return;
      drag = { x: ev.clientX, y: ev.clientY, px: viewRef.current.pan.x, py: viewRef.current.pan.y };
      stage.classList.add('is-dragging');
      stage.setPointerCapture(ev.pointerId);
    };
    const onMove = (ev: PointerEvent) => {
      if (!drag) return;
      const rect = stage.getBoundingClientRect();
      const s = Math.min(rect.width / 760, rect.height / 640);
      viewRef.current.pan.x = drag.px + (ev.clientX - drag.x) / s;
      viewRef.current.pan.y = drag.py + (ev.clientY - drag.y) / s;
      applyView();
    };
    const onUp = () => {
      drag = null;
      stage.classList.remove('is-dragging');
    };
    const onSvgClick = (ev: MouseEvent) => {
      if (!(ev.target as Element).closest('.knode')) setSelected(null);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    svg.addEventListener('click', onSvgClick);
    return () => {
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      svg.removeEventListener('click', onSvgClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseMode = (next: Mode) => {
    setMode(next);
    if (next !== 'paths' && activePath !== null) onPathChange(null);
  };

  const zoomBy = (k: number) => {
    viewRef.current.zoom = clamp(viewRef.current.zoom * k, 0.6, 3.2);
    applyView();
  };
  const resetAll = () => {
    setSelected(null);
    setQuery('');
    setMode('rings');
    onLayerChange(null);
    onPathChange(null);
    viewRef.current = { zoom: 1, pan: { x: 0, y: 0 } };
    hoverRef.current = null;
    hideTip();
    applyView();
  };

  const selectedNode = selected ? BY_SLUG[selected] : null;
  const route = mode === 'paths' && activePath !== null ? PATHS[activePath] : null;
  const activeRoute = route && route.slugs.length ? route : null;
  const noHit = query.trim().length > 0 && !NODES.some(matches);

  const linkRow = (slug: string, dir: string) => {
    const n = BY_SLUG[slug];
    return (
      <button type="button" className="klink" key={`${dir}${slug}`} onClick={() => setSelected(slug)}>
        <i>{dir}</i>
        <b>{n.title}</b>
        <em>{n.layer.replace('层', '')}</em>
      </button>
    );
  };

  const panel = (() => {
    if (activeRoute && activePath !== null) {
      return (
        <>
          <div className="kpanel__eyebrow">路径所见 / ROUTE {String(activePath + 1).padStart(2, '0')}</div>
          <h3 className="kpanel__title">{activeRoute.title}</h3>
          <p className="kpanel__desc">{activeRoute.description}</p>
          <div className="kpanel__meta">
            <span className="kstamp">{activeRoute.en}</span>
            <span className="kstamp kstamp--red">{activeRoute.slugs.length} 站</span>
          </div>
          <div className="kpanel__sub">站序 / STOPS</div>
          <div className="kpanel__links">
            {activeRoute.slugs.map((s, i) => (
              <button type="button" className="klink" key={s.slug} onClick={() => setSelected(s.slug)}>
                <i>{String(i + 1).padStart(2, '0')}</i>
                <b>{BY_SLUG[s.slug].title}</b>
                <em>{s.note}</em>
              </button>
            ))}
          </div>
          <div className="kpanel__cta">
            <button type="button" className="kbtn kbtn--primary" onClick={() => navigate(`/wiki/${activeRoute.slugs[0].slug}`)}>
              调阅第一站 →
            </button>
          </div>
          <div className="kpanel__foot">路线在图谱中以朱砂 / 玉 / 琥珀三色区分；点击站序可定位该切片。</div>
        </>
      );
    }
    if (selectedNode) {
      const outs = ADJ[selectedNode.slug].out.slice().sort((a, b) => BY_SLUG[b].in - BY_SLUG[a].in);
      const ins = ADJ[selectedNode.slug].in.slice().sort((a, b) => BY_SLUG[b].in - BY_SLUG[a].in);
      return (
        <>
          <div className="kpanel__eyebrow">检查所见 / FINDING</div>
          <h3 className="kpanel__title">{selectedNode.title}</h3>
          <p className="kpanel__desc">{selectedNode.description}</p>
          <div className="kpanel__meta">
            <span className="kstamp kstamp--red">{selectedNode.layer}</span>
            {selectedNode.in >= HUB_IN && <span className="kstamp">枢纽 HUB</span>}
          </div>
          <div className="kpanel__metrics">
            <div className="kpanel__metric">
              <b>{selectedNode.in}</b>
              <span>入链 · 被引用</span>
            </div>
            <div className="kpanel__metric">
              <b>{selectedNode.out}</b>
              <span>出链 · 引用</span>
            </div>
            <div className="kpanel__metric">
              <b>{selectedNode.in + selectedNode.out}</b>
              <span>度 · DEGREE</span>
            </div>
          </div>
          {outs.length > 0 && (
            <>
              <div className="kpanel__sub">引用了 → {outs.length}</div>
              <div className="kpanel__links">{outs.map((s) => linkRow(s, '→'))}</div>
            </>
          )}
          {ins.length > 0 && (
            <>
              <div className="kpanel__sub">← 被引用 {ins.length}</div>
              <div className="kpanel__links">{ins.map((s) => linkRow(s, '←'))}</div>
            </>
          )}
          <div className="kpanel__cta">
            <button type="button" className="kbtn kbtn--primary" onClick={() => navigate(`/wiki/${selectedNode.slug}`)}>
              调阅原文 →
            </button>
            <button type="button" className="kbtn" onClick={() => setSelected(null)}>
              取消锁定
            </button>
          </div>
          <div className="kpanel__foot">
            slug · {selectedNode.slug}
            <br />
            点击关联切片可在图谱中跳转。
          </div>
        </>
      );
    }
    if (noHit) {
      return (
        <>
          <div className="kpanel__eyebrow">检查所见 / FINDING</div>
          <h3 className="kpanel__title">未见匹配切片</h3>
          <div className="kpanel__empty">
            「{query.trim()}」在 {NODES.length} 篇中没有命中。可试试：RAG、记忆、评测、幻觉、FDE。
          </div>
          <div className="kpanel__cta">
            <button type="button" className="kbtn" onClick={() => setQuery('')}>
              清除检索
            </button>
          </div>
        </>
      );
    }
    return (
      <>
        <div className="kpanel__eyebrow">检查所见 / FINDINGS</div>
        <h3 className="kpanel__title">
          {NODES.length} 篇知识，{EDGES.length} 条互链
        </h3>
        <p className="kpanel__desc">每个节点是一篇文档，连线来自正文里的相对链接。点选任一切片即可调阅它的关联与原文。</p>
        <div className="kpanel__sub">枢纽 TOP 5 · 按入链</div>
        <div className="kpanel__links">
          {hubs.map((n, i) => (
            <button type="button" className="klink" key={n.slug} onClick={() => setSelected(n.slug)}>
              <i>{String(i + 1).padStart(2, '0')}</i>
              <b>{n.title}</b>
              <em>入链 {n.in}</em>
            </button>
          ))}
        </div>
        <div className="kpanel__cta">
          <button type="button" className="kbtn" onClick={() => chooseMode('force')}>
            看真实关系网 →
          </button>
        </div>
        <div className="kpanel__foot">悬停预览 · 点击锁定 · 滚轮缩放 · 拖拽平移 · 方向键巡片 · Enter 锁定 · Esc 取消</div>
      </>
    );
  })();

  return (
    <section
      className="kgraph"
      id="kgraph"
      aria-label="知识图谱"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selected) {
          event.preventDefault();
          setSelected(null);
        }
      }}
    >
      <div className="kgraph__inner">
        <div className="kgraph__bar">
          <div className="kgraph__label">
            <b>PLATE 03</b> · KNOWLEDGE GRAPH · {NODES.length} SLICES / {EDGES.length} LINKS
          </div>
          <div className="kgraph__tabs" role="tablist" aria-label="图谱视图">
            <button type="button" role="tab" aria-selected={mode === 'rings'} className={mode === 'rings' ? 'is-active' : ''} onClick={() => chooseMode('rings')}>
              <i>01</i>分层环 RINGS
            </button>
            <button type="button" role="tab" aria-selected={mode === 'force'} className={mode === 'force' ? 'is-active' : ''} onClick={() => chooseMode('force')}>
              <i>02</i>关系网 LINKS
            </button>
            <button type="button" role="tab" aria-selected={mode === 'paths'} className={mode === 'paths' ? 'is-active' : ''} onClick={() => chooseMode('paths')}>
              <i>03</i>路径 PATHS
            </button>
          </div>
          <div className="kgraph__tools">
            <label className="kgraph__search">
              <span className="sr-only">检索切片</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                type="search"
                value={query}
                placeholder="检索切片：RAG / 记忆 / 评测"
                autoComplete="off"
                onChange={(ev) => setQuery(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key !== 'Enter') return;
                  const hit = NODES.find(matches);
                  if (hit) setSelected(hit.slug);
                }}
              />
            </label>
            <button type="button" className="kgraph__mini" aria-pressed={labels === 'all'} onClick={() => setLabels((prev) => (prev === 'hubs' ? 'all' : 'hubs'))}>
              标签 · {labels === 'hubs' ? '枢纽' : '全部'}
            </button>
            <button
              type="button"
              className="kgraph__mini"
              aria-pressed={motion}
              onClick={() => {
                setMotion((prev) => !prev);
              }}
            >
              节律 · {motion ? '开' : '关'}
            </button>
            <button type="button" className="kgraph__mini" onClick={resetAll}>
              复位
            </button>
          </div>
        </div>

        <div className="kgraph__legend" aria-label="图层筛选">
          <span className="kgraph__legend-title">LAYERS</span>
          {LAYERS.map((layer, i) => {
            const count = NODES.filter((n) => n.layerIdx === i).length;
            return (
              <button
                type="button"
                className="kchip"
                key={layer}
                aria-pressed={activeLayer === i}
                onClick={() => onLayerChange(activeLayer === i ? null : i)}
              >
                <svg width="10" height="10" viewBox="-5 -5 10 10" aria-hidden="true">
                  {GLYPHS[i % GLYPHS.length]}
                </svg>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {layer}
                <em>{count}</em>
              </button>
            );
          })}
          <span className="kgraph__legend-note">
            形状 = 层 · <b>红</b> = 枢纽（入链 ≥ {HUB_IN}）· 线 = 正文互链
          </span>
        </div>

        <div className="kgraph__body">
          <div className="kgraph__stage" ref={stageRef}>
            <div className="kgraph__glow" aria-hidden="true" />
            <div className="kgraph__grid" aria-hidden="true" />
            <div className="kgraph__scan" aria-hidden="true" />
            <span className="kgraph__corner kgraph__corner--tl" aria-hidden="true" />
            <span className="kgraph__corner kgraph__corner--tr" aria-hidden="true" />
            <span className="kgraph__corner kgraph__corner--bl" aria-hidden="true" />
            <span className="kgraph__corner kgraph__corner--br" aria-hidden="true" />
            <span className="kgraph__stamp" aria-hidden="true">
              DATA · 2026-12 · v8.2
            </span>
            <svg
              className={`kgraph__svg ${labels === 'all' ? 'show-all' : 'show-hubs'}`}
              ref={svgRef}
              viewBox="0 0 760 640"
              preserveAspectRatio="xMidYMid meet"
              role="group"
              aria-label={`知识关系图谱，${NODES.length} 个节点，${EDGES.length} 条连线`}
            />
            <div className="kgraph__tip" ref={tipRef} role="status" aria-live="polite" />
            <div className="kgraph__zoom">
              <button type="button" onClick={() => zoomBy(1.18)} aria-label="放大">
                +
              </button>
              <button type="button" onClick={() => zoomBy(1 / 1.18)} aria-label="缩小">
                −
              </button>
              <button
                type="button"
                aria-label="适应画布"
                onClick={() => {
                  viewRef.current = { zoom: 1, pan: { x: 0, y: 0 } };
                  applyView();
                }}
              >
                ⤢
              </button>
            </div>
            <div className="kgraph__coord" aria-hidden="true">
              <span ref={timeRef}>T+00:00.0</span>
              <span ref={coordRef}>X 0000 · Y 0000 · Z 1.00</span>
            </div>
          </div>

          <aside className="kgraph__panel" aria-live="polite">
            {panel}
          </aside>
        </div>

        <div className="kgraph__foot">
          <span>
            <b>{NODES.length}</b>篇<i>/</i>
            <b>{LAYERS.length}</b>层<i>/</i>
            <b>{EDGES.length}</b>条互链<i>/</i>
            <b>18</b>大领域<i>/</i>
            <b>{PATHS.length}</b>条阅读路径
          </span>
          {topHub && (
            <span>
              枢纽 · <b>{topHub.title}</b>入链 {topHub.in}
            </span>
          )}
          <span>数据源 · src/content/wiki/*.md（构建期解析互链）</span>
        </div>
      </div>
    </section>
  );
}
