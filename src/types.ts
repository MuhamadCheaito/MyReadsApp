import type { IconName } from '@/theme/icon-paths';

export type Lang = 'en' | 'ar';
export type Localized = { en: string; ar: string };
/** Relative-time code, resolved to copy through the `t<code>` keys (for example `h2` → "2 h ago"). */
export type Ago = 'now' | 'm5' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'h8' | 'd1' | 'd2';

export type GenreId =
  'lit' | 'cls' | 'poe' | 'his' | 'sci' | 'phi' | 'rom' | 'mys' | 'hst' | 'bio' | 'sel' | 'kid';
export type Genre = { id: GenreId; label: Localized; icon: IconName; bg: string; fg: string };

export type Author = {
  id: string;
  name: string;
  altName: string;
  years: string;
  from: Localized;
  role: Localized;
  color: string;
  bio: Localized;
};

export type CoverMotif = 'circle' | 'band' | 'frame';
export type CoverArt = { bg: string; fg: string; motif: CoverMotif };

export type Book = {
  id: string;
  title: string;
  authorId: string;
  lang: Lang;
  translatedFrom?: Lang;
  year: string | Localized;
  pages: number;
  isbn?: string;
  coverUrl?: string;
  genres: GenreId[];
  rating: number;
  ratingCount: number;
  reviewCount: number;
  cover: CoverArt;
  description: string;
};

export type ReadingStatus = 'want' | 'cur' | 'read';
export type LibraryEntry = {
  bookId: string;
  status: ReadingStatus;
  page?: number;
  started?: string;
  finished?: string;
  added: string;
  myRating?: number;
};
export type Shelf = { id: string; name: string; bookIds: string[] };

export type User = {
  id: string;
  name: string;
  handle: string;
  color: string;
  initials: string;
  bio: string;
  isPrivate?: boolean;
};

export type Review = {
  id: string;
  bookId: string;
  userId: string;
  stars: number;
  date: string;
  likes: number;
  spoiler?: boolean;
  text: string;
};
export type Comment = { userId: string; ago: Ago; text: string };

export type Visibility = 'priv' | 'pub';
export type Highlight = {
  id: string;
  bookId: string;
  quote: string;
  location: string;
  note: string;
  visibility: Visibility;
  noteShared: boolean;
  date: string;
};

export type Membership = 'none' | 'joined' | 'owner' | 'pending' | 'declined';
export type Club = {
  id: string;
  name: string;
  lang: Lang | 'both';
  isPrivate: boolean;
  memberCount: number;
  ownerId: string;
  bookId: string;
  bg: string;
  fg: string;
  initial: string;
  created: string;
  schedule: Localized;
  description: string;
  rules: string[];
  membership: Membership;
};
export type ClubRole = 'owner' | 'mod' | 'member';
export type ClubMember = { userId: string; role: ClubRole };
export type JoinRequest = { userId: string; ago: Ago; message: string };
export type Thread = {
  id: string;
  clubId: string;
  userId: string;
  pinned?: boolean;
  spoiler?: Localized;
  title: string;
  body: string;
  ago: Ago;
  likes: number;
};
export type Reply = {
  id: string;
  userId: string;
  ago: Ago;
  likes: number;
  parentId?: string;
  spoiler?: boolean;
  text: string;
};

export type RegionId = 'lb' | 'jo' | 'sy' | 'ae' | 'eg';
export type NativeShop = {
  mode: 'native';
  clubId: string;
  name: string;
  description: string;
  logo: string;
  color: string;
  currency: string;
  regions: RegionId[];
  delivers: boolean;
  fee: number;
  pickup: boolean;
  pickupAt?: Localized;
  paymentsConnected: boolean;
  email: string;
  phone?: string;
  feedbackPercent: number;
  feedbackOrders: number;
};
export type ExternalShop = { mode: 'external'; clubId: string; name: string; url: string };
export type Shop = NativeShop | ExternalShop | { mode: 'none'; clubId: string };

export type ListingFormat = 'pb' | 'hb';
export type ListingCondition = 'new' | 'likenew' | 'good' | 'fair';
export type ListingStatus = 'pub' | 'draft' | 'unavail' | 'arch';
export type Listing = {
  id: string;
  clubId: string;
  bookId: string;
  edition: Localized;
  lang: Lang;
  format: ListingFormat;
  condition: ListingCondition;
  note?: Localized;
  price: number;
  stock: number;
  status: ListingStatus;
  addedRank: number;
};

export type Address = { id: string; region: RegionId; label: Localized; line: Localized };

export type PaymentStatus =
  'processing' | 'paid' | 'cod' | 'pickup_due' | 'refund_pending' | 'refunded';
export type PaymentMethod = 'card4242' | 'card0341' | 'card' | 'cod' | 'pickup';
export type Fulfilment =
  | 'new'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'ready'
  | 'picked'
  | 'cancel_req'
  | 'cancelled';
export type OrderItem = { listingId: string; qty: number; price: number };
export type Order = {
  id: string;
  clubId: string;
  buyerId?: string;
  date: string;
  items: OrderItem[];
  method: 'ship' | 'pickup';
  addressId?: string;
  where?: Localized;
  fee: number;
  payment: PaymentStatus;
  paymentMethod: PaymentMethod;
  fulfilment: Fulfilment;
  previousFulfilment?: Fulfilment;
  reason?: Localized;
  tracking?: string;
  contact?: string;
};

export type Country = { id: string; label: Localized };
export type City = { id: string; countryId: string; label: Localized };
export type EventTypeId = 'fair' | 'signing' | 'talk' | 'workshop' | 'reading' | 'swap';
export type EventSession = { time: string; title: Localized; type: EventTypeId };
export type BookEvent = {
  id: string;
  /** Invented for the design, and labelled as a sample in the UI. */
  sample: boolean;
  type: EventTypeId;
  cityId: string;
  start: string;
  end: string;
  from?: string;
  to?: string;
  /** `null` means the organiser has not confirmed the entry fee. */
  free: boolean | null;
  featured?: boolean;
  bg: string;
  fg: string;
  name: Localized;
  edition?: Localized;
  venue: Localized;
  organiser: Localized;
  about: Localized;
  facts?: { icon: IconName; label: Localized }[];
  source?: Localized;
  programme?: Record<string, EventSession[]>;
};
