import { useEffect, useRef } from 'react';

const LEFT_MARKS = ['00', '10', '20', '30', '40', '50', '60'];
const RIGHT_MARKS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'];

function pad4(value) {
  return String(Math.max(0, Math.round(value))).padStart(4, '0');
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
