/**
 * React Native style objects to CSS.
 *
 * The renderer's components were written against React Native's `View` style
 * vocabulary. The Harness page is plain DOM, so this module translates that
 * vocabulary instead of rewriting every component's styling. Only the keys the
 * components use are translated; an unknown key is dropped rather than leaking
 * an invalid CSS declaration into the page.
 */

/** One React Native style object, as the components write it. */
export type RnStyle = Readonly<Record<string, unknown>>;

/** One CSS declaration value, always with its unit written out. */
export type CssValue = string;

/** A style prop: one object, a falsy value, or an array of either. */
export type StyleProp = RnStyle | false | null | undefined | readonly StyleProp[];

/** React Native box edges and the CSS properties each one expands to. */
const EDGES: Readonly<Record<string, readonly string[]>> = {
  '': [''],
  Horizontal: ['Left', 'Right'],
  Vertical: ['Top', 'Bottom'],
  Top: ['Top'],
  Bottom: ['Bottom'],
  Left: ['Left'],
  Right: ['Right'],
};

/** Keys that pass through once camelCase becomes kebab-case. */
const DIRECT = new Set([
  'alignContent', 'alignItems', 'alignSelf', 'aspectRatio', 'backgroundColor', 'boxSizing',
  'bottom', 'color',
  'columnGap', 'direction', 'display', 'flex', 'flexBasis', 'flexDirection', 'flexGrow',
  'flexShrink', 'flexWrap', 'fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'gap',
  'gridTemplateColumns', 'height', 'inset', 'justifyContent', 'justifyItems', 'left',
  'letterSpacing', 'lineHeight', 'margin', 'maxHeight', 'maxWidth', 'minHeight', 'minWidth',
  'opacity', 'outline', 'overflow', 'overflowX', 'overflowY', 'padding', 'position', 'right',
  'rowGap', 'textAlign', 'top', 'verticalAlign', 'whiteSpace', 'width', 'wordBreak', 'zIndex',
  'background', 'accentColor', 'transformOrigin', 'textAlignVertical',
]);

/** Properties whose numeric value is unitless in CSS. */
const UNITLESS = new Set([
  'aspectRatio', 'flex', 'flexGrow', 'flexShrink', 'fontWeight', 'opacity', 'order', 'zIndex',
]);

/**
 * Translate one React Native style object into React's style object.
 *
 * React keys styles in camelCase and passes custom properties through
 * unchanged, so a CSS name becomes camelCase here and a `--token` reference
 * keeps its spelling. Values stay CSS strings; React adds `px` where the unit
 * is implied.
 */
export function toCss(style: StyleProp): Record<string, string> {
  const declarations: Record<string, string> = {};
  applyStyle(declarations, style);
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(declarations)) {
    out[key.startsWith('--') ? key : camelCase(key)] = value;
  }
  return out;
}

/** A CSS property name in React's camelCase spelling. */
function camelCase(property: string): string {
  if (!property.includes('-')) return property;
  return property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
}

/** Flatten one style prop into `out`, recursing through arrays. */
function applyStyle(out: Record<string, string>, style: StyleProp): void {
  if (style === null || style === undefined || style === false) return;
  if (Array.isArray(style)) {
    for (const entry of style as readonly StyleProp[]) applyStyle(out, entry);
    return;
  }
  for (const [key, value] of Object.entries(style as RnStyle)) {
    if (value === null || value === undefined || value === false) continue;
    for (const [cssKey, cssValue] of declarationsOf(key, value)) out[cssKey] = cssValue;
  }
}

/** One React Native style entry to zero or more CSS declarations. */
function declarationsOf(key: string, value: unknown): [string, string][] {
  if (key === 'transform') return [['transform', transformValue(value)]];
  if (key === 'textDecorationLine') return [['text-decoration', textDecoration(String(value))]];
  if (key === 'textTransform') return [['text-transform', String(value)]];
  if (key === 'fontVariant') {
    return [['font-variant', Array.isArray(value) ? value.join(' ') : String(value)]];
  }
  if (key === 'borderStyle') return [['border-style', String(value)]];
  if (key === 'resizeMode') return [['object-fit', objectFit(String(value))]];
  if (key === 'shadowColor' || key === 'shadowOffset' || key === 'shadowOpacity'
    || key === 'shadowRadius' || key === 'elevation') {
    // Shadows are assembled in one pass by `shadowOf`; the parts carry no CSS of their own.
    return [];
  }

  // Box edges: padding*, margin*, and border*Width/Color split by side. The
  // suffix must be a known edge, so `color` is not read as a box property.
  for (const family of ['padding', 'margin'] as const) {
    if (key === family) return [[family, length(value)]];
    // A shorter key slices to '', which would match the base edge; the family
    // prefix must actually be present.
    if (!key.startsWith(family)) continue;
    const suffix = key.slice(family.length);
    const sides = Object.hasOwn(EDGES, suffix) ? EDGES[suffix] : undefined;
    if (sides === undefined) continue;
    return sides.map((side) => [
      side === '' ? family : `${family}-${side.toLowerCase()}`,
      length(value),
    ]);
  }
  if (key === 'borderWidth') return [['border-width', length(value)]];
  if (key === 'borderColor') return [['border-color', String(value)]];
  if (key === 'borderRadius') return [['border-radius', length(value)]];
  if (key.startsWith('border')) {
    const side = /^(Top|Bottom|Left|Right)/.exec(key.slice('border'.length))?.[1] ?? '';
    const rest = key.slice('border'.length + side.length);
    const stem = side === '' ? 'border' : `border-${side.toLowerCase()}`;
    if (rest === 'Width') return [[`${stem}-width`, length(value)]];
    if (rest === 'Color') return [[`${stem}-color`, String(value)]];
    if (rest === 'Radius') return [[`${stem}-radius`, length(value)]];
    if (rest === 'Style') return [[`${stem}-style`, String(value)]];
  }

  if (key === 'flex') {
    const share = typeof value === 'number' ? String(value) : String(value);
    return [['flex-grow', share], ['flex-shrink', '1'], ['flex-basis', '0%']];
  }
  if (!DIRECT.has(key)) return [];
  const cssValue = UNITLESS.has(key) ? String(value) : length(value);
  return [[key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`), cssValue]];
}

/**
 * A numeric style value as a pixel length.
 *
 * The unit is written out rather than left to React: React keeps its own list
 * of unitless properties, and `lineHeight` is on it, so a bare number would
 * become a font-size multiple instead of a pixel length.
 */
function length(value: unknown): string {
  if (typeof value === 'number') return `${String(value)}px`;
  if (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value)) return `${value}px`;
  return String(value);
}

/** React Native `textDecorationLine` to CSS `text-decoration`. */
function textDecoration(line: string): string {
  if (line === 'none') return 'none';
  if (line === 'underline') return 'underline';
  if (line === 'line-through') return 'line-through';
  return line;
}

/** React Native `transform` array to a CSS transform list. */
function transformValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!Array.isArray(value)) return 'none';
  return value
    .flatMap((entry) => {
      if (typeof entry !== 'object' || entry === null) return [];
      return Object.entries(entry as Record<string, unknown>).flatMap(([kind, raw]) => {
        if (typeof raw !== 'number') return [];
        if (kind === 'translateX') return [`translateX(${String(raw)}px)`];
        if (kind === 'translateY') return [`translateY(${String(raw)}px)`];
        if (kind === 'scale') return [`scale(${String(raw)})`];
        if (kind === 'rotate') return [`rotate(${String(raw)})`];
        return [];
      });
    })
    .join(' ');
}

/** React Native `resizeMode` to CSS `object-fit`. */
function objectFit(mode: string): string {
  if (mode === 'cover') return 'cover';
  if (mode === 'stretch') return 'fill';
  if (mode === 'center') return 'none';
  return 'contain';
}

/** Assemble one CSS `box-shadow` from the React Native shadow parts. */
export function shadowOf(style: StyleProp): string | null {
  let color: string | null = null;
  let offsetX = 0;
  let offsetY = 0;
  let opacity = 1;
  let radius = 0;
  let elevation = 0;
  const visit = (value: StyleProp): void => {
    if (value === null || value === undefined || value === false) return;
    if (Array.isArray(value)) {
      for (const entry of value as readonly StyleProp[]) visit(entry);
      return;
    }
    const record = value as RnStyle;
    if (typeof record.shadowColor === 'string') color = record.shadowColor;
    if (typeof record.shadowOpacity === 'number') opacity = record.shadowOpacity;
    if (typeof record.shadowRadius === 'number') radius = record.shadowRadius;
    if (typeof record.elevation === 'number') elevation = record.elevation;
    const offset = record.shadowOffset;
    if (typeof offset === 'object' && offset !== null) {
      const { width, height } = offset as { width?: number; height?: number };
      if (typeof width === 'number') offsetX = width;
      if (typeof height === 'number') offsetY = height;
    }
  };
  visit(style);
  if (color === null && elevation === 0) return null;
  const spread = Math.max(radius, elevation);
  return `${String(offsetX)}px ${String(offsetY)}px ${String(spread)}px ${tintWithOpacity(color ?? 'rgba(0,0,0,1)', opacity)}`;
}

/** Apply an alpha to a CSS colour when the colour is a hex or rgb triple. */
function tintWithOpacity(color: string, opacity: number): string {
  if (opacity >= 1) return color;
  const hex = /^#([0-9a-f]{6})$/i.exec(color);
  if (hex !== null) {
    const value = hex[1]!;
    const r = Number.parseInt(value.slice(0, 2), 16);
    const g = Number.parseInt(value.slice(2, 4), 16);
    const b = Number.parseInt(value.slice(4, 6), 16);
    return `rgba(${String(r)},${String(g)},${String(b)},${String(opacity)})`;
  }
  const rgb = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(color);
  if (rgb !== null) return `rgba(${rgb[1]!},${rgb[2]!},${rgb[3]!},${String(opacity)})`;
  return color;
}
