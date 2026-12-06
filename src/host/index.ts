/**
 * Inline UI — Host half.
 *
 * Gives agents a small UI language for their answers: a fenced `ui` block
 * becomes an interactive card in the Chat transcript, and an `app` block
 * becomes a sandboxed mini page. This half owns what the browser cannot decide
 * alone:
 *
 * - the component reference the model reads, as one system-prompt section;
 * - an optional `render_ui` tool that checks a spec before the reply ships;
 * - one HTTP route for file reads, web lookups, and repository state, so the
 *   browser never touches the filesystem;
 * - the gallery of worked examples the panel browses.
 *
 * The browser half compiles and draws; nothing here renders.
 *
 * @module index
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { GenUiOperation, GenUiRequest } from '../contract.js';
import { buildFullInstructions } from '../instructions.js';
import { checkSpec, type ProjectReader } from '../fallback.js';
import { createDataReader, scratchDirOf } from './data-read.js';
import { createGalleryReader } from './gallery.js';
import { createProjectReader } from './project.js';
import { createWebLookups } from './lookups.js';
import { readSettings } from './settings.js';
import { renderUiTool } from './tool.js';

/** Section name the prompt contribution registers under. */
const SECTION = 'inline-ui';

/** Bundled example specs, a sibling folder of the built module. */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const GALLERY_DIR = path.join(HERE, 'gallery');

/** The largest argument string the route accepts, which bounds one request. */
const MAX_ARGS_CHARS = 256 * 1024;

/** Services this plugin needs before it activates. */
export const inject = ['tools', 'systemPrompt', 'webServer', 'agents'];

/** The slice of the plugin context this half calls. */
interface HostContext {
  /** Read one optional service by name. */
  get(name: string): unknown;
  /** Register a resource whose cleanup runs when the plugin unloads. */
  effect(setup: () => (() => void) | void, label?: string): void;
  readonly tools: { register(definition: unknown): void };
  readonly systemPrompt: { section(section: Record<string, unknown>): void };
  readonly webServer: { register(route: Record<string, unknown>): void };
  readonly agents: { get(id: string): { readonly session: { readonly header: { readonly cwd?: string } } } | undefined };
}

/**
 * Register the Inline UI capability.
 *
 * @param ctx - the plugin context.
 */
export function apply(raw: unknown): void {
  const ctx = raw as HostContext;
  const settings = readSettings(ctx);
  const gallery = createGalleryReader(GALLERY_DIR);
  const web = createWebLookups(settings);

  /** A Session's working directory, which bounds every file read. */
  const workspaceOf = (sessionId: string | null): string | null => {
    if (sessionId === null) return null;
    const agent = ctx.agents.get(sessionId);
    const cwd = agent?.session.header.cwd;
    return typeof cwd === 'string' && cwd !== '' ? cwd : null;
  };

  const data = createDataReader(settings, workspaceOf, GALLERY_DIR);
  const project = createProjectReader(workspaceOf);

  /**
   * The reference text for the current settings.
   *
   * The scratch directory is stated as the absolute path the reader accepts, so
   * the model writes a path that resolves rather than a variable nothing sets.
   */
  const reference = (): string => {
    const current = settings.get();
    return buildFullInstructions(current.webLookups, current.extraFolders, {
      scratch: scratchDirOf(),
    });
  };

  // The model learns the language from one section, so a settings change is one
  // re-read of that section rather than a rewrite of the whole prompt.
  ctx.systemPrompt.section({
    name: SECTION,
    order: 640,
    text: () => (settings.get().autoInstructions ? reference() : ''),
  });

  // `render_ui` checks a spec before the reply ships. A failed check returns the
  // diagnostics, so the model fixes the block in the same turn.
  ctx.tools.register(renderUiTool({
    check: async (spec: string) => await checkSpec(spec, data.loader, web.findImage, project.reader),
    reference,
  }));

  /** One route serves every browser read; the operation name selects the work. */
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/api/dsh-genui',
    // A named route answers GET and HEAD only, so every argument travels in
    // the query string; the Host never reads a request body here.
    async resource(request: Request): Promise<Response> {
      const url = new URL(request.url);
      const operation = url.searchParams.get('operation');
      if (operation === null || operation === '') return json({ error: 'operation is required' }, 400);
      const sessionId = url.searchParams.get('sessionId');
      const rawArgs = url.searchParams.get('args');
      let args: Record<string, unknown> = {};
      if (rawArgs !== null) {
        if (rawArgs.length > MAX_ARGS_CHARS) return json({ error: 'arguments are too large' }, 413);
        try {
          const parsed: unknown = JSON.parse(rawArgs);
          if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
            return json({ error: 'arguments must be an object' }, 400);
          }
          args = parsed as Record<string, unknown>;
        } catch {
          return json({ error: 'arguments are not valid JSON' }, 400);
        }
      }
      try {
        return json(await dispatch({ operation: operation as GenUiOperation, sessionId, args }, {
          gallery, web, data, project, settings,
        }));
      } catch (cause) {
        return json({ error: cause instanceof Error ? cause.message : String(cause) }, 500);
      }
    },
  }), 'inline-ui: host route');
}

/** The collaborators one request may use. */
interface RouteContext {
  readonly gallery: ReturnType<typeof createGalleryReader>;
  readonly web: ReturnType<typeof createWebLookups>;
  readonly data: ReturnType<typeof createDataReader>;
  readonly project: ReturnType<typeof createProjectReader>;
  readonly settings: ReturnType<typeof readSettings>;
}

/** Run one browser request against the operation it names. */
async function dispatch(body: GenUiRequest, context: RouteContext): Promise<unknown> {
  const args = body.args ?? {};
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId : null;
  switch (body.operation as GenUiOperation) {
    case 'loadData':
      return await context.data.read(sessionId, text(args.path), args.raw === true);
    case 'loadImage':
      return await context.data.image(sessionId, text(args.path));
    case 'loadAudio':
      return await context.data.audio(sessionId, text(args.path));
    case 'galleryList':
      return { names: await context.gallery.list() };
    case 'galleryGet':
      return { source: await context.gallery.read(text(args.name)) };
    case 'galleryData':
      return await context.gallery.data(text(args.path), args.raw === true);
    case 'galleryImage':
      return await context.gallery.image(text(args.path));
    case 'galleryAudio':
      return await context.gallery.audio(text(args.path));
    case 'webImage':
      return await context.web.image(text(args.url));
    case 'webSearch':
      return await context.web.search(text(args.query));
    case 'webGeocode':
      return await context.web.geocode(text(args.name), located(args.near));
    case 'webTile':
      return await context.web.tile(number(args.z), number(args.x), number(args.y));
    case 'projectChanges':
      return await context.project.changes(sessionId, optionalText(args.target), stringList(args.paths));
    case 'projectPatches':
      return await context.project.patches(sessionId, optionalText(args.target), stringList(args.paths));
    case 'projectCommits':
      return await context.project.commits(sessionId);
    case 'projectPullRequest':
      return await context.project.pullRequest(sessionId);
    case 'projectThreads':
      return await context.project.threads(sessionId, stringList(args.ids));
    case 'projectEnvironments':
      return await context.project.environments(sessionId);
    case 'projectEnvironment':
      return await context.project.environment(sessionId, text(args.environmentId));
    case 'checkSpec':
      return await checkSpec(
        text(args.spec),
        context.data.loader,
        context.web.findImage,
        context.project.reader as ProjectReader,
      );
    default:
      throw new Error(`unknown operation "${String(body.operation)}"`);
  }
}

/** A required text argument. */
function text(value: unknown): string {
  if (typeof value !== 'string' || value === '') throw new Error('a required text argument is missing');
  return value;
}

/** An optional text argument. */
function optionalText(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** A required finite number argument. */
function number(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('a required number argument is missing');
  return value;
}

/** A list of strings, or null when the caller passed none. */
function stringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((entry): entry is string => typeof entry === 'string');
}

/** Coordinates from an optional `{lat, lng}` argument. */
function located(value: unknown): { lat: number; lng: number } | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as { lat?: unknown; lng?: unknown };
  if (typeof record.lat !== 'number' || typeof record.lng !== 'number') return null;
  return { lat: record.lat, lng: record.lng };
}

/** A JSON response with the given status. */
function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

