/**
 * PEP process architecture — true isometric protocol flow for the hero.
 * Named trunk towers + audit spurs, differently lit paths, one caption under.
 * Chalk / bone structure on the field — no cyan “AI blue” pulse.
 */
import { useEffect, useRef, useState, useCallback } from 'react';

export type ProcessStage = {
  id: string;
  code: string;
  label: string;
  short: string;
  tag: string;
  caption: string;
  gx: number;
  gy: number;
};

type ProcessSpur = {
  id: string;
  stage: number;
  tone: 'blue' | 'amber' | 'warn' | 'muted';
  short: string;
  caption: string;
  gx: number;
  gy: number;
  blocks: number;
};

export const PEP_STAGES: ProcessStage[] = [
  {
    id: 'evidence',
    code: '01',
    label: 'Evidence',
    short: 'EVIDENCE',
    tag: 'vault',
    caption: '01 · Evidence — interviews and reports enter the project vault.',
    gx: -2.4,
    gy: 0,
  },
  {
    id: 'ground',
    code: '02',
    label: 'Ground',
    short: 'GROUND',
    tag: 'index · cite',
    caption: '02 · Ground — chunks are indexed so later turns can cite the source.',
    gx: -1.2,
    gy: 0,
  },
  {
    id: 'personas',
    code: '03',
    label: 'Personas',
    short: 'PERSONAS',
    tag: 'set from evidence',
    caption: '03 · Personas — a set is synthesized from the evidence, inspectable.',
    gx: 0,
    gy: 0,
  },
  {
    id: 'validate',
    code: '04',
    label: 'Validate',
    short: 'VALIDATE',
    tag: 'diversity · flags',
    caption: '04 · Validate — diversity and stereotype checks surface gaps first.',
    gx: 1.2,
    gy: 0,
  },
  {
    id: 'simulate',
    code: '05',
    label: 'Simulate',
    short: 'SIMULATE',
    tag: 'shareable run',
    caption: '05 · Simulate — personas speak in turns; the transcript is the artifact.',
    gx: 2.4,
    gy: 0,
  },
];

const SPURS: ProcessSpur[] = [
  {
    id: 'interviews',
    stage: 0,
    tone: 'amber',
    short: 'INTERVIEWS',
    caption: 'Check · Interview transcripts land in the vault as primary evidence.',
    gx: -2.25,
    gy: -1.45,
    blocks: 2,
  },
  {
    id: 'reports',
    stage: 0,
    tone: 'muted',
    short: 'REPORTS',
    caption: 'Check · Reports and context docs sit beside interviews until indexed.',
    gx: -2.25,
    gy: 1.45,
    blocks: 2,
  },
  {
    id: 'cite',
    stage: 1,
    tone: 'amber',
    short: 'CITE',
    caption: 'Check · Citation rail fingerprints chunks back to the vault.',
    gx: -1.2,
    gy: -1.55,
    blocks: 2,
  },
  {
    id: 'grounding',
    stage: 2,
    tone: 'blue',
    short: 'GROUNDING',
    caption: 'Check · Grounding prefers cited evidence; declines when nothing matches.',
    gx: 0,
    gy: 1.55,
    blocks: 3,
  },
  {
    id: 'stereo',
    stage: 3,
    tone: 'warn',
    short: 'STEREOTYPE',
    caption: 'Check · Stereotype flags stay visible rather than being scrubbed.',
    gx: 0.55,
    gy: -1.55,
    blocks: 2,
  },
  {
    id: 'diversity',
    stage: 3,
    tone: 'amber',
    short: 'DIVERSITY',
    caption: 'Check · Diversity scan reports coverage gaps before validation clears.',
    gx: 1.55,
    gy: -1.55,
    blocks: 2,
  },
  {
    id: 'artifact',
    stage: 4,
    tone: 'blue',
    short: 'ARTIFACT',
    caption: 'Check · Share artifact seals a quoteable transcript per run.',
    gx: 2.4,
    gy: 1.55,
    blocks: 3,
  },
];

type Props = {
  className?: string;
  activeStage?: number;
  onStageChange?: (index: number) => void;
  /** Hide the built-in caption when a parent scroll narrative owns the copy */
  showCaption?: boolean;
  /**
   * Continuous 0→1 scroll progress for Rasa-style reveal:
   * scene starts zoomed on Evidence and expands to the full protocol.
   */
  progress?: number;
  /** Narrative mode: no auto-advance; reveal driven by progress */
  narrative?: boolean;
  /** Light paper or dark field palette for the canvas */
  appearance?: 'light' | 'dark';
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rgbStr = (c: number[], a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(3)})`;
const mixRgb = (a: number[], b: number[], t: number) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

type Palette = {
  grid: string;
  rail: string;
  railHot: string;
  railAmber: string;
  railWarn: string;
  base: number[];
  hot: number[];
  chalk: number[];
  amber: number[];
  warn: number[];
  muted: number[];
  packet: string;
  packetAmber: string;
  packetWarn: string;
  packetGlow: string;
  label: string;
  sub: string;
  reticle: string;
};

const PAL_DARK: Palette = {
  grid: 'rgba(210,205,195,0.1)',
  rail: 'rgba(220,215,205,0.26)',
  railHot: 'rgba(236,234,228,0.92)',
  railAmber: 'rgba(200,132,90,0.72)',
  railWarn: 'rgba(196,110,96,0.72)',
  base: [62, 64, 68],
  hot: [232, 226, 214],
  chalk: [236, 234, 228],
  amber: [200, 132, 90],
  warn: [196, 110, 96],
  muted: [52, 54, 58],
  packet: '#eceae4',
  packetAmber: '#d4a078',
  packetWarn: '#d09084',
  packetGlow: 'rgba(236,234,228,0.14)',
  label: 'rgba(236,234,228,0.96)',
  sub: 'rgba(170,165,155,0.7)',
  reticle: 'rgba(236,234,228,0.85)',
};

const PAL_LIGHT: Palette = {
  grid: 'rgba(20,32,26,0.09)',
  rail: 'rgba(20,32,26,0.18)',
  railHot: 'rgba(20,32,26,0.78)',
  railAmber: 'rgba(168,96,52,0.78)',
  railWarn: 'rgba(170,84,72,0.78)',
  base: [196, 192, 184],
  hot: [28, 36, 30],
  chalk: [20, 32, 26],
  amber: [168, 96, 52],
  warn: [170, 84, 72],
  muted: [168, 164, 156],
  packet: '#14201a',
  packetAmber: '#a86034',
  packetWarn: '#aa5448',
  packetGlow: 'rgba(20,32,26,0.08)',
  label: 'rgba(20,32,26,0.92)',
  sub: 'rgba(90,107,97,0.78)',
  reticle: 'rgba(20,32,26,0.7)',
};

type Route = {
  id: string;
  kind: 'trunk' | 'spur' | 'warn' | 'muted';
  stage: number;
  tone: 'blue' | 'amber' | 'warn' | 'muted';
  spur?: string;
  dashed?: boolean;
  pts: [number, number][];
};

/** Trunk on gy=0; spurs branch above/below — readable left→right protocol */
const ROUTES: Route[] = [
  { id: 't0', kind: 'trunk', stage: 0, tone: 'blue', pts: [[-2.4, 0], [-1.2, 0]] },
  { id: 't1', kind: 'trunk', stage: 1, tone: 'blue', pts: [[-1.2, 0], [0, 0]] },
  { id: 't2', kind: 'trunk', stage: 2, tone: 'blue', pts: [[0, 0], [1.2, 0]] },
  { id: 't3', kind: 'trunk', stage: 3, tone: 'blue', pts: [[1.2, 0], [2.4, 0]] },
  { id: 's_interviews', kind: 'spur', spur: 'interviews', stage: 0, tone: 'amber', pts: [[-2.4, 0], [-2.25, -1.45]] },
  { id: 's_reports', kind: 'muted', spur: 'reports', stage: 0, tone: 'muted', dashed: true, pts: [[-2.4, 0], [-2.25, 1.45]] },
  { id: 's_cite', kind: 'spur', spur: 'cite', stage: 1, tone: 'amber', pts: [[-1.2, 0], [-1.2, -1.55]] },
  { id: 's_grounding', kind: 'spur', spur: 'grounding', stage: 2, tone: 'blue', pts: [[0, 0], [0, 1.55]] },
  { id: 's_stereo', kind: 'warn', spur: 'stereo', stage: 3, tone: 'warn', dashed: true, pts: [[1.2, 0], [0.55, -1.55]] },
  { id: 's_diversity', kind: 'spur', spur: 'diversity', stage: 3, tone: 'amber', pts: [[1.2, 0], [1.55, -1.55]] },
  { id: 's_artifact', kind: 'spur', spur: 'artifact', stage: 4, tone: 'blue', pts: [[2.4, 0], [2.4, 1.55]] },
];

type Packet = { routeIdx: number; t: number; speed: number; burst: boolean; tone: string };
type Hit = { kind: 'trunk' | 'spur'; idx: number; x: number; y: number; r: number };
type Pt = { x: number; y: number; unit: number };

export default function PepProcessDiagram({
  className = '',
  activeStage,
  onStageChange,
  showCaption = true,
  progress,
  narrative = false,
  appearance = 'light',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageElRef = useRef<HTMLDivElement>(null);
  const [internalStage, setInternalStage] = useState(0);
  const [spurId, setSpurId] = useState('');
  const [caption, setCaption] = useState(PEP_STAGES[0].caption);

  const stage = activeStage ?? internalStage;
  const stageRef = useRef(stage);
  const spurRef = useRef(spurId);
  const progressRef = useRef(progress ?? 0);
  const hoverRef = useRef<Hit | null>(null);
  const hitBoxesRef = useRef<Hit[]>([]);
  const packetsRef = useRef<Packet[]>([]);
  const rafRef = useRef(0);
  const timeRef = useRef(0);
  const lastRef = useRef(0);
  const clockRef = useRef(0);
  const inViewRef = useRef(true);
  const burstKickRef = useRef(0);
  const baseCamRef = useRef({ cx: 0, cy: 0, unit: 70, closeCx: 0, closeCy: 0, closeUnit: 70 });

  stageRef.current = stage;
  spurRef.current = spurId;
  progressRef.current = progress ?? (stage + 0.5) / PEP_STAGES.length;
  const STAGE_DUR = 4.6;

  const setStage = useCallback(
    (idx: number, opts: { burst?: boolean } = {}) => {
      const next = ((idx % PEP_STAGES.length) + PEP_STAGES.length) % PEP_STAGES.length;
      if (activeStage === undefined) setInternalStage(next);
      onStageChange?.(next);
      setSpurId('');
      clockRef.current = 0;
      setCaption(PEP_STAGES[next].caption);
      if (opts.burst) burstKickRef.current = Math.max(0, next);
    },
    [activeStage, onStageChange],
  );

  const setSpur = useCallback(
    (sp: ProcessSpur) => {
      if (activeStage === undefined) setInternalStage(sp.stage);
      onStageChange?.(sp.stage);
      setSpurId(sp.id);
      clockRef.current = -2.2;
      setCaption(sp.caption);
      burstKickRef.current = -(SPURS.findIndex((s) => s.id === sp.id) + 1);
    },
    [activeStage, onStageChange],
  );

  useEffect(() => {
    if (activeStage === undefined) return;
    // Drop spur selection when scroll/parent moves to a different trunk stage
    setSpurId((prev) => {
      if (!prev) return prev;
      const sp = SPURS.find((s) => s.id === prev);
      return sp && sp.stage !== activeStage ? '' : prev;
    });
    const st = PEP_STAGES[activeStage];
    if (st) {
      setCaption(st.caption);
      clockRef.current = 0;
    }
  }, [activeStage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stageEl = stageElRef.current;
    if (!canvas || !stageEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const PAL = appearance === 'dark' ? PAL_DARK : PAL_LIGHT;

    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    packetsRef.current = [
      { routeIdx: 0, t: 0.1, speed: 0.4, burst: false, tone: 'blue' },
      { routeIdx: 1, t: 0.45, speed: 0.42, burst: false, tone: 'blue' },
      { routeIdx: 2, t: 0.2, speed: 0.44, burst: false, tone: 'blue' },
      { routeIdx: 3, t: 0.65, speed: 0.4, burst: false, tone: 'blue' },
      { routeIdx: 4, t: 0.3, speed: 0.34, burst: false, tone: 'amber' },
      { routeIdx: 6, t: 0.5, speed: 0.34, burst: false, tone: 'amber' },
      { routeIdx: 7, t: 0.25, speed: 0.36, burst: false, tone: 'blue' },
      { routeIdx: 9, t: 0.55, speed: 0.32, burst: false, tone: 'amber' },
      { routeIdx: 10, t: 0.15, speed: 0.36, burst: false, tone: 'blue' },
      { routeIdx: 8, t: 0.4, speed: 0.28, burst: false, tone: 'warn' },
    ];

    let pW = 0;
    let pH = 0;
    let pDpr = 1;
    let cam = { cx: 0, cy: 0, unit: 70 };

    const projRaw = (gx: number, gy: number) => ({
      x: (gx - gy * 0.34) * 1.14,
      y: gy * 0.56 + gx * 0.09,
    });

    const fitCam = (
      minGx: number,
      maxGx: number,
      minGy: number,
      maxGy: number,
      padL: number,
      padR: number,
      padY: number,
      headroom = 1.2,
    ) => {
      const corners = [
        [minGx, minGy],
        [minGx, maxGy],
        [maxGx, minGy],
        [maxGx, maxGy],
      ].map(([gx, gy]) => projRaw(gx, gy));
      const xs = corners.map((c) => c.x);
      const ys = corners.map((c) => c.y);
      const spanX = Math.max(...xs) - Math.min(...xs);
      const spanY = Math.max(...ys) - Math.min(...ys) + headroom;
      const availW = Math.max(120, pW - padL - padR);
      const unit = Math.min(availW / spanX, (pH - padY * 2) / spanY);
      const mid = projRaw((minGx + maxGx) / 2, (minGy + maxGy) / 2);
      // Center within the usable band (padL … pW-padR), not the full canvas
      const bandMid = padL + availW / 2;
      return {
        unit,
        cx: bandMid - mid.x * unit,
        cy: pH / 2 - mid.y * unit + pH * 0.06,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      pW = Math.max(320, rect.width || 720);
      pH = Math.max(320, rect.height || 420);
      pDpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(pW * pDpr);
      canvas.height = Math.round(pH * pDpr);
      ctx.setTransform(pDpr, 0, 0, pDpr, 0, 0);

      const padX = Math.min(32, pW * 0.04);
      const padY = Math.min(40, pH * 0.07);
      // Narrative: pin protocol into the right column (stage spacer), keep grid full-bleed
      let padL = padX;
      if (narrative) {
        const stage = document.querySelector('.pep-flow-stage') as HTMLElement | null;
        const canvasBox = canvas.getBoundingClientRect();
        if (stage && pW >= 980) {
          const stageBox = stage.getBoundingClientRect();
          // Extra inset so slabs/labels don't kiss the copy
          padL = Math.max(padX, stageBox.left - canvasBox.left + 28);
        } else if (pW < 980) {
          padL = Math.max(padX, pW * 0.08);
        } else {
          padL = Math.max(padX, Math.min(pW * 0.48, 680));
        }
      }
      // Opening shot: a touch left within the same safe band (not into the copy)
      const closePadL = narrative ? Math.max(padL - Math.min(56, pW * 0.04), padX) : padX;
      const padR = Math.max(padX, narrative ? Math.min(48, pW * 0.04) : padX);
      const allGx = [...PEP_STAGES.map((s) => s.gx), ...SPURS.map((s) => s.gx)];
      const allGy = [...PEP_STAGES.map((s) => s.gy), ...SPURS.map((s) => s.gy)];
      const full = fitCam(
        Math.min(...allGx) - 0.4,
        Math.max(...allGx) + 0.4,
        Math.min(...allGy) - 0.35,
        Math.max(...allGy) + 0.35,
        padL,
        padR,
        padY,
      );
      // Close-up starts on the vault (Evidence + Interviews / Reports)
      const close = fitCam(-3.15, -1.4, -1.85, 1.85, closePadL, padR, padY, 1.05);
      baseCamRef.current = {
        ...full,
        closeCx: close.cx,
        closeCy: close.cy,
        closeUnit: close.unit,
      };
      cam = { cx: full.cx, cy: full.cy, unit: full.unit };
    };

    const easeInOut = (t: number) => {
      const x = Math.max(0, Math.min(1, t));
      return x * x * (3 - 2 * x);
    };

    /** Apply scroll progress: start zoomed on Evidence, expand to full protocol */
    const applyCam = () => {
      const base = baseCamRef.current;
      const u = narrative ? easeInOut(progressRef.current) : 1;
      cam = {
        cx: lerp(base.closeCx, base.cx, u),
        cy: lerp(base.closeCy, base.cy, u),
        unit: lerp(base.closeUnit, base.unit, u),
      };
    };

    /** Isotanta-style isometric projection */
    const iso = (gx: number, gy: number, gz = 0): Pt => ({
      x: cam.cx + (gx - gy * 0.34) * cam.unit * 1.14,
      y: cam.cy + (gy * 0.56 + gx * 0.09) * cam.unit - gz * cam.unit * 0.52,
      unit: cam.unit,
    });

    /** Narrative shows the full topology; fill state is wire vs solid, not hide. */
    const isWire = (i: number) => {
      if (!narrative) return false;
      return i > stageRef.current;
    };

    const drawIsoSlab = (
      x: number,
      y: number,
      rx: number,
      ry: number,
      h: number,
      rgb: number[],
      alpha: number,
      strokeAlpha = 0.32,
      wire = false,
    ) => {
      const tint = (c: number[], f: number) => [
        Math.min(255, Math.round(c[0] * f)),
        Math.min(255, Math.round(c[1] * f)),
        Math.min(255, Math.round(c[2] * f)),
      ];
      const top = tint(rgb, 1.2);
      const left = tint(rgb, 0.62);
      const right = tint(rgb, 0.88);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (wire) {
        // Inactive: gridline prism only — no fill
        ctx.strokeStyle = appearance === 'dark'
          ? `rgba(200,195,185,${Math.max(0.22, strokeAlpha)})`
          : `rgba(20,32,26,${Math.max(0.18, strokeAlpha * 0.85)})`;
        ctx.lineWidth = 1;
        // top diamond
        ctx.beginPath();
        ctx.moveTo(x, y - h - ry);
        ctx.lineTo(x + rx, y - h);
        ctx.lineTo(x, y - h + ry);
        ctx.lineTo(x - rx, y - h);
        ctx.closePath();
        ctx.stroke();
        // left face edges
        ctx.beginPath();
        ctx.moveTo(x - rx, y - h);
        ctx.lineTo(x - rx, y);
        ctx.lineTo(x, y + ry);
        ctx.lineTo(x, y - h + ry);
        ctx.stroke();
        // right face edges
        ctx.beginPath();
        ctx.moveTo(x + rx, y - h);
        ctx.lineTo(x + rx, y);
        ctx.lineTo(x, y + ry);
        ctx.stroke();
        // vertical front edge
        ctx.beginPath();
        ctx.moveTo(x, y - h + ry);
        ctx.lineTo(x, y + ry);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Active / past: solid fill
      ctx.fillStyle = rgbStr(top);
      ctx.beginPath();
      ctx.moveTo(x, y - h - ry);
      ctx.lineTo(x + rx, y - h);
      ctx.lineTo(x, y - h + ry);
      ctx.lineTo(x - rx, y - h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgbStr(left);
      ctx.beginPath();
      ctx.moveTo(x - rx, y - h);
      ctx.lineTo(x, y - h + ry);
      ctx.lineTo(x, y + ry);
      ctx.lineTo(x - rx, y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgbStr(right);
      ctx.beginPath();
      ctx.moveTo(x + rx, y - h);
      ctx.lineTo(x, y - h + ry);
      ctx.lineTo(x, y + ry);
      ctx.lineTo(x + rx, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${strokeAlpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - rx, y - h);
      ctx.lineTo(x, y - h - ry);
      ctx.lineTo(x + rx, y - h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - rx, y - h);
      ctx.lineTo(x, y - h + ry);
      ctx.lineTo(x + rx, y - h);
      ctx.stroke();
      ctx.restore();
    };

    const drawReticle = (cx0: number, cy0: number, bw: number, bh: number) => {
      const arm = 10;
      ctx.save();
      ctx.strokeStyle = PAL.reticle;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(cx0 - bw / 2, cy0 - bh / 2 + arm);
      ctx.lineTo(cx0 - bw / 2, cy0 - bh / 2);
      ctx.lineTo(cx0 - bw / 2 + arm, cy0 - bh / 2);
      ctx.moveTo(cx0 + bw / 2 - arm, cy0 - bh / 2);
      ctx.lineTo(cx0 + bw / 2, cy0 - bh / 2);
      ctx.lineTo(cx0 + bw / 2, cy0 - bh / 2 + arm);
      ctx.moveTo(cx0 + bw / 2, cy0 + bh / 2 - arm);
      ctx.lineTo(cx0 + bw / 2, cy0 + bh / 2);
      ctx.lineTo(cx0 + bw / 2 - arm, cy0 + bh / 2);
      ctx.moveTo(cx0 - bw / 2 + arm, cy0 + bh / 2);
      ctx.lineTo(cx0 - bw / 2, cy0 + bh / 2);
      ctx.lineTo(cx0 - bw / 2, cy0 + bh / 2 - arm);
      ctx.stroke();
      ctx.restore();
    };

    const samplePolyline = (screenPts: { x: number; y: number }[], t: number) => {
      if (screenPts.length < 2) return screenPts[0] || { x: 0, y: 0 };
      let total = 0;
      const segLens: number[] = [];
      for (let i = 0; i < screenPts.length - 1; i += 1) {
        const len = Math.hypot(screenPts[i + 1].x - screenPts[i].x, screenPts[i + 1].y - screenPts[i].y);
        segLens.push(len);
        total += len;
      }
      let dist = Math.max(0, Math.min(1, t)) * total;
      for (let i = 0; i < segLens.length; i += 1) {
        if (dist <= segLens[i] || i === segLens.length - 1) {
          const u = segLens[i] > 0 ? dist / segLens[i] : 0;
          return {
            x: lerp(screenPts[i].x, screenPts[i + 1].x, u),
            y: lerp(screenPts[i].y, screenPts[i + 1].y, u),
          };
        }
        dist -= segLens[i];
      }
      return screenPts[screenPts.length - 1];
    };

    const spawnBurst = (fromStage: number) => {
      for (let seg = fromStage; seg < 4; seg += 1) {
        packetsRef.current.push({
          routeIdx: seg,
          t: -(seg - fromStage) * 0.35,
          speed: 0.92,
          burst: true,
          tone: 'blue',
        });
      }
      ROUTES.forEach((r, idx) => {
        if (r.kind !== 'trunk' && r.kind !== 'muted' && r.stage === fromStage) {
          packetsRef.current.push({ routeIdx: idx, t: 0, speed: 0.85, burst: true, tone: r.tone });
        }
      });
    };

    const render = (ts: number) => {
      const dt = lastRef.current ? Math.min(0.05, (ts - lastRef.current) / 1000) : 0.016;
      lastRef.current = ts;
      const still = reduced();

      if (burstKickRef.current !== 0) {
        const kick = burstKickRef.current;
        burstKickRef.current = 0;
        if (kick >= 0) spawnBurst(Math.max(0, kick - 1));
        else {
          const sp = SPURS[-kick - 1];
          if (sp) {
            ROUTES.forEach((r, idx) => {
              if (r.spur === sp.id && r.kind !== 'muted') {
                packetsRef.current.push({
                  routeIdx: idx,
                  t: 0,
                  speed: 0.82,
                  burst: true,
                  tone: r.tone,
                });
              }
            });
          }
        }
      }

      if (!still && !narrative) {
        timeRef.current += dt;
        clockRef.current += dt;
        if (clockRef.current >= STAGE_DUR && !spurRef.current) {
          const next = (stageRef.current + 1) % PEP_STAGES.length;
          if (activeStage === undefined) {
            setInternalStage(next);
            stageRef.current = next;
          }
          onStageChange?.(next);
          clockRef.current = 0;
          spurRef.current = '';
          setSpurId('');
          setCaption(PEP_STAGES[next].caption);
        }
      } else if (!still) {
        timeRef.current += dt;
      }

      applyCam();

      const active = stageRef.current;
      const activeSpur = spurRef.current;
      const pTime = timeRef.current;
      const isCompact = pW < 560;

      ctx.clearRect(0, 0, pW, pH);

      // Floor grid — oversized so lines run past every canvas edge
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, pW, pH);
      ctx.clip();
      ctx.strokeStyle = PAL.grid;
      ctx.lineWidth = 1;
      const gridSpan = 28;
      const gridStep = 0.38;
      for (let gx = -gridSpan; gx <= gridSpan + 0.01; gx += gridStep) {
        const a = iso(gx, -gridSpan);
        const b = iso(gx, gridSpan);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let gy = -gridSpan; gy <= gridSpan + 0.01; gy += gridStep) {
        const a = iso(-gridSpan, gy);
        const b = iso(gridSpan, gy);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();

      const projectedRoutes = ROUTES.map((r) => r.pts.map(([gx, gy]) => iso(gx, gy, 0)));

      ROUTES.forEach((r, idx) => {
        const sPts = projectedRoutes[idx];
        const pending = isWire(r.stage);
        const isTrunkHot = r.kind === 'trunk' && r.stage < active;
        const isActiveSeg = r.kind === 'trunk' && r.stage === active;
        const isSpurHot = activeSpur ? r.spur === activeSpur : r.stage === active;
        ctx.save();
        ctx.globalAlpha = pending ? 0.45 : 1;
        if (r.dashed || pending) ctx.setLineDash([4, 5]);
        if (pending) {
          ctx.strokeStyle = appearance === 'dark' ? 'rgba(200,195,185,0.28)' : 'rgba(20,32,26,0.2)';
          ctx.lineWidth = 1;
        } else if (r.tone === 'warn') {
          ctx.strokeStyle = isSpurHot ? PAL.railWarn : 'rgba(230,124,106,0.32)';
          ctx.lineWidth = isSpurHot ? 2 : 1.15;
        } else if (r.tone === 'amber') {
          ctx.strokeStyle = isSpurHot ? PAL.railAmber : 'rgba(240,180,100,0.26)';
          ctx.lineWidth = isSpurHot ? 2 : 1.2;
        } else if (r.tone === 'muted') {
          ctx.strokeStyle = 'rgba(160,175,190,0.22)';
          ctx.lineWidth = 1.1;
        } else {
          ctx.strokeStyle = isTrunkHot || isActiveSeg || isSpurHot ? PAL.railHot : PAL.rail;
          ctx.lineWidth = isTrunkHot || isActiveSeg || isSpurHot ? 2.4 : 1.35;
        }
        ctx.beginPath();
        sPts.forEach((pt, j) => (j === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.restore();
      });

      // Reports stay off the indexed rail until chunked (dashed spur already marks it)
      if (!isWire(0)) {
        const covBar = iso(-2.25, 0.8, 0);
        ctx.save();
        ctx.strokeStyle = 'rgba(160,175,190,0.55)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(covBar.x - 6, covBar.y - 4);
        ctx.lineTo(covBar.x + 6, covBar.y + 4);
        ctx.moveTo(covBar.x + 6, covBar.y - 4);
        ctx.lineTo(covBar.x - 6, covBar.y + 4);
        ctx.stroke();
        ctx.restore();
      }

      if (!still) {
        const nextPackets: Packet[] = [];
        for (const pk of packetsRef.current) {
          const route = ROUTES[pk.routeIdx];
          if (!route || isWire(route.stage)) {
            if (!pk.burst) nextPackets.push(pk);
            continue;
          }
          pk.t += dt * pk.speed;
          if (pk.t >= 1) {
            if (!pk.burst) {
              pk.t -= 1;
              nextPackets.push(pk);
            }
            continue;
          }
          nextPackets.push(pk);
          if (pk.t < 0) continue;
          const pt = samplePolyline(projectedRoutes[pk.routeIdx], pk.t);
          const core =
            pk.tone === 'warn' ? PAL.packetWarn : pk.tone === 'amber' ? PAL.packetAmber : PAL.packet;
          const glow =
            pk.tone === 'warn'
              ? 'rgba(230,124,106,0.3)'
              : pk.tone === 'amber'
                ? 'rgba(240,180,100,0.3)'
                : PAL.packetGlow;
          ctx.save();
          ctx.globalAlpha = 1;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pk.burst ? 11 : 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = core;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pk.burst ? 3.4 : 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        packetsRef.current = nextPackets;
      }

      const hits: Hit[] = [];
      const hover = hoverRef.current;

      const drawSpurNode = (sp: ProcessSpur, idx: number) => {
        const wire = isWire(sp.stage);
        const p = iso(sp.gx, sp.gy, 0);
        const isSelected = !wire && activeSpur === sp.id;
        const isLinked = !wire && !activeSpur && active === sp.stage;
        const isHover = hover && hover.kind === 'spur' && hover.idx === idx;
        const rx = Math.max(18, Math.min(26, p.unit * 0.22));
        const ry = rx * 0.58; // stronger diamond = more isometric read
        const slabH = Math.max(7, rx * 0.34);
        const bob = wire || still ? 0 : Math.sin(pTime * 1.9 + idx * 1.3) * (isSelected ? 2.4 : 0.8);
        const accent =
          sp.tone === 'warn'
            ? PAL.warn
            : sp.tone === 'amber'
              ? PAL.amber
              : sp.tone === 'muted'
                ? PAL.muted
                : PAL.hot;
        const mixAmt = isSelected ? 0.96 : isHover ? 0.72 : isLinked ? 0.58 : 0.28;
        const col = mixRgb(PAL.base, accent, mixAmt);

        ctx.save();
        ctx.globalAlpha = wire ? 0.7 : 1;

        // ground diamond — stroke when pending, soft fill when live
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - ry * 1.2);
        ctx.lineTo(p.x + rx * 1.2, p.y);
        ctx.lineTo(p.x, p.y + ry * 1.2);
        ctx.lineTo(p.x - rx * 1.2, p.y);
        ctx.closePath();
        if (wire) {
          ctx.strokeStyle = appearance === 'dark' ? 'rgba(200,195,185,0.28)' : 'rgba(20,32,26,0.2)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillStyle = appearance === 'dark' ? 'rgba(210,205,195,0.06)' : 'rgba(20,32,26,0.04)';
          ctx.fill();
        }

        for (let b = 0; b < sp.blocks; b += 1) {
          const lift = b * (slabH + 4) + (isSelected ? 4 : 0) + bob;
          const shrink = 1 - b * 0.08;
          drawIsoSlab(
            p.x,
            p.y - lift,
            rx * shrink,
            ry * shrink,
            slabH,
            col,
            wire ? 0.55 : isSelected || isLinked ? 0.95 : 0.8,
            wire ? 0.35 : 0.32,
            wire,
          );
        }

        const topY = p.y - (sp.blocks * (slabH + 4) + (isSelected ? 4 : 0) + bob) - ry;
        hits.push({ kind: 'spur', idx, x: p.x, y: p.y - 14, r: rx * 1.55 });
        if (isSelected) drawReticle(p.x, p.y - slabH - bob, rx * 2.6, rx * 2.3);

        ctx.textAlign = 'center';
        ctx.font = `600 ${isCompact ? 9 : 10}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.fillStyle = wire
          ? appearance === 'dark'
            ? 'rgba(200,195,185,0.45)'
            : 'rgba(90,107,97,0.55)'
          : isSelected || isLinked || isHover
            ? PAL.label
            : PAL.sub;
        ctx.fillText(sp.short, p.x, topY - 8);
        ctx.restore();
      };

      // Painter: back (negative gy) → trunk → front
      SPURS.forEach((sp, idx) => {
        if (sp.gy < 0) drawSpurNode(sp, idx);
      });

      PEP_STAGES.forEach((st, i) => {
        const wire = isWire(i);
        const p = iso(st.gx, st.gy, 0);
        const isOn = !wire && !activeSpur && i === active;
        const isRelated = !wire && !!activeSpur && i === active;
        const isHover = hover && hover.kind === 'trunk' && hover.idx === i;
        const rx = Math.max(26, Math.min(38, p.unit * 0.3));
        const ry = rx * 0.58;
        const slabH = Math.max(8, rx * 0.3);
        const bob = wire || still ? 0 : Math.sin(pTime * 2.0 + i * 1.15) * (isOn ? 3.0 : 1.0);
        const mixAmt = isOn ? 0.98 : isHover ? 0.7 : isRelated ? 0.55 : i < active ? 0.42 : 0.12;
        const col = mixRgb(PAL.base, isOn || i < active ? PAL.hot : PAL.chalk, mixAmt);
        const aSolid = isOn ? 0.97 : 0.88;
        const aWire = 0.55;

        ctx.save();
        ctx.globalAlpha = wire ? 0.72 : 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - ry * 1.3);
        ctx.lineTo(p.x + rx * 1.3, p.y);
        ctx.lineTo(p.x, p.y + ry * 1.3);
        ctx.lineTo(p.x - rx * 1.3, p.y);
        ctx.closePath();
        if (wire) {
          ctx.strokeStyle = appearance === 'dark' ? 'rgba(200,195,185,0.3)' : 'rgba(20,32,26,0.22)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillStyle = appearance === 'dark' ? 'rgba(210,205,195,0.07)' : 'rgba(20,32,26,0.04)';
          ctx.fill();
        }

        let topY = p.y - 48;

        if (st.id === 'evidence') {
          const strata = [0.78, 0.86, 0.94, 1.02, 1.1];
          for (let b = 0; b < 5; b += 1) {
            const lift = b * (slabH + 3.5) + (isOn ? 5 : 0) + bob;
            const shrink = 1 - b * 0.04;
            const layerCol = col.map((c) => Math.min(255, c * strata[b]));
            drawIsoSlab(
              p.x,
              p.y - lift,
              rx * shrink,
              ry * shrink,
              slabH * 0.88,
              layerCol,
              wire ? aWire : aSolid,
              wire ? 0.35 : 0.32,
              wire,
            );
          }
          topY = p.y - (5 * (slabH + 3.5) + (isOn ? 5 : 0) + bob) - ry;
        } else if (st.id === 'ground') {
          for (let b = 0; b < 3; b += 1) {
            const lift = b * (slabH + 4.5) + (isOn ? 5 : 0) + bob;
            const shrink = 1 - b * 0.07;
            const c = b === 2 ? mixRgb(col, PAL.amber, 0.4) : col;
            drawIsoSlab(
              p.x,
              p.y - lift,
              rx * shrink,
              ry * shrink,
              slabH,
              c,
              wire ? aWire : aSolid,
              wire ? 0.35 : 0.32,
              wire,
            );
          }
          topY = p.y - (3 * (slabH + 4.5) + (isOn ? 5 : 0) + bob) - ry;
        } else if (st.id === 'personas') {
          // Emerging set: five small personoids (legs → torso → head)
          drawIsoSlab(p.x, p.y + 4, rx * 1.25, ry * 1.25, 6, PAL.base, wire ? aWire : 0.72, 0.18, wire);
          for (let lane = 0; lane < 5; lane += 1) {
            const offset = (lane - 2) * (rx * 0.38);
            const lx = p.x + offset * 0.92;
            const ly = p.y + offset * 0.28;
            const wave = wire || still ? 0 : Math.sin(pTime * 2.8 + lane * 0.85) * (isOn ? 2.8 : 1.1);
            const scale = lane === 2 ? 1.08 : 0.88;
            const personHot = isOn ? 0.72 + 0.28 * Math.sin(pTime * 2.8 + lane * 0.85) : mixAmt;
            const bCol = mixRgb(PAL.base, PAL.hot, Math.max(0.18, personHot));
            const legH = slabH * 1.15 * scale;
            const torsoH = slabH * 1.55 * scale;
            const headH = slabH * 0.7 * scale;
            const legRx = rx * 0.12 * scale;
            const torsoRx = rx * 0.2 * scale;
            const headRx = rx * 0.16 * scale;
            drawIsoSlab(lx - legRx * 1.1, ly - wave, legRx, legRx * 0.58, legH, bCol, wire ? aWire : 0.92, 0.22, wire);
            drawIsoSlab(lx + legRx * 1.1, ly - wave + 1, legRx, legRx * 0.58, legH, bCol, wire ? aWire : 0.92, 0.22, wire);
            drawIsoSlab(lx, ly - wave - legH - 2, torsoRx, torsoRx * 0.58, torsoH, bCol, wire ? aWire : 0.95, 0.26, wire);
            drawIsoSlab(
              lx,
              ly - wave - legH - torsoH - 5,
              headRx,
              headRx * 0.58,
              headH,
              mixRgb(bCol, PAL.chalk, 0.25),
              wire ? aWire : 0.96,
              0.3,
              wire,
            );
            if (!wire) {
              ctx.save();
              ctx.fillStyle = PAL.packet;
              ctx.globalAlpha = isOn ? 1 : 0.5;
              ctx.beginPath();
              ctx.arc(lx, ly - wave - legH - torsoH - 5 - headH, 1.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
          topY = p.y - (slabH * 3.5 + 28 + bob);
        } else if (st.id === 'validate') {
          // One clear person, flanked by twin audit blocks (diversity / stereotype)
          const wave = bob;
          const legH = slabH * 1.5;
          const torsoH = slabH * 2.2;
          const headH = slabH * 0.95;
          const legRx = rx * 0.14;
          const torsoRx = rx * 0.28;
          const headRx = rx * 0.2;
          const armRx = rx * 0.12;
          const armH = slabH * 1.35;
          drawIsoSlab(p.x - legRx * 1.25, p.y - wave, legRx, legRx * 0.58, legH, col, wire ? aWire : 0.94, 0.24, wire);
          drawIsoSlab(p.x + legRx * 1.25, p.y - wave + 2, legRx, legRx * 0.58, legH, col, wire ? aWire : 0.94, 0.24, wire);
          drawIsoSlab(
            p.x,
            p.y - wave - legH - 2,
            torsoRx,
            torsoRx * 0.58,
            torsoH,
            col,
            wire ? aWire : isOn ? 0.97 : 0.9,
            0.28,
            wire,
          );
          drawIsoSlab(
            p.x - torsoRx * 1.35,
            p.y - wave - legH - torsoH * 0.55,
            armRx,
            armRx * 0.58,
            armH,
            mixRgb(col, PAL.amber, 0.45),
            wire ? aWire : 0.94,
            0.26,
            wire,
          );
          drawIsoSlab(
            p.x + torsoRx * 1.4,
            p.y - wave - legH - torsoH * 0.45,
            armRx,
            armRx * 0.58,
            armH * 0.85,
            mixRgb(PAL.base, PAL.hot, Math.max(0.25, mixAmt)),
            wire ? aWire : 0.92,
            0.26,
            wire,
          );
          drawIsoSlab(
            p.x,
            p.y - wave - legH - torsoH - 5,
            headRx,
            headRx * 0.58,
            headH,
            mixRgb(col, PAL.chalk, 0.28),
            wire ? aWire : 0.97,
            0.32,
            wire,
          );
          topY = p.y - (legH + torsoH + headH + 22 + wave);
        } else {
          // Simulate — full isometric person as the shareable artifact
          const wave = bob;
          const legH = slabH * 1.7;
          const torsoH = slabH * 2.55;
          const headH = slabH * 1.1;
          const legRx = rx * 0.15;
          const torsoRx = rx * 0.32;
          const headRx = rx * 0.22;
          const armRx = rx * 0.13;
          const armH = slabH * 1.55;
          drawIsoSlab(p.x - legRx * 1.3, p.y - wave, legRx, legRx * 0.58, legH, col, wire ? aWire : 0.95, 0.26, wire);
          drawIsoSlab(p.x + legRx * 1.3, p.y - wave + 2, legRx, legRx * 0.58, legH, col, wire ? aWire : 0.95, 0.26, wire);
          drawIsoSlab(
            p.x,
            p.y - wave - legH - 2,
            torsoRx,
            torsoRx * 0.58,
            torsoH,
            col,
            wire ? aWire : isOn ? 0.98 : 0.9,
            0.3,
            wire,
          );
          drawIsoSlab(
            p.x - torsoRx * 1.45,
            p.y - wave - legH - torsoH * 0.5,
            armRx,
            armRx * 0.58,
            armH,
            col,
            wire ? aWire : 0.94,
            0.26,
            wire,
          );
          drawIsoSlab(
            p.x + torsoRx * 1.5,
            p.y - wave - legH - torsoH * 0.42,
            armRx,
            armRx * 0.58,
            armH,
            col,
            wire ? aWire : 0.94,
            0.26,
            wire,
          );
          drawIsoSlab(
            p.x,
            p.y - wave - legH - torsoH - 6,
            headRx,
            headRx * 0.58,
            headH,
            mixRgb(col, PAL.chalk, 0.32),
            wire ? aWire : 0.98,
            0.34,
            wire,
          );
          const beaconY = p.y - wave - legH - torsoH - headH - 16;
          if (!wire) {
            ctx.save();
            ctx.fillStyle = PAL.packet;
            ctx.beginPath();
            ctx.moveTo(p.x, beaconY - 8);
            ctx.lineTo(p.x + 7, beaconY);
            ctx.lineTo(p.x, beaconY + 8);
            ctx.lineTo(p.x - 7, beaconY);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else {
            ctx.save();
            ctx.strokeStyle = appearance === 'dark' ? 'rgba(200,195,185,0.4)' : 'rgba(20,32,26,0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, beaconY - 8);
            ctx.lineTo(p.x + 7, beaconY);
            ctx.lineTo(p.x, beaconY + 8);
            ctx.lineTo(p.x - 7, beaconY);
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }
          topY = beaconY - 10;
        }

        hits.push({ kind: 'trunk', idx: i, x: p.x, y: p.y - 28, r: rx * 1.55 });
        if (isOn) drawReticle(p.x, p.y - 24 - bob, rx * 2.7, rx * 2.85);

        ctx.textAlign = 'center';
        ctx.font = `600 ${isCompact ? 10 : 12}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.fillStyle = wire
          ? appearance === 'dark'
            ? 'rgba(200,195,185,0.48)'
            : 'rgba(90,107,97,0.55)'
          : isOn || isRelated || isHover
            ? PAL.label
            : PAL.sub;
        ctx.fillText(`${st.code} ${st.short}`, p.x, topY - 10);
        if (!isCompact) {
          ctx.font = '400 9.5px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = wire
            ? appearance === 'dark'
              ? 'rgba(200,195,185,0.32)'
              : 'rgba(90,107,97,0.42)'
            : PAL.sub;
          ctx.fillText(st.tag, p.x, p.y + ry + 18);
        }
        ctx.restore();
      });

      SPURS.forEach((sp, idx) => {
        if (sp.gy >= 0) drawSpurNode(sp, idx);
      });

      hitBoxesRef.current = hits;

      if (!still && !document.hidden && inViewRef.current) {
        rafRef.current = requestAnimationFrame(render);
      }
    };

    const kick = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(render);
    };

    const hitTest = (mx: number, my: number): Hit | null => {
      let hit: Hit | null = null;
      let best = Infinity;
      for (const hb of hitBoxesRef.current) {
        const d = Math.hypot(mx - hb.x, my - hb.y);
        if (d <= hb.r && d < best) {
          best = d;
          hit = hb;
        }
      }
      return hit;
    };

    const onMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const hit = hitTest(ev.clientX - rect.left, ev.clientY - rect.top);
      hoverRef.current = hit;
      canvas.style.cursor = hit ? 'pointer' : 'default';
    };
    const onLeave = () => {
      hoverRef.current = null;
      canvas.style.cursor = 'default';
    };
    const onClick = () => {
      const hit = hoverRef.current;
      if (!hit) return;
      if (hit.kind === 'trunk') setStage(hit.idx, { burst: true });
      else setSpur(SPURS[hit.idx]);
      kick();
    };

    resize();
    kick();

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries.some((e) => e.isIntersecting);
          if (inViewRef.current) kick();
        },
        { rootMargin: '120px 0px' },
      );
      io.observe(stageEl);
    }

    const onResize = () => {
      resize();
      kick();
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      io?.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
    // progress is read via progressRef inside applyCam — do not re-init the canvas on scroll
  }, [activeStage, onStageChange, setStage, setSpur, narrative, appearance]);

  return (
    <div ref={stageElRef} className={`pep-pipeline-stage ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        className="pep-hero-canvas"
        role="img"
        aria-label="PEP process: Evidence, Ground, Personas, Validate, Simulate"
      />
      {showCaption ? (
        <p className="pep-diagram-caption" aria-live="polite">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
