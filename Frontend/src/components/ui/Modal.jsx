import { useEffect, useId, useRef } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { DURATION, EASE_EDITORIAL } from './MotionPrimitives.jsx';

const MODAL_SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  size = 'md',
  closeLabel = 'Cerrar',
  disableClose = false,
  footer,
  children,
}) {
  const reduced = useReducedMotion();
  const titleId = useId();
  const dialogRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const disableCloseRef = useRef(disableClose);

  useEffect(() => {
    onCloseRef.current = onClose;
    disableCloseRef.current = disableClose;
  });

  useEffect(() => {
    if (!open) return undefined;

    lastFocusedRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = requestAnimationFrame(() => {
      const first = dialogRef.current?.querySelector(FOCUSABLE_SELECTOR);
      first?.focus?.();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !disableCloseRef.current) {
        onCloseRef.current?.();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      requestAnimationFrame(() => {
        lastFocusedRef.current?.focus?.();
      });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.08 : DURATION.fast, ease: EASE_EDITORIAL }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111513]/72 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          onClick={() => {
            if (!disableClose) onClose?.();
          }}
        >
          <m.div
            ref={dialogRef}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.96, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.97, y: reduced ? 0 : 4 }}
            transition={{ duration: reduced ? 0.08 : DURATION.fast, ease: EASE_EDITORIAL }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full overflow-y-auto rounded-[2px] border-2 border-[var(--retro-border-ink)] bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-[6px_6px_0_var(--retro-shadow-color)] ${MODAL_SIZES[size] || MODAL_SIZES.md}`}
          >
            {(title || description || onClose) && (
              <div className="flex items-start justify-between gap-4 border-b-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] px-6 py-4">
                <div className="flex min-w-0 items-start gap-2.5">
                  {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
                  <div className="min-w-0">
                    {title && (
                      <h3
                        id={titleId}
                        className="ts-heading-admin text-lg text-[var(--text-primary)]"
                      >
                        {title}
                      </h3>
                    )}
                    {description && (
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {description}
                      </p>
                    )}
                  </div>
                </div>

                {onClose && (
                  <button
                    type="button"
                    disabled={disableClose}
                    onClick={onClose}
                    aria-label={closeLabel}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--retro-border-ink)] hover:text-[var(--text-primary)] disabled:opacity-50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <div className="p-6">{children}</div>

            {footer && (
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4">
                {footer}
              </div>
            )}
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
