import box2yImg from '../assets/images/products/box-2y.jpg';
import jacketPinkImg from '../assets/images/products/jacket-pink.jpg';
import dressIvoryImg from '../assets/images/products/dress-ivory.jpg';
import boxNewbornImg from '../assets/images/products/box-newborn.jpg';
import dressMintImg from '../assets/images/products/dress-mint.jpg';
import suitBeigeImg from '../assets/images/products/suit-beige.jpg';

export const PRODUCTS = [
  {
    id: 'box-2y-daily',
    title: 'صندوق سنتان - 5 قطع يومية',
    description:
      'تشكيلة قطنية مريحة للعب والروضة ضمن اشتراكك الشهري بدون رسوم إضافية.',
    type: 'swap', // 'swap' | 'buy' | 'rent'
    badgeText: 'صندوق تبديل - ضمن الباقة',
    badgeTone: 'mint',
    ageGroup: 'سنتان',
    size: 'سنتان',
    gender: 'للجنسين',
    condition: 'ممتاز كالجديد',
    sterilization: 'معقم موثق',
    ctaLabel: 'اطلب التبديل',
    image: box2yImg,
  },
  {
    id: 'jacket-pink-4y',
    title: 'جاكيت قطني مبطن - وردي',
    description: 'قطعة مريحة ودافئة بحالة ممتازة ومفحوصة بعناية للشراء المباشر.',
    type: 'buy',
    badgeText: 'للبيع',
    badgeTone: 'pink',
    ageGroup: '4 سنوات',
    size: '4 سنوات',
    gender: 'بنات',
    condition: 'ممتاز كالجديد',
    sterilization: 'معقم موثق',
    price: 65,
    oldPrice: 125,
    currency: 'ل.س',
    ctaLabel: 'أضف للسلة',
    image: jacketPinkImg,
  },
  {
    id: 'dress-ivory-4y',
    title: 'فستان مناسبات تول عاجي',
    description: 'تصميم أنيق للمناسبات الخاصة مع تعقيم كامل بالبخار قبل التسليم.',
    type: 'rent',
    badgeText: 'للإيجار - مناسبات',
    badgeTone: 'cream',
    ageGroup: '4 سنوات',
    size: '4 سنوات',
    gender: 'بنات',
    condition: 'كالجديد',
    sterilization: 'تعقيم بالبخار',
    price: 45,
    unit: 'لليوم',
    currency: 'ل.س',
    ctaLabel: 'احجز موعد الإيجار',
    image: dressIvoryImg,
  },
  {
    id: 'box-newborn-6p',
    title: 'صندوق المواليد - 6 قطع ناعمة',
    description:
      'قطن عضوي 100% لبشرة الرضع الحساسة. متاح للتبديل الفوري ضمن باقتك.',
    type: 'swap',
    badgeText: 'صندوق تبديل - ضمن الباقة',
    badgeTone: 'mint',
    ageGroup: '0-6 أشهر',
    size: '0-6 أشهر',
    gender: 'للجنسين',
    condition: 'ممتاز كالجديد',
    sterilization: 'معقم موثق',
    ctaLabel: 'اطلب التبديل',
    image: boxNewbornImg,
  },
  {
    id: 'dress-mint-2y',
    title: 'فستان صيفي نعناعي مطرز',
    description: 'خامة ناعمة ومناسبة للأجواء الدافئة متاحة للشراء الفوري.',
    type: 'buy',
    badgeText: 'للبيع',
    badgeTone: 'pink',
    ageGroup: 'سنتان',
    size: 'سنتان',
    gender: 'بنات',
    condition: 'ممتاز كالجديد',
    sterilization: 'معقم موثق',
    price: 55,
    oldPrice: 110,
    currency: 'ل.س',
    ctaLabel: 'أضف للسلة',
    image: dressMintImg,
  },
  {
    id: 'suit-beige-6y',
    title: 'بدلة كتان بيج للمناسبات',
    description: 'إطلالة مرتبة للمناسبات والاحتفالات مع تعقيم بالبخار وجاهزية فورية.',
    type: 'rent',
    badgeText: 'للإيجار - مناسبات',
    badgeTone: 'cream',
    ageGroup: '6 سنوات',
    size: '6 سنوات',
    gender: 'أولاد',
    condition: 'كالجديد',
    sterilization: 'تعقيم بالبخار',
    price: 50,
    unit: 'لليوم',
    currency: 'ل.س',
    ctaLabel: 'احجز موعد الإيجار',
    image: suitBeigeImg,
  },
];

export const SUBSCRIPTION_PLANS = [
  {
    id: 'basic-plan',
    name: 'الباقة الأساسية',
    badge: 'بداية ذكية',
    price: 149,
    currency: 'ل.س',
    period: 'شهرياً',
    description:
      'مثالية للرضع والأطفال في المراحل الأولى لتجربة الاشتراك.',
    featured: false,
    mobileOrderClass: 'order-2 lg:order-1',
    features: [
      '5 قطع منسقة في كل صندوق',
      'تبديل مجاني للمقاس مرة شهرياً',
      'ضمان تعقيم طبي موثق 100%',
    ],
  },
  {
    id: 'family-plan',
    name: 'باقة العائلة',
    badge: 'الأكثر طلباً',
    price: 249,
    currency: 'ل.س',
    period: 'شهرياً',
    description:
      'تغطية يومية متكاملة مع حرية تبديل المقاسات في أي وقت.',
    featured: true,
    mobileOrderClass: 'order-1 lg:order-2',
    features: [
      '10 قطع عالية الجودة في كل صندوق',
      'تبديل مقاس مجاني غير محدود',
      'تعقيم طبي بالبخار + توصيل أولوية',
      'نقاط مكافآت مضاعفة عند الإرجاع',
    ],
  },
  {
    id: 'gold-plan',
    name: 'الباقة الذهبية',
    badge: 'شاملة',
    price: 349,
    currency: 'ل.س',
    period: 'شهرياً',
    description:
      'الأفضل للعائلات التي تبحث عن خزانة متجددة مع قطع مناسبات.',
    featured: false,
    mobileOrderClass: 'order-3',
    features: [
      '15 قطعة + طقم مناسبات شهرياً',
      'تبديل فوري خلال 24 ساعة مجاناً',
      'ضمان تعقيم طبي وتغليف هدايا',
    ],
  },
];

export const CATEGORY_TABS = [
  { id: 'all', label: 'الكل (6)' },
  { id: 'swap', label: 'بوكسات التبديل' },
  { id: 'buy', label: 'ملابس للبيع' },
  { id: 'rent', label: 'ملابس مناسبات للإيجار' },
];

export const CATEGORY_FILTERS = [
  'بوكسات التبديل (ضمن الباقة)',
  'ملابس للبيع (Pre-loved)',
  'ملابس مناسبات للإيجار',
];

export const AGE_SIZE_FILTERS = ['0-6 أشهر', 'سنتان', '4 سنوات', '6 سنوات'];
export const GENDER_FILTERS = ['بنات', 'أولاد', 'للجنسين'];
export const HYGIENE_FILTERS = ['تعقيم طبي موثق 100%', 'ممتاز كالجديد'];