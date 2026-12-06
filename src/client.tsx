/**
 * Inline UI — browser half.
 *
 * Two capabilities, one entry:
 *
 * - a ```ui fence in a Chat reply becomes an interactive card, and a ```app
 *   fence becomes a sandboxed mini page;
 * - a gallery page lists every component beside a live example, reachable from
 *   the sidebar.
 *
 * The module only registers. Nothing compiles or draws until a fence appears in
 * a reply or the user opens the page.
 *
 * @module client
 */
import React from 'react';
import type { ReactNode } from 'react';
import { GenUiProvider, callHost, type GenUiClient } from './dom/plugin.js';
import { AppFenceLayer, OrdersFenceLayer, UiFenceLayer, type GenUiFenceProps } from './app/fence.js';
import { GalleryPage } from './app/gallery.js';
import { GalleryIcon } from './app/gallery-icon.js';
import { OrderTab, ORDER_TAB_ID, ORDER_TAB_KIND } from './app/order-hosts.js';
import { t } from './app/ui-text.js';

/** Services this half needs before it activates. */
export const inject = ['slots', 'layout'];

/** The panel key the gallery registers under, shared by the icon and the page. */
export const PANEL_ID = 'inline-ui';


/** The slice of the client context this plugin calls. */
interface ClientContext {
  readonly slots: {
    inject(owner: string, setup: () => () => void): void;
    register(registration: Record<string, unknown>, component: unknown): () => void;
  };
  /** Read one optional service by name. */
  get(name: string): unknown;
  /** Register a resource whose cleanup runs when the plugin unloads. */
  effect(setup: () => (() => void) | void, label?: string): void;
}

/**
 * Register the fence layers, the gallery page, and its sidebar entry.
 *
 * @param ctx - the client plugin context.
 */
export function apply(ctx: ClientContext): void {
  // One transport for the whole half: the Host owns every file and repository
  // read, and the page never sees a path it may act on directly.
  const client: GenUiClient = {
    call: async <T,>(operation: string, args?: Record<string, unknown>): Promise<T> => {
      const sessionId = currentSessionId(ctx);
      return await callHost<T>(sessionId, operation, args);
    },
    get sessionId() {
      return currentSessionId(ctx);
    },
  };

  /**
   * Register into one slot, tolerating a build that does not declare it.
   *
   * A composition may lack the right bar or a view row. Registering into an
   * absent slot throws, and an uncaught throw ends `apply`, which the manager
   * reports as a load failure. Guarding each registration keeps the parts that
   * can work working.
   */
  const registerInto = (name: string, registration: Record<string, unknown>, component: unknown): void => {
    // The guard sits inside the setup callback as well as around the injection:
    // a slot host may call the callback later, outside this frame, and an
    // exception there would escape any guard placed only here.
    const attempt = (): (() => void) => {
      try {
        return ctx.slots.register({ name, ...registration }, component);
      } catch (cause) {
        console.warn(`[dsh-genui] skipped the "${name}" seat: ${cause instanceof Error ? cause.message : String(cause)}`);
        return () => undefined;
      }
    };
    try {
      ctx.slots.inject(name, attempt);
    } catch (cause) {
      console.warn(`[dsh-genui] could not reach the "${name}" seat: ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  };

  /**
   * Wrap one registered component so it can reach the Host.
   *
   * The slot passes props the host owns; this layer forwards them unchanged and
   * only adds the transport, so a change to a slot's props needs no edit here.
   */
  const provide = (Component: React.ComponentType<any>): React.ComponentType<any> => {
    const Wrapped = (props: any): ReactNode =>
      React.createElement(GenUiProvider, { client }, React.createElement(Component, props));
    Wrapped.displayName = `GenUiProvider(${Component.displayName ?? Component.name ?? 'component'})`;
    return Wrapped;
  };

  const UiLayer = provide(UiFenceLayer);
  const AppLayer = provide(AppFenceLayer);

  // Chat declares this slot as a language-keyed layer: the key is the lowercased
  // fence language, so each registration replaces the plain code block for one
  // language and leaves every other fence alone.
  registerInto('conversation.chat.markdown.fence', { key: 'ui', id: 'dsh-genui/fence/ui' }, UiLayer);

  registerInto('conversation.chat.markdown.fence', { key: 'app', id: 'dsh-genui/fence/app' }, AppLayer);

  // A third language for the board itself, so a reply can show it without
  // writing a spec.
  // The board can move itself into the right column. That call needs the
  // conversation mounted, so the entry belongs on the card, not in the gallery.
  registerInto('conversation.chat.markdown.fence', { key: 'orders', id: 'dsh-genui/fence/orders' },
    provide((props: GenUiFenceProps) => React.createElement(OrdersFenceLayer, {
      ...props,
      onOpenRight: () => rightbar()?.openTab(ORDER_TAB_KIND),
    })));

  // The right bar publishes its faces asynchronously, so every reader resolves
  // them on use rather than capturing a value that may still be absent.
  const rightbar = () => ctx.get('sidebarRight') as { openTab(kind: string): void } | undefined;

  // The gallery is one main-area page with a sidebar entry beside the others.
  const Page = provide(GalleryPage);
  registerInto('main', { key: PANEL_ID }, Page);

  registerInto('sidebar.panellist', { id: PANEL_ID, order: 42, label: () => t('panel.title') }, GalleryIcon);

  registerOrderBoard(ctx, provide, registerInto, rightbar);
}

/**
 * Register the order board in the three places it can live.
 *
 * The board is one component; these are the three seats that can show it. A
 * seat that is absent on this build is skipped, so the board still appears
 * wherever it can.
 *
 * @param ctx - the client plugin context.
 * @param provide - wraps a component with the Host transport.
 * @param registerInto - registers one seat, skipping an absent one.
 * @param rightbar - reads the right-bar face on use.
 */
function registerOrderBoard(
  ctx: ClientContext,
  provide: (component: React.ComponentType<any>) => React.ComponentType<any>,
  registerInto: (name: string, registration: Record<string, unknown>, component: unknown) => void,
  rightbar: () => { openTab(kind: string): void } | undefined,
): void {
  // The right bar opens a page type by kind, so the kind must be registered
  // before anything can be pinned there. A tab type is two stages: this one
  // says what the kind is, and the slots below supply its body and its chip
  // title. Without this stage `openTab` throws and the pin does nothing.
  // Both faces are read lazily: this plugin may apply before the right bar
  // publishes them, and a value captured at registration time would stay
  // undefined for the life of the page.
  const registry = () => ctx.get('sidebarRightTabs') as
    | { register(definition: Record<string, unknown>): () => void }
    | undefined;

  // The registry is published asynchronously by the right bar's own plugin, so
  // an effect that reads it once can see nothing. Poll until it appears, then
  // register once; the effect's cleanup stops the poll and unregisters the type.
  ctx.effect(() => {
    let dispose: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // A build without the right bar never publishes the registry, so the poll
    // gives up rather than running for the life of the page.
    let attempts = 0;
    const attempt = (): void => {
      const tabs = registry();
      // A build may publish a differently shaped object, or none at all. Only a
      // registry with a callable `register` can take the type; anything else is
      // treated as absent so the poll keeps waiting instead of throwing.
      if (tabs === undefined || typeof tabs.register !== 'function') {
        attempts += 1;
        if (attempts <= 50) timer = setTimeout(attempt, 120);
        return;
      }
      try {
        dispose = tabs.register({
          id: ORDER_TAB_ID,
          kind: ORDER_TAB_KIND,
          priority: 'extension',
          title: () => t('board.title'),
        });
      } catch {
        // The kind is already registered, or this build rejects the band. The
        // board still draws; only the pin-to-right action is unavailable.
      }
    };
    attempt();
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      dispose?.();
    };
  }, 'genui: order tab type');

  const tab = provide(OrderTab);

  // No `conversation.view` row: that slot is one shared list, so a registration
  // puts its tab in every Session's header. The board belongs to the Session
  // that asked for it, and a right-bar tab is kept per Session, so the board
  // lives there and in `orders` fences instead.
  registerInto('sidebar.right.pane.tab', { id: ORDER_TAB_ID, key: ORDER_TAB_KIND }, tab);

  registerInto('sidebar.right.pane.tab.title', { id: ORDER_TAB_ID, key: ORDER_TAB_KIND }, () => t('board.title'));
}

/**
 * The Session the current page is showing.
 *
 * The layout service holds the active Session; a page without one has no
 * workspace to read, which the gallery uses for its own bundled examples.
 */
function currentSessionId(ctx: ClientContext): string | null {
  const layout = ctx.get('layout') as { readonly activeSessionId?: unknown } | undefined;
  const active = layout?.activeSessionId;
  return typeof active === 'string' && active !== '' ? active : null;
}
