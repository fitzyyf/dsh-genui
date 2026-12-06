/**
 * Order metrics for the monitoring board.
 *
 * The board must recompute on every control change, so the numbers live here as
 * plain data rather than as a spec a model writes. One shape feeds the board,
 * the analysis panel, and the export, so a figure shown in one place is the
 * same figure everywhere.
 *
 * @module app/order-data
 */

/**
 * The board's demonstration data.
 *
 * This is the only place the board invents numbers. A real board is fed by a
 * reply that passes the rows its own tool returned; this set exists so the
 * board is legible before any such tool is configured, and every surface that
 * draws it says so.
 *
 * @module app/order-data
 */
import type { OrderChannel, OrderDay, OrderRegion, OrderSnapshot } from './order-model.js';

/** A period the demonstration set can show. */
export type OrderPeriod = '7d' | '30d' | '90d';

/** The window length in days. */
export const PERIOD_DAYS: Readonly<Record<OrderPeriod, number>> = { '7d': 7, '30d': 30, '90d': 90 };

/** A seeded generator, so the same seed always yields the same numbers. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/** A stable seed from a Session id, so one conversation always sees one board. */
function seedOf(sessionId: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < sessionId.length; index++) {
    hash ^= sessionId.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** A weekday shape: weekends trade less, Friday peaks. */
const WEEKDAY: readonly number[] = [0.92, 0.96, 1.02, 1.05, 1.11, 1.16, 1.04];

/** Build one period's daily rows, ending on the demonstration date. */
function buildDays(period: OrderPeriod, sessionId: string): OrderDay[] {
  const days = PERIOD_DAYS[period];
  const end = Date.UTC(2026, 11, 5);
  // Each Session gets its own baseline and its own noise, so two conversations
  // never show the same demonstration board.
  const seed = seedOf(sessionId) ^ (period === '7d' ? 7 : period === '30d' ? 30 : 90);
  const random = seeded(seed);
  const baseline = 14_000 + (seed % 9_000);
  const rows: OrderDay[] = [];
  for (let index = days - 1; index >= 0; index--) {
    const when = new Date(end - index * 86_400_000);
    const growth = 0.88 + 0.26 * ((days - index) / days);
    const orders = Math.round(baseline * WEEKDAY[when.getUTCDay()]! * growth * (0.95 + random() * 0.1));
    const failed = Math.round(orders * (0.021 + random() * 0.012));
    const paid = orders - failed;
    const refunded = Math.round(paid * (0.031 + random() * 0.014));
    const gmv = Math.round(paid * (268 + random() * 46));
    rows.push({ date: when.toISOString().slice(0, 10), orders, paid, refunded, gmv, failed });
  }
  return rows;
}

/** Build the roll-ups for one period's rows. */
function buildChannelRows(days: readonly OrderDay[]): OrderChannel[] {
  const orders = days.reduce((total, row) => total + row.orders, 0);
  const gmv = days.reduce((total, row) => total + row.gmv, 0);
  const share: readonly [string, number, number][] = [
    ['自营商城', 0.42, 0.034],
    ['小程序', 0.27, 0.028],
    ['第三方平台', 0.18, 0.052],
    ['线下门店', 0.09, 0.019],
    ['企业采购', 0.04, 0.011],
  ];
  return share.map(([name, weight, refundRate]) => ({
    name,
    orders: Math.round(orders * weight),
    gmv: Math.round(gmv * weight),
    refundRate,
  }));
}

/** Build the region roll-ups for one period's rows. */
function buildRegionRows(days: readonly OrderDay[]): OrderRegion[] {
  const orders = days.reduce((total, row) => total + row.orders, 0);
  const gmv = days.reduce((total, row) => total + row.gmv, 0);
  const share: readonly [string, number, number, number, number][] = [
    ['华东', 0.34, 0.031, 0.972, 2.4],
    ['华南', 0.24, 0.036, 0.964, 1.6],
    ['华北', 0.19, 0.044, 0.951, -0.8],
    ['西南', 0.14, 0.039, 0.958, 0.9],
    ['海外', 0.09, 0.058, 0.928, -2.1],
  ];
  return share.map(([name, weight, refundRate, deliveryRate, change]) => ({
    name,
    orders: Math.round(orders * weight),
    gmv: Math.round(gmv * weight),
    refundRate,
    deliveryRate,
    change,
  }));
}

/** Snapshots already built, keyed by Session and period. */
const CACHE = new Map<string, OrderSnapshot>();

/** Assemble one demonstration snapshot. */
function build(period: OrderPeriod, sessionId: string): OrderSnapshot {
  const days = buildDays(period, sessionId);
  return {
    label: `近 ${String(PERIOD_DAYS[period])} 天 · 演示数据`,
    days,
    channels: buildChannelRows(days),
    regions: buildRegionRows(days),
    demo: true,
    source: '内置演示数据',
  };
}

/**
 * The demonstration snapshot for one period of one Session.
 *
 * The Session id seeds the rows, so a board belongs to the conversation that
 * shows it. Two Sessions differ; reopening one shows the same figures again.
 *
 * @param period - the window to build.
 * @param sessionId - the conversation the board belongs to.
 */
export function demoSnapshot(period: OrderPeriod, sessionId: string): OrderSnapshot {
  const key = `${sessionId}:${period}`;
  const cached = CACHE.get(key);
  if (cached !== undefined) return cached;
  const built = build(period, sessionId);
  CACHE.set(key, built);
  return built;
}
