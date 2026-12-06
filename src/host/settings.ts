/**
 * Plugin settings: what the model is told and what the page may read.
 *
 * Three choices belong to the user, so they live in the profile rather than in
 * the patch: whether new sessions learn the UI language, whether the plugin may
 * call the web, and which folders beyond the workspace a spec may load. The
 * patch carries defaults; a saved value wins.
 */
import os from 'node:os';
import path from 'node:path';
import type { Context } from '@deepseek-ai/cordis';

/** The saved preferences. */
export interface GenUiSettings {
  /** Append the component reference to new sessions' system prompt. */
  readonly autoInstructions: boolean;
  /** Allow Wikimedia photo search, Photon geocoding, and map tiles. */
  readonly webLookups: boolean;
  /** Absolute folders, besides the workspace, that a spec may read. */
  readonly extraFolders: readonly string[];
}

/** Defaults used until the user saves a value. */
const DEFAULTS: GenUiSettings = {
  autoInstructions: true,
  webLookups: true,
  extraFolders: [],
};

/** The service name the saved preferences live under. */
const NAMESPACE = 'dsh-genui';

/** A settings handle bound to the current profile. */
export interface SettingsHandle {
  /** The current settings. */
  get(): GenUiSettings;
  /** Apply a patch and persist it. */
  update(patch: Partial<GenUiSettings>): void;
}

/**
 * Bind the settings service.
 *
 * The profile's settings service is optional: a deployment without it runs on
 * the defaults, and a spec still renders. That keeps the plugin usable in a
 * bare composition without pretending a preference was saved.
 *
 * @param ctx - the plugin context.
 * @returns the handle the plugin reads settings through.
 */
export function readSettings(ctx: Context): SettingsHandle {
  let current: GenUiSettings = DEFAULTS;
  const service = ctx.get('settings') as {
    readonly get?: (namespace: string) => unknown;
    readonly set?: (namespace: string, value: unknown) => void;
    readonly watch?: (namespace: string, listener: (value: unknown) => void) => () => void;
  } | undefined;

  if (service?.get !== undefined) {
    try {
      current = normalize(service.get(NAMESPACE));
    } catch {
      current = DEFAULTS;
    }
  }

  if (service?.watch !== undefined) {
    ctx.effect(() => service.watch?.(NAMESPACE, (value) => {
      current = normalize(value);
    }), 'inline-ui: settings watch');
  }

  return {
    get: () => current,
    update(patch) {
      current = normalize({ ...current, ...patch });
      try {
        service?.set?.(NAMESPACE, current);
      } catch {
        // A deployment without writable settings keeps the in-memory value for
        // this run; the page reports what it applied.
      }
    },
  };
}

/** Accept a stored value, falling back per field. */
function normalize(value: unknown): GenUiSettings {
  if (typeof value !== 'object' || value === null) return DEFAULTS;
  const record = value as Record<string, unknown>;
  return {
    autoInstructions: typeof record.autoInstructions === 'boolean'
      ? record.autoInstructions
      : DEFAULTS.autoInstructions,
    webLookups: typeof record.webLookups === 'boolean' ? record.webLookups : DEFAULTS.webLookups,
    extraFolders: Array.isArray(record.extraFolders)
      ? record.extraFolders
        .filter((entry): entry is string => typeof entry === 'string')
        .map(expandHome)
        .filter((folder) => path.isAbsolute(folder))
      : DEFAULTS.extraFolders,
  };
}

/** Expand a leading `~` so a saved folder survives a different home layout. */
export function expandHome(requested: string): string {
  if (requested === '~') return os.homedir();
  if (requested.startsWith('~/')) return path.join(os.homedir(), requested.slice(1));
  return requested;
}
