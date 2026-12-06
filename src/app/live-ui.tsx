/**
 * One compiled spec, drawn with its own state.
 *
 * The card owns its `$state`: a slider writes a value, the spec re-evaluates,
 * and the numbers change in place with no model call. Actions reach the outside
 * through the runtime context — `Send` writes into the composer, `Queue` adds to
 * the reply being built, `Copy` writes the clipboard — so this component never
 * needs to know which surface it is on.
 *
 * @module app/live-ui
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { evaluate, initialState } from '../core/index.js';
import type { Action, Diagnostic, Value } from '../core/types.js';
import { composeReply } from '../logic/reply.js';
import { THEME } from '../theme.js';
import { copyText, StyleSheet, Text, View } from '../dom/rn.js';
import { Icon } from '../dom/icon.js';
import { useToast } from '../dom/surfaces.js';
import { RenderNodes } from './render.js';
import { queueOf, setQueued as setQueuedFor, useReplyQueue } from './reply-queue.js';
import { UiRuntimeContext, type UiRuntime } from './runtime.js';
import { readStorage, writeStorage } from './web.js';
import { t } from './ui-text.js';

/** The stored `$state` values for one card, keyed by the card's identity. */
function readStoredValues(storageKey: string): Record<string, Value> {
  const raw = readStorage(storageKey);
  if (raw === null) return {};
  try {
    const saved: unknown = JSON.parse(raw);
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved as Record<string, Value>));
  } catch {
    return {};
  }
}

/**
 * Draw one compiled spec.
 *
 * @param props - the program, its initial data, and the outside callbacks.
 */
export function LiveUi({
  program,
  compileDiagnostics,
  source,
  stateKey,
  data,
  send,
  openFile,
  loadImage,
  readText,
  loadAudio,
  playAudio,
  sessionId,
  blockKey,
  onCopy,
}: {
  program: NonNullable<ReturnType<typeof import('../core/index.js').compileStreaming>['program']>;
  /** Diagnostics from compiling the source, shown beside the card. */
  compileDiagnostics: readonly Diagnostic[];
  /** The spec text, available from the card's source panel. */
  source: string;
  /** Identity for this card's stored `$state`. */
  stateKey: string;
  /** Files the spec loads, already read. */
  data: ReadonlyMap<string, unknown>;
  send(text: string): Promise<void>;
  openFile: UiRuntime['openFile'];
  loadImage: UiRuntime['loadImage'];
  readText: UiRuntime['readText'];
  loadAudio: UiRuntime['loadAudio'];
  playAudio: UiRuntime['playAudio'];
  /** The Session this card belongs to, or null in the gallery. */
  sessionId: string | null;
  /** Identity for this card's queued reply entries. */
  blockKey: string | null;
  /** Report a successful copy, when the surface has its own notice. */
  onCopy?(text: string): void;
}): ReactNode {
  const toast = useToast();
  const initial = useMemo(() => initialState(program, data as never), [program, data]);
  const [changed, setChanged] = useState(() => readStoredValues(stateKey));
  const state = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(initial).map(([name, value]) => [
          name,
          Object.hasOwn(changed, name) ? changed[name]! : value,
        ]),
      ),
    [initial, changed],
  );

  // A reload restores the values the user last set, so a card is not reset by
  // switching tabs.
  useEffect(() => {
    if (Object.keys(changed).length === 0) return;
    writeStorage(stateKey, JSON.stringify(changed));
  }, [stateKey, changed]);

  const setValue = useCallback(
    (name: string, value: Value) => {
      if (Object.hasOwn(initial, name)) setChanged((previous) => ({ ...previous, [name]: value }));
    },
    [initial],
  );

  const queueOwner = sessionId ?? 'local';
  const queue = useReplyQueue(queueOwner);
  const queuePrefix = blockKey ?? stateKey;
  const setQueued = useCallback(
    (id: string, text: string | null) => setQueuedFor(queueOwner, `${queuePrefix}:${id}`, text),
    [queueOwner, queuePrefix],
  );

  const runAction = useCallback(
    async (action: Action) => {
      switch (action.type) {
        case 'set':
          setValue(action.name, action.value);
          return;
        case 'queue': {
          const id = `queue:${action.text}`;
          const queued = queueOf(queueOwner).some((item) => item.id === `${queuePrefix}:${id}`);
          setQueued(id, queued ? null : action.text);
          return;
        }
        case 'send':
          await send(composeReply(queueOf(queueOwner).map((item) => item.text), action.text));
          return;
        case 'openUrl':
          window.open(action.url, '_blank', 'noopener,noreferrer');
          return;
        case 'copy':
          await copyText(action.text);
          if (onCopy === undefined) toast.show(t('card.copied'), { variant: 'success' });
          else onCopy('Copied');
          return;
      }
    },
    [onCopy, queueOwner, queuePrefix, send, setQueued, setValue, toast],
  );

  const runtime = useMemo<UiRuntime>(
    () => ({
      setValue,
      openFile,
      loadImage,
      readText,
      loadAudio,
      playAudio,
      answer: null,
      queue,
      setQueued,
      queued: (id) => queue.find((item) => item.id === `${queuePrefix}:${id}`)?.text ?? null,
      superseded: false,
      sessionId,
      blockKey,
      theme: THEME,
      compact: false,
      platform: 'web',
      async run(actions) {
        try {
          for (const action of actions) await runAction(action);
        } catch (cause) {
          toast.error(cause instanceof Error ? cause.message : String(cause));
        }
      },
    }),
    [
      setValue, openFile, loadImage, readText, loadAudio, playAudio,
      queue, queuePrefix, setQueued, sessionId, blockKey, runAction, toast,
    ],
  );

  const { roots, diagnostics } = useMemo(
    () => evaluate(program, state, data as never),
    [program, state, data],
  );
  const allDiagnostics = useMemo(
    () => [...compileDiagnostics, ...diagnostics],
    [compileDiagnostics, diagnostics],
  );

  return (
    <UiRuntimeContext.Provider value={runtime}>
      <View style={{ gap: 6, marginVertical: 4 }}>
        <View style={{ gap: 10 }}>
          <RenderNodes nodes={roots} isolate />
        </View>
        <SourceFooter source={source} diagnostics={allDiagnostics} />
      </View>
    </UiRuntimeContext.Provider>
  );
}

/** The spec source, one click away, with any warnings beside it. */
function SourceFooter({
  source,
  diagnostics,
}: {
  source: string;
  diagnostics: readonly Diagnostic[];
}): ReactNode {
  const [open, setOpen] = useState(false);
  const toast = useToast();

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10 }}>
        {diagnostics.length === 0 ? null : (
          <Text style={{ color: THEME.colors.statusWarning, fontSize: 11 }}>
            {t('card.warnings', { count: diagnostics.length })}
          </Text>
        )}
        <View
          role="button"
          tabIndex={0}
          onClick={() => setOpen((current) => !current)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, cursor: 'pointer' }}
        >
          <Icon name="Code" size={11} color={THEME.colors.foregroundMuted} />
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>
            {open ? t('card.hideSource') : t('card.source')}
          </Text>
        </View>
      </View>
      {open ? (
        <View
          style={{
            borderRadius: 8,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: THEME.colors.border,
            backgroundColor: THEME.colors.surface2,
            padding: 10,
            gap: 8,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>{t('card.specSource')}</Text>
            <View
              role="button"
              tabIndex={0}
              onClick={() => {
                void copyText(source).then(
                  () => toast.show(t('card.sourceCopied'), { variant: 'success' }),
                  () => toast.error(t('card.copyFailed')),
                );
              }}
              style={{ cursor: 'pointer' }}
            >
              <Icon name="Copy" size={12} color={THEME.colors.foregroundMuted} />
            </View>
          </View>
          <Text selectable style={{ color: THEME.colors.foreground, fontFamily: 'monospace', fontSize: 11.5 }}>
            {source}
          </Text>
          {diagnostics.map((item, index) => (
            <Text
              key={index}
              style={{
                color: item.severity === 'error'
                  ? THEME.colors.statusDanger
                  : THEME.colors.statusWarning,
                fontFamily: 'monospace',
                fontSize: 11,
              }}
            >
              {item.line}:{item.column} {item.severity}: {item.message}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}
