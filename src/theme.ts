/**
 * Host theme bindings.
 *
 * Every colour the UI draws comes from a `--dsw-alias-*` token, so the plugin
 * follows the host's light and dark themes. Artwork alone may use literal
 * colours. The shape mirrors the reference plugin's `PluginTheme.colors` so
 * ported components read `theme.colors.foreground` unchanged.
 */
export interface ThemeColors {
  /** Primary body text. */
  foreground: string;
  /** Secondary and supporting text. */
  foregroundMuted: string;
  /** Primary accent for interactive affordances. */
  accent: string;
  /** Text drawn on top of `accent`. */
  accentForeground: string;
  /** Hairline and divider colour. */
  border: string;
  /** Recessed page surface. */
  surface0: string;
  /** Card surface at the outermost depth. */
  surface1: string;
  /** Nested card and field surface. */
  surface2: string;
  /** Solid subtle control fill, one step stronger than `surface2`. */
  fillSolid: string;
  /** Success, positive, or added state. */
  statusSuccess: string;
  /** Warning, caution, or changed state. */
  statusWarning: string;
  /** Error, danger, or removed state. */
  statusDanger: string;
}

export interface Theme {
  readonly colors: ThemeColors;
}

/** The one theme object the renderer uses; tokens resolve per host theme. */
export const THEME: Theme = {
  colors: {
    foreground: 'var(--dsw-alias-label-primary)',
    foregroundMuted: 'var(--dsw-alias-label-secondary)',
    // `brand-primary` is the button fill, which the dark theme renders as a
    // light surface. Data visualisation and selected states use the business
    // accent instead, which is a saturated colour in both themes.
    // Card fills must differ from the page in BOTH themes. `bg-layer-1/2` only
    // layer in the dark theme (the light theme keeps them pure white), so the
    // card fill uses the host's own card token and the recessed fill uses the
    // host's control-inset token, which carry distinct values per theme.
    accent: 'var(--dsw-alias-state-business-primary)',
    // The accent is saturated in both themes, so text on it uses the on-colour
    // label, which stays light in the dark theme and dark in the light theme.
    accentForeground: 'var(--dsw-alias-label-on-color)',
    // `border-l1` is a between-white-surfaces hairline; cards need the same
    // level the host's own cards draw, which is `border-l2`.
    border: 'var(--dsw-alias-border-l2)',
    surface0: 'var(--dsw-alias-bg-base)',
    surface1: 'var(--dsw-alias-card-fill)',
    surface2: 'var(--dsw-alias-bg-module-platform)',
    fillSolid: 'var(--dsw-alias-interactive-bg-hover-solid)',
    statusSuccess: 'var(--dsw-alias-state-success-primary)',
    statusWarning: 'var(--dsw-alias-state-warn-primary)',
    statusDanger: 'var(--dsw-alias-state-error-primary)',
  },
};

/** Hairline width for one-pixel borders, matching the host's own dividers. */
export const HAIRLINE = 1;
