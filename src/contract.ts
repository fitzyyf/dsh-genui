/**
 * Wire types shared by the Host route and the browser renderer.
 *
 * The renderer's reads all pass through one Host endpoint, so the request and
 * response shapes live here rather than in a per-call schema module. Each type
 * matches what the Host half returns; a mismatch is a build error, not a
 * runtime surprise.
 */

/** A photo found by a web search, with the credit its licence requires. */
export interface FoundImage {
  readonly url: string;
  readonly width: number;
  readonly height: number;
  readonly title: string;
  readonly creator: string;
  readonly license: string;
  readonly licenseUrl: string | null;
  readonly sourceUrl: string;
}

/** A place resolved to coordinates. */
export interface Located {
  readonly lat: number;
  readonly lng: number;
}

/** A loaded file's value, or the reason it could not be read. */
export type LoadedData =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly error: string };

/** A media payload as a data URL, or the reason it could not be read. */
export type LoadedMedia =
  | { readonly ok: true; readonly dataUrl: string }
  | { readonly ok: false; readonly error: string; readonly off?: boolean };

/** A web lookup's outcome; `off` marks a lookup disabled in settings. */
export type WebFailure = { readonly ok: false; readonly error: string; readonly off?: boolean };

/** The operations the Host route answers. */
export type GenUiOperation =
  | 'loadData'
  | 'loadImage'
  | 'loadAudio'
  | 'galleryList'
  | 'galleryGet'
  | 'galleryData'
  | 'galleryImage'
  | 'galleryAudio'
  | 'webImage'
  | 'webSearch'
  | 'webGeocode'
  | 'webTile'
  | 'projectChanges'
  | 'projectPatches'
  | 'projectCommits'
  | 'projectPullRequest'
  | 'projectThreads'
  | 'projectEnvironments'
  | 'projectEnvironment'
  | 'checkSpec';

/** One request to the Host route. */
export interface GenUiRequest {
  readonly operation: GenUiOperation;
  /** The Session whose files may be read; absent for gallery reads. */
  readonly sessionId?: string | null;
  readonly args?: Record<string, unknown>;
}
