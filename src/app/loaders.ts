import { useGenUi, useRpc } from "../dom/plugin";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { collectLoads, dataKey, type DataRequest, type LoadedData, type Program } from "../core";
import type { EnvironmentDetailResult } from "../core/environments";
import type {
  ChangesResult,
  CommitsResult,
  EnvironmentsResult,
  PatchesResult,
  PullRequestResult,
  ThreadsResult,
} from "../core/project";
import type { FoundImage, Located } from "../contract";
import type { ImageUrl, TextFile } from "./runtime";

export type FileScope = { readonly sessionId: string } | "gallery";

/** Files-changed and patch reads: which revision, and which paths. */
interface ProjectArgs extends Record<string, unknown> {
  readonly target: string | null;
  readonly paths: string[] | null;
  readonly blockKey: string | null;
  readonly refresh: boolean;
}

/** Commit-list reads: the cache key and whether to bypass it. */
interface CommitArgs extends Record<string, unknown> {
  readonly blockKey: string | null;
  readonly refresh: boolean;
}

/** Reads that address nothing but their own Session. */
interface AgentArgs extends Record<string, unknown> {
  readonly blockKey?: string | null;
  readonly refresh?: boolean;
}

/** Thread reads: an explicit id list, or this Session's own children. */
interface ThreadArgs extends Record<string, unknown> {
  readonly ids: string[] | null;
}

/** One environment's detail. */
interface EnvironmentArgs extends Record<string, unknown> {
  readonly environmentId: string;
}

type LoadedMedia = { ok: true; dataUrl: string } | { ok: false; error: string; off?: boolean };

interface Loaders {
  data(path: string, raw: boolean | undefined): Promise<LoadedData>;
  image(path: string): Promise<LoadedMedia>;
  audio(path: string): Promise<LoadedMedia>;
}

const LOADED_CACHE = new Map<string, LoadedData>();
const MAX_LOADED = 200;

function rememberLoaded(key: string, loaded: LoadedData): void {
  if (!loaded.ok) return;
  LOADED_CACHE.delete(key);
  LOADED_CACHE.set(key, loaded);
  if (LOADED_CACHE.size > MAX_LOADED) {
    const first = LOADED_CACHE.keys().next().value;
    if (first !== undefined) LOADED_CACHE.delete(first);
  }
}

export function useLoaders(scope: FileScope): Loaders {
  const client = useGenUi();
  const sessionId = scope === "gallery" ? null : scope.sessionId;

  return useMemo(() => {
    const readData = (path: string, raw: boolean | undefined, gallery: boolean) =>
      client.call<LoadedData>(gallery ? "galleryData" : "loadData", { path, raw });
    const readMedia = (operation: string, path: string) =>
      client.call<LoadedMedia>(operation, { path });
    return {
      data: (path, raw) => readData(path, raw, sessionId === null),
      image: (src) =>
        /^https?:\/\//i.test(src)
          ? client.call<LoadedMedia>("webImage", { url: src })
          : readMedia(sessionId === null ? "galleryImage" : "loadImage", src),
      audio: (path) => readMedia(sessionId === null ? "galleryAudio" : "loadAudio", path),
    };
  }, [client, sessionId]);
}

export function useLoadedData(scope: FileScope, program: Program | null): ReadonlyMap<string, LoadedData> {
  const loaders = useLoaders(scope);
  const scopeKey = scope === "gallery" ? "gallery" : scope.sessionId;
  const requestsKey = useMemo(
    () => (program === null ? "[]" : JSON.stringify(collectLoads(program))),
    [program],
  );
  const [data, setData] = useState<ReadonlyMap<string, LoadedData>>(() => {
    const found = new Map<string, LoadedData>();
    for (const request of JSON.parse(requestsKey) as DataRequest[]) {
      const hit = LOADED_CACHE.get(`${scopeKey}|${dataKey(request)}`);
      if (hit !== undefined) found.set(dataKey(request), hit);
    }
    return found;
  });

  useEffect(() => {
    const requests = JSON.parse(requestsKey) as DataRequest[];
    const missing = requests.filter((request) => !data.has(dataKey(request)));
    if (missing.length === 0) return;
    let live = true;
    for (const request of missing) {
      const key = dataKey(request);
      loaders.data(request.path, request.raw).then(
        (loaded) => {
          rememberLoaded(`${scopeKey}|${key}`, loaded);
          if (live) setData((previous) => new Map(previous).set(key, loaded));
        },
        (cause: unknown) => {
          const error = cause instanceof Error ? cause.message : String(cause);
          if (live) setData((previous) => new Map(previous).set(key, { ok: false, error }));
        },
      );
    }
    return () => {
      live = false;
    };
  }, [loaders, requestsKey, scopeKey]);

  return data;
}

export function useImageLoader(scope: FileScope): (src: string) => Promise<ImageUrl> {
  const loaders = useLoaders(scope);
  const images = useRef(new Map<string, Promise<ImageUrl>>());
  return useCallback(
    (src: string) => {
      const cached = images.current.get(src);
      if (cached !== undefined) return cached;
      const pending = loaders.image(src).then(
        (loaded): ImageUrl => (loaded.ok ? { ok: true, url: loaded.dataUrl } : loaded),
        (cause: unknown): ImageUrl => ({
          ok: false,
          error: cause instanceof Error ? cause.message : String(cause),
        }),
      );
      images.current.set(src, pending);
      void pending.then((image) => {
        if (!image.ok) images.current.delete(src);
      });
      return pending;
    },
    [loaders],
  );
}

export function useAudioLoader(scope: FileScope): (src: string) => Promise<ImageUrl> {
  const loaders = useLoaders(scope);
  const audios = useRef(new Map<string, Promise<ImageUrl>>());
  return useCallback(
    (src: string) => {
      const cached = audios.current.get(src);
      if (cached !== undefined) return cached;
      const pending = loaders.audio(src).then(
        (loaded): ImageUrl => (loaded.ok ? { ok: true, url: loaded.dataUrl } : loaded),
        (cause: unknown): ImageUrl => ({
          ok: false,
          error: cause instanceof Error ? cause.message : String(cause),
        }),
      );
      audios.current.set(src, pending);
      void pending.then((audio) => {
        if (!audio.ok) audios.current.delete(src);
      });
      return pending;
    },
    [loaders],
  );
}

export function useTextLoader(scope: FileScope): (path: string) => Promise<TextFile> {
  const loaders = useLoaders(scope);
  const scopeKey = scope === "gallery" ? "gallery" : scope.sessionId;
  return useCallback(
    async (path: string): Promise<TextFile> => {
      const key = `${scopeKey}|${dataKey({ path, raw: true })}`;
      const toText = (loaded: LoadedData): TextFile =>
        !loaded.ok
          ? loaded
          : typeof loaded.value === "string"
            ? { ok: true, text: loaded.value }
            : { ok: false, error: `${path} is not a text file` };
      const cached = LOADED_CACHE.get(key);
      if (cached !== undefined) return toText(cached);
      try {
        const loaded = await loaders.data(path, true);
        rememberLoaded(key, loaded);
        return toText(loaded);
      } catch (cause) {
        return { ok: false, error: cause instanceof Error ? cause.message : String(cause) };
      }
    },
    [loaders, scopeKey],
  );
}

export type SearchResult =
  | { readonly ok: true; readonly image: FoundImage }
  | { readonly ok: false; readonly error: string; readonly off?: boolean };

const searchCache = new Map<string, Promise<SearchResult>>();

export function useImageSearch(query: string): SearchResult | null {
  const webSearch = useRpc<{ query: string }, SearchResult>("webSearch");
  const key = query.trim().replace(/\s+/g, " ").toLowerCase();
  const [result, setResult] = useState<{ readonly key: string; readonly result: SearchResult } | null>(null);

  useEffect(() => {
    if (key === "") return;
    let live = true;
    let pending = searchCache.get(key);
    if (!pending) {
      pending = webSearch({ query: key }).catch((cause: unknown) => ({
        ok: false as const,
        error: cause instanceof Error ? cause.message : String(cause),
      }));
      searchCache.set(key, pending);
      void pending.then((res) => {
        if (!res.ok) searchCache.delete(key);
      });
    }
    void pending.then((found) => {
      if (live) setResult({ key, result: found });
    });
    return () => {
      live = false;
    };
  }, [webSearch, key]);

  return result !== null && result.key === key ? result.result : null;
}

export type PlaceResult =
  | { readonly ok: true; readonly lat: number; readonly lng: number }
  | { readonly ok: false; readonly error: string; readonly off?: boolean };

const placeCache = new Map<string, Promise<PlaceResult>>();

export function useGeocodePlace() {
  const webGeocode = useRpc<{ name: string; near: Located | null }, PlaceResult>("webGeocode");
  return useCallback(
    (name: string, near: Located | null): Promise<PlaceResult> => {
      const bias = near === null ? "" : `${near.lat.toFixed(1)},${near.lng.toFixed(1)}`;
      const key = `${name.trim().toLowerCase()}|${bias}`;
      const existing = placeCache.get(key);
      if (existing !== undefined) return existing;
      const pending = webGeocode({ name: name.trim(), near }).catch((cause: unknown) => ({
        ok: false as const,
        error: cause instanceof Error ? cause.message : String(cause),
      }));
      placeCache.set(key, pending);
      void pending.then((res) => {
        if (!res.ok) placeCache.delete(key);
      });
      return pending;
    },
    [webGeocode],
  );
}

const tileCache = new Map<string, string>();
const tileRequests = new Map<string, Promise<{ readonly ok: true; readonly dataUrl: string } | { readonly ok: false; readonly error: string; readonly off?: boolean }>>();

export function useMapTileLoader() {
  const webTile = useRpc<{ z: number; x: number; y: number }, LoadedMedia>("webTile");
  return useCallback(
    async (z: number, x: number, y: number) => {
      const key = `${z}/${x}/${y}`;
      const known = tileCache.get(key);
      if (known !== undefined) return { ok: true as const, dataUrl: known };
      let pending = tileRequests.get(key);
      if (!pending) {
        pending = webTile({ z, x, y }).catch((cause: unknown) => ({
          ok: false as const,
          error: cause instanceof Error ? cause.message : String(cause),
        }));
        tileRequests.set(key, pending);
      }
      const res = await pending;
      tileRequests.delete(key);
      if (res.ok) {
        tileCache.set(key, res.dataUrl);
        if (tileCache.size > 400) {
          const oldest = tileCache.keys().next().value;
          if (oldest !== undefined) tileCache.delete(oldest);
        }
      }
      return res;
    },
    [webTile],
  );
}

export function useProjectRpc() {
  const changes = useRpc<ProjectArgs, ChangesResult>("projectChanges");
  const patches = useRpc<ProjectArgs, PatchesResult>("projectPatches");
  const commits = useRpc<CommitArgs, CommitsResult>("projectCommits");
  const pullRequest = useRpc<AgentArgs, PullRequestResult>("projectPullRequest");
  const threads = useRpc<ThreadArgs, ThreadsResult>("projectThreads");
  const environments = useRpc<AgentArgs, EnvironmentsResult>("projectEnvironments");
  const environment = useRpc<EnvironmentArgs, EnvironmentDetailResult>("projectEnvironment");

  return useMemo(
    () => ({
      changes: (input: ProjectArgs): Promise<ChangesResult> => changes(input),
      patches: (input: ProjectArgs): Promise<PatchesResult> => patches(input),
      commits: (input: CommitArgs): Promise<CommitsResult> => commits(input),
      pullRequest: (input: AgentArgs): Promise<PullRequestResult> => pullRequest(input),
      threads: (input: ThreadArgs): Promise<ThreadsResult> => threads(input),
      environments: (input: AgentArgs): Promise<EnvironmentsResult> => environments(input),
      environment: (input: EnvironmentArgs): Promise<EnvironmentDetailResult> => environment(input),
    }),
    [changes, commits, environment, environments, patches, pullRequest, threads],
  );
}
