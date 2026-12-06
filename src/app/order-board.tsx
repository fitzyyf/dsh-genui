/**
 * The order monitoring board.
 *
 * One board, three hosts: a Conversation View, a right-bar tab, and a Chat
 * fence. All three draw the same component, so a fix to a chart or a control
 * lands in every place the board appears.
 *
 * The board is a dense read: a row of headline figures, then a trend, then the
 * breakdowns, then an analysis panel that turns the same numbers into a
 * sentence. Every control recomputes locally; nothing here calls a model.
 *
 * @module app/order-board
 */
import React, { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { THEME } from '../theme.js';
import { Icon } from '../dom/icon.js';
import { t } from './ui-text.js';
import { Pressable, ScrollView, StyleSheet, Text, View } from '../dom/rn.js';
import type { OrderChannel, OrderRegion, OrderSnapshot } from './order-model.js';
import {
  changeOf,
  failureReasonsOf,
  rateChangeOf,
  sample,
  totalsOf,
} from './order-model.js';
import { demoSnapshot, type OrderPeriod } from './order-data.js';

/** The accent colour of the board, kept apart from the card chrome. */
const ACCENT = 'var(--dsw-alias-state-business-primary)';

/** What one board shows. */
export interface OrderBoardProps {
  /** Rows supplied by the caller, typically from a tool. Without one the board shows its demo set. */
  readonly data?: OrderSnapshot;
  /** Start the board on this period, used only when no data is supplied. */
  readonly initialPeriod?: OrderPeriod;
  /** Whether the board sits in a narrow column, as in the right bar. */
  readonly narrow?: boolean;
  /** The conversation this board belongs to; it seeds the demo set. */
  readonly sessionId?: string;
  /** Open this board in the right column of the conversation on screen. */
  readonly onOpenRight?: () => void;
}

/** The periods in display order. */
const PERIODS: readonly { value: OrderPeriod; label: string }[] = [
  { value: '7d', label: t('order.7d') },
  { value: '30d', label: t('order.30d') },
  { value: '90d', label: t('order.90d') },
];

/** Format a count with thousands separators. */
function count(value: number): string {
  return value.toLocaleString('zh-CN');
}

/** Format money in ten-thousands once it is large. */
function money(value: number): string {
  if (value >= 1e8) return `${(value / 1e8).toFixed(2)} 亿`;
  if (value >= 1e4) return `${(value / 1e4).toFixed(1)} 万`;
  return String(Math.round(value));
}

/** A signed percentage, with its arrow. */
function signed(value: number, digits = 1): string {
  const text = `${Math.abs(value).toFixed(digits)}%`;
  return value >= 0 ? `+${text}` : `−${text}`;
}

/** The tone a change deserves. */
function changeTone(value: number, goodWhenUp = true): 'good' | 'bad' | 'neutral' {
  if (Math.abs(value) < 0.05) return 'neutral';
  const good = goodWhenUp ? value > 0 : value < 0;
  return good ? 'good' : 'bad';
}

/** The colour a tone resolves to. */
function toneColor(tone: 'good' | 'bad' | 'neutral' | 'warn'): string {
  switch (tone) {
    case 'good': return THEME.colors.statusSuccess;
    case 'bad': return THEME.colors.statusDanger;
    case 'warn': return THEME.colors.statusWarning;
    default: return THEME.colors.foregroundMuted;
  }
}

/**
 * Draw the order board.
 *
 * @param props - the starting period, the width, and the pin callback.
 */
export function OrderBoard({ data, initialPeriod = '30d', narrow = false, sessionId, onOpenRight }: OrderBoardProps): ReactNode {
  const [period, setPeriod] = useState<OrderPeriod>(initialPeriod);
  const [focus, setFocus] = useState<'trend' | 'channel' | 'region' | 'failure'>('trend');

  // Supplied rows win: the caller knows the window it fetched. The period switch
  // only exists for the demo set, where this file owns the window.
  const supplied = data !== undefined;
  const snapshot: OrderSnapshot = useMemo(
    () => data ?? demoSnapshot(period, sessionId ?? 'default'),
    [data, period, sessionId],
  );
  const days = snapshot.days;

  const totals = useMemo(() => totalsOf(snapshot), [snapshot]);
  const failures = useMemo(() => failureReasonsOf(snapshot), [snapshot]);
  const channels: readonly OrderChannel[] = snapshot.channels ?? [];
  const regions: readonly OrderRegion[] = snapshot.regions ?? [];

  const gmvChange = changeOf(snapshot, (row) => row.gmv);
  const orderChange = changeOf(snapshot, (row) => row.orders);
  // A rate moves in percentage points, so it is read from the counts, not from
  // the growth of its numerator.
  const paidRateChange = rateChangeOf(snapshot, (row) => row.paid, (row) => row.orders);
  const refundRateChange = rateChangeOf(snapshot, (row) => row.refunded, (row) => row.paid);

  // The trend is a sparkline of the period's own rows, sampled so a long window
  // still reads at a glance.
  const pointCount = narrow ? 14 : 30;
  const gmvTrend = sample(days.map((row) => row.gmv), pointCount);
  const orderTrend = sample(days.map((row) => row.orders), pointCount);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: THEME.colors.surface0 }}
      contentContainerStyle={{ padding: narrow ? 12 : 20, gap: 14 }}
    >
      <Header
        snapshot={snapshot}
        period={period}
        onPeriod={setPeriod}
        switchable={!supplied}
        narrow={narrow}
        onOpenRight={narrow ? undefined : onOpenRight}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: narrow ? 8 : 12 }}>
        <Tile
          label={t('order.gmv')}
          value={money(totals.gmv)}
          unit="元"
          change={gmvChange}
          trend={gmvTrend}
          narrow={narrow}
        />
        <Tile
          label={t('order.orders')}
          value={count(totals.orders)}
          unit="单"
          change={orderChange}
          trend={orderTrend}
          narrow={narrow}
        />
        <Tile
          label={t('order.paidRate')}
          value={totals.paidRate.toFixed(2)}
          unit="%"
          change={paidRateChange}
          points
          narrow={narrow}
        />
        <Tile
          label={t('order.refundRate')}
          value={totals.refundRate.toFixed(2)}
          unit="%"
          change={refundRateChange}
          points
          goodWhenUp={false}
          narrow={narrow}
        />
      </View>

      <Panel title={t('order.trend')} hint={`${String(days.length)} 天`} active={focus === 'trend'} onFocus={() => setFocus('trend')}>
        <TrendChart
          values={days.map((row) => row.gmv)}
          labels={days.map((row) => row.date.slice(5))}
          height={narrow ? 96 : 140}
          valueOf={(value) => money(value)}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>
            {days[0]?.date ?? ''}
          </Text>
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>
            {days[days.length - 1]?.date ?? ''}
          </Text>
        </View>
      </Panel>

      <View style={{ flexDirection: narrow ? 'column' : 'row', gap: 12, alignItems: 'stretch' }}>
        {channels.length === 0 ? null : (
        <View style={{ flex: 1, minWidth: narrow ? 0 : 280 }}>
          <Panel title={t('order.channels')} active={focus === 'channel'} onFocus={() => setFocus('channel')}>
            <ShareBar parts={channels.map((entry) => ({ label: entry.name, value: entry.gmv }))} />
            <View style={{ gap: 6, marginTop: 10 }}>
              {channels.map((entry) => (
                <View key={entry.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: THEME.colors.foreground, fontSize: 12 }}>{entry.name}</Text>
                  </View>
                  <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5, minWidth: 62, textAlign: 'right' }}>
                    {money(entry.gmv)} 元
                  </Text>
                  <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5, minWidth: 46, textAlign: 'right' }}>
                    {(entry.refundRate * 100).toFixed(1)}%
                  </Text>
                </View>
              ))}
            </View>
          </Panel>
        </View>
        )}

        <View style={{ flex: 1, minWidth: narrow ? 0 : 280 }}>
          <Panel title={t('order.failures')} active={focus === 'failure'} onFocus={() => setFocus('failure')}>
            {failures.map((entry) => (
              <View key={entry.reason} style={{ gap: 3, marginBottom: 7 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: THEME.colors.foreground, fontSize: 12 }}>{entry.reason}</Text>
                  <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5 }}>
                    {count(entry.count)} · {entry.share.toFixed(1)}%
                  </Text>
                </View>
                <Bar ratio={entry.share / 100} tone="warn" />
              </View>
            ))}
          </Panel>
        </View>
      </View>

      {regions.length === 0 ? null : (
        <Panel title={t('order.regions')} active={focus === 'region'} onFocus={() => setFocus('region')}>
          <RegionTable regions={regions} narrow={narrow} />
        </Panel>
      )}

      <Panel title={t('order.analysis')} hint="由当前数据推导">
        <Analysis
          snapshot={snapshot}
          totals={totals}
          gmvChange={gmvChange}
          orderChange={orderChange}
          regions={regions}
          channels={channels}
          failures={failures}
        />
      </Panel>
    </ScrollView>
  );
}

/** The board's title row: the period switch and the pin controls. */
function Header({
  snapshot,
  period,
  onPeriod,
  switchable,
  narrow,
  onOpenRight,
}: {
  snapshot: OrderSnapshot;
  period: OrderPeriod;
  onPeriod: (next: OrderPeriod) => void;
  switchable: boolean;
  narrow: boolean;
  onOpenRight?: (() => void) | undefined;
}): ReactNode {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Icon name="Chart" size={16} color={ACCENT} />
        <Text style={{ color: THEME.colors.foreground, fontSize: narrow ? 14 : 16, fontWeight: '700' }}>
          {t('board.title')}
        </Text>
        <View style={{ flex: 1 }} />
        {onOpenRight === undefined ? null : (
          <Pressable
            accessibilityRole="button"
            onPress={onOpenRight}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 7,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: THEME.colors.border,
            }}
          >
            <Icon name="PanelRight" size={12} color={THEME.colors.foregroundMuted} />
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>在右侧打开</Text>
          </Pressable>
        )}
      </View>
      {switchable ? (
      <View style={{ flexDirection: 'row', gap: 4, backgroundColor: THEME.colors.surface2, padding: 3, borderRadius: 8, alignSelf: 'flex-start' }}>
        {PERIODS.map((entry) => {
          const active = entry.value === period;
          return (
            <Pressable
              key={entry.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onPeriod(entry.value)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 6,
                backgroundColor: active ? ACCENT : 'transparent',
              }}
            >
              <Text style={{
                color: active ? THEME.colors.accentForeground : THEME.colors.foregroundMuted,
                fontSize: 12,
                fontWeight: active ? '600' : '400',
              }}>
                {entry.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5 }}>{snapshot.label}</Text>
          {snapshot.demo ? null : (
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>
              · 来源 {snapshot.source ?? '外部数据'}
            </Text>
          )}
        </View>
      )}
      {snapshot.demo ? (
        <Text style={{ color: THEME.colors.statusWarning, fontSize: 11 }}>
          演示数据，非真实订单
        </Text>
      ) : null}
    </View>
  );
}



/** One headline figure. */
function Tile({
  label,
  value,
  unit,
  change,
  trend,
  goodWhenUp = true,
  points = false,
  narrow,
}: {
  label: string;
  value: string;
  unit: string;
  change: number;
  trend?: readonly number[];
  goodWhenUp?: boolean;
  /** Whether the change is in percentage points rather than a growth rate. */
  points?: boolean;
  narrow: boolean;
}): ReactNode {
  const tone = changeTone(change, goodWhenUp);
  return (
    <View
      style={{
        flex: 1,
        minWidth: narrow ? 130 : 150,
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: THEME.colors.border,
        backgroundColor: THEME.colors.surface1,
        padding: 12,
        gap: 4,
      }}
    >
      <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11.5 }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
        <Text style={{ color: THEME.colors.foreground, fontSize: narrow ? 18 : 22, fontWeight: '700' }}>{value}</Text>
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>{unit}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={{ color: toneColor(tone), fontSize: 11.5 }}>
          {points ? `${change >= 0 ? '+' : '−'}${Math.abs(change).toFixed(2)} pt` : signed(change)}
        </Text>
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 10.5 }}>{t('order.vsHalf')}</Text>
      </View>
      {trend === undefined ? null : <Sparkline values={trend} tone={tone} />}
    </View>
  );
}

/** A sparkline drawn as an area, so a dense window still reads. */
function Sparkline({ values, tone }: { values: readonly number[]; tone: 'good' | 'bad' | 'neutral' }): ReactNode {
  if (values.length < 2) return null;
  const width = 100;
  const height = 22;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - ((value - min) / span) * (height - 2) - 1;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  const color = toneColor(tone);
  return (
    <svg viewBox={`0 0 ${String(width)} ${String(height)}`} preserveAspectRatio="none"
      style={{ width: '100%', height, marginTop: 2 }} aria-hidden="true">
      <polyline points={`0,${String(height)} ${points.join(' ')} ${String(width)},${String(height)}`}
        fill={color} fillOpacity="0.16" stroke="none" />
      <polyline points={points.join(' ')} fill="none" stroke={color} strokeWidth="1.4"
        strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A panel with a title and an optional focus affordance. */
function Panel({
  title,
  hint,
  active,
  onFocus,
  children,
}: {
  title: string;
  hint?: string;
  active?: boolean;
  onFocus?: () => void;
  children: ReactNode;
}): ReactNode {
  return (
    <View
      style={{
        borderRadius: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: active === true ? ACCENT : THEME.colors.border,
        backgroundColor: THEME.colors.surface1,
        padding: 12,
        gap: 10,
        flex: 1,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Pressable accessibilityRole="button" onPress={onFocus ?? (() => undefined)} style={{ flex: 1 }}>
          <Text style={{ color: THEME.colors.foreground, fontSize: 12.5, fontWeight: '600' }}>{title}</Text>
        </Pressable>
        {hint === undefined ? null : (
          <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 11 }}>{hint}</Text>
        )}
      </View>
      {children}
    </View>
  );
}

/** A filled bar, used by the failure breakdown. */
function Bar({ ratio, tone }: { ratio: number; tone: 'good' | 'bad' | 'warn' }): ReactNode {
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: THEME.colors.surface2, overflow: 'hidden' }}>
      <View style={{
        width: `${String(Math.max(1, Math.min(100, ratio * 100)))}%`,
        height: '100%',
        borderRadius: 3,
        backgroundColor: toneColor(tone),
      }} />
    </View>
  );
}

/** A stacked share bar, one segment per part. */
function ShareBar({ parts }: { parts: readonly { label: string; value: number }[] }): ReactNode {
  const total = parts.reduce((sum, part) => sum + part.value, 0) || 1;
  const colors = ['var(--dsw-alias-state-business-primary)', 'var(--dsw-alias-state-success-primary)',
    'var(--dsw-alias-state-warn-primary)', 'var(--dsw-alias-state-error-primary)', THEME.colors.foregroundMuted];
  return (
    <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 1 }}>
      {parts.map((part, index) => (
        <View
          key={part.label}
          style={{ flex: Math.max(0.5, (part.value / total) * 100), backgroundColor: colors[index % colors.length] }}
        />
      ))}
    </View>
  );
}

/** An area chart over the period's rows, drawn as SVG so it scales. */
function TrendChart({
  values,
  labels,
  height,
  valueOf,
}: {
  values: readonly number[];
  labels: readonly string[];
  height: number;
  valueOf: (value: number) => string;
}): ReactNode {
  if (values.length < 2) return null;
  const width = 600;
  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const x = (index: number): number => pad + (index / (values.length - 1)) * (width - pad * 2);
  const y = (value: number): number => height - pad - ((value - min) / span) * (height - pad * 2 - 12);
  const line = values.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
  const area = `${pad},${String(height - pad)} ${line} ${String(width - pad)},${String(height - pad)}`;
  const peak = Math.max(...values);
  const peakIndex = values.indexOf(peak);

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 10.5 }}>峰值 {valueOf(peak)} 元 · {labels[peakIndex] ?? ''}</Text>
        <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 10.5 }}>谷值 {valueOf(min)} 元</Text>
      </View>
      <svg viewBox={`0 0 ${String(width)} ${String(height)}`} preserveAspectRatio="none"
        style={{ width: '100%', height }} aria-hidden="true">
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1={pad} x2={width - pad}
            y1={pad + ratio * (height - pad * 2)} y2={pad + ratio * (height - pad * 2)}
            stroke="var(--dsw-alias-border-l1)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <polyline points={area} fill="var(--dsw-alias-state-business-primary)" fillOpacity="0.14" stroke="none" />
        <polyline points={line} fill="none" stroke="var(--dsw-alias-state-business-primary)"
          strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <circle cx={x(peakIndex)} cy={y(peak)} r="2.6" fill="var(--dsw-alias-state-business-primary)" />
      </svg>
    </View>
  );
}

/** The region table, drawn as rows so it fits a narrow column. */
function RegionTable({ regions, narrow }: { regions: readonly OrderRegion[]; narrow: boolean }): ReactNode {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 8, paddingBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: THEME.colors.border }}>
        <Text style={{ flex: 1.2, color: THEME.colors.foregroundMuted, fontSize: 11 }}>区域</Text>
        <Text style={{ flex: 1, color: THEME.colors.foregroundMuted, fontSize: 11, textAlign: 'right' }}>订单</Text>
        <Text style={{ flex: 1.2, color: THEME.colors.foregroundMuted, fontSize: 11, textAlign: 'right' }}>成交额</Text>
        {narrow ? null : <Text style={{ flex: 1, color: THEME.colors.foregroundMuted, fontSize: 11, textAlign: 'right' }}>退款率</Text>}
        {narrow ? null : <Text style={{ flex: 1, color: THEME.colors.foregroundMuted, fontSize: 11, textAlign: 'right' }}>履约率</Text>}
        <Text style={{ flex: 0.9, color: THEME.colors.foregroundMuted, fontSize: 11, textAlign: 'right' }}>环比</Text>
      </View>
      {regions.map((region) => {
        const tone = changeTone(region.change);
        return (
          <View key={region.name} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Text style={{ flex: 1.2, color: THEME.colors.foreground, fontSize: 12 }}>{region.name}</Text>
            <Text style={{ flex: 1, color: THEME.colors.foregroundMuted, fontSize: 11.5, textAlign: 'right' }}>{count(region.orders)}</Text>
            <Text style={{ flex: 1.2, color: THEME.colors.foregroundMuted, fontSize: 11.5, textAlign: 'right' }}>{money(region.gmv)}</Text>
            {narrow ? null : (
              <Text style={{ flex: 1, color: region.refundRate > 0.045 ? toneColor('warn') : THEME.colors.foregroundMuted, fontSize: 11.5, textAlign: 'right' }}>
                {(region.refundRate * 100).toFixed(1)}%
              </Text>
            )}
            {narrow ? null : (
              <Text style={{ flex: 1, color: THEME.colors.foregroundMuted, fontSize: 11.5, textAlign: 'right' }}>
                {(region.deliveryRate * 100).toFixed(1)}%
              </Text>
            )}
            <Text style={{ flex: 0.9, color: toneColor(tone), fontSize: 11.5, textAlign: 'right' }}>
              {signed(region.change)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/**
 * Turn the board's own numbers into sentences.
 *
 * Every statement is derived from the values passed in, so the analysis cannot
 * drift from the figures above it. The rules are stated beside each line so a
 * reader can check why a sentence appeared.
 */
function Analysis({
  snapshot,
  totals,
  gmvChange,
  orderChange,
  regions,
  channels,
  failures,
}: {
  snapshot: OrderSnapshot;
  totals: ReturnType<typeof totalsOf>;
  gmvChange: number;
  orderChange: number;
  regions: readonly OrderRegion[];
  channels: readonly OrderChannel[];
  failures: ReturnType<typeof failureReasonsOf>;
}): ReactNode {
  const worstRegion = [...regions].sort((a, b) => a.change - b.change)[0];
  const bestRegion = [...regions].sort((a, b) => b.change - a.change)[0];
  const topChannel = [...channels].sort((a, b) => b.gmv - a.gmv)[0];
  const topFailure = failures[0];
  const refundHot = regions.filter((region) => region.refundRate > 0.045);

  const lines: { title: string; body: string; tone: 'good' | 'warn' | 'bad' | 'neutral' }[] = [];

  lines.push({
    title: '整体',
    body: `成交总额 ${money(totals.gmv)} 元，${signed(gmvChange)}；订单量 ${count(totals.orders)} 单，${signed(orderChange)}。支付成功率 ${totals.paidRate.toFixed(2)}%，退款率 ${totals.refundRate.toFixed(2)}%。`,
    tone: changeTone(gmvChange) === 'good' ? 'good' : 'warn',
  });

  if (worstRegion !== undefined) {
    lines.push({
      title: '区域',
      body: `增长最快的是${bestRegion?.name ?? '—'}（${signed(bestRegion?.change ?? 0)}），最弱的是${worstRegion.name}（${signed(worstRegion.change)}）。${
        refundHot.length === 0
          ? '各区域退款率都在 4.5% 以内。'
          : `${refundHot.map((region) => `${region.name} ${(region.refundRate * 100).toFixed(1)}%`).join('、')} 的退款率高于 4.5%，需要核对商品与描述是否一致。`
      }`,
      tone: worstRegion.change < -1 ? 'warn' : 'neutral',
    });
  }

  if (topChannel !== undefined) {
    lines.push({
      title: '渠道',
      body: `${topChannel.name}贡献 ${money(topChannel.gmv)} 元，占成交额 ${((topChannel.gmv / totals.gmv) * 100).toFixed(1)}%。${
        topChannel.refundRate > 0.045 ? `该渠道退款率 ${(topChannel.refundRate * 100).toFixed(1)}%，高于整体 ${totals.refundRate.toFixed(2)}%。` : ''
      }`,
      tone: topChannel.refundRate > 0.045 ? 'warn' : 'neutral',
    });
  }

  if (topFailure !== undefined) {
    lines.push({
      title: '失败原因',
      body: `失败 ${count(totals.failed)} 单，第一位是${topFailure.reason}（${count(topFailure.count)} 单，${topFailure.share.toFixed(1)}%）。${
        topFailure.reason === '风控拦截' ? '风控拦截占比偏高，建议抽查命中规则。' : '其余原因占比分散，暂不需要单独处置。'
      }`,
      tone: topFailure.share > 30 ? 'warn' : 'neutral',
    });
  }

  return (
    <View style={{ gap: 10 }}>
      {lines.map((line) => (
        <View key={line.title} style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ width: 3, borderRadius: 2, backgroundColor: toneColor(line.tone) }} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: THEME.colors.foreground, fontSize: 12, fontWeight: '600' }}>{line.title}</Text>
            <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12, lineHeight: 19 }}>{line.body}</Text>
          </View>
        </View>
      ))}
      <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 10.5 }}>
        以上结论按当期数据推导：环比为后一半与前一半对比，退款率高于 4.5% 标为需核对。
      </Text>
    </View>
  );
}
