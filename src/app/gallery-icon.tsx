/**
 * The sidebar entry that opens the gallery.
 *
 * The host passes the square edge and whether this panel is selected; the row
 * itself is drawn by the sidebar, so this component only supplies the glyph and
 * asks the layout service to select the page.
 *
 * @module app/gallery-icon
 */
import React from 'react';
import type { ReactNode } from 'react';
import { Icon } from '../dom/icon.js';
import { t } from './ui-text.js';

/** The props the sidebar passes to one panel icon. */
export interface PanelIconProps {
  /** Requested square edge in pixels. */
  readonly size: number;
  /** Whether this panel is selected in the main column. */
  readonly active: boolean;
  /** The layout service, injected by the registration. */
  readonly layout?: { selectPanel(id: string): void };
}

/**
 * Draw the gallery's sidebar glyph.
 *
 * @param props - the edge, the selection state, and the layout service.
 */
export function GalleryIcon({ size, active, layout }: PanelIconProps): ReactNode {
  const [hover, setHover] = React.useState(false);
  const edge = size > 0 ? size : 20;
  const color = active || hover
    ? 'var(--dsw-alias-brand-primary)'
    : 'var(--dsw-alias-label-secondary)';
  return React.createElement('button', {
    type: 'button',
    title: t('panel.title'),
    'aria-label': t('panel.title'),
    'aria-pressed': active,
    onClick: () => layout?.selectPanel('inline-ui'),
    onPointerEnter: () => setHover(true),
    onPointerLeave: () => setHover(false),
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: edge,
      height: edge,
      padding: 0,
      border: 'none',
      borderRadius: 6,
      cursor: 'pointer',
      background: hover && !active ? 'var(--dsw-alias-interactive-bg-hover)' : 'transparent',
      color,
    },
  }, React.createElement(Icon, { name: 'LayoutGrid', size: Math.max(14, edge - 4), color }));
}
