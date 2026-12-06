/**
 * The order board's three hosts.
 *
 * The same board appears in three places, and each host is a thin adapter:
 *
 * - a Conversation View, selected beside Chat;
 * - a right-bar tab, opened from the view or from Chat;
 * - a Chat fence, when a reply asks for the board.
 *
 * The adapters differ only in what they can do with a pin request, so the
 * board itself never learns which host it is in.
 *
 * @module app/order-hosts
 */
import React from 'react';
import type { ReactNode } from 'react';
import { THEME } from '../theme.js';
import { StyleSheet, Text, View } from '../dom/rn.js';
import { OrderBoard } from './order-board.js';
import type { OrderSnapshot } from './order-model.js';
import { t } from './ui-text.js';

/** The kind the right-bar tab registers and opens under. */
export const ORDER_TAB_KIND = 'dsh-genui/orders';

/** The id both the tab body and its title register under. */
export const ORDER_TAB_ID = 'dsh-genui/orders';

/** The service a host may use to open the right-bar tab. */
export interface RightbarService {
  openTab(kind: string, options?: { readonly params?: Record<string, unknown> }): void;
}

/**
 * The board as a right-bar tab body.
 *
 * The right column is narrow, so the board drops to one column and keeps its
 * headline figures above the fold.
 *
 * @param props - the tab occurrence, unused.
 */
export function OrderTab(props: { readonly sessionId?: string }): ReactNode {
  return <OrderBoard sessionId={props?.sessionId} initialPeriod="30d" narrow />;
}

/**
 * The board inside a Chat reply.
 *
 * A fence is not a place to pin from, so this host draws the board without the
 * pin controls and keeps the period switch local to the card.
 */
export function OrderFence({ data, sessionId, onOpenRight }: {
  readonly data?: OrderSnapshot;
  readonly sessionId?: string;
  readonly onOpenRight?: () => void;
}): ReactNode {
  return (
    <View style={{ borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: THEME.colors.border, overflow: 'hidden', marginVertical: 6 }}>
      <OrderBoard data={data} sessionId={sessionId} onOpenRight={onOpenRight} initialPeriod="30d" />
    </View>
  );
}

/** A one-line notice for a host that cannot be opened. */
export function OrderUnavailable({ reason }: { reason: string }): ReactNode {
  return (
    <View style={{ padding: 16 }}>
      <Text style={{ color: THEME.colors.foregroundMuted, fontSize: 12.5 }}>{reason}</Text>
    </View>
  );
}
