/**
 * The two Chat fence layers.
 *
 * A ```ui block renders as an interactive card; an ```app block renders as a
 * sandboxed mini page. Both replace the plain code block Chat would otherwise
 * draw for that language, and both follow one rule: while the message streams,
 * show that something is being built rather than a half-parsed spec; once it
 * settles, compile it and draw the result.
 *
 * Chat passes the fence's own props — `lang`, `code`, `streaming`, `meta`, and
 * the inner code block as `children`. These layers read none of the DOM around
 * them, so they compose with any other fence layer.
 *
 * @module app/fence
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useGenUi } from '../dom/plugin.js';
import { StyleSheet, Text, View } from '../dom/rn.js';
import { ToastProvider, useToast } from '../dom/surfaces.js';
import { THEME } from '../theme.js';
import type { FileScope } from './loaders.js';
import { OrderFence } from './order-hosts.js';
import { readSnapshot } from './order-model.js';
import { t } from './ui-text.js';
import { SpecBlockView } from './spec-block.js';
import { canRenderWebIframe, mountSandboxedAppIframe } from './web.js';

/** The composer actions Chat supplies to a session-scope slot entry. */
export interface ComposerActions {
  /** Replace the whole draft with plain text. */
  setDraft(text: string): void;
  /** Submit the current draft. */
  submit(): void;
}

/** What Chat passes to one fence layer. */
export interface GenUiFenceProps {
  /** The lowercased fence language. */
  readonly lang: string;
  /** The fence body, without the delimiters. */
  readonly code: string;
  /** Whether the message carrying this fence is still arriving. */
  readonly streaming: boolean;
  /** The rest of the info string, when the spec carries one. */
  readonly meta?: string;
  /** The plain code block Chat drew; unused here, kept so the prop shape matches. */
  readonly children?: ReactNode;
  /** The composer this Session's replies go through; absent outside a Session. */
  readonly inputActions?: ComposerActions;
}

/**
 * A live card for one `ui` fence.
 *
 * @param props - the fence Chat passed.
 */
/**
 * The order board as a fence.
 *
 * A reply asks for the board with an `orders` fence. The fence body carries the
 * rows, so a reply that just read them from a tool draws the real board rather
 * than a demonstration one:
 *
 * ````text
 * ```orders
 * {"days":[{"date":"2026-12-01","orders":1200,"paid":1160,"refunded":30,"gmv":312000}]}
 * ```
 * ````
 *
 * An empty body draws the demonstration set. A body that does not parse draws
 * the reason and the demo board beneath it, so the reply still shows something.
 *
 * @param props - the fence Chat passed.
 */
export function OrdersFenceLayer({ code, streaming, onOpenRight }: GenUiFenceProps & { readonly onOpenRight?: () => void }): ReactNode {
  const client = useGenUi();
  const parsed = useMemo(
    () => (code.trim() === '' ? null : readSnapshot(code, '回复内数据')),
    [code],
  );
  const sessionId = client.sessionId ?? 'default';
  if (streaming) return <Building />;
  if (parsed === null) return <OrderFence sessionId={sessionId} onOpenRight={onOpenRight} />;
  if (!parsed.ok) {
    return (
      <View style={{ gap: 8, marginVertical: 6 }}>
        <View
          style={{
            borderRadius: 10,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: THEME.colors.statusDanger,
            backgroundColor: THEME.colors.surface1,
            padding: 12,
            gap: 4,
          }}
        >
          <Text style={{ color: THEME.colors.statusDanger, fontSize: 12.5, fontWeight: '600' }}>
            订单数据无法读取
          </Text>
          <Text selectable style={{ color: THEME.colors.foregroundMuted, fontSize: 12 }}>
            {parsed.error}
          </Text>
        </View>
        <OrderFence sessionId={sessionId} onOpenRight={onOpenRight} />
      </View>
    );
  }
  return <OrderFence data={parsed.value} sessionId={sessionId} onOpenRight={onOpenRight} />;
}

export function UiFenceLayer(props: GenUiFenceProps): ReactNode {
  return (
    <ToastProvider>
      <UiFenceBody {...props} />
    </ToastProvider>
  );
}

/** The body reads toasts, so it must sit inside the provider. */

/** The card, inside the toast provider so its actions can report failures. */
function UiFenceBody({ code, streaming, inputActions }: GenUiFenceProps): ReactNode {
  const client = useGenUi();
  const scope = useMemo<FileScope>(
    () => (client.sessionId === null ? 'gallery' : { sessionId: client.sessionId }),
    [client.sessionId],
  );
  const stateKey = `dsh.genui:${client.sessionId ?? 'gallery'}:${hash(code)}`;
  const toast = useToast();

  // A button that carries `Send` is the user's reply, so it takes the same path
  // as typing: the text lands in the composer and is submitted from there.
  const send = useCallback(
    async (text: string) => {
      if (inputActions === undefined) {
        toast.error('Replies need an open conversation');
        return;
      }
      inputActions.setDraft(text);
      inputActions.submit();
    },
    [inputActions, toast],
  );

  return (
    <SpecBlockView
      code={code}
      complete={!streaming}
      stateKey={stateKey}
      scope={scope}
      send={send}
    />
  );
}

/** A stable short identity for one spec, so its state survives a re-render. */
function hash(source: string): string {
  let value = 0x811c9dc5;
  for (let index = 0; index < source.length; index++) {
    value ^= source.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return (value >>> 0).toString(36);
}

/**
 * A sandboxed page for one `app` fence.
 *
 * The page runs in an iframe with `sandbox="allow-scripts"` and a policy that
 * blocks network access, so it cannot read this page's data or call out. Its
 * height follows its own content.
 *
 * @param props - the fence Chat passed.
 */
export function AppFenceLayer({ code, streaming }: GenUiFenceProps): ReactNode {
  const host = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(200);
  const [error, setError] = useState<string | null>(null);
  const supported = canRenderWebIframe();

  useEffect(() => {
    if (streaming || !supported || host.current === null) return;
    setError(null);
    return mountSandboxedAppIframe(host.current, {
      html: code,
      theme: THEME,
      height,
      onHeight: setHeight,
      onError: setError,
    });
  }, [streaming, code, supported, height]);

  if (streaming) return <Building />;

  return (
    <View style={{ gap: 6, marginVertical: 4 }}>
      <View
        style={{
          borderRadius: 12,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: THEME.colors.border,
          backgroundColor: THEME.colors.surface1,
          padding: 12,
          gap: 6,
        }}
      >
        {supported ? (
          <View ref={host} style={{ width: '100%', minHeight: height }} />
        ) : (
          <Text selectable style={{ color: THEME.colors.foreground, fontFamily: 'monospace', fontSize: 11.5 }}>
            {code}
          </Text>
        )}
        {error === null ? null : (
          <Text style={{ color: THEME.colors.statusDanger, fontSize: 11.5 }}>{error}</Text>
        )}
      </View>
    </View>
  );
}

/** What a fence shows while its message is still arriving. */
function Building(): ReactNode {
  return (
    <View
      style={{
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: THEME.colors.border,
        backgroundColor: THEME.colors.surface1,
        padding: 16,
      }}
    >
      <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>Building UI…</Text>
    </View>
  );
}
