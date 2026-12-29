import { useEffect, useRef } from 'react';
import { SERPENT_PATH, SHIELD_PATH } from '../Logo.jsx';

const LEFT_MARKS = ['00', '10', '20', '30', '40', '50', '60'];
const RIGHT_MARKS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'];

function pad4(value) {
  return String(Math.max(0, Math.round(value))).padStart(4, '0');
}

function pad3(deg) {
  const normalized = ((Math.round(deg) % 360) + 360) % 360;
  return String(normalized).padStart(3, '0');
}

export function RetroBackground() {
  const cursorLayerRef = useRef(null);
  const coordsRef = useRef(null);

  useEffect(() => {
    const canTrack =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canTrack) return undefined;

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const flush = () => {
      rafId = 0;
      const layer = cursorLayerRef.current;
      if (layer) {
        layer.style.setProperty('--mx', `${lastX}px`);
        layer.style.setProperty('--my', `${lastY}px`);
        layer.style.opacity = '1';
      }
      if (coordsRef.current) {
        coordsRef.current.textContent = `X:${pad4(lastX)} Y:${pad4(lastY)}`;
      }
    };

    const onPointerMove = (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onPointerLeave = () => {
      if (cursorLayerRef.current) {
        cursorLayerRef.current.style.opacity = '0';
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Grilla CAD base visible en todo el sitio público */}
      <div className="retro-cad-grid-base absolute inset-0" />

      {/* Foco reactivo al cursor (0 re-renders por pointermove) */}
      <div
        ref={cursorLayerRef}
        style={{ opacity: 0, transition: 'opacity 220ms ease' }}
        className="retro-cad-cursor-layer absolute inset-0"
      >
        <div className="retro-cad-spotlight absolute inset-0" />
        <div className="retro-cad-grid-highlight absolute inset-0" />
      </div>

      {/* Reglas técnicas laterales en pantallas anchas */}
      <div className="fixed top-24 bottom-12 left-3 hidden flex-col justify-between font-mono text-[10px] tracking-[0.05em] text-[var(--text-muted)]/60 min-[1320px]:flex">
        {LEFT_MARKS.map((mark) => (
          <span key={mark} className="inline-flex items-center gap-1.5">
            <i className="inline-block h-[1.5px] w-2.5 bg-current" />
            <span>{mark}</span>
          </span>
        ))}
      </div>

      <div className="fixed top-24 right-3 bottom-12 hidden flex-col justify-between font-mono text-[10px] tracking-[0.05em] text-[var(--text-muted)]/55 min-[1320px]:flex">
        {RIGHT_MARKS.map((mark) => (
          <span key={mark} className="inline-flex items-center gap-1.5">
            <span>{mark}</span>
            <i className="inline-block h-[1.5px] w-2.5 bg-current" />
          </span>
        ))}
      </div>

      {/* Coordenadas discretas del puntero en esquina inferior izquierda */}
      <div className="retro-cad-cursor-layer fixed bottom-4 left-4 hidden rounded-[2px] border border-[var(--border-strong)] bg-[var(--surface)]/92 px-2 py-0.5 font-mono text-[10px] tracking-[0.04em] text-[var(--text-muted)] tabular-nums min-[1320px]:flex">
        <span ref={coordsRef}>X:0000 Y:0000</span>
      </div>
    </div>
  );
}

// === Geometría y ciclo continuo del Emblema DSS 3D (spline cerrado uniforme) ===
const SEGMENTS = 28;
const SHIELD_FRONT_Z = 0.14;
const SHIELD_BACK_Z = -0.14;
const INITIAL_START_D = 0.08;
const INITIAL_LOAD_DURATION = 5.4;
const REPLAY_LOOP_SPEED = 0.175;
const WAVE_AMPLITUDE_LAT = 0.068;
const WAVE_AMPLITUDE_Y = 0.036;

const SHIELD_CORNERS = [
  [-0.79, -0.96],
  [0.79, -0.96],
  [0.79, -0.29],
  [-0.79, -0.29],
  [0, 1.0],
];

// Espina central en S tomada de SERPENT_PATH, ordenada de cola -> cabeza (ascendente)
// Normalizada con (coord - 60) / 48
const RAW_SPINE_ASC = [
  [55.2, 93.2],
  [47.8, 86.2],
  [43.2, 79.0],
  [43.4, 72.5],
  [48.5, 66.2],
  [57.5, 60.5],
  [67.5, 55.2],
  [77.0, 49.4],
  [83.2, 43.2],
  [83.6, 36.5],
  [78.5, 30.8],
  [71.5, 31.2],
  [65.5, 36.2],
].map(([x, y]) => [(x - 60) / 48, (y - 60) / 48]);

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function wrap01(v) {
  const m = v % 1;
  return m < 0 ? m + 1 : m;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

function catmullRom3(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const out = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    out[k] =
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  }
  return out;
}

/**
 * Construye un spline Catmull-Rom 3D cerrado parametrizado por longitud de arco uniforme.
 * Permite muestrear puntos equiespaciados en d ∈ [0, 1) sin saltos ni frenazos.
 */
function buildArcLengthSpline(controlPoints, logoStartIdx, logoEndIdx, samples = 360) {
  const n = controlPoints.length;
  const subPerSeg = 20;
  const dense = [];
  const cumLen = [0];
  let total = 0;
  let logoStartRawLen = 0;
  let logoEndRawLen = 0;

  for (let i = 0; i < n; i++) {
    const p0 = controlPoints[(i - 1 + n) % n];
    const p1 = controlPoints[i];
    const p2 = controlPoints[(i + 1) % n];
    const p3 = controlPoints[(i + 2) % n];

    if (i === logoStartIdx) logoStartRawLen = total;
    if (i === logoEndIdx) logoEndRawLen = total;

    for (let s = 0; s < subPerSeg; s++) {
      const pt = catmullRom3(p0, p1, p2, p3, s / subPerSeg);
      if (dense.length > 0) {
        const prev = dense[dense.length - 1];
        total += Math.hypot(pt[0] - prev[0], pt[1] - prev[1], pt[2] - prev[2]);
        cumLen.push(total);
      }
      dense.push(pt);
    }
  }

  // Cerrar el tramo final de vuelta al punto 0
  const last = dense[dense.length - 1];
  const first = dense[0];
  total += Math.hypot(first[0] - last[0], first[1] - last[1], first[2] - last[2]);
  dense.push(first);
  cumLen.push(total);

  const table = [];
  let cursor = 0;
  for (let i = 0; i < samples; i++) {
    const targetLen = (i / samples) * total;
    while (cursor < cumLen.length - 2 && cumLen[cursor + 1] < targetLen) {
      cursor++;
    }
    const segLen = cumLen[cursor + 1] - cumLen[cursor] || 1;
    const t = (targetLen - cumLen[cursor]) / segLen;
    const a = dense[cursor];
    const b = dense[cursor + 1];
    table.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]);
  }

  const logoStartD = logoStartRawLen / total;
  const logoEndD = logoEndRawLen / total;

  const sample = (d) => {
    const wrapped = wrap01(d);
    const f = wrapped * samples;
    const i0 = Math.floor(f) % samples;
    const i1 = (i0 + 1) % samples;
    const frac = f - Math.floor(f);
    const a = table[i0];
    const b = table[i1];
    return [lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), lerp(a[2], b[2], frac)];
  };

  return {
    sample,
    logoStartD,
    logoEndD,
    snakeArcLen: logoEndD - logoStartD,
  };
}

function buildSerpentTrack(targetZ, mirrorX = false) {
  const sx = mirrorX ? -1 : 1;
  // Tramo 1: enroscado exterior alrededor del escudo, emergiendo por debajo de la punta
  const coil = [
    [0.25 * sx, -0.78, -0.52],
    [0.98 * sx, -0.40, -0.24],
    [1.05 * sx, 0.0, 0.38],
    [0.18 * sx, 0.24, 0.54],
    [-0.98 * sx, 0.48, 0.30],
    [-1.0 * sx, 0.76, -0.28],
    [-0.36 * sx, 1.08, -0.32],
    [0.08 * sx, 1.13, targetZ + 0.04],
    [-0.08 * sx, 0.92, targetZ],
  ];

  // Tramo 2: curva S ascendente exacta de SERPENT_PATH (cola abajo -> cabeza arriba)
  const logoStartIdx = coil.length;
  const logoAsc = RAW_SPINE_ASC.map(([x, y]) => [x * sx, y, targetZ]);
  const logoEndIdx = logoStartIdx + logoAsc.length - 1;

  // Tramo 3: salida fluida hacia arriba en replay, suavizando la tangente de la cabeza
  const topExit = [
    [0.04 * sx, -0.52, targetZ + 0.08],
    [0.02 * sx, -0.82, Math.max(0.46, targetZ + 0.22)],
    [0.36 * sx, -1.12, 0.08],
    [0.32 * sx, -1.04, -0.44],
  ];

  return buildArcLengthSpline([...coil, ...logoAsc, ...topExit], logoStartIdx, logoEndIdx, 400);
}

const TRACK_MAIN = buildSerpentTrack(0.24, false);
const TRACK_MIRROR = buildSerpentTrack(0.18, true);

function sampleSvgPath(d, count) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
  document.body.appendChild(svg);
  const total = path.getTotalLength();
  const pts = [];
  for (let i = 0; i < count; i++) {
    const pt = path.getPointAtLength((i / count) * total);
    pts.push([(pt.x - 60) / 48, (pt.y - 60) / 48]);
  }
  svg.remove();
  return pts;
}

function rotatePoint([x, y, z], ax, ay) {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  return [x1, y * cosX - z1 * sinX, y * sinX + z1 * cosX];
}

function readThemePalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    accent: styles.getPropertyValue('--accent').trim() || '#1D5C46',
    ink: styles.getPropertyValue('--text-primary').trim() || '#141816',
    ochre: styles.getPropertyValue('--ochre').trim() || '#7C5318',
    borderStrong: styles.getPropertyValue('--border-strong').trim() || '#9FAE9F',
    surface: styles.getPropertyValue('--surface').trim() || '#F7FAF7',
    isDark: document.documentElement.getAttribute('data-theme') === 'dark',
  };
}

function drawPolygon(ctx, pts, close = true) {
  if (!pts.length) return;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
    else ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (close) ctx.closePath();
}

function serpentHalfWidth(u) {
  if (u <= 0.1) {
    return 0.056 + (u / 0.1) * 0.052;
  }
  if (u <= 0.18) {
    const t = (u - 0.1) / 0.08;
    return 0.108 - t * 0.022;
  }
  const t = (u - 0.18) / 0.82;
  return Math.max(0.011, 0.088 * Math.pow(1 - t, 0.78) + 0.01 * Math.sin(t * Math.PI));
}

export function RetroWireframe3D({ className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const angleRef = useRef(null);
  const phaseRef = useRef(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const triggersRef = useRef({ replayFromHover: null, replayFromClick: null });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let palette = readThemePalette();

    const shield2d = sampleSvgPath(SHIELD_PATH, 44);
    const serpMain2d = sampleSvgPath(SERPENT_PATH, 56);
    const serpMirror2d = serpMain2d.map(([x, y]) => [-x, y]);

    let width = 0;
    let height = 0;
    const fov = 4.6;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Máquina de estados continua:
    // - 'initial': avanza lentamente desde INITIAL_START_D hasta logoEndD (~5.4s) y queda FORMED
    // - 'formed': reposa indefinidamente con leve respiración 3D e inclinación al puntero
    // - 'replay': avanza hacia adelante saliendo por arriba (logoEndD -> 1.00 -> 0.00 -> logoEndD)
    let mode = reducedMotion ? 'formed' : 'initial';
    let initialElapsed = 0;
    let replayProgress = 0; // 0 .. 1 desde logoEndD dando la vuelta completa
    let headD = reducedMotion ? TRACK_MAIN.logoEndD : INITIAL_START_D;
    let timeSec = 0;
    let lastNow = 0;
    let tiltX = 0;
    let tiltY = 0;
    let rafId = 0;
    let inViewport = true;

    const startReplay = () => {
      if (reducedMotion || mode !== 'formed') return;
      mode = 'replay';
      replayProgress = 0;
      headD = TRACK_MAIN.logoEndD;
    };

    triggersRef.current = {
      replayFromHover: () => startReplay(),
      replayFromClick: () => startReplay(),
    };

    const project = ([x, y, z], ax, ay, radius, oy = 0) => {
      const [rx, ry, rz] = rotatePoint([x, y, z], ax, ay);
      const scale = fov / (fov + rz);
      return {
        x: width / 2 + rx * radius * scale,
        y: height / 2 + oy + ry * radius * scale,
        z: rz,
        localZ: z,
        s: scale,
      };
    };

    const sampleSplineSerpent = (track, serpentHeadD, phaseOffset, waveAmp) => {
      const pts = [];
      const eps = 0.004;

      for (let i = 0; i < SEGMENTS; i++) {
        const u = i / (SEGMENTS - 1);
        const d = serpentHeadD - u * track.snakeArcLen;
        const base = track.sample(d);

        if (waveAmp > 0.002) {
          const pAhead = track.sample(d + eps);
          const pBehind = track.sample(d - eps);
          const tx = pAhead[0] - pBehind[0];
          const tz = pAhead[2] - pBehind[2];
          const tLenXZ = Math.hypot(tx, tz) || 1;
          // Normal lateral en el plano XZ para ondulación orgánica de serpiente viva
          const nx = -tz / tLenXZ;
          const nz = tx / tLenXZ;

          const env = 0.22 + 0.78 * Math.sin(u * Math.PI);
          const wave = Math.sin(timeSec * 6.4 - u * 8.6 + phaseOffset);
          const waveY = Math.cos(timeSec * 5.0 - u * 7.2 + phaseOffset);
          const latOffset = wave * WAVE_AMPLITUDE_LAT * env * waveAmp;
          const yOffset = waveY * WAVE_AMPLITUDE_Y * env * waveAmp;

          // Evita que la onda lateral hunda un punto que ya va al frente hacia adentro del escudo
          let z = base[2] + nz * latOffset;
          if (base[2] >= SHIELD_FRONT_Z + 0.02) {
            z = Math.max(SHIELD_FRONT_Z + 0.02, z);
          }

          pts.push([base[0] + nx * latOffset, base[1] + yOffset, z, u]);
        } else {
          pts.push([base[0], base[1], base[2], u]);
        }
      }

      return pts;
    };

    const drawSerpentLayer = (projected, bodyAlpha, fillColor, highlightColor, showTongue, pass) => {
      const isFrontPass = pass === 'front';
      const radiusPx = Math.min(width, height) * 0.29;
      const n = projected.length;

      // Normales suaves por vértice para un cuerpo orgánico continuo sin quiebres
      const normals = [];
      for (let i = 0; i < n; i++) {
        const prev = projected[Math.max(0, i - 1)];
        const next = projected[Math.min(n - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        normals.push([-dy / len, dx / len]);
      }

      // Separación usando localZ respecto al plano frontal del escudo (SHIELD_FRONT_Z)
      const runs = [];
      let currentRun = [];
      for (let i = 0; i < n; i++) {
        const inPass = isFrontPass
          ? projected[i].localZ >= SHIELD_FRONT_Z - 0.01
          : projected[i].localZ < SHIELD_FRONT_Z - 0.01;
        if (inPass) {
          currentRun.push(i);
        } else if (currentRun.length > 0) {
          runs.push(currentRun);
          currentRun = [];
        }
      }
      if (currentRun.length > 0) runs.push(currentRun);

      const depthFade = isFrontPass ? bodyAlpha : bodyAlpha * 0.78;

      for (const run of runs) {
        if (run.length < 2) continue;

        const firstIdx = run[0];
        const lastIdx = run[run.length - 1];
        const indices = [...run];
        if (firstIdx > 0) indices.unshift(firstIdx - 1);
        if (lastIdx < n - 1) indices.push(lastIdx + 1);

        const leftPts = [];
        const rightPts = [];
        for (const i of indices) {
          const p = projected[i];
          const [nx, ny] = normals[i];
          const w = serpentHalfWidth(p.u) * radiusPx * p.s;
          leftPts.push({ x: p.x + nx * w, y: p.y + ny * w });
          rightPts.push({ x: p.x - nx * w, y: p.y - ny * w });
        }

        ctx.save();
        ctx.fillStyle = fillColor;
        ctx.globalAlpha = depthFade;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        if (indices[0] === 0) {
          const h = projected[0];
          const hNext = projected[1];
          const hx = h.x - hNext.x;
          const hy = h.y - hNext.y;
          const hLen = Math.hypot(hx, hy) || 1;
          ctx.moveTo(h.x + (hx / hLen) * 4.5, h.y + (hy / hLen) * 4.5);
        } else {
          ctx.moveTo(leftPts[0].x, leftPts[0].y);
        }
        for (let k = 0; k < leftPts.length; k++) {
          ctx.lineTo(leftPts[k].x, leftPts[k].y);
        }
        for (let k = rightPts.length - 1; k >= 0; k--) {
          ctx.lineTo(rightPts[k].x, rightPts[k].y);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = highlightColor;
        ctx.globalAlpha = depthFade * (isFrontPass ? 0.42 : 0.28);
        ctx.lineWidth = 1;
        ctx.stroke();

        if (isFrontPass) {
          ctx.strokeStyle = highlightColor;
          ctx.globalAlpha = depthFade * 0.34;
          ctx.lineWidth = 1.05;
          ctx.lineCap = 'round';
          ctx.beginPath();
          let started = false;
          for (const i of run) {
            if (projected[i].u < 0.08 || projected[i].u > 0.85) continue;
            if (!started) {
              ctx.moveTo(projected[i].x, projected[i].y);
              started = true;
            } else {
              ctx.lineTo(projected[i].x, projected[i].y);
            }
          }
          if (started) ctx.stroke();
        }
        ctx.restore();
      }

      const head = projected[0];
      const neck = projected[1];
      const headInFront = head.localZ >= SHIELD_FRONT_Z - 0.01;
      if (isFrontPass === headInFront && bodyAlpha > 0.05) {
        const dx = head.x - neck.x;
        const dy = head.y - neck.y;
        const len = Math.hypot(dx, dy) || 1;
        const fx = dx / len;
        const fy = dy / len;
        const nx = -fy;
        const ny = fx;
        const alpha = headInFront ? bodyAlpha : bodyAlpha * 0.78;

        if (headInFront && showTongue) {
          const tipLen = 10 + Math.sin(timeSec * 18) * 2.5;
          const base = { x: head.x + fx * 4.5, y: head.y + fy * 4.5 };
          const mid = { x: base.x + fx * tipLen * 0.6, y: base.y + fy * tipLen * 0.6 };
          const tipL = { x: base.x + fx * tipLen + nx * 2.8, y: base.y + fy * tipLen + ny * 2.8 };
          const tipR = { x: base.x + fx * tipLen - nx * 2.8, y: base.y + fy * tipLen - ny * 2.8 };
          ctx.save();
          ctx.strokeStyle = palette.ochre;
          ctx.globalAlpha = alpha * 0.92;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(base.x, base.y);
          ctx.lineTo(mid.x, mid.y);
          ctx.lineTo(tipL.x, tipL.y);
          ctx.moveTo(mid.x, mid.y);
          ctx.lineTo(tipR.x, tipR.y);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = palette.ochre;
        ctx.globalAlpha = alpha * 0.98;
        ctx.fillRect(head.x + nx * 1.6 - 1.5, head.y + ny * 1.6 - 1.5, 3, 3);
        ctx.restore();
      }
    };

    const drawFrame = () => {
      const { logoStartD, logoEndD, snakeArcLen } = TRACK_MAIN;
      const wrappedHeadD = wrap01(headD);

      let phaseLabel = 'PHASE // FORMED';
      let morph = 1;
      let exactBlend = 1;
      let waveAmp = 0;

      if (mode === 'formed') {
        phaseLabel = 'PHASE // FORMED';
        morph = 1;
        exactBlend = 1;
        waveAmp = 0;
      } else if (mode === 'initial') {
        const distToLogo = logoEndD - headD;
        if (headD < logoStartD) {
          phaseLabel = 'PHASE // COIL';
          morph = clamp01((headD - INITIAL_START_D) / (logoStartD - INITIAL_START_D || 1)) * 0.35;
          exactBlend = 0;
          waveAmp = 1 - smoothstep(logoStartD - 0.06, logoEndD - 0.02, headD);
        } else {
          const formP = clamp01((headD - logoStartD) / (snakeArcLen || 1));
          phaseLabel = 'PHASE // FORMING';
          morph = 0.35 + formP * 0.65;
          exactBlend = smoothstep(0.84, 1.0, formP);
          waveAmp = 1 - smoothstep(logoStartD - 0.06, logoEndD - 0.02, headD);
        }
        if (distToLogo <= 0.0005) {
          exactBlend = 1;
          waveAmp = 0;
        }
      } else {
        // mode === 'replay' (recorrido continuo hacia adelante desde logoEndD -> 1.00 -> 0.00 -> logoEndD)
        const wakeBlend = smoothstep(0.0, 0.07, replayProgress);
        if (wrappedHeadD >= logoEndD || wrappedHeadD < 0.07) {
          phaseLabel = 'PHASE // UNCOIL';
          morph = 1 - wakeBlend * 0.65;
          exactBlend = 1 - smoothstep(0.0, 0.045, replayProgress);
          waveAmp = wakeBlend;
        } else if (wrappedHeadD < logoStartD) {
          phaseLabel = 'PHASE // COIL';
          morph = 0.35 * (1 - Math.abs(wrappedHeadD - logoStartD * 0.5) / (logoStartD * 0.5));
          exactBlend = 0;
          waveAmp = 1 - smoothstep(logoStartD - 0.06, logoEndD - 0.02, wrappedHeadD);
        } else {
          const formP = clamp01((wrappedHeadD - logoStartD) / (snakeArcLen || 1));
          phaseLabel = 'PHASE // FORMING';
          morph = 0.35 + formP * 0.65;
          exactBlend = smoothstep(0.84, 1.0, formP);
          waveAmp = 1 - smoothstep(logoStartD - 0.06, logoEndD - 0.02, wrappedHeadD);
        }
      }

      const radius = Math.min(width, height) * 0.29;
      const swayY = reducedMotion
        ? -0.24
        : -0.24 + Math.sin(timeSec * 0.65) * 0.12 * (0.45 + 0.55 * morph);
      const swayX = reducedMotion ? 0.15 : 0.15 + Math.cos(timeSec * 0.52) * 0.04;
      const ax = swayX + tiltY;
      const ay = swayY + tiltX;

      ctx.clearRect(0, 0, width, height);

      // Ejes guía centrales muy sutiles
      ctx.save();
      ctx.strokeStyle = palette.borderStrong;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(width * 0.08, height / 2);
      ctx.lineTo(width * 0.92, height / 2);
      ctx.moveTo(width / 2, height * 0.14);
      ctx.lineTo(width / 2, height * 0.86);
      ctx.stroke();
      ctx.restore();

      // Arcos orbitales punteados (más claros en COIL/UNCOIL, muy tenues en FORMED)
      const orbitAlpha = 0.55 - easeInOutSine(morph) * 0.34;
      const orbitScale = 1.24 - easeInOutSine(morph) * 0.09;
      ctx.save();
      const ring1 = Array.from({ length: 48 }, (_, i) => {
        const t = (i / 48) * Math.PI * 2;
        return project(
          [Math.cos(t) * orbitScale, Math.sin(t) * 0.24, Math.sin(t) * orbitScale * 0.96],
          ax,
          ay,
          radius,
          2
        );
      });
      ctx.strokeStyle = palette.ochre;
      ctx.globalAlpha = orbitAlpha;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 5]);
      drawPolygon(ctx, ring1, true);
      ctx.stroke();

      if (morph < 0.92) {
        const ring2 = Array.from({ length: 48 }, (_, i) => {
          const t = (i / 48) * Math.PI * 2;
          return project(
            [Math.cos(t) * orbitScale * 0.96, -Math.sin(t) * 0.26, Math.sin(t) * orbitScale],
            ax,
            ay,
            radius,
            2
          );
        });
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = orbitAlpha * 0.6 * (1 - morph * 0.6);
        ctx.setLineDash([3, 6]);
        drawPolygon(ctx, ring2, true);
        ctx.stroke();
      }
      ctx.restore();

      // Solo calcular serpientes vivas cuando NO está completamente formado
      const snakeAlpha = mode === 'formed' ? 0 : 1 - exactBlend * 0.92;
      const tongueOn =
        (phaseLabel === 'PHASE // COIL' || phaseLabel === 'PHASE // UNCOIL') &&
        Math.sin(timeSec * 3.1) > 0.68;

      let greenProj = null;
      let inkProj = null;
      if (snakeAlpha > 0.02) {
        const mirrorHeadD = TRACK_MIRROR.logoEndD - (TRACK_MAIN.logoEndD - headD);
        const greenPts = sampleSplineSerpent(TRACK_MAIN, headD, 0.35, waveAmp);
        const inkPts = sampleSplineSerpent(TRACK_MIRROR, mirrorHeadD, Math.PI + 0.35, waveAmp);
        greenProj = greenPts.map(([x, y, z, u]) => ({ ...project([x, y, z], ax, ay, radius), u }));
        inkProj = inkPts.map(([x, y, z, u]) => ({ ...project([x, y, z], ax, ay, radius), u }));
      }

      // 1. Tramos de serpientes que realmente están DETRÁS del escudo (localZ < SHIELD_FRONT_Z)
      if (snakeAlpha > 0.02 && greenProj && inkProj) {
        drawSerpentLayer(inkProj, snakeAlpha * 0.94, palette.ink, palette.surface, tongueOn, 'back');
        drawSerpentLayer(greenProj, snakeAlpha, palette.accent, palette.surface, tongueOn, 'back');
      }

      // 2. Escudo DSS extruido 3D (con fondo opaco para oclusión real)
      const frontShield = shield2d.map(([x, y]) => project([x, y, SHIELD_FRONT_Z], ax, ay, radius));
      const backShield = shield2d.map(([x, y]) => project([x, y, SHIELD_BACK_Z], ax, ay, radius));

      if (morph > 0.45) {
        const pad = 1.11 + (1 - morph) * 0.09;
        const halo = shield2d.map(([x, y]) => project([x * pad, y * pad, 0.08], ax, ay, radius));
        ctx.save();
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.28 * clamp01((morph - 0.45) / 0.55);
        ctx.lineWidth = 1;
        ctx.setLineDash(morph > 0.96 ? [] : [3, 4]);
        drawPolygon(ctx, halo, true);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = palette.borderStrong;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([3, 3]);
      drawPolygon(ctx, backShield, true);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1;
      for (let i = 0; i < shield2d.length; i += 3) {
        ctx.beginPath();
        ctx.moveTo(frontShield[i].x, frontShield[i].y);
        ctx.lineTo(backShield[i].x, backShield[i].y);
        ctx.stroke();
      }
      ctx.restore();

      // Cara frontal con relleno sólido (impide ver fantasmas de las serpientes traseras traspasando)
      ctx.save();
      drawPolygon(ctx, frontShield, true);
      ctx.fillStyle = palette.surface;
      ctx.globalAlpha = 0.98;
      ctx.fill();
      ctx.fillStyle = palette.accent;
      ctx.globalAlpha = palette.isDark ? 0.12 : 0.08;
      ctx.fill();
      ctx.globalAlpha = 0.96;
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 2.1;
      ctx.stroke();
      ctx.restore();

      // 5 vértices de registro en Ocre sobre el escudo
      const cornerSize = morph > 0.95 ? 5.6 + Math.sin(timeSec * 3.5) * 0.6 : 4.8;
      ctx.save();
      ctx.fillStyle = palette.ochre;
      ctx.globalAlpha = morph > 0.9 ? 1 : 0.75;
      for (const [cx, cy] of SHIELD_CORNERS) {
        const vp = project([cx, cy, SHIELD_FRONT_Z], ax, ay, radius);
        ctx.fillRect(vp.x - cornerSize / 2, vp.y - cornerSize / 2, cornerSize, cornerSize);
      }
      ctx.restore();

      // 3. Tramos de serpientes que cruzan POR DELANTE del escudo (localZ >= SHIELD_FRONT_Z)
      if (snakeAlpha > 0.02 && greenProj && inkProj) {
        drawSerpentLayer(inkProj, snakeAlpha * 0.96, palette.ink, palette.surface, tongueOn, 'front');
        drawSerpentLayer(greenProj, snakeAlpha, palette.accent, palette.surface, tongueOn, 'front');
      }

      // 4. Polígono exacto del emblema DSS siempre nítido en el frente cuando está formado
      if (exactBlend > 0.02) {
        const mirrorPts = serpMirror2d.map(([x, y]) => project([x, y, 0.18], ax, ay, radius));
        const mainPts = serpMain2d.map(([x, y]) => project([x, y, 0.24], ax, ay, radius));

        ctx.save();
        drawPolygon(ctx, mirrorPts, true);
        ctx.fillStyle = palette.ink;
        ctx.globalAlpha = exactBlend * 0.96;
        ctx.fill();
        ctx.strokeStyle = palette.surface;
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = exactBlend * 0.72;
        ctx.stroke();

        drawPolygon(ctx, mainPts, true);
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = exactBlend;
        ctx.fill();
        ctx.strokeStyle = palette.surface;
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = exactBlend * 0.78;
        ctx.stroke();
        ctx.restore();
      }

      if (phaseRef.current) {
        phaseRef.current.textContent = phaseLabel;
      }
      if (angleRef.current) {
        angleRef.current.textContent = `RX:${pad3((ax * 180) / Math.PI)}° RY:${pad3((ay * 180) / Math.PI)}°`;
      }
    };

    const tick = (now) => {
      rafId = 0;
      if (!inViewport || document.hidden || reducedMotion) return;

      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      timeSec += dt;

      if (mode === 'initial') {
        initialElapsed += dt;
        const p = clamp01(initialElapsed / INITIAL_LOAD_DURATION);
        // Curva C∞ continua: enroscado sereno y ascenso lento desde abajo hasta el emblema
        headD = lerp(INITIAL_START_D, TRACK_MAIN.logoEndD, easeInOutSine(p));
        if (p >= 1) {
          mode = 'formed';
          headD = TRACK_MAIN.logoEndD;
        }
      } else if (mode === 'replay') {
        replayProgress += dt * REPLAY_LOOP_SPEED;
        if (replayProgress >= 1) {
          mode = 'formed';
          replayProgress = 0;
          headD = TRACK_MAIN.logoEndD;
        } else {
          // Curva C∞ continua: arranca suave, fluye constante y se asienta lento en el emblema
          headD = wrap01(TRACK_MAIN.logoEndD + easeInOutSine(replayProgress));
        }
      }

      const target = pointerTargetRef.current;
      tiltX += (target.x - tiltX) * 0.08;
      tiltY += (target.y - tiltY) * 0.08;

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || rafId || !inViewport || document.hidden) return;
      lastNow = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onResize = () => {
      resize();
      drawFrame();
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
      drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              inViewport = entry.isIntersecting;
              if (inViewport) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;

    io?.observe(container);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    drawFrame();
    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handlePointerEnter = () => {
    triggersRef.current.replayFromHover?.();
  };

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.72;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 0.55;
    pointerTargetRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current = { x: 0, y: 0 };
  };

  const handleClick = () => {
    triggersRef.current.replayFromClick?.();
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      aria-hidden="true"
      className={`relative cursor-pointer overflow-hidden rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)]/85 shadow-[4px_4px_0_var(--retro-shadow-color)] select-none ${className}`.trim()}
    >
      {/* Escuadras técnicas en esquinas */}
      <span className="pointer-events-none absolute top-2 left-2 z-10 h-2.5 w-2.5 border-t-2 border-l-2 border-[var(--accent)]" />
      <span className="pointer-events-none absolute top-2 right-2 z-10 h-2.5 w-2.5 border-t-2 border-r-2 border-[var(--accent)]" />
      <span className="pointer-events-none absolute bottom-2 left-2 z-10 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)]" />
      <span className="pointer-events-none absolute right-2 bottom-2 z-10 h-2.5 w-2.5 border-r-2 border-b-2 border-[var(--accent)]" />

      {/* Encabezado mono del visor 3D */}
      <div className="pointer-events-none absolute top-2.5 right-3.5 left-3.5 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.04em] text-[var(--accent-text)]">
        <span className="font-semibold">MESH // DSS_3D</span>
        <span className="retro-led" />
      </div>

      {/* Canvas 3D HiDPI */}
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Telemetría de fase y ángulo viva */}
      <div className="pointer-events-none absolute right-3.5 bottom-2.5 left-3.5 z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.03em] text-[var(--text-muted)] tabular-nums">
        <span ref={phaseRef}>PHASE // COIL</span>
        <span ref={angleRef}>RX:009° RY:346°</span>
      </div>
    </div>
  );
}
