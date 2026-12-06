/**
 * DOM stand-ins for the React Native primitives the renderer uses.
 *
 * The reference renderer draws with `View`, `Text`, `Pressable`, `ScrollView`,
 * `TextInput`, and `Image`. The Harness page is plain DOM, so each name here
 * maps to the element with the same behaviour and keeps the React Native prop
 * spelling the components already use (`onPress`, `numberOfLines`,
 * `placeholderTextColor`). Keeping that spelling means a ported component
 * reads like its original and a behaviour fix lands in one place.
 */
import React, { useCallback, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { shadowOf, toCss, type StyleProp } from './style';

/** Shared props every stand-in accepts. */
interface BaseProps {
  readonly style?: StyleProp;
  readonly children?: ReactNode;
  readonly testID?: string;
  readonly accessibilityLabel?: string;
  readonly accessibilityRole?: string;
  readonly nativeID?: string;
  readonly pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  readonly key?: string | number;
  /** ARIA role, for the elements that are not buttons. */
  readonly role?: string;
  /** Keyboard order. */
  readonly tabIndex?: number;
  /** A measured element, for the callers that read its box. */
  readonly ref?: React.Ref<HTMLDivElement>;
  /** Called with the element's box after layout and on every resize. */
  readonly onLayout?: (event: LayoutChangeEvent) => void;
  /** A pointer handler, for a container that acts as one control. */
  readonly onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /** A keyboard handler, for a container that acts as one control. */
  readonly onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void;
}

/** Props `Text` accepts beyond the shared set. */
interface TextProps extends BaseProps {
  readonly selectable?: boolean;
  readonly numberOfLines?: number;
  readonly onPress?: () => void;
}

/** Props `Pressable` accepts beyond the shared set. */
interface PressableProps extends BaseProps {
  readonly onPress?: (event?: { readonly nativeEvent: { readonly offsetX: number; readonly offsetY: number } }) => void;
  readonly onLongPress?: () => void;
  readonly disabled?: boolean;
  readonly hitSlop?: number;
  readonly role?: string;
  /** Checked or selected state, as React Native reports it. */
  readonly accessibilityState?: {
    readonly checked?: boolean;
    readonly selected?: boolean;
    readonly disabled?: boolean;
    readonly expanded?: boolean;
  };
}

/** Props `ScrollView` accepts beyond the shared set. */
interface ScrollViewProps extends BaseProps {
  readonly horizontal?: boolean;
  readonly showsVerticalScrollIndicator?: boolean;
  readonly showsHorizontalScrollIndicator?: boolean;
  readonly contentContainerStyle?: StyleProp;
  readonly keyboardShouldPersistTaps?: string;
  readonly nestedScrollEnabled?: boolean;
  readonly scrollEnabled?: boolean;
  /** Native-only zoom, accepted so a shared call site stays valid. */
  readonly maximumZoomScale?: number;
  readonly minimumZoomScale?: number;
  readonly centerContent?: boolean;
  readonly bounces?: boolean;
}

/** Props `TextInput` accepts beyond the shared set. */
interface TextInputProps extends BaseProps {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChangeText?: (text: string) => void;
  readonly onSubmitEditing?: (text?: string) => void;
  readonly placeholder?: string;
  readonly placeholderTextColor?: string;
  readonly multiline?: boolean;
  readonly numberOfLines?: number;
  readonly autoFocus?: boolean;
  readonly editable?: boolean;
  readonly maxLength?: number;
  readonly keyboardType?: string;
  readonly returnKeyType?: string;
  readonly autoCapitalize?: string;
  readonly secureTextEntry?: boolean;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly onKeyPress?: (event: { nativeEvent: { key: string } }) => void;
}

/** Props `Image` accepts beyond the shared set. */
interface ImageProps extends BaseProps {
  readonly source?: { uri?: string } | string | number;
  readonly resizeMode?: 'cover' | 'contain' | 'stretch' | 'center' | 'repeat';
  readonly alt?: string;
  readonly onLoad?: () => void;
  readonly onError?: () => void;
}

/** Props `Modal` accepts beyond the shared set. */
interface ModalProps extends BaseProps {
  readonly visible?: boolean;
  readonly transparent?: boolean;
  readonly animationType?: 'none' | 'slide' | 'fade';
  readonly onRequestClose?: () => void;
  /** Native-only status-bar styling, accepted so a shared call site stays valid. */
  readonly statusBarTranslucent?: boolean;
}

/** Props `ActivityIndicator` accepts. */
interface ActivityIndicatorProps extends BaseProps {
  readonly size?: 'small' | 'large' | number;
  readonly color?: string;
}

/** Props `Switch` accepts. */
interface SwitchProps extends BaseProps {
  readonly value?: boolean;
  readonly onValueChange?: (value: boolean) => void;
  readonly disabled?: boolean;
  readonly trackColor?: { false?: string; true?: string };
  readonly thumbColor?: string;
}

/** Props `RefreshControl` accepts; rendering is a no-op outside a list. */
interface RefreshControlProps extends BaseProps {
  readonly refreshing?: boolean;
  readonly onRefresh?: () => void;
}

/** Flatten a style prop and attach the assembled shadow. */
function css(style: StyleProp): CSSProperties {
  const declarations = toCss(style) as CSSProperties;
  const shadow = shadowOf(style);
  if (shadow !== null) declarations.boxShadow = shadow;
  return declarations;
}

/** Map the React Native role names the components use onto ARIA roles. */
function role(accessibilityRole: string | undefined): string | undefined {
  if (accessibilityRole === undefined) return undefined;
  if (accessibilityRole === 'button') return 'button';
  if (accessibilityRole === 'link') return 'link';
  if (accessibilityRole === 'header') return 'heading';
  if (accessibilityRole === 'image') return 'img';
  if (accessibilityRole === 'checkbox') return 'checkbox';
  if (accessibilityRole === 'switch') return 'switch';
  if (accessibilityRole === 'list') return 'list';
  if (accessibilityRole === 'listitem') return 'listitem';
  if (accessibilityRole === 'progressbar') return 'progressbar';
  return accessibilityRole;
}

/** Common attributes shared by every element. */
function common(props: BaseProps): Record<string, unknown> {
  const attributes: Record<string, unknown> = {};
  if (props.testID !== undefined) attributes['data-testid'] = props.testID;
  if (props.nativeID !== undefined) attributes.id = props.nativeID;
  if (props.accessibilityLabel !== undefined) attributes['aria-label'] = props.accessibilityLabel;
  const mapped = role(props.accessibilityRole);
  if (mapped !== undefined) attributes.role = mapped;
  return attributes;
}

/** The element a `View` renders, for callers that hold one in a ref. */
export type ViewHandle = HTMLDivElement;

/** A block container; the default layout is React Native's column flexbox. */
export function View(props: BaseProps): ReactNode {
  const style = props.style;
  const measure = useLayoutMeasure(props.onLayout);
  return React.createElement('div', {
    ...common(props),
    role: props.role,
    tabIndex: props.tabIndex,
    onClick: props.onClick,
    onKeyDown: props.onKeyDown,
    ref: (element: HTMLDivElement | null) => {
      measure(element);
      if (typeof props.ref === 'function') props.ref(element);
      else if (props.ref !== null && props.ref !== undefined) {
        (props.ref as React.MutableRefObject<HTMLDivElement | null>).current = element;
      }
    },
    style: { display: 'flex', flexDirection: 'column', minWidth: 0, ...css(style) },
  }, props.children);
}

/** A run of text. Selection is off unless `selectable` asks for it. */
export function Text(props: TextProps): ReactNode {
  const style = css(props.style);
  const clamp = props.numberOfLines;
  if (clamp !== undefined && clamp > 0) {
    style.display = '-webkit-box';
    style.WebkitLineClamp = String(clamp);
    style.WebkitBoxOrient = 'vertical';
    style.overflow = 'hidden';
  }
  if (props.selectable !== true) style.userSelect = 'none';
  if (props.onPress !== undefined) {
    return React.createElement('span', {
      ...common(props),
      role: 'button',
      tabIndex: 0,
      onClick: props.onPress,
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          props.onPress?.();
        }
      },
      style: { cursor: 'pointer', ...style },
    }, props.children);
  }
  return React.createElement('span', { ...common(props), style }, props.children);
}

/** A pressable container that renders a real button when it carries a role. */
export function Pressable(props: PressableProps): ReactNode {
  const style = css(props.style);
  const [hover, setHover] = useState(false);
  const disabled = props.disabled === true;
  return React.createElement('div', {
    ...common(props),
    role: props.accessibilityRole === undefined ? 'button' : role(props.accessibilityRole),
    tabIndex: disabled ? -1 : 0,
    'aria-disabled': disabled ? true : undefined,
    'aria-checked': props.accessibilityState?.checked,
    'aria-selected': props.accessibilityState?.selected,
    'aria-expanded': props.accessibilityState?.expanded,
    onClick: disabled
      ? undefined
      : (event: React.MouseEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        props.onPress?.({
          nativeEvent: { offsetX: event.clientX - box.left, offsetY: event.clientY - box.top },
        });
      },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (disabled) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        props.onPress?.();
      }
    },
    onPointerEnter: () => setHover(true),
    onPointerLeave: () => setHover(false),
    style: {
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0,
      cursor: disabled ? 'default' : 'pointer',
      opacity: disabled ? 0.55 : 1,
      ...style,
      ...(hover && !disabled ? { filter: 'brightness(1.04)' } : {}),
    },
  }, props.children);
}

/** A scrolling container. */
export function ScrollView(props: ScrollViewProps): ReactNode {
  const style = css(props.style);
  const horizontal = props.horizontal === true;
  if (horizontal) style.overflowX = 'auto';
  else style.overflowY = 'auto';
  if (props.showsVerticalScrollIndicator === false) style.scrollbarWidth = 'none';
  if (props.scrollEnabled === false) style.overflow = 'hidden';
  return React.createElement('div', {
    ...common(props),
    style,
  }, props.contentContainerStyle === undefined
    ? props.children
    : React.createElement('div', {
      style: {
        display: 'flex',
        flexDirection: horizontal ? 'row' : 'column',
        minWidth: 0,
        ...css(props.contentContainerStyle),
      },
    }, props.children));
}

/** A single-line or multi-line text field. */
export function TextInput(props: TextInputProps): ReactNode {
  const style = css(props.style);
  const multiline = props.multiline === true;
  const element = multiline ? 'textarea' : 'input';
  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    props.onChangeText?.(event.currentTarget.value);
  };
  const controlled = props.value !== undefined;
  return React.createElement(element, {
    ...common(props),
    ...(controlled ? { value: props.value } : {}),
    ...(controlled || props.defaultValue === undefined ? {} : { defaultValue: props.defaultValue }),
    placeholder: props.placeholder,
    readOnly: props.editable === false,
    disabled: props.editable === false,
    maxLength: props.maxLength,
    autoFocus: props.autoFocus,
    rows: multiline ? props.numberOfLines ?? 3 : undefined,
    type: props.secureTextEntry === true ? 'password' : 'text',
    inputMode: inputMode(props.keyboardType),
    'aria-label': props.accessibilityLabel,
    onChange: handleChange,
    onFocus: props.onFocus,
    onBlur: props.onBlur,
    onKeyDown: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      props.onKeyPress?.({ nativeEvent: { key: event.key } });
      if (event.key === 'Enter' && !multiline && props.onSubmitEditing !== undefined) {
        event.preventDefault();
        props.onSubmitEditing(event.currentTarget.value);
      }
    },
    style: {
      boxSizing: 'border-box',
      font: 'inherit',
      color: 'inherit',
      background: 'transparent',
      border: 'none',
      outline: 'none',
      resize: multiline ? 'vertical' : 'none',
      width: '100%',
      ...style,
      ...(props.placeholderTextColor === undefined
        ? {}
        : { '--dsh-genui-placeholder': props.placeholderTextColor }),
    },
  });
}

/** React Native `keyboardType` to an HTML `inputmode`. */
function inputMode(keyboardType: string | undefined): string | undefined {
  if (keyboardType === 'numeric' || keyboardType === 'number-pad' || keyboardType === 'decimal-pad') return 'decimal';
  if (keyboardType === 'email-address') return 'email';
  if (keyboardType === 'phone-pad') return 'tel';
  if (keyboardType === 'url') return 'url';
  return undefined;
}

/**
 * The natural size of a remote image.
 *
 * React Native exposes this as `Image.getSize`; the DOM reports it through the
 * element's own load event, so the probe resolves once the browser knows.
 */
Image.getSize = function getSize(
  uri: string,
  onLoad: (width: number, height: number) => void,
  onError?: (error: Error) => void,
): void {
  const probe = new window.Image();
  probe.onload = () => onLoad(probe.naturalWidth, probe.naturalHeight);
  probe.onerror = () => onError?.(new Error('the image could not be loaded'));
  probe.src = uri;
};

/** An image with the React Native `resizeMode` behaviour. */
export function Image(props: ImageProps): ReactNode {
  const source = props.source;
  const uri = typeof source === 'string'
    ? source
    : typeof source === 'object' && source !== null ? source.uri : undefined;
  if (uri === undefined) return null;
  return React.createElement('img', {
    ...common(props),
    src: uri,
    alt: props.alt ?? props.accessibilityLabel ?? '',
    onLoad: props.onLoad,
    onError: props.onError,
    style: {
      display: 'block',
      objectFit: props.resizeMode === undefined ? 'contain' : objectFitName(props.resizeMode),
      ...css(props.style),
    },
  });
}

/** React Native `resizeMode` to CSS `object-fit`. */
function objectFitName(mode: string): string {
  if (mode === 'cover') return 'cover';
  if (mode === 'stretch') return 'fill';
  if (mode === 'center') return 'none';
  return 'contain';
}

/** A modal dialog drawn above the page. */
export function Modal(props: ModalProps): ReactNode {
  if (props.visible === false) return null;
  return React.createElement('div', {
    ...common(props),
    role: 'dialog',
    'aria-modal': true,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Escape') props.onRequestClose?.();
    },
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 1200,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      background: props.transparent === true ? 'transparent' : 'var(--dsw-alias-bg-mask-1)',
    },
  }, props.children);
}

/** A spinning progress indicator. */
export function ActivityIndicator(props: ActivityIndicatorProps): ReactNode {
  const size = props.size === 'large' ? 24 : typeof props.size === 'number' ? props.size : 16;
  return React.createElement('span', {
    ...common(props),
    role: 'progressbar',
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      borderRadius: '50%',
      border: `2px solid ${props.color ?? 'var(--dsw-alias-brand-primary)'}`,
      borderTopColor: 'transparent',
      animation: 'dsh-genui-spin 0.8s linear infinite',
      ...css(props.style),
    },
  });
}

/** A toggle switch. */
export function Switch(props: SwitchProps): ReactNode {
  const on = props.value === true;
  const disabled = props.disabled === true;
  return React.createElement('button', {
    ...common(props),
    type: 'button',
    role: 'switch',
    'aria-checked': on,
    disabled,
    onClick: disabled ? undefined : () => props.onValueChange?.(!on),
    style: {
      position: 'relative',
      width: 36,
      height: 20,
      padding: 0,
      border: 'none',
      borderRadius: 999,
      cursor: disabled ? 'default' : 'pointer',
      opacity: disabled ? 0.55 : 1,
      background: on
        ? props.trackColor?.true ?? 'var(--dsw-alias-brand-primary)'
        : props.trackColor?.false ?? 'var(--dsw-alias-border-l3)',
      ...css(props.style),
    },
  }, React.createElement('span', {
    style: {
      position: 'absolute',
      top: 2,
      left: on ? 18 : 2,
      width: 16,
      height: 16,
      borderRadius: '50%',
      background: props.thumbColor ?? 'var(--dsw-alias-bg-base)',
      // A ring keeps the thumb readable on a track of similar lightness, as in
      // the light theme where both the thumb and the off track are pale.
      boxShadow: `0 0 0 1px var(--dsw-alias-border-l3)`,
      transition: 'left 120ms ease',
    },
  }));
}

/** A pull-to-refresh control; the Harness page refreshes by its own affordances. */
export function RefreshControl(_props: RefreshControlProps): ReactNode {
  return null;
}

/** The React Native `StyleSheet` surface the components use. */
export const StyleSheet = {
  /** The host draws one-pixel borders; a single CSS pixel is that hairline. */
  hairlineWidth: 1,
  /** Identity helper: styles are plain objects here. */
  create<T extends Record<string, unknown>>(styles: T): T {
    return styles;
  },
  /** Flatten nested style arrays into one React style object. */
  flatten(style: StyleProp): Record<string, string> {
    return toCss(style);
  },
  absoluteFill: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
};

/** The host platform the page runs on. */
export const Platform = {
  OS: 'web' as const,
  select<T>(options: { web?: T; default?: T; ios?: T; android?: T }): T | undefined {
    return options.web ?? options.default;
  },
};

/** Pixel ratio of the current page; the DOM draws at CSS pixels. */
export const PixelRatio = {
  get: (): number => (typeof window === 'undefined' ? 1 : window.devicePixelRatio),
  getFontScale: (): number => 1,
};

/** The element a `View` ref points at. */
export type ViewElement = HTMLDivElement;

/** A layout measurement, as React Native reports it. */
export interface LayoutChangeEvent {
  readonly nativeEvent: {
    readonly layout: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  };
}

/** Measure a DOM element after layout, as React Native's `onLayout` does. */
export function useLayoutMeasure(
  handler: ((event: LayoutChangeEvent) => void) | undefined,
): (element: HTMLElement | null) => void {
  const observer = useRef<ResizeObserver | null>(null);
  return useCallback((element: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (element === null || handler === undefined) return;
    const report = (width: number, height: number): void => {
      handler({ nativeEvent: { layout: { x: 0, y: 0, width, height } } });
    };
    const rect = element.getBoundingClientRect();
    report(rect.width, rect.height);
    if (typeof ResizeObserver === 'undefined') return;
    const created = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry === undefined) return;
      report(entry.contentRect.width, entry.contentRect.height);
    });
    created.observe(element);
    observer.current = created;
  }, [handler]);
}

/** A clipboard write that also works when the async API is unavailable. */
export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard !== undefined) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

/** The page viewport, as React Native reports it. */
export function useWindowDimensions(): { readonly width: number; readonly height: number } {
  const read = (): { width: number; height: number } => ({
    width: typeof window === 'undefined' ? 1024 : window.innerWidth,
    height: typeof window === 'undefined' ? 768 : window.innerHeight,
  });
  const [size, setSize] = useState(read);
  React.useEffect(() => {
    const onResize = (): void => setSize(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

/** An element reference for measuring and scrolling. */
export function useElementRef<T extends HTMLElement>(): React.MutableRefObject<T | null> {
  return useRef<T | null>(null);
}
