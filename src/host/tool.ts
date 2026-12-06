/**
 * The `render_ui` tool.
 *
 * A model can answer with a ```ui block in its reply, which the browser draws.
 * That path has one weakness: a block that fails to compile shows the user an
 * error. This tool closes it — the model passes a spec, the Host checks it
 * against the same compiler and the same file reader the page uses, and the
 * result reports the diagnostics instead of a card. A passing check tells the
 * model the spec renders, so the block it writes next is known good.
 *
 * @module host/tool
 */

/** What one check returns. */
export interface CheckOutcome {
  readonly ok: boolean;
  /** One line per problem, already positioned in the source. */
  readonly report: string;
}

/** One model-facing tool, as the registry accepts it. */
export interface ToolDefinition {
  readonly name: string;
  readonly description: string;
  readonly parameters: Record<string, unknown>;
  /** The declared result shape, and how its value becomes visible text. */
  readonly output: {
    readonly schema: Record<string, unknown>;
    readonly render: (args: unknown, value: unknown) => readonly { type: 'text'; text: string }[];
  };
  execute(args: unknown, exec?: unknown): Promise<unknown> | unknown;
}

/** What the tool returns: whether the spec is usable, and why not. */
interface CheckResult {
  readonly ok: boolean;
  readonly report: string;
}

/** Read a check result back from an unknown tool value. */
function asCheckResult(value: unknown): CheckResult {
  if (typeof value !== 'object' || value === null) return { ok: false, report: 'the check returned nothing' };
  const record = value as { ok?: unknown; report?: unknown };
  return {
    ok: record.ok === true,
    report: typeof record.report === 'string' ? record.report : '',
  };
}

/** The tool's own collaborators. */
export interface ToolOptions {
  /** Check one spec against the real compiler and reader. */
  check(spec: string): Promise<CheckOutcome>;
  /** The component reference, so the tool can answer a question about the language. */
  reference(): string;
}

/**
 * Build the tool definition.
 *
 * The definition is the plain object `ctx.tools.register()` accepts; building it
 * here rather than through a package import keeps this bundle loadable from a
 * linked directory, where a bare package specifier would not resolve.
 *
 * @param options - the checker and the reference text.
 * @returns the definition the tool registry accepts.
 */
export function renderUiTool(options: ToolOptions): ToolDefinition {
  return {
    name: 'render_ui',
    description:
      'Check an Inline UI spec before writing it in a reply. Returns the diagnostics that a ```ui block would show, or confirms the spec compiles and every file it loads can be read. Use it when a card is complex; a simple card can be written directly.',
    parameters: {
      type: 'object',
      properties: {
        spec: {
          type: 'string',
          description: 'The spec body, without the ```ui fence.',
        },
        reference: {
          type: 'boolean',
          description: 'Return the component reference instead of checking a spec.',
        },
      },
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          report: { type: 'string' },
        },
        required: ['ok', 'report'],
        additionalProperties: false,
      },
      // The model reads one verdict and the diagnostics; the report already
      // carries both, so one text block is the whole result.
      render: (_args: unknown, value: unknown) => {
        const result = asCheckResult(value);
        return [{ type: 'text' as const, text: `${result.ok ? 'OK' : 'Fix needed'}\n${result.report}` }];
      },
    },
    async execute(args: unknown): Promise<unknown> {
      const input = (args ?? {}) as { spec?: unknown; reference?: unknown };
      if (input.reference === true) return { ok: true, report: options.reference() };
      if (typeof input.spec !== 'string' || input.spec.trim() === '') {
        return { ok: false, report: 'spec is required: pass the body of the ```ui block' };
      }
      return await options.check(input.spec);
    },
  };
}
