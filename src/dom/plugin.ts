/**
 * Names the ported renderer imports from the plugin SDK.
 *
 * The reference renderer was written for a different host SDK. Rather than
 * rewriting every component, this module supplies the same names with the
 * behaviour the Harness page needs: icons and surfaces from the DOM layer, a
 * toast sink, clipboard, and the HTTP-backed replacements for the SDK's RPC
 * calls. A component that reads `useToast()` or `<Modal>` keeps working.
 */
import React from 'react';
import type { ReactNode } from 'react';
import type { Theme } from '../theme';
import { Icon as DomIcon } from './icon';
import { copyText } from './rn';

export type PluginTheme = Theme;

export { ExternalLink, Modal, ToastProvider, useToast } from './surfaces';
export {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from './rn';
export type { ToastApi } from './surfaces';
export { Icon } from './icon';
export { copyText } from './rn';
export { MarkdownText as Markdown } from './markdown';

/**
 * The transport every renderer read goes through.
 *
 * One endpoint serves a whole family of reads, so a caller names the operation
 * and passes its arguments. The Host validates the operation name; an unknown
 * name is a programming error rather than a user-facing failure.
 */
export interface GenUiClient {
  /** Ask the Host for one read; rejects only when the transport fails. */
  call<T>(operation: string, args?: Record<string, unknown>): Promise<T>;
  /** The Session whose files this page may read, or null outside a Session. */
  readonly sessionId: string | null;
}

const ClientContext = React.createContext<GenUiClient | null>(null);

/** Provide the Host transport to the renderer subtree. */
export function GenUiProvider({
  client,
  children,
}: {
  client: GenUiClient;
  children?: ReactNode;
}): ReactNode {
  return React.createElement(ClientContext.Provider, { value: client }, children);
}

/** Read the Host transport; a missing provider is a composition error. */
export function useGenUi(): GenUiClient {
  const client = React.useContext(ClientContext);
  if (client === null) throw new Error('genui: the renderer is mounted outside its provider');
  return client;
}

/**
 * One read request against the plugin's own Host route.
 *
 * The Host answers a named route for GET and HEAD only, so the operation and
 * its arguments travel in the query string rather than a request body. A
 * missing Session is omitted rather than sent as null, so the Host sees an
 * absent value.
 */
export async function callHost<T>(
  sessionId: string | null,
  operation: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  const query = new URLSearchParams({ operation });
  if (sessionId !== null) query.set('sessionId', sessionId);
  if (Object.keys(args).length > 0) query.set('args', JSON.stringify(args));
  const response = await fetch(`api/dsh-genui?${query.toString()}`, { method: 'GET' });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text === '' ? `genui: ${operation} failed (${String(response.status)})` : text);
  }
  return await response.json() as T;
}

/**
 * A stable caller bound to one operation.
 *
 * Components call `useRpc('loadData')` once and invoke the result repeatedly;
 * the returned function keeps one identity so effects do not re-run.
 */
export function useRpc<TArgs extends Record<string, unknown>, TResult>(
  operation: string,
): (args: TArgs) => Promise<TResult> {
  const client = useGenUi();
  return React.useCallback(
    (args: TArgs) => client.call<TResult>(operation, args),
    [client, operation],
  );
}

/** Open a URL outside the page. */
export function openExternalUrl(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Reveal streamed text at a readable pace.
 *
 * The reference SDK animated streaming text; the Harness page shows the
 * Markdown it is given, so the text passes through unchanged and the caller
 * keeps one call site.
 */
export function useRevealedText(text: string): string {
  return text;
}

/** Props a ported timeline row receives; the Harness mounts renderers directly. */
export interface PluginTimelineItemProps<TData> {
  readonly item: { readonly data: TData };
  readonly timestamp?: Date;
  readonly theme: Theme;
  readonly layout: { readonly platform: string; readonly compact: boolean };
}

/** A horizontal scroll container under its SDK name. */
export { ScrollView as SheetScrollView } from './rn';
