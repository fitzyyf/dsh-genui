/**
 * The bundled example specs.
 *
 * The gallery ships worked examples as plain `.ui` files next to the plugin.
 * This module lists them, reads one by name, and resolves a file an example
 * loads — always inside the gallery folder, so an example cannot read the
 * user's filesystem through the page.
 *
 * @module host/gallery
 */
import { readFile, readdir, realpath } from 'node:fs/promises';
import path from 'node:path';
import { parseDataFile, type LoadedData } from '../core/index.js';

/** Largest example spec the page may read. */
const MAX_SPEC_BYTES = 64 * 1024;
/** Largest data file an example may load. */
const MAX_DATA_BYTES = 1024 * 1024;

/** Media types an example may show. */
const IMAGE_TYPES: Readonly<Record<string, string>> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
};

/** The refusal an example gets for a path outside the gallery. */
const REFUSAL = 'examples can only load files inside the gallery folder';

/** Whether `target` is strictly inside `root` after resolution. */
function contains(root: string, target: string): boolean {
  const resolvedRoot = path.resolve(root);
  const resolvedTarget = path.resolve(target);
  if (resolvedRoot === resolvedTarget) return false;
  const relative = path.relative(resolvedRoot, resolvedTarget);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`)
    && !path.isAbsolute(relative);
}

/** A media payload, or why it could not be read. */
type LoadedMedia =
  | { readonly ok: true; readonly dataUrl: string }
  | { readonly ok: false; readonly error: string };

/** The gallery reads the page may ask for. */
export interface GalleryReader {
  /** Every example file name, sorted. */
  list(): Promise<string[]>;
  /** One example's spec source. */
  read(name: string): Promise<string>;
  /** A data file an example loads. */
  data(requested: string, raw: boolean): Promise<LoadedData>;
  /** An image an example shows. */
  image(requested: string): Promise<LoadedMedia>;
  /** A recording an example plays. */
  audio(requested: string): Promise<LoadedMedia>;
}

/**
 * Build the gallery reader.
 *
 * @param root - the folder holding the example files.
 */
export function createGalleryReader(root: string): GalleryReader {
  /** Read one file inside the gallery folder, refusing anything outside it. */
  const readInside = async (requested: string, maxBytes: number): Promise<
    { ok: true; body: Buffer } | { ok: false; error: string }
  > => {
    const target = path.resolve(root, requested);
    if (!contains(root, target)) return { ok: false, error: REFUSAL };
    let realRoot: string;
    let realTarget: string;
    try {
      [realRoot, realTarget] = await Promise.all([realpath(root), realpath(target)]);
    } catch {
      return { ok: false, error: 'file not found' };
    }
    if (!contains(realRoot, realTarget)) return { ok: false, error: REFUSAL };
    const body = await readFile(realTarget);
    if (body.byteLength > maxBytes) {
      return { ok: false, error: `${String(body.byteLength)} bytes is over the ${String(maxBytes)}-byte limit` };
    }
    return { ok: true, body };
  };

  return {
    async list() {
      try {
        const entries = await readdir(root, { withFileTypes: true });
        return entries
          .filter((entry) => entry.isFile() && entry.name.endsWith('.ui'))
          .map((entry) => entry.name)
          .sort((a, b) => a.localeCompare(b));
      } catch {
        return [];
      }
    },
    async read(name) {
      // A name is a file in the gallery, never a path.
      if (name.includes('/') || name.includes('\\') || name.startsWith('.')) {
        throw new Error('an example name is a plain file name');
      }
      const file = await readInside(name, MAX_SPEC_BYTES);
      if (!file.ok) throw new Error(file.error);
      return file.body.toString('utf8');
    },
    async data(requested, raw) {
      const file = await readInside(requested, MAX_DATA_BYTES);
      if (!file.ok) return file;
      const content = file.body.toString('utf8');
      if (raw) return { ok: true, value: content.replace(/^\uFEFF/, '') };
      return parseDataFile(requested, content);
    },
    async image(requested) {
      const extension = /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? '';
      const mime = IMAGE_TYPES[extension];
      if (mime === undefined) return { ok: false, error: 'only png, jpeg, gif, webp or svg images can be shown' };
      const file = await readInside(requested, 5 * 1024 * 1024);
      if (!file.ok) return file;
      return { ok: true, dataUrl: `data:${mime};base64,${file.body.toString('base64')}` };
    },
    async audio(requested) {
      const extension = /\.([^./\\]+)$/.exec(requested)?.[1]?.toLowerCase() ?? '';
      const types: Readonly<Record<string, string>> = {
        wav: 'audio/wav', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', flac: 'audio/flac',
      };
      const mime = types[extension];
      if (mime === undefined) return { ok: false, error: 'only wav, mp3, m4a, ogg or flac recordings can be played' };
      const file = await readInside(requested, 25 * 1024 * 1024);
      if (!file.ok) return file;
      return { ok: true, dataUrl: `data:${mime};base64,${file.body.toString('base64')}` };
    },
  };
}
