/**
 * The gallery page.
 *
 * One main-area page with three parts: a search and group list of every
 * component, the worked examples for the selected component, and a playground
 * where a spec can be edited and drawn live. Examples are bundled with the
 * plugin, so the page works without a Session or a model call.
 *
 * @module app/gallery
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { COMPONENTS, callSignature, type ComponentGroup, type ComponentName } from '../core/catalog.js';
import { componentHint } from './component-hints.js';
import { componentsIn, GALLERY_GROUPS, searchComponents } from '../logic/gallery-search.js';
import { THEME } from '../theme.js';
import { Icon } from '../dom/icon.js';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from '../dom/rn.js';
import { useGenUi } from '../dom/plugin.js';
import { ToastProvider, useToast } from '../dom/surfaces.js';
import { t } from './ui-text.js';
import { SpecBlockView } from './spec-block.js';

/** How many components the language has. */
const COMPONENT_COUNT = Object.keys(COMPONENTS).length;

/** The spec the playground opens with: a live estimate the user can move. */
const PLAYGROUND_SPEC = `$seats = 12
$plan = "Pro"
price = $plan == "Pro" ? 29 : 12
Card("Estimate", [
  Row([Choice($plan, ["Basic", "Pro"]), Slider($seats, 1, 50, label: "Seats")]),
  Row([
    Metric("Per seat", "$" + fmt(price)),
    Metric("Monthly total", "$" + fmt(price * $seats), tone: "good")
  ]),
  Button("Choose " + $plan, Send("Choose " + $plan + " with " + $seats + " seats"), variant: "primary")
])`;

/** Whether a name is one of the catalog's components. */
function isComponent(name: string): name is ComponentName {
  return Object.hasOwn(COMPONENTS, name);
}

/** The component an example file belongs to, from its name. */
function componentOfFile(file: string): ComponentName | null {
  const prefix = file.replace(/\.ui$/, '').split('-')[0] ?? '';
  return isComponent(prefix) ? prefix : null;
}

/**
 * The gallery page.
 *
 * @param props - the panel props the host passes; the page ignores them.
 */
export function GalleryPage(_props: unknown): ReactNode {
  return (
    <ToastProvider>
      <GalleryBody />
    </ToastProvider>
  );
}

/** The page body, inside the toast provider. */
function GalleryBody(): ReactNode {
  const client = useGenUi();
  const toast = useToast();
  const [files, setFiles] = useState<readonly string[]>([]);
  const [activeGroup, setActiveGroup] = useState<ComponentGroup>('Layout');
  const [selected, setSelected] = useState<ComponentName | null>(null);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'browse' | 'playground'>('browse');
  const [playground, setPlayground] = useState(PLAYGROUND_SPEC);

  useEffect(() => {
    let live = true;
    void client.call<{ names: readonly string[] }>('galleryList', {}).then(
      (result) => {
        if (live) setFiles(result.names);
      },
      () => {
        // A missing gallery folder leaves the catalog itself, which is enough
        // to browse and to open the playground.
        if (live) setFiles([]);
      },
    );
    return () => {
      live = false;
    };
  }, [client]);

  /** Example files grouped by the component they demonstrate. */
  const byComponent = useMemo(() => {
    const grouped = new Map<ComponentName, string[]>();
    for (const file of files) {
      const component = componentOfFile(file);
      if (component === null) continue;
      grouped.set(component, [...(grouped.get(component) ?? []), file]);
    }
    return grouped;
  }, [files]);

  /** Components matching the search text, or null when nothing is typed. */
  const matches = useMemo(() => {
    if (query.trim() === '') return null;
    return searchComponents(query, byComponent).map((entry) => entry.name);
  }, [byComponent, query]);

  /** The components the list shows right now. */
  const visible: readonly ComponentName[] = useMemo(() => {
    if (selected !== null) return [selected];
    if (matches !== null) return matches;
    return componentsIn(activeGroup);
  }, [activeGroup, matches, selected]);

  const examples = selected === null ? [] : byComponent.get(selected) ?? [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: THEME.colors.surface0 }}
      contentContainerStyle={{ padding: 24, gap: 16, maxWidth: 1040, width: '100%', alignSelf: 'center' }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <View style={{ gap: 2, flex: 1 }}>
          <Text style={{ color: THEME.colors.foreground, fontSize: 20, fontWeight: '700' }}>
            {t('gallery.title')}
          </Text>
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>
            {t('gallery.subtitle', { components: COMPONENT_COUNT, examples: files.length })}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['browse', 'playground'] as const).map((tab) => (
            <TabButton key={tab} label={tab === 'browse' ? t('gallery.browse') : t('gallery.playground')}
              active={mode === tab} onPress={() => setMode(tab)} />
          ))}
        </View>
      </View>

      {mode === 'playground' ? (
        <View style={{ gap: 12 }}>
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>
            {t('gallery.hint')}
          </Text>
          <TextInput
            multiline
            value={playground}
            onChangeText={setPlayground}
            style={{
              minHeight: 160,
              borderRadius: 10,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: THEME.colors.border,
              backgroundColor: THEME.colors.surface1,
              color: THEME.colors.foreground,
              fontFamily: 'monospace',
              fontSize: 12.5,
              padding: 12,
            }}
          />
          <SpecBlockView
            code={playground}
            complete
            stateKey="dsh.genui.playground"
            scope="gallery"
            send={async (text) => {
              toast.show(t('gallery.wouldSend', { text }));
            }}
          />
        </View>
      ) : (
        <>
          <TextInput
            value={query}
            onChangeText={(next) => {
              setQuery(next);
              if (next.trim() !== '') setSelected(null);
            }}
            placeholder={t('gallery.search', { count: COMPONENT_COUNT })}
            placeholderTextColor={THEME.colors.foregroundMuted}
            style={{
              borderRadius: 8,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: THEME.colors.border,
              backgroundColor: THEME.colors.surface1,
              color: THEME.colors.foreground,
              paddingHorizontal: 12,
              paddingVertical: 8,
              fontSize: 13,
            }}
          />

          <ScrollView horizontal>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              {GALLERY_GROUPS.map((group) => (
                <TabButton
                  key={group}
                  label={t(`group.${group}` as 'group.Layout')}
                  active={selected === null && query.trim() === '' && activeGroup === group}
                  onPress={() => {
                    setActiveGroup(group);
                    setSelected(null);
                    setQuery('');
                  }}
                />
              ))}
            </View>
          </ScrollView>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {visible.map((name) => (
              <Pressable
                key={name}
                onPress={() => setSelected(selected === name ? null : name)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 999,
                  borderWidth: StyleSheet.hairlineWidth,
                  borderColor: selected === name ? THEME.colors.accent : THEME.colors.border,
                  backgroundColor: selected === name ? THEME.colors.accent : THEME.colors.surface1,
                }}
              >
                <Text style={{
                  color: selected === name ? THEME.colors.accentForeground : THEME.colors.foreground,
                  fontSize: 12,
                }}>
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>

          {visible.length === 0 ? (
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>
              {t('gallery.noMatch', { query: query.trim() })}
            </Text>
          ) : null}

          {selected === null ? (
            <View style={{ gap: 6 }}>
              {visible.map((name) => (
                <Text key={name} style={{ color: THEME.colors.foregroundMuted, fontFamily: 'monospace', fontSize: 12 }}>
                  {callSignature(name, COMPONENTS[name])}{componentHint(name) === '' ? '' : `：${componentHint(name)}`}
                </Text>
              ))}
            </View>
          ) : examples.length === 0 ? (
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>
              {t('gallery.noExample', { name: selected })}
            </Text>
          ) : (
            examples.map((file) => (
              <ExampleCard key={file} file={file} onSend={(text) => {
                toast.show(t('gallery.wouldSend', { text }));
              }} />
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}

/** One tab or filter chip. */
function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }): ReactNode {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: active ? THEME.colors.accent : THEME.colors.surface1,
      }}
    >
      <Text style={{
        color: active ? THEME.colors.accentForeground : THEME.colors.foreground,
        fontSize: 12.5,
        fontWeight: '600',
      }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** One worked example, drawn live from its bundled spec. */
function ExampleCard({ file, onSend }: { file: string; onSend: (text: string) => void }): ReactNode {
  const client = useGenUi();
  const [source, setSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void client.call<{ source: string }>('galleryGet', { name: file }).then(
      (result) => {
        if (live) setSource(result.source);
      },
      (cause: unknown) => {
        if (live) setError(cause instanceof Error ? cause.message : String(cause));
      },
    );
    return () => {
      live = false;
    };
  }, [client, file]);

  const send = useCallback(async (text: string) => onSend(text), [onSend]);

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name="Code" size={12} color={THEME.colors.foregroundMuted} />
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5, fontFamily: 'monospace' }}>
          {file}
        </Text>
      </View>
      {error !== null ? (
        <Text style={{ color: THEME.colors.statusDanger, fontSize: 12 }}>{error}</Text>
      ) : source === null ? (
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12 }}>{t('gallery.reading')}</Text>
      ) : (
        <SpecBlockView
          code={source}
          complete
          stateKey={`dsh.genui.gallery:${file}`}
          scope="gallery"
          send={send}
        />
      )}
    </View>
  );
}
