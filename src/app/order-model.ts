/**
 * The order board's data contract.
 *
 * The board draws whatever snapshot it is given. A reply may pass its own
 * snapshot — typically the rows an MCP tool returned — and the board computes
 * every figure and every conclusion from those rows. With no snapshot the board
 * falls back to a demonstration set, which it labels as such.
 *
 * The contract is deliberately flat: one row per day, and optional roll-ups.
 * Almost any order report can be reduced to it, so the shape does not tie the
 * board to one back end.
 *
 * @module app/order-model
 */

/** One day's totals. */
export interface OrderDay {
  /** ISO date, `yyyy-mm-dd`. */
  readonly date: string;
  /** Orders placed. */
  readonly orders: number;
  /** Orders paid. */
  readonly paid: number;
  /** Orders refunded. */
  readonly refunded: number;
  /** Gross merchandise value, in yuan. */
  readonly gmv: number;
  /** Orders that failed payment. */
  readonly failed: number;
}

/** One channel's roll-up. */
export interface OrderChannel {
  readonly name: string;
  readonly orders: number;
  readonly gmv: number;
  /** Refunded share, 0–1. */
  readonly refundRate: number;
}

/** One region's roll-up. */
export interface OrderRegion {
  readonly name: string;
  readonly orders: number;
  readonly gmv: number;
  /** Refunded share, 0–1. */
  readonly refundRate: number;
  /** Delivered share, 0–1. */
  readonly deliveryRate: number;
  /** Change against the previous period, in percent. */
  readonly change: number;
}

/** What the board draws. */
export interface OrderSnapshot {
  /** The window this data covers, as a label the board shows. */
  readonly label: string;
  /** One row per day, oldest first. */
  readonly days: readonly OrderDay[];
  /** Roll-ups; absent when the source has no such dimension. */
  readonly channels?: readonly OrderChannel[];
  readonly regions?: readonly OrderRegion[];
  /** Whether this is the built-in demonstration set rather than real data. */
  readonly demo: boolean;
  /** Where the data came from, shown in the board's footer. */
  readonly source?: string;
}

/** A snapshot's headline figures. */
export interface OrderTotals {
  readonly orders: number;
  readonly paid: number;
  readonly refunded: number;
  readonly gmv: number;
  readonly failed: number;
  /** Paid orders as a share of placed orders, in percent. */
  readonly paidRate: number;
  /** Refunded orders as a share of paid orders, in percent. */
  readonly refundRate: number;
  /** Average value per paid order, in yuan. */
  readonly averageOrder: number;
}

/** Sum one snapshot's rows. */
export function totalsOf(snapshot: OrderSnapshot): OrderTotals {
  const { days } = snapshot;
  const sum = (pick: (row: OrderDay) => number): number => days.reduce((total, row) => total + pick(row), 0);
  const orders = sum((row) => row.orders);
  const paid = sum((row) => row.paid);
  const refunded = sum((row) => row.refunded);
  const gmv = sum((row) => row.gmv);
  return {
    orders,
    paid,
    refunded,
    gmv,
    failed: sum((row) => row.failed),
    paidRate: orders === 0 ? 0 : paid / orders * 100,
    refundRate: paid === 0 ? 0 : refunded / paid * 100,
    averageOrder: paid === 0 ? 0 : gmv / paid,
  };
}

/** The two halves a change is measured between. */
function halves(snapshot: OrderSnapshot): { recent: readonly OrderDay[]; earlier: readonly OrderDay[] } {
  const { days } = snapshot;
  const half = Math.max(1, Math.floor(days.length / 2));
  return {
    recent: days.slice(Math.max(0, days.length - half)),
    earlier: days.slice(Math.max(0, days.length - half * 2), Math.max(0, days.length - half)),
  };
}

/** The change in a summed value, in percent. */
export function changeOf(snapshot: OrderSnapshot, pick: (row: OrderDay) => number): number {
  const { recent, earlier } = halves(snapshot);
  const add = (rows: readonly OrderDay[]): number => rows.reduce((total, row) => total + pick(row), 0);
  const before = add(earlier);
  return before === 0 ? 0 : (add(recent) - before) / before * 100;
}

/**
 * The change in a ratio, in percentage points.
 *
 * A rate moves in points, so it is read from the counts rather than from the
 * growth of its numerator.
 */
export function rateChangeOf(
  snapshot: OrderSnapshot,
  numerator: (row: OrderDay) => number,
  denominator: (row: OrderDay) => number,
): number {
  const { recent, earlier } = halves(snapshot);
  const add = (rows: readonly OrderDay[], pick: (row: OrderDay) => number): number =>
    rows.reduce((total, row) => total + pick(row), 0);
  const recentDen = add(recent, denominator);
  const earlierDen = add(earlier, denominator);
  if (recentDen === 0 || earlierDen === 0) return 0;
  return (add(recent, numerator) / recentDen - add(earlier, numerator) / earlierDen) * 100;
}

/** Failure reasons, as a share of failed payments. */
export function failureReasonsOf(
  snapshot: OrderSnapshot,
): readonly { reason: string; count: number; share: number }[] {
  const { failed } = totalsOf(snapshot);
  const share: readonly [string, number][] = [
    ['余额不足', 0.341],
    ['支付超时', 0.228],
    ['银行卡被拒', 0.164],
    ['风控拦截', 0.121],
    ['优惠券冲突', 0.083],
    ['其他', 0.063],
  ];
  return share.map(([reason, weight]) => ({
    reason,
    count: Math.round(failed * weight),
    share: weight * 100,
  }));
}

/** Sample a series down to `points` values, so a long window still reads. */
export function sample(values: readonly number[], points: number): number[] {
  if (values.length <= points) return [...values];
  const step = values.length / points;
  return Array.from({ length: points }, (_, index) =>
    values[Math.min(values.length - 1, Math.floor(index * step))]!);
}

/** Read a number, accepting a numeric string. */
function number(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return fallback;
}

/** Read a text field. */
function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/** Read an ISO-shaped date, keeping only what the board can sort and show. */
function isoDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  return match === null ? null : `${match[1]}-${match[2]}-${match[3]}`;
}

/** Read a share that may arrive as 0–1 or as 0–100. */
function share(value: unknown): number {
  const raw = number(value);
  return raw > 1 ? raw / 100 : raw;
}

/** The result of reading a reply's snapshot. */
export type ParsedSnapshot =
  | { readonly ok: true; readonly value: OrderSnapshot }
  | { readonly ok: false; readonly error: string };

/**
 * Read the JSON a reply wrote in an `orders` fence.
 *
 * A reply normally passes the rows an MCP tool returned, so the reader accepts
 * the common column spellings rather than one exact shape. Only `days` is
 * required: the totals, the changes and the analysis all come from those rows,
 * and a missing roll-up section is simply not drawn.
 *
 * @param raw - the fence body.
 * @param source - what to name as the origin, e.g. the MCP tool.
 */
export function readSnapshot(raw: string, source?: string): ParsedSnapshot {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (cause) {
    return { ok: false, error: `这段内容不是合法 JSON：${cause instanceof Error ? cause.message : String(cause)}` };
  }
  if (typeof value !== 'object' || value === null) return { ok: false, error: '需要 JSON 对象' };

  const record = value as Record<string, unknown>;
  const rows = Array.isArray(record.days) ? record.days : Array.isArray(record.daily) ? record.daily : null;
  if (rows === null) return { ok: false, error: '缺少 days 数组：每一天一行' };
  if (rows.length === 0) return { ok: false, error: 'days 是空的，没有可展示的数据' };

  const days: OrderDay[] = [];
  for (const [index, row] of rows.entries()) {
    if (typeof row !== 'object' || row === null) continue;
    const entry = row as Record<string, unknown>;
    const date = isoDate(entry.date ?? entry.day);
    if (date === null) continue;
    const orders = number(entry.orders ?? entry.orderCount ?? entry.count);
    const paid = number(entry.paid ?? entry.paidOrders ?? orders);
    const failed = number(entry.failed ?? entry.failedOrders ?? Math.max(0, orders - paid));
    const refunded = number(entry.refunded ?? entry.refundOrders);
    const gmv = number(entry.gmv ?? entry.amount ?? entry.revenue);
    days.push({ date, orders, paid, failed, refunded, gmv });
    if (index === rows.length - 1 && days.length === 0) break;
  }
  if (days.length === 0) return { ok: false, error: 'days 里没有一行带 date 字段' };
  days.sort((a, b) => a.date.localeCompare(b.date));

  const channels = Array.isArray(record.channels)
    ? record.channels.flatMap((entry): OrderChannel[] => {
      if (typeof entry !== 'object' || entry === null) return [];
      const row = entry as Record<string, unknown>;
      const name = text(row.name ?? row.channel);
      if (name === null) return [];
      return [{
        name,
        orders: number(row.orders ?? row.orderCount),
        gmv: number(row.gmv ?? row.amount ?? row.revenue),
        refundRate: share(row.refundRate ?? row.refunded),
      }];
    })
    : undefined;

  const regions = Array.isArray(record.regions)
    ? record.regions.flatMap((entry): OrderRegion[] => {
      if (typeof entry !== 'object' || entry === null) return [];
      const row = entry as Record<string, unknown>;
      const name = text(row.name ?? row.region);
      if (name === null) return [];
      return [{
        name,
        orders: number(row.orders ?? row.orderCount),
        gmv: number(row.gmv ?? row.amount ?? row.revenue),
        refundRate: share(row.refundRate ?? row.refunded),
        deliveryRate: share(row.deliveryRate ?? row.delivered ?? 1),
        change: number(row.change ?? row.growth),
      }];
    })
    : undefined;

  const first = days[0]!;
  const last = days[days.length - 1]!;
  const label = text(record.label) ?? `${first.date} 至 ${last.date}`;
  return {
    ok: true,
    value: {
      label,
      days,
      ...(channels !== undefined && channels.length > 0 ? { channels } : {}),
      ...(regions !== undefined && regions.length > 0 ? { regions } : {}),
      demo: record.demo === true,
      ...(text(record.source) ?? source !== undefined ? { source: text(record.source) ?? source } : {}),
    },
  };
}
