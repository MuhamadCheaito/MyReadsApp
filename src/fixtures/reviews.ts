import type { Comment, Review } from '@/types';

export const reviews: Review[] = [
  {
    id: 'r4',
    bookId: 'b2',
    userId: 'me',
    stars: 5,
    date: '2026-08-30',
    likes: 23,
    text: 'Funnier than I remembered. Austen’s narrator is the real star — every line has a raised eyebrow. أحببت إليزابيث أكثر هذه المرة.',
  },
  {
    id: 'r1',
    bookId: 'b1',
    userId: 'u1',
    stars: 5,
    date: '2026-09-21',
    likes: 42,
    text: 'قرأتها للمرة الثانية بعد عشر سنوات، واكتشفت أن مصطفى سعيد لم يكن لغزًا بقدر ما كان مرآة. اللغة مكثّفة، وكل فصل يحتاج إلى وقفة.',
  },
  {
    id: 'r2',
    bookId: 'b1',
    userId: 'u2',
    stars: 4,
    date: '2026-09-18',
    likes: 17,
    text: 'Read it in Arabic for our club. The river scenes are unforgettable, and the narrator’s voice stayed with me for days.',
  },
  {
    id: 'r3',
    bookId: 'b1',
    userId: 'u3',
    stars: 5,
    date: '2026-09-10',
    likes: 9,
    spoiler: true,
    text: 'النهاية لم تكن مفاجئة بقدر ما كانت محتومة: حين يقف الراوي وسط النهر ويطلب النجدة، يختار الحياة أخيرًا.',
  },
  {
    id: 'r5',
    bookId: 'b2',
    userId: 'u6',
    stars: 4,
    date: '2026-08-12',
    likes: 5,
    text: 'Slow start, but the second half flies. Mr. Collins alone is worth it.',
  },
  {
    id: 'r6',
    bookId: 'b10',
    userId: 'u2',
    stars: 5,
    date: '2026-07-02',
    likes: 31,
    text: 'Achebe builds a whole world in so few pages. Okonkwo is hard to like and impossible to forget.',
  },
  {
    id: 'r7',
    bookId: 'b10',
    userId: 'u5',
    stars: 4,
    date: '2026-06-14',
    likes: 12,
    spoiler: true,
    text: 'The last paragraph changes everything: the life we just followed becomes a single line in someone else’s book.',
  },
  {
    id: 'r8',
    bookId: 'b3',
    userId: 'u1',
    stars: 4,
    date: '2026-05-20',
    likes: 8,
    text: 'نصوص قصيرة أعود إليها في الصباح. قرأتها بالإنجليزية ثم بترجمة ثروت عكاشة، ولكلٍّ طعمه.',
  },
];

export const reviewComments: Record<string, Comment[]> = {
  r4: [
    { userId: 'u1', ago: 'm5', text: 'مشهد عرض السيد كولينز يضحكني في كل مرة.' },
    { userId: 'u2', ago: 'h1', text: 'Agreed about the narrator. Have you tried Persuasion next?' },
    {
      userId: 'me',
      ago: 'h1',
      text: 'Already on my Read shelf — it might be my favourite Austen.',
    },
  ],
  r1: [
    { userId: 'u5', ago: 'h3', text: 'ملاحظة جميلة عن المرآة. هل تعتقد أن الراوي نجا في النهاية؟' },
    { userId: 'u2', ago: 'd1', text: 'The mirror idea is exactly how our club read it too.' },
  ],
};
