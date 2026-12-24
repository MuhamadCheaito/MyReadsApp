/** English: [one, other]. Arabic: [one, two, 3–10, 11–99, 0 and 100+]. */
export const plurals = {
  books: { en: ['book', 'books'], ar: ['كتاب واحد', 'كتابان', 'كتب', 'كتابًا', 'كتاب'] },
  pages: { en: ['page', 'pages'], ar: ['صفحة واحدة', 'صفحتان', 'صفحات', 'صفحة', 'صفحة'] },
  members: { en: ['member', 'members'], ar: ['عضو واحد', 'عضوان', 'أعضاء', 'عضوًا', 'عضو'] },
  replies: { en: ['reply', 'replies'], ar: ['رد واحد', 'ردّان', 'ردود', 'ردًّا', 'رد'] },
  ratings: {
    en: ['rating', 'ratings'],
    ar: ['تقييم واحد', 'تقييمان', 'تقييمات', 'تقييمًا', 'تقييم'],
  },
  reviews: {
    en: ['review', 'reviews'],
    ar: ['مراجعة واحدة', 'مراجعتان', 'مراجعات', 'مراجعة', 'مراجعة'],
  },
  highlights: {
    en: ['highlight', 'highlights'],
    ar: ['اقتباس واحد', 'اقتباسان', 'اقتباسات', 'اقتباسًا', 'اقتباس'],
  },
  results: { en: ['result', 'results'], ar: ['نتيجة واحدة', 'نتيجتان', 'نتائج', 'نتيجة', 'نتيجة'] },
  fields: { en: ['field', 'fields'], ar: ['حقل واحد', 'حقلين', 'حقول', 'حقلًا', 'حقل'] },
  shops: { en: ['club shop', 'club shops'], ar: ['متجر واحد', 'متجران', 'متاجر', 'متجرًا', 'متجر'] },
  items: { en: ['item', 'items'], ar: ['عنصر واحد', 'عنصران', 'عناصر', 'عنصرًا', 'عنصر'] },
  orders: { en: ['order', 'orders'], ar: ['طلب واحد', 'طلبان', 'طلبات', 'طلبًا', 'طلب'] },
  posts: {
    en: ['new post', 'new posts'],
    ar: ['منشور جديد', 'منشوران جديدان', 'منشورات جديدة', 'منشورًا جديدًا', 'منشور جديد'],
  },
  events: {
    en: ['event', 'events'],
    ar: ['فعالية واحدة', 'فعاليتان', 'فعاليات', 'فعالية', 'فعالية'],
  },
  days: { en: ['day', 'days'], ar: ['يوم واحد', 'يومين', 'أيام', 'يومًا', 'يوم'] },
} as const;

export type PluralKey = keyof typeof plurals;

export const months = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ],
};

export const monthsLong = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  ar: [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ],
};

/** Starts on Sunday, like `Date.getUTCDay()`. */
export const weekdays = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

/** Calendar headings, starting on Monday. */
export const weekdayInitials = {
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  ar: ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'],
};
