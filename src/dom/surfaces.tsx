/**
 * Host-style surfaces the renderer's components call into.
 *
 * The reference renderer was written against a plugin SDK that supplied a
 * modal, a link wrapper, a Markdown view, and a toast sink. The Harness page
 * has no equivalent exports, so this module provides the same names with the
 * behaviour each caller relies on, drawn with host tokens and host patterns
 * (a dialog keeps focus and closes on Escape; a link opens outside the page).
 */
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { HAIRLINE } from '../theme';
import { Icon } from './icon';

/** The modal surface, plus its content area. */
interface ModalRootProps {
  readonly title?: string;
  readonly icon?: ReactNode;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly children?: ReactNode;
}

/**
 * A host-style dialog.
 *
 * Callers pass `open` and `onOpenChange` and place their body in
 * `Modal.Content`; the close button, Escape key, and backdrop click all report
 * through `onOpenChange`.
 */
export function Modal({ title, icon, open = false, onOpenChange, children }: ModalRootProps): ReactNode {
  const headingId = useId();
  const surface = useRef<HTMLDivElement | null>(null);
  const restoreFocus = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreFocus.current = document.activeElement;
    surface.current?.focus();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onOpenChange?.(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const previous = restoreFocus.current;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <div
      role="presentation"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange?.(false);
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--dsw-alias-bg-mask-1)',
      }}
    >
      <div
        ref={surface}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title === undefined ? undefined : headingId}
        tabIndex={-1}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          width: 'min(680px, 100%)',
          maxHeight: 'min(80vh, 720px)',
          padding: 16,
          borderRadius: 12,
          border: `${String(HAIRLINE)}px solid var(--dsw-alias-border-l2)`,
          background: 'var(--dsw-alias-bg-layer-1)',
          boxShadow: '0 16px 48px rgba(0,0,0,0.28)',
          outline: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          {icon}
          <span
            id={headingId}
            style={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: 'var(--dsw-alias-label-primary)',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {title}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange?.(false)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 26,
              height: 26,
              padding: 0,
              border: 'none',
              borderRadius: 6,
              background: 'transparent',
              color: 'var(--dsw-alias-label-secondary)',
              cursor: 'pointer',
            }}
          >
            <Icon name="X" size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The scrollable body of a `Modal`. */
Modal.Content = function ModalContent({ children }: { children?: ReactNode }): ReactNode {
  return (
    <div style={{ minHeight: 0, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {children}
    </div>
  );
};

/** A link that opens outside the page. */
export function ExternalLink({
  href,
  children,
  style,
}: {
  href: string;
  children?: ReactNode;
  style?: React.CSSProperties;
}): ReactNode {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: 'inherit', textDecoration: 'none', minWidth: 0, ...style }}
    >
      {children}
    </a>
  );
}

/** Toast notices raised by renderer actions. */
export interface ToastApi {
  show(message: string, options?: { variant?: 'success' | 'error' | 'info' }): void;
  error(message: string): void;
}

const ToastContext = React.createContext<ToastApi | null>(null);

/** One toast notice on screen. */
interface Notice {
  readonly id: number;
  readonly message: string;
  readonly variant: 'success' | 'error' | 'info';
}

/**
 * Draw toast notices for the subtree.
 *
 * Notices stack at the bottom of the page and clear themselves, which is what
 * the renderer's copy and error paths expect; nothing else in the page reads
 * them.
 */
export function ToastProvider({ children }: { children?: ReactNode }): ReactNode {
  const [notices, setNotices] = useState<readonly Notice[]>([]);
  const nextId = useRef(0);

  const push = useCallback((message: string, variant: Notice['variant']) => {
    const id = ++nextId.current;
    setNotices((current) => [...current, { id, message, variant }]);
    window.setTimeout(() => {
      setNotices((current) => current.filter((notice) => notice.id !== id));
    }, 3200);
  }, []);

  const api = React.useMemo<ToastApi>(() => ({
    show(message, options) { push(message, options?.variant ?? 'info'); },
    error(message) { push(message, 'error'); },
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {notices.length === 0 ? null : (
        <div
          aria-live="polite"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 24,
            transform: 'translateX(-50%)',
            zIndex: 1300,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            pointerEvents: 'none',
          }}
        >
          {notices.map((notice) => (
            <div
              key={notice.id}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: `${String(HAIRLINE)}px solid var(--dsw-alias-border-l2)`,
                background: 'var(--dsw-alias-bg-overlay)',
                color: notice.variant === 'error'
                  ? 'var(--dsw-alias-state-error-primary)'
                  : 'var(--dsw-alias-label-primary)',
                fontSize: 12,
                boxShadow: '0 6px 24px rgba(0,0,0,0.22)',
              }}
            >
              {notice.message}
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

/** Read the toast sink; a missing provider reports to the console. */
export function useToast(): ToastApi {
  const api = React.useContext(ToastContext);
  return React.useMemo(() => api ?? {
    show(message: string) { console.warn(`[genui] ${message}`); },
    error(message: string) { console.warn(`[genui] ${message}`); },
  }, [api]);
}
