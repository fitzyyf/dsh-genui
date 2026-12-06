/**
 * One spec, compiled and drawn.
 *
 * Both surfaces that show a spec — a Chat fence and a gallery example — go
 * through this component, so a fix to compiling, state, or drawing lands once.
 * The component keeps the last spec that compiled, so a partially typed spec in
 * the playground keeps showing the previous card instead of flashing an error.
 *
 * @module app/spec-block
 */
import React, { useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { compileStreaming, evaluate, initialState } from '../core/index.js';
import type { Diagnostic } from '../core/types.js';
import { THEME } from '../theme.js';
import { useToast } from '../dom/surfaces.js';
import { StyleSheet, Text, View } from '../dom/rn.js';
import { useAudioLoader, useImageLoader, useLoadedData, useTextLoader, type FileScope } from './loaders.js';
import { LiveUi } from './live-ui.js';
import { t } from './ui-text.js';

/**
 * Compile a spec and draw it.
 *
 * @param props - the spec source, its identity, and how its actions behave.
 */
export function SpecBlockView({
  code,
  complete,
  stateKey,
  scope,
  send,
}: {
  code: string;
  /** Whether the source is final; a streaming source shows progress instead of an error. */
  complete: boolean;
  /** Stable identity for this spec's `$state`, so an edit keeps the values it did not touch. */
  stateKey: string;
  /** Which files the spec may read: a Session's, or the gallery's own. */
  scope: FileScope;
  send(text: string): Promise<void>;
}): ReactNode {
  const toast = useToast();
  const result = useMemo(() => compileStreaming(code), [code]);
  const lastGood = useRef(result.program === null ? null : result);
  if (result.program !== null) lastGood.current = result;
  const shown = lastGood.current;

  const data = useLoadedData(scope, shown?.program ?? null);
  const loadImage = useImageLoader(scope);
  const readText = useTextLoader(scope);
  const loadAudio = useAudioLoader(scope);

  if (shown === null || shown.program === null) {
    if (!complete) return <Building />;
    return <Broken diagnostics={result.diagnostics} />;
  }

  const sessionId = scope === 'gallery' ? null : scope.sessionId;

  return (
    <LiveUi
      program={shown.program}
      compileDiagnostics={result.complete ? result.diagnostics : []}
      source={code}
      stateKey={stateKey}
      data={data}
      send={send}
      openFile={null}
      loadImage={loadImage}
      readText={readText}
      loadAudio={loadAudio}
      playAudio={null}
      sessionId={sessionId}
      blockKey={scope === 'gallery' ? null : stateKey}
      onCopy={(text) => toast.show(text, { variant: 'success' })}
    />
  );
}

/** What a spec shows while its source is still arriving. */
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
      <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>{t('card.building')}</Text>
    </View>
  );
}

/** What a spec shows when it does not compile. */
function Broken({ diagnostics }: { diagnostics: readonly Diagnostic[] }): ReactNode {
  return (
    <View
      style={{
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: THEME.colors.statusDanger,
        backgroundColor: THEME.colors.surface1,
        padding: 12,
        gap: 6,
      }}
    >
      <Text style={{ color: THEME.colors.statusDanger, fontSize: 12.5, fontWeight: '600' }}>
        {t('card.broken')}
      </Text>
      {diagnostics.map((item, index) => (
        <Text
          key={index}
          selectable
          style={{ color: THEME.colors.foregroundMuted, fontFamily: 'monospace', fontSize: 11.5 }}
        >
          {item.line}:{item.column} {item.severity}: {item.message}
        </Text>
      ))}
    </View>
  );
}

export { evaluate, initialState };
