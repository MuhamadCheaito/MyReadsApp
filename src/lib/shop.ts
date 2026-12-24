import type { Tone } from '@/components/display';
import { addresses, listingOrder, listings, regions, shops } from '@/fixtures/shops';
import { users } from '@/fixtures/people';
import { type I18n, money, num } from '@/i18n';
import type { Fulfilment, Listing, NativeShop, Order, PaymentStatus } from '@/types';

import { bookView } from './books';

/** Shops owned by the reader use this club. */
export const OWNED_CLUB = 'c2';

export const getNativeShop = (clubId: string): NativeShop | undefined => {
  const shop = shops[clubId];
  return shop?.mode === 'native' ? shop : undefined;
};

export function shopView(clubId: string, i18n: I18n) {
  const shop = getNativeShop(clubId) ?? (shops[OWNED_CLUB] as NativeShop);
  const { t, fmt, loc } = i18n;
  const regionNames = shop.regions.map((id) => loc(regions[id])).join(i18n.rtl ? '، ' : ', ');
  const deliveryLine = fmt(t.sh_deliveryLine, { r: regionNames, fee: money(shop.fee) });
  return {
    ...shop,
    regionNames,
    deliveryLine,
    deliverySummary: [shop.delivers && deliveryLine, shop.pickup && t.sh_pickupIn]
      .filter(Boolean)
      .join(' · '),
    pickupLabel: shop.pickupAt ? loc(shop.pickupAt) : '',
    feedback: fmt(t.sh_fb, { p: shop.feedbackPercent, n: num(shop.feedbackOrders) }),
  };
}

export type ShopView = ReturnType<typeof shopView>;

export function listingView(id: string, i18n: I18n) {
  const listing: Listing = listings[id] ?? listings.l1;
  const { t, fmt, loc } = i18n;
  const stock = listing.status === 'pub' ? listing.stock : 0;
  const tone: Tone = stock <= 0 ? 'red' : stock <= 2 ? 'amber' : 'green';
  return {
    ...listing,
    /** Copies a buyer can order now. Drafts and archived listings have none. */
    available: stock,
    book: bookView(listing.bookId, i18n),
    shop: shopView(listing.clubId, i18n),
    priceLabel: money(listing.price),
    conditionLabel: t[`sh_cond_${listing.condition}`],
    formatLabel: t[`sh_fmt_${listing.format}`],
    langLabel: i18n.langName(listing.lang),
    editionLabel: loc(listing.edition),
    noteLabel: listing.note ? loc(listing.note) : '',
    stockTone: tone,
    stockLabel:
      stock <= 0
        ? t.sh_outOfStock
        : stock <= 2
          ? fmt(t.sh_lowLeft, { n: stock })
          : fmt(t.sh_inStock, { n: stock }),
    stockShort:
      stock <= 0
        ? t.sh_oosShort
        : stock <= 2
          ? fmt(t.sh_leftShort, { n: stock })
          : t.sh_inStockShort,
  };
}

export type ListingView = ReturnType<typeof listingView>;

/** Published listings of a catalog book in every visible club shop. */
export const offersFor = (bookId: string) =>
  listingOrder.filter(
    (id) =>
      listings[id].bookId === bookId &&
      listings[id].status === 'pub' &&
      getNativeShop(listings[id].clubId),
  );

export const paymentTones: Record<PaymentStatus, Tone> = {
  processing: 'amber',
  paid: 'green',
  cod: 'indigo',
  pickup_due: 'indigo',
  refund_pending: 'amber',
  refunded: 'neutral',
};

export const fulfilmentTones: Record<Fulfilment, Tone> = {
  new: 'orange',
  confirmed: 'indigo',
  packed: 'indigo',
  shipped: 'indigo',
  ready: 'indigo',
  delivered: 'green',
  picked: 'green',
  cancel_req: 'amber',
  cancelled: 'neutral',
};

const shipSteps = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'] as const;
const pickupSteps = ['placed', 'confirmed', 'ready', 'picked'] as const;

function orderSteps(order: Order, i18n: I18n) {
  const steps: readonly string[] = order.method === 'pickup' ? pickupSteps : shipSteps;
  const reached =
    order.fulfilment === 'cancel_req'
      ? (order.previousFulfilment ?? 'confirmed')
      : order.fulfilment;
  const index = reached === 'new' || reached === 'cancelled' ? 0 : steps.indexOf(reached);
  return steps.map((step, position) => ({
    label: i18n.t[`sh_step_${step}` as 'sh_step_placed'],
    done: position <= index,
    current: position === index + 1 && order.fulfilment !== 'cancelled',
    detail:
      step === 'placed' ? i18n.date(order.date) : step === 'shipped' ? order.tracking : undefined,
  }));
}

export function orderView(order: Order, i18n: I18n) {
  const { t, loc } = i18n;
  const shop = shopView(order.clubId, i18n);
  const quantity = order.items.reduce((sum, item) => sum + item.qty, 0);
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0) + order.fee;
  const pickup = order.method === 'pickup';
  const methods = {
    card4242: t.sh_card4242,
    card0341: t.sh_card0341,
    card: 'Visa / Mastercard',
    cod: t.sh_cod,
    pickup: t.sh_payPickup,
  };
  return {
    ...order,
    shop,
    buyer: order.buyerId ? users[order.buyerId] : undefined,
    dateLabel: i18n.date(order.date),
    totalLabel: money(total),
    feeLabel: order.fee ? money(order.fee) : t.sh_free,
    countLabel: quantity === 1 ? t.sh_item1 : i18n.count(quantity, 'items'),
    paymentLabel: t[`sh_pay_${order.payment}`],
    paymentTone: paymentTones[order.payment],
    paymentMethodLabel: methods[order.paymentMethod],
    fulfilmentLabel: t[`sh_ful_${order.fulfilment}`],
    fulfilmentTone: fulfilmentTones[order.fulfilment],
    methodLabel: pickup ? t.sh_methodPickup : t.sh_methodShip,
    whereTitle: pickup ? t.sh_collectAt : t.sh_shipTo,
    whereLabel: pickup
      ? shop.pickupLabel
      : loc(order.where ?? addresses[order.addressId ?? 'a1'].line),
    steps: orderSteps(order, i18n),
    lines: order.items.map((item) => ({
      listing: listingView(item.listingId, i18n),
      qty: item.qty,
      total: money(item.price * item.qty),
    })),
  };
}

export type OrderView = ReturnType<typeof orderView>;

export type CartLine = { listingId: string; qty: number; previousPrice?: number };

/**
 * Reads a cart from its route form, for example `l1x1,l5x1@20`: two lines, the second one added when
 * it cost 20. The real cart arrives with persistence; until then the route carries a fixture.
 */
export function parseCart(value: string | undefined): CartLine[] {
  if (!value) return [];
  return value.split(',').flatMap((part) => {
    const match = part.match(/^(l\d+)x(\d+)(?:@([\d.]+))?$/);
    if (!match || !listings[match[1]]) return [];
    return [
      {
        listingId: match[1],
        qty: Number(match[2]),
        previousPrice: match[3] ? Number(match[3]) : undefined,
      },
    ];
  });
}

export const serializeCart = (lines: CartLine[]) =>
  lines
    .map(
      (line) =>
        `${line.listingId}x${line.qty}${line.previousPrice ? `@${line.previousPrice}` : ''}`,
    )
    .join(',');

export function cartView(lines: CartLine[], i18n: I18n) {
  const items = lines.map((line) => {
    const listing = listingView(line.listingId, i18n);
    return {
      ...line,
      listing,
      soldOut: listing.available <= 0,
      priceChanged: line.previousPrice !== undefined && line.previousPrice !== listing.price,
      lineTotal: listing.price * line.qty,
    };
  });
  const subtotal = items
    .filter((item) => !item.soldOut)
    .reduce((sum, item) => sum + item.lineTotal, 0);
  return {
    items,
    shop: items[0]?.listing.shop,
    count: items.reduce((sum, item) => sum + item.qty, 0),
    hasSoldOut: items.some((item) => item.soldOut),
    subtotal,
    subtotalLabel: money(subtotal),
  };
}
