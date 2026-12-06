/**
 * Host package declarations.
 *
 * The bundle runs inside the Harness, where these packages are provided. Only
 * the members this plugin calls are declared, so a change in the Harness shows
 * up as a type error here rather than as a runtime surprise.
 */
declare module '@deepseek-ai/cordis' {
  /** The plugin context every Host plugin receives. */
  export interface Context {
    /** Read one optional service by name. */
    get(name: string): unknown;
    /** Register a resource whose cleanup runs when the plugin unloads. */
    effect(setup: () => (() => void) | void, label?: string): void;
    /** The tool registry. */
    readonly tools: unknown;
    /** The system-prompt registry. */
    readonly systemPrompt: unknown;
    /** The web server the plugin adds routes to. */
    readonly webServer: unknown;
  }
}

