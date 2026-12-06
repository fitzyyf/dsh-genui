/**
 * Confined file reads for specs.
 *
 * A spec may name a file to load: `Load("report.json")`, `Image("shot.png")`.
 * The model writes that path, so the reader treats it as untrusted input and
 * confines every read to an allowlisted root: the Session's working directory,
 * a per-Session scratch directory under the system temp folder, the temp folder
 * itself, and any folder the user added in settings.
 *
 * Containment is checked on canonical paths, so a symlink cannot walk out of an
 * allowed root, and the file is opened with `O_NOFOLLOW` after that check so a
 * path swapped between the check and the read cannot either.
 */
import { constants } from 'node:fs';
import { mkdir, open, realpath } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { parseDataFile, type LoadedData } from '../core/index.js';
import type { GenUiSettings, SettingsHandle } from './settings.js';

/** Largest text file a spec may load. */
const MAX_DATA_BYTES = 2 * 1024 * 1024;
/** Largest image a spec may show. */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** Largest recording a spec may play. */
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

/** Media types a spec may show, by extension. */
const IMAGE_TYPES: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  avif: 'image/avif',
};

/** Recording types a spec may play, by extension. */
const AUDIO_TYPES: Readonly<Record<string, string>> = {
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  flac: 'audio/flac',
  webm: 'audio/webm',
  caf: 'audio/x-caf',
};

/** A text file's content, or why it could not be read. */
type FileContent =
  | { readonly ok: true; readonly content: string; readonly encoding: 'utf8' | 'base64' }
  | { readonly ok: false; readonly error: string };

/** A media payload, or why it could not be read. */
export type LoadedMedia =
  | { readonly ok: true; readonly dataUrl: string }
  | { readonly ok: false; readonly error: string; readonly off?: boolean };

/** What a refused read tells the model. */
const REFUSAL =
  "only files in this Session's working directory, its scratch directory, the system temp folder, or a folder added in Inline UI settings can be loaded";

/** The reads the route and the tool both call. */
export interface DataReader {
  /** Read a text file and parse it, or return its text when `raw` is set. */
  read(sessionId: string | null, requested: string, raw: boolean): Promise<LoadedData>;
  /** Read an image as a data URL. */
  image(sessionId: string | null, requested: string): Promise<LoadedMedia>;
  /** Read a recording as a data URL. */
  audio(sessionId: string | null, requested: string): Promise<LoadedMedia>;
  /** The loader the spec checker uses. */
  readonly loader: (request: { readonly path: string; readonly raw?: boolean }) => Promise<LoadedData>;
}

/** Where a Session's reads may land. */
export interface ReadScope {
  /** The Session's working directory, when it has one. */
  readonly workspace: string | null;
  /** The Session's own scratch directory. */
  readonly scratch: string;
  /** Folders the user added in settings. */
  readonly extra: readonly string[];
}

/**
 * The scratch root every Session writes into.
 *
 * The model is told this absolute path, so a command it runs and a spec it
 * writes agree on where a report lives.
 */
export function scratchDirOf(): string {
  return path.join(os.tmpdir(), 'dsh-genui');
}

/** The scratch root, one directory per Session. */
function scratchRoot(sessionId: string): string {
  const safe = sessionId.replace(/[^A-Za-z0-9._-]/g, '_');
  return path.join(scratchDirOf(), safe);
}

/** Whether `target` is strictly inside `root` after resolution. */
function contains(root: string, target: string): boolean {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  if (resolvedRoot === resolvedTarget) return false;
  const relative = path.relative(resolvedRoot, resolvedTarget);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`)
    && !path.isAbsolute(relative);
}

/** The result of one confined read attempt. */
type Attempt =
  | { readonly ok: true; readonly content: string; readonly encoding: 'utf8' | 'base64' }
  | { readonly ok: false; readonly error: string; readonly outside?: boolean };

/**
 * Read one file inside one allowed root.
 *
 * Both paths are resolved before containment is checked, and the file is
 * opened without following a final symlink, so the check and the read agree on
 * which file is being read.
 */
async function readInside(root: string, target: string, requested: string, maxBytes: number): Promise<Attempt> {
  if (!contains(root, target)) return { ok: false, error: REFUSAL, outside: true };

  let realRoot: string;
  try {
    realRoot = await realpath(root);
  } catch {
    return { ok: false, error: REFUSAL };
  }

  let realTarget: string;
  try {
    realTarget = await realpath(target);
  } catch (cause) {
    return { ok: false, error: missingOr(cause) };
  }

  if (!contains(realRoot, realTarget)) return { ok: false, error: REFUSAL, outside: true };

  const flags = constants.O_RDONLY
    | (typeof constants.O_NOFOLLOW === 'number' ? constants.O_NOFOLLOW : 0);
  let handle;
  try {
    handle = await open(realTarget, flags);
    const info = await handle.stat();
    if (!info.isFile()) return { ok: false, error: 'not a regular file' };
    if (info.size > maxBytes) return { ok: false, error: `${String(info.size)} bytes is over the ${String(maxBytes)}-byte limit` };
    const extension = extensionOf(requested);
    const binary = (Object.hasOwn(IMAGE_TYPES, extension) && extension !== 'svg')
      || Object.hasOwn(AUDIO_TYPES, extension);
    const bytes = await handle.readFile();
    return {
      ok: true,
      content: binary ? bytes.toString('base64') : bytes.toString('utf8'),
      encoding: binary ? 'base64' : 'utf8',
    };
  } catch (cause) {
    return { ok: false, error: missingOr(cause) };
  } finally {
    await handle?.close().catch(() => undefined);
  }
}

/** A short message for a missing file, or the underlying error. */
function missingOr(cause: unknown): string {
  const code = typeof cause === 'object' && cause !== null && 'code' in cause ? cause.code : null;
  if (code === 'ENOENT' || code === 'ENOTDIR') return 'file not found';
  return cause instanceof Error ? cause.message : String(cause);
}

/** The lowercased extension of a requested path. */
function extensionOf(requested: string): string {
  return /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? '';
}

/**
 * Resolve a requested path against the allowed roots.
 *
 * A relative path is tried in the working directory first, then the scratch
 * directory; an absolute path is tried in each root in turn. The first root
 * that contains the target decides, so a refusal names the real reason instead
 * of a generic failure.
 */
function attemptsFor(scope: ReadScope, requested: string): { root: string; target: string }[] {
  const roots = [scope.workspace, scope.scratch, os.tmpdir(), ...scope.extra]
    .filter((root): root is string => typeof root === 'string' && root !== '');
  if (path.isAbsolute(requested)) {
    const target = path.resolve(requested);
    return roots.filter((root) => contains(root, target)).map((root) => ({ root, target }));
  }
  return roots
    .map((root) => ({ root, target: path.resolve(root, requested) }))
    .filter((attempt) => contains(attempt.root, attempt.target));
}

/** Read one file from the allowed roots. */
async function readScoped(scope: ReadScope, requested: string, maxBytes: number): Promise<FileContent> {
  const attempts = attemptsFor(scope, requested);
  if (attempts.length === 0) return { ok: false, error: REFUSAL };
  let first: FileContent | undefined;
  for (const attempt of attempts) {
    const result = await readInside(attempt.root, attempt.target, requested, maxBytes);
    if (result.ok) return result;
    if (result.outside === true) return { ok: false, error: REFUSAL };
    first ??= { ok: false, error: result.error };
  }
  return first ?? { ok: false, error: REFUSAL };
}

/** Read and parse a text file. */
async function readData(scope: ReadScope, requested: string, raw: boolean): Promise<LoadedData> {
  const file = await readScoped(scope, requested, MAX_DATA_BYTES);
  if (!file.ok) return file;
  if (file.encoding !== 'utf8') return { ok: false, error: 'not a text file' };
  if (raw) return { ok: true, value: file.content.replace(/^\uFEFF/, '') };
  return parseDataFile(requested, file.content);
}

/** Read one media file as a data URL. */
async function readMedia(
  scope: ReadScope,
  requested: string,
  types: Readonly<Record<string, string>>,
  maxBytes: number,
  noun: string,
): Promise<LoadedMedia> {
  const extension = extensionOf(requested);
  if (!Object.hasOwn(types, extension)) {
    return { ok: false, error: `only ${Object.keys(types).join(', ')} ${noun} can be shown` };
  }
  const file = await readScoped(scope, requested, maxBytes);
  if (!file.ok) return file;
  const base64 = file.encoding === 'base64'
    ? file.content
    : Buffer.from(file.content, 'utf8').toString('base64');
  return { ok: true, dataUrl: `data:${types[extension]!};base64,${base64}` };
}

/**
 * Build the reader the plugin serves reads through.
 *
 * @param settings - the settings handle, read on every request so a changed
 *   folder list takes effect without a restart.
 * @param workspaceOf - resolves a Session's working directory; a Session the
 *   caller cannot address has none, which narrows the allowed roots.
 */
export function createDataReader(
  settings: SettingsHandle,
  workspaceOf: (sessionId: string | null) => string | null,
  galleryRoot?: string,
): DataReader {
  const scopeOf = (sessionId: string | null): ReadScope => {
    const current: GenUiSettings = settings.get();
    const scratch = sessionId === null ? path.join(os.tmpdir(), 'dsh-genui', 'gallery') : scratchRoot(sessionId);
    return {
      workspace: workspaceOf(sessionId),
      scratch,
      extra: current.extraFolders,
    };
  };

  return {
    async read(sessionId, requested, raw) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => undefined);
      return await readData(scope, requested, raw);
    },
    async image(sessionId, requested) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => undefined);
      return await readMedia(scope, requested, IMAGE_TYPES, MAX_IMAGE_BYTES, 'images');
    },
    async audio(sessionId, requested) {
      const scope = scopeOf(sessionId);
      await mkdir(scope.scratch, { recursive: true }).catch(() => undefined);
      return await readMedia(scope, requested, AUDIO_TYPES, MAX_AUDIO_BYTES, 'recordings');
    },
    // The checker runs before a card exists, so it has no Session: a relative
    // path resolves against the gallery's own data first, then the temp folder.
    // That is what lets a bundled example be checked in place.
    loader: async (request) => {
      const scope = scopeOf(null);
      const galleryScope: ReadScope = galleryRoot === undefined
        ? scope
        : { workspace: galleryRoot, scratch: scope.scratch, extra: scope.extra };
      const fromGallery = await readData(galleryScope, request.path, request.raw === true);
      if (fromGallery.ok || galleryRoot === undefined) return fromGallery;
      return await readData(scope, request.path, request.raw === true);
    },
  };
}
