import type {
  CheckResult,
  CodeFiles,
  CustomSection,
  DNA,
  FreeNode,
  FreeNodeKind,
  ImagePosition,
  ImageSize,
  InsertedImage,
  Lang,
  LayoutId,
  Project,
  SiteContent,
  SiteLang,
  SiteLook,
  SiteTextStyle,
  SiteTexts,
  TemplateId,
} from './types';
import gallerySample1 from './assets/gallery-1.jpg?inline';
import gallerySample2 from './assets/gallery-2.jpg?inline';
import gallerySample3 from './assets/gallery-3.jpg?inline';
import gallerySample4 from './assets/gallery-4.jpg?inline';
// Unsplash photo-1445205170230-053b83016050 (open Unsplash license)
import heroFashionSample from './assets/hero-fashion.jpg?inline';
import menuSample1 from './assets/menu-1.jpg?inline';
import menuSample2 from './assets/menu-2.jpg?inline';
import menuSample3 from './assets/menu-3.jpg?inline';

export const GALLERY_SAMPLES: string[] = [gallerySample1, gallerySample2, gallerySample3, gallerySample4];
export const SAMPLE_HERO: string = heroFashionSample;
export const MENU_SAMPLES: string[] = [menuSample1, menuSample2, menuSample3];

const L = (lang: SiteLang, en: string, ar: string, fr?: string): string =>
  lang === 'ar' ? ar : lang === 'fr' ? fr ?? en : en;

export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const SECTIONS = [
  { id: 'hero', en: 'Hero', ar: 'الواجهة الرئيسية', fr: 'Accueil' },
  { id: 'about', en: 'About', ar: 'نبذة', fr: 'À propos' },
  { id: 'features', en: 'Features', ar: 'المميزات', fr: 'Atouts' },
  { id: 'products', en: 'Products', ar: 'المنتجات', fr: 'Produits' },
  { id: 'menu', en: 'Menu', ar: 'القائمة', fr: 'Carte' },
  { id: 'hours', en: 'Hours', ar: 'أوقات العمل', fr: 'Horaires' },
  { id: 'gallery', en: 'Gallery', ar: 'معرض الأعمال', fr: 'Galerie' },
  { id: 'services', en: 'Services', ar: 'الخدمات', fr: 'Services' },
  { id: 'blog', en: 'Articles', ar: 'المقالات', fr: 'Articles' },
  { id: 'booking', en: 'Booking', ar: 'الحجز', fr: 'Réservation' },
  { id: 'testimonial', en: 'Testimonial', ar: 'رأي عميل', fr: 'Témoignage' },
  { id: 'team', en: 'Team', ar: 'الفريق', fr: 'Équipe' },
  { id: 'contact', en: 'Contact', ar: 'التواصل', fr: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export function sectionLabel(id: string, lang: SiteLang): string {
  const section = SECTIONS.find((item) => item.id === id);
  if (!section) return id;
  return lang === 'ar' ? section.ar : lang === 'fr' ? section.fr : section.en;
}

export function wireframeFor(description: string): SectionId[] {
  const text = description.toLowerCase();
  const has = (...words: string[]): boolean => words.some((word) => text.includes(word.toLowerCase()));

  if (has('store', 'shop', 'fashion', 'clothes', 'boutique', 'متجر', 'ملابس', 'تسوق', 'أزياء', 'سيدات', 'نسائي', 'أتيليه')) {
    return ['hero', 'products', 'gallery', 'about', 'testimonial', 'contact'];
  }
  if (has('restaurant', 'cafe', 'coffee', 'food', 'مطعم', 'كافيه', 'قهوة', 'طعام')) {
    return ['hero', 'menu', 'gallery', 'about', 'booking', 'contact'];
  }
  if (has('portfolio', 'designer', 'artist', 'مصمم', 'معرض', 'أعمال', 'فنان')) {
    return ['hero', 'gallery', 'about', 'services', 'testimonial', 'contact'];
  }
  if (has('clinic', 'doctor', 'medical', 'عيادة', 'طبيب', 'صحة')) {
    return ['hero', 'services', 'team', 'booking', 'testimonial', 'contact'];
  }
  if (has('blog', 'magazine', 'articles', 'مدونة', 'مقالات', 'مجلة')) {
    return ['hero', 'about', 'blog', 'features', 'contact'];
  }
  if (has('school', 'academy', 'course', 'أكاديمية', 'تعليم', 'كورس', 'دورة')) {
    return ['hero', 'about', 'features', 'team', 'testimonial', 'contact'];
  }
  return ['hero', 'about', 'features', 'gallery', 'testimonial', 'contact'];
}

export type BusinessKind = 'cafe' | 'shop' | 'general';

export type NavVariant =
  | 'classic'
  | 'centered'
  | 'right'
  | 'pill'
  | 'dark'
  | 'rule'
  | 'sidebar'
  | 'ticket'
  | 'minimal'
  | 'category'
  | 'outline';

export type HeroVariant =
  | 'split'
  | 'media-first'
  | 'centered-strip'
  | 'overlay'
  | 'poster'
  | 'showcase'
  | 'cover-left'
  | 'ticket'
  | 'split-panel'
  | 'boutique-rail';

export type MenuVariant =
  | 'rows'
  | 'cols'
  | 'cards'
  | 'prices'
  | 'tasting'
  | 'board'
  | 'featured'
  | 'duo'
  | 'priced-cards'
  | 'list';

export type ProductVariant =
  | 'grid'
  | 'filter-grid'
  | 'list'
  | 'rail'
  | 'masonry'
  | 'strip'
  | 'featured'
  | 'table'
  | 'duo'
  | 'drop';

export type GalleryVariant = '2' | '3' | '4' | 'wide' | 'mosaic' | 'staggered' | 'band';
export type BookingVariant = 'form' | 'bar' | 'card' | 'split';
export type HoursVariant = 'strip' | 'rows' | 'card' | 'board' | 'inline';

export interface LayoutDef {
  id: LayoutId;
  kind: BusinessKind;
  name: { en: string; ar: string };
  tagline: { en: string; ar: string };
  tags: string[];
  sections: SectionId[];
  template: Exclude<TemplateId, 'blank'>;
  bestFor: { en: string; ar: string };
  nav: NavVariant;
  hero: HeroVariant;
  menu?: MenuVariant;
  products?: ProductVariant;
  gallery?: GalleryVariant;
  booking?: BookingVariant;
  hours?: HoursVariant;
  look: Partial<SiteLook>;
}

export const CAFE_LAYOUTS: LayoutDef[] = [
  {
    id: 'menu',
    kind: 'cafe',
    name: { en: 'Menu table', ar: 'طاولة القائمة' },
    tagline: { en: 'Full-photo cover, dotted menu rows and opening hours.', ar: 'واجهة بصورة كاملة، قائمة بنقاط منقّطة، وأوقات عمل واضحة.' },
    bestFor: { en: 'Restaurants, cafes, bakeries', ar: 'مطاعم، كافيهات، مخابز' },
    tags: ['restaurant', 'cafe', 'coffee', 'menu', 'food', 'bakery', 'مطعم', 'كافيه', 'قهوة', 'قائمة', 'منيو', 'طعام', 'مخبز'],
    sections: ['hero', 'menu', 'hours', 'gallery', 'about', 'booking', 'contact'],
    template: 'atelier',
    nav: 'dark',
    hero: 'overlay',
    menu: 'rows',
    gallery: '2',
    booking: 'form',
    hours: 'strip',
    look: { gradient: 'deep', radius: 'sharp', spacing: 'balanced', galleryCols: 2, logoSize: 's' },
  },
  {
    id: 'cafe-roastery',
    kind: 'cafe',
    name: { en: 'Roastery split', ar: 'محمصة القهوة' },
    tagline: { en: 'Media-first roast story, photo menu cards, wide cup gallery.', ar: 'صورة أولًا لحكاية التحميص، بطاقات قائمة بصور، وشريط صور عريض.' },
    bestFor: { en: 'Specialty coffee, roasters', ar: 'قهوة مختصة، محامص' },
    tags: ['roastery', 'coffee', 'espresso', 'cafe', 'beans', 'محمصة', 'قهوة', 'إسبريسو', 'كافيه', 'بن'],
    sections: ['hero', 'menu', 'hours', 'gallery', 'contact'],
    template: 'north',
    nav: 'right',
    hero: 'media-first',
    menu: 'cards',
    gallery: 'wide',
    hours: 'rows',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'balanced', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'cafe-bistro',
    kind: 'cafe',
    name: { en: 'Bistro sidebar', ar: 'بيسترو جانبي' },
    tagline: { en: 'A quiet sidebar menu, two-column dish list and split booking.', ar: 'قائمة جانبية هادئة، أطباق بعمودين، وحجز منقسم.' },
    bestFor: { en: 'Bistros, dinner places', ar: 'بيسترو، مطاعم عشاء' },
    tags: ['bistro', 'dinner', 'restaurant', 'menu', 'booking', 'بيسترو', 'عشاء', 'مطعم', 'قائمة', 'حجز'],
    sections: ['hero', 'menu', 'about', 'hours', 'gallery', 'booking', 'contact'],
    template: 'atelier',
    nav: 'sidebar',
    hero: 'split',
    menu: 'cols',
    gallery: '3',
    booking: 'split',
    hours: 'card',
    look: { gradient: 'soft', radius: 'soft', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'cafe-bakery',
    kind: 'cafe',
    name: { en: 'Bakery poster', ar: 'واجهة المخبز' },
    tagline: { en: 'A bold poster hero, priced pastry cards and a mosaic oven gallery.', ar: 'واجهة بوستر جسورة، بطاقات معجنات بأسعار، ومعرض فسيفسائي.' },
    bestFor: { en: 'Bakeries, pastry shops', ar: 'مخابز، حلويات ومعجنات' },
    tags: ['bakery', 'pastry', 'cake', 'bread', 'cafe', 'مخبز', 'حلويات', 'معجنات', 'كيك', 'خبز'],
    sections: ['hero', 'menu', 'gallery', 'hours', 'about', 'contact'],
    template: 'atelier',
    nav: 'ticket',
    hero: 'poster',
    menu: 'priced-cards',
    gallery: 'mosaic',
    hours: 'board',
    look: { gradient: 'sun', radius: 'sharp', spacing: 'compact', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'cafe-brunch',
    kind: 'cafe',
    name: { en: 'Brunch editorial', ar: 'برنش تحريري' },
    tagline: { en: 'Magazine masthead, a featured plate and an inline booking bar.', ar: 'ترويسة مجلة، طبق بارز، وشريط حجز مباشر.' },
    bestFor: { en: 'Brunch spots, day cafes', ar: 'برنش، كافيهات نهارية' },
    tags: ['brunch', 'breakfast', 'cafe', 'coffee', 'menu', 'برنش', 'فطار', 'كافيه', 'قهوة', 'قائمة'],
    sections: ['hero', 'menu', 'hours', 'gallery', 'about', 'booking', 'contact'],
    template: 'atelier',
    nav: 'rule',
    hero: 'centered-strip',
    menu: 'featured',
    gallery: 'band',
    booking: 'bar',
    hours: 'inline',
    look: { gradient: 'sun', radius: 'soft', spacing: 'airy', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'cafe-espresso',
    kind: 'cafe',
    name: { en: 'Espresso compact', ar: 'إسبريسو مدمج' },
    tagline: { en: 'A dense espresso bar: thumbnail rail, tight menu and 4-up gallery.', ar: 'بار إسبريسو مكثّف: شريط صور، قائمة مختصرة، ومعرض رباعي.' },
    bestFor: { en: 'Coffee bars, kiosks', ar: 'بارات قهوة، كشكات' },
    tags: ['espresso', 'coffee', 'bar', 'cafe', 'quick', 'إسبريسو', 'قهوة', 'بار', 'كافيه', 'سريع'],
    sections: ['hero', 'menu', 'hours', 'gallery', 'contact'],
    template: 'north',
    nav: 'minimal',
    hero: 'boutique-rail',
    menu: 'list',
    gallery: '4',
    hours: 'inline',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'compact', galleryCols: 4, logoSize: 's' },
  },
  {
    id: 'cafe-chef',
    kind: 'cafe',
    name: { en: "Chef's table", ar: 'طاولة الشيف' },
    tagline: { en: 'Cover-left dining room, numbered tasting menu and split booking.', ar: 'غلاف جانبي للصالة، قائمة تذوّق مرقّمة، وحجز منقسم.' },
    bestFor: { en: 'Fine dining, tasting menus', ar: 'مطاعم راقية، قوائم تذوق' },
    tags: ['chef', 'tasting', 'dinner', 'restaurant', 'fine', 'شيف', 'تذوق', 'عشاء', 'مطعم', 'راقي'],
    sections: ['hero', 'menu', 'hours', 'about', 'gallery', 'booking', 'contact'],
    template: 'verde',
    nav: 'centered',
    hero: 'cover-left',
    menu: 'tasting',
    gallery: '2',
    booking: 'split',
    hours: 'rows',
    look: { gradient: 'deep', radius: 'sharp', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'cafe-quarter',
    kind: 'cafe',
    name: { en: 'Neighborhood cafe', ar: 'كافيه الحي' },
    tagline: { en: 'A floating pill nav, mosaic welcome and price-led menu.', ar: 'نافبار عائم، ترحيب فسيفسائي، وقائمة بأسعار واضحة.' },
    bestFor: { en: 'Local cafes, community spots', ar: 'كافيهات محلية، أماكن اجتماعية' },
    tags: ['neighborhood', 'local', 'cafe', 'coffee', 'community', 'حي', 'محلي', 'كافيه', 'قهوة', 'مجتمع'],
    sections: ['hero', 'menu', 'gallery', 'hours', 'about', 'contact'],
    template: 'verde',
    nav: 'pill',
    hero: 'showcase',
    menu: 'prices',
    gallery: 'staggered',
    hours: 'strip',
    look: { gradient: 'soft', radius: 'round', spacing: 'airy', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'cafe-deli',
    kind: 'cafe',
    name: { en: 'Deli counter', ar: 'دلي وأوردر' },
    tagline: { en: 'Category bar, counter ticket and a chalkboard menu.', ar: 'شريط أقسام، تذكرة طلب، وقائمة بستايل السبورة.' },
    bestFor: { en: 'Delis, sandwich counters', ar: 'دلي، ساندويتشات' },
    tags: ['deli', 'sandwich', 'lunch', 'takeaway', 'cafe', 'دلي', 'ساندويتش', 'غداء', 'تيك أواي', 'كافيه'],
    sections: ['hero', 'menu', 'hours', 'about', 'contact'],
    template: 'north',
    nav: 'category',
    hero: 'ticket',
    menu: 'board',
    hours: 'strip',
    look: { gradient: 'clean', radius: 'soft', spacing: 'compact', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'cafe-garden',
    kind: 'cafe',
    name: { en: 'Garden cafe', ar: 'حديقة القهوة' },
    tagline: { en: 'Airy split with a live hours panel, duo menu and card booking.', ar: 'تقسيم منعش بلوحة أوقات، قائمة ثنائية، وبطاقة حجز.' },
    bestFor: { en: 'Garden cafes, tea houses', ar: 'كافيهات حدائق، بيوت شاي' },
    tags: ['garden', 'tea', 'cafe', 'outdoor', 'coffee', 'حديقة', 'شاي', 'كافيه', 'خارجي', 'قهوة'],
    sections: ['hero', 'menu', 'gallery', 'hours', 'booking', 'contact'],
    template: 'verde',
    nav: 'outline',
    hero: 'split-panel',
    menu: 'duo',
    gallery: '3',
    booking: 'card',
    hours: 'card',
    look: { gradient: 'mesh', radius: 'round', spacing: 'airy', galleryCols: 3, logoSize: 'm' },
  },
];

export const SHOP_LAYOUTS: LayoutDef[] = [
  {
    id: 'boutique',
    kind: 'shop',
    name: { en: 'Boutique split', ar: 'بوتيك جانبي' },
    tagline: { en: 'Portrait hero, product rail and quiet editorial spacing.', ar: 'واجهة بصورة طولية، شريط منتجات، ومساحات هادئة.' },
    bestFor: { en: 'Clothing, ateliers, women fashion', ar: 'ملابس، أتيليهات، أزياء نسائية' },
    tags: ['store', 'shop', 'fashion', 'clothes', 'clothing', 'boutique', 'atelier', 'متجر', 'ملابس', 'أزياء', 'سيدات', 'بوتيك'],
    sections: ['hero', 'products', 'gallery', 'about', 'testimonial', 'contact'],
    template: 'atelier',
    nav: 'classic',
    hero: 'boutique-rail',
    products: 'grid',
    gallery: '3',
    look: { gradient: 'clean', radius: 'soft', spacing: 'balanced', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'lookbook',
    kind: 'shop',
    name: { en: 'Lookbook mosaic', ar: 'لوك بوك فسيفسائي' },
    tagline: { en: 'A giant image mosaic leads, then a paired collection.', ar: 'فسيفساء صور كبيرة تقود الصفحة ثم مجموعات ثنائية.' },
    bestFor: { en: 'Lookbooks, photo stories, collections', ar: 'لوك بوك، قصص مصوّرة، مجموعات' },
    tags: ['lookbook', 'gallery', 'photo', 'fashion', 'clothes', 'collection', 'لوك بوك', 'صور', 'معرض', 'أزياء', 'مجموعة'],
    sections: ['hero', 'gallery', 'products', 'about', 'testimonial', 'contact'],
    template: 'atelier',
    nav: 'pill',
    hero: 'showcase',
    products: 'duo',
    gallery: 'mosaic',
    look: { gradient: 'soft', radius: 'soft', spacing: 'airy', galleryCols: 2, logoSize: 's' },
  },
  {
    id: 'shop-grid',
    kind: 'shop',
    name: { en: 'Filtered product grid', ar: 'شبكة منتجات وفلاتر' },
    tagline: { en: 'Category chips over a priced product wall.', ar: 'فلاتر أقسام فوق جدار منتجات بأسعار.' },
    bestFor: { en: 'Online stores and catalogues', ar: 'متاجر إلكترونية وكتالوجات' },
    tags: ['store', 'shop', 'ecommerce', 'product', 'filter', 'price', 'متجر', 'منتجات', 'فلتر', 'سعر', 'تسوق', 'كتالوج'],
    sections: ['hero', 'features', 'products', 'gallery', 'contact'],
    template: 'north',
    nav: 'right',
    hero: 'split-panel',
    products: 'filter-grid',
    gallery: '3',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'compact', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'shop-catalogue',
    kind: 'shop',
    name: { en: 'Catalogue table', ar: 'كتالوج أسعار' },
    tagline: { en: 'A ruled masthead, price table and wide campaign strip.', ar: 'ترويسة بخط علوي، جدول أسعار، وشريط حملة عريض.' },
    bestFor: { en: 'Furniture, electronics, catalogues', ar: 'أثاث، إلكترونيات، كتالوجات' },
    tags: ['catalogue', 'catalog', 'product', 'price', 'store', 'كتالوج', 'منتجات', 'سعر', 'متجر', 'أثاث'],
    sections: ['hero', 'products', 'gallery', 'about', 'contact'],
    template: 'north',
    nav: 'rule',
    hero: 'centered-strip',
    products: 'table',
    gallery: 'wide',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'balanced', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'shop-editorial',
    kind: 'shop',
    name: { en: 'Collection editorial', ar: 'افتتاحية المجموعة' },
    tagline: { en: 'A centered masthead, one featured piece and two-up story.', ar: 'ترويسة مركزية، قطعة بارزة، وسرد بعمودين.' },
    bestFor: { en: 'Designer drops, seasonal edits', ar: 'إصدارات مصممين، مجموعات موسمية' },
    tags: ['collection', 'editorial', 'designer', 'dress', 'fashion', 'مجموعة', 'تحريري', 'مصمم', 'فستان', 'أزياء'],
    sections: ['hero', 'products', 'gallery', 'about', 'testimonial', 'contact'],
    template: 'atelier',
    nav: 'centered',
    hero: 'split',
    products: 'featured',
    gallery: '2',
    look: { gradient: 'sun', radius: 'sharp', spacing: 'airy', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'shop-sidebar',
    kind: 'shop',
    name: { en: 'Sidebar shop', ar: 'متجر جانبي' },
    tagline: { en: 'A fixed sidebar with filters and a masonry catalogue.', ar: 'سايدبار ثابت بالفلاتر وكتالوج فسيفسائي.' },
    bestFor: { en: 'Knitwear, accessories, boutiques', ar: 'تريكو، إكسسوارات، بوتيكات' },
    tags: ['sidebar', 'filter', 'knit', 'accessories', 'store', 'سايدبار', 'فلتر', 'تريكو', 'إكسسوارات', 'متجر'],
    sections: ['hero', 'products', 'gallery', 'about', 'contact'],
    template: 'north',
    nav: 'sidebar',
    hero: 'media-first',
    products: 'masonry',
    gallery: '3',
    look: { gradient: 'clean', radius: 'soft', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'shop-sale',
    kind: 'shop',
    name: { en: 'Flash edit', ar: 'أسبوع التخفيضات' },
    tagline: { en: 'A dark sale band, discount ticket and compact product strip.', ar: 'شريط خصومات غامق، تذكرة سعر، وشريط منتجات مدمج.' },
    bestFor: { en: 'Sales, seasonal promotions', ar: 'تخفيضات، عروض موسمية' },
    tags: ['sale', 'discount', 'offer', 'promotion', 'store', 'تخفيضات', 'خصم', 'عرض', 'برومو', 'متجر'],
    sections: ['hero', 'features', 'products', 'gallery', 'contact'],
    template: 'north',
    nav: 'dark',
    hero: 'ticket',
    products: 'strip',
    gallery: 'band',
    look: { gradient: 'deep', radius: 'sharp', spacing: 'compact', galleryCols: 4, logoSize: 'm' },
  },
  {
    id: 'shop-minimal',
    kind: 'shop',
    name: { en: 'Minimal drop', ar: 'دراپ بسيط' },
    tagline: { en: 'Overlay cover, price-tag products and a clean 4-up gallery.', ar: 'غلاف كامل، منتجات ببطاقات سعر، ومعرض رباعي نظيف.' },
    bestFor: { en: 'Streetwear drops, minimal brands', ar: 'ستريت وير، علامات بسيطة' },
    tags: ['drop', 'minimal', 'streetwear', 'hoodie', 'store', 'دراپ', 'بسيط', 'ستريت', 'هودي', 'متجر'],
    sections: ['hero', 'products', 'gallery', 'contact'],
    template: 'north',
    nav: 'minimal',
    hero: 'overlay',
    products: 'drop',
    gallery: '4',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'airy', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'shop-studio',
    kind: 'shop',
    name: { en: 'Collection studio', ar: 'استوديو المجموعة' },
    tagline: { en: 'Cover-left atelier with a two-piece rail and staggered looks.', ar: 'أتيليه بغلاف جانبي، قطعتان بارزتان، وإطلالات متدرجة.' },
    bestFor: { en: 'Ateliers, capsule collections', ar: 'أتيليهات، مجموعات كبسولية' },
    tags: ['atelier', 'studio', 'capsule', 'collection', 'dress', 'أتيليه', 'استوديو', 'كبسول', 'مجموعة', 'فستان'],
    sections: ['hero', 'products', 'gallery', 'about', 'contact'],
    template: 'atelier',
    nav: 'ticket',
    hero: 'cover-left',
    products: 'rail',
    gallery: 'staggered',
    look: { gradient: 'soft', radius: 'soft', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'shop-market',
    kind: 'shop',
    name: { en: 'Market list', ar: 'ملف ماركت' },
    tagline: { en: 'A poster hero, category bar and a price-list market sheet.', ar: 'واجهة بوستر، شريط أقسام، وقائمة منتجات بأسعار.' },
    bestFor: { en: 'Multi-brand stores, markets', ar: 'متاجر متعددة، ماركت' },
    tags: ['market', 'multi', 'brand', 'store', 'price', 'ماركت', 'متعدد', 'علامات', 'متجر', 'سعر'],
    sections: ['hero', 'products', 'features', 'gallery', 'contact'],
    template: 'north',
    nav: 'category',
    hero: 'poster',
    products: 'list',
    gallery: '3',
    look: { gradient: 'clean', radius: 'soft', spacing: 'compact', galleryCols: 4, logoSize: 'm' },
  },
];

export const GENERAL_LAYOUTS: LayoutDef[] = [
  {
    id: 'split-studio',
    kind: 'general',
    name: { en: 'Studio split', ar: 'استوديو منقسم' },
    tagline: { en: 'Image-first split with a numbered services list.', ar: 'تقسيم صورة أولًا مع قائمة خدمات مرقّمة.' },
    bestFor: { en: 'Studios, agencies, consultants', ar: 'استوديوهات، وكالات، مستشارون' },
    tags: ['studio', 'agency', 'service', 'services', 'consult', 'استوديو', 'وكالة', 'خدمات', 'تصميم', 'استشارات'],
    sections: ['hero', 'services', 'about', 'gallery', 'testimonial', 'contact'],
    template: 'north',
    nav: 'pill',
    hero: 'media-first',
    gallery: '2',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'editorial',
    kind: 'general',
    name: { en: 'Editorial journal', ar: 'مجلة تحريرية' },
    tagline: { en: 'Centered masthead, wide cover, featured stories.', ar: 'عنوان مركزي، غلاف عريض، ومقالات بارزة.' },
    bestFor: { en: 'Blogs, magazines, writers', ar: 'مدونات، مجلات، كتّاب' },
    tags: ['blog', 'magazine', 'articles', 'news', 'writing', 'مدونة', 'مقالات', 'مجلة', 'أخبار', 'كتابة'],
    sections: ['hero', 'blog', 'about', 'gallery', 'contact'],
    template: 'atelier',
    nav: 'rule',
    hero: 'centered-strip',
    gallery: 'wide',
    look: { gradient: 'sun', radius: 'sharp', spacing: 'airy', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'care',
    kind: 'general',
    name: { en: 'Care & booking', ar: 'رعاية ومواعيد' },
    tagline: { en: 'A booking ticket sits beside the promise.', ar: 'تذكرة حجز بجانب الوعد الأساسي.' },
    bestFor: { en: 'Clinics, wellness, professionals', ar: 'عيادات، عافية، مهنيون' },
    tags: ['clinic', 'doctor', 'medical', 'dental', 'health', 'booking', 'عيادة', 'طبيب', 'صحة', 'أسنان', 'حجز', 'مواعيد'],
    sections: ['hero', 'services', 'team', 'booking', 'testimonial', 'contact'],
    template: 'verde',
    nav: 'outline',
    hero: 'ticket',
    gallery: '2',
    booking: 'form',
    look: { gradient: 'soft', radius: 'round', spacing: 'balanced', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'academy',
    kind: 'general',
    name: { en: 'Academy landing', ar: 'أكاديمية' },
    tagline: { en: 'A checklist panel and a proof-driven landing page.', ar: 'لوحة مزايا وصفحة هبوط قائمة على الأدلة.' },
    bestFor: { en: 'Courses, schools, training', ar: 'كورسات، مدارس، تدريب' },
    tags: ['school', 'academy', 'course', 'learning', 'training', 'أكاديمية', 'تعليم', 'كورس', 'دورة', 'مدرسة', 'تدريب'],
    sections: ['hero', 'features', 'about', 'team', 'testimonial', 'contact'],
    template: 'verde',
    nav: 'sidebar',
    hero: 'split-panel',
    gallery: '3',
    look: { gradient: 'mesh', radius: 'round', spacing: 'balanced', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'overlay-portfolio',
    kind: 'general',
    name: { en: 'Panoramic portfolio', ar: 'بورتفوليو بانورامي' },
    tagline: { en: 'A full-bleed cover and a staggered work gallery.', ar: 'غلاف كامل العرض ومعرض أعمال متدرّج.' },
    bestFor: { en: 'Portfolios, photographers, artists', ar: 'بورتفوليو، مصورون، فنانون' },
    tags: ['portfolio', 'designer', 'artist', 'photographer', 'بورتفوليو', 'مصمم', 'فنان', 'مصور', 'أعمال', 'معرض'],
    sections: ['hero', 'gallery', 'about', 'services', 'testimonial', 'contact'],
    template: 'north',
    nav: 'ticket',
    hero: 'overlay',
    gallery: 'staggered',
    look: { gradient: 'deep', radius: 'sharp', spacing: 'airy', galleryCols: 2, logoSize: 'l' },
  },
  {
    id: 'standard',
    kind: 'general',
    name: { en: 'Balanced standard', ar: 'قياسي متوازن' },
    tagline: { en: 'A clean split hero for any idea.', ar: 'واجهة منقسمة نظيفة تناسب أي فكرة.' },
    bestFor: { en: 'Any project without a clear field yet', ar: 'أي مشروع بدون مجال واضح بعد' },
    tags: [],
    sections: ['hero', 'about', 'features', 'gallery', 'testimonial', 'contact'],
    template: 'north',
    nav: 'classic',
    hero: 'split',
    gallery: '4',
    look: { gradient: 'clean', radius: 'soft', spacing: 'balanced', galleryCols: 4, logoSize: 'm' },
  },
  {
    id: 'general-bold',
    kind: 'general',
    name: { en: 'Bold statement', ar: 'بيان جسور' },
    tagline: { en: 'A dark band, poster hero and full-width proof band.', ar: 'شريط غامق، واجهة بوستر، وشريط إثبات كامل.' },
    bestFor: { en: 'Launches, campaigns', ar: 'إطلاقات، حملات' },
    tags: ['launch', 'campaign', 'brand', 'إطلاق', 'حملة', 'علامة', 'مشروع'],
    sections: ['hero', 'features', 'about', 'testimonial', 'contact'],
    template: 'north',
    nav: 'dark',
    hero: 'poster',
    gallery: 'band',
    look: { gradient: 'deep', radius: 'sharp', spacing: 'compact', galleryCols: 4, logoSize: 'm' },
  },
  {
    id: 'general-ledger',
    kind: 'general',
    name: { en: 'Studio ledger', ar: 'سجل الاستوديو' },
    tagline: { en: 'A ruled header, numbered services and a photo rail.', ar: 'هيدر بخط، خدمات مرقّمة، وشريط صور.' },
    bestFor: { en: 'Consultants, B2B services', ar: 'مستشارون، خدمات شركات' },
    tags: ['consult', 'b2b', 'service', 'company', 'استشارات', 'شركات', 'خدمات', 'شركة'],
    sections: ['hero', 'services', 'gallery', 'about', 'contact'],
    template: 'north',
    nav: 'right',
    hero: 'boutique-rail',
    gallery: '3',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'balanced', galleryCols: 3, logoSize: 'm' },
  },
  {
    id: 'general-soft',
    kind: 'general',
    name: { en: 'Soft studio', ar: 'استوديو ناعم' },
    tagline: { en: 'A floating welcome, mosaic gallery and rounded cards.', ar: 'ترحيب عائم، معرض فسيفسائي، وبطاقات مستديرة.' },
    bestFor: { en: 'Wellness, personal brands', ar: 'عافية، علامات شخصية' },
    tags: ['wellness', 'personal', 'brand', 'coach', 'عافية', 'شخصية', 'علامة', 'مدرب'],
    sections: ['hero', 'about', 'gallery', 'testimonial', 'contact'],
    template: 'verde',
    nav: 'centered',
    hero: 'showcase',
    gallery: 'mosaic',
    look: { gradient: 'soft', radius: 'round', spacing: 'airy', galleryCols: 2, logoSize: 'm' },
  },
  {
    id: 'general-minimal',
    kind: 'general',
    name: { en: 'Minimal page', ar: 'صفحة بسيطة' },
    tagline: { en: 'A cover-left page with a tiny nav and tight sections.', ar: 'صفحة بغلاف جانبي، تنقل صغير، وأقسام مرتبة.' },
    bestFor: { en: 'Simple sites, one-pagers', ar: 'مواقع بسيطة، صفحة واحدة' },
    tags: ['simple', 'minimal', 'one', 'بسيط', 'صفحة', 'مختصر'],
    sections: ['hero', 'about', 'features', 'blog', 'contact'],
    template: 'north',
    nav: 'minimal',
    hero: 'cover-left',
    gallery: '4',
    look: { gradient: 'clean', radius: 'sharp', spacing: 'airy', galleryCols: 3, logoSize: 'm' },
  },
];

export const LAYOUT_FAMILIES: Record<BusinessKind, LayoutDef[]> = {
  cafe: CAFE_LAYOUTS,
  shop: SHOP_LAYOUTS,
  general: GENERAL_LAYOUTS,
};

export const LAYOUTS: LayoutDef[] = [...CAFE_LAYOUTS, ...SHOP_LAYOUTS, ...GENERAL_LAYOUTS];

const CAFE_WORDS = [
  'cafe', 'café', 'coffee', 'restaurant', 'menu', 'food', 'bakery', 'pastry', 'brunch', 'breakfast',
  'dinner', 'lunch', 'bistro', 'espresso', 'roastery', 'roast', 'tea', 'deli', 'sandwich', 'chef',
  'kitchen', 'drinks', 'dessert', 'pizza', 'burger', 'sushi',
  'كافيه', 'كافية', 'كافي', 'قهوة', 'مقهى', 'مطعم', 'منيو', 'قائمة', 'طعام', 'أكل', 'مخبز', 'حلويات',
  'معجنات', 'برنش', 'فطار', 'إفطار', 'غداء', 'عشاء', 'شيف', 'مطبخ', 'مشروبات', 'حجز طاولة',
  'restaurant', 'café', 'cuisine', 'pâtisserie', 'boulangerie', 'déjeuner', 'dîner',
];

const SHOP_WORDS = [
  'store', 'shop', 'fashion', 'clothes', 'clothing', 'boutique', 'atelier', 'collection', 'product',
  'products', 'ecommerce', 'e-commerce', 'catalogue', 'catalog', 'sale', 'discount', 'accessories',
  'shoes', 'bag', 'abaya', 'dress', 'wear', 'brand', 'market', 'drops', 'streetwear', 'knitwear',
  'متجر', 'متاجر', 'ملابس', 'أزياء', 'تسوق', 'منتجات', 'بيع', 'كتالوج', 'بوتيك', 'أتيليه', 'فساتين',
  'فستان', 'عبايات', 'أحذية', 'شنط', 'إكسسوارات', 'تخفيضات', 'خصم', 'ماركت', 'علامة تجارية',
  'magasin', 'boutique', 'vêtements', 'mode', 'produits', 'vente', 'collection', 'soldes',
];

function normalizeWords(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function containsKeyword(text: string, keyword: string): boolean {
  if (/^[a-z0-9-]+$/.test(keyword)) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(text);
  }
  return text.includes(keyword);
}

export function businessKindFor(project: Project): BusinessKind {
  const text = normalizeWords(
    [
      project.description,
      project.description,
      project.dna.field,
      project.dna.field,
      project.dna.audience,
      project.dna.goal,
      project.name,
    ].join(' '),
  );
  const score = (words: string[]): number =>
    words.reduce((total, word) => {
      const clean = normalizeWords(word);
      if (!containsKeyword(text, clean)) return total;
      return total + (clean.length > 4 ? 3 : 2);
    }, 0);
  const cafe = score(CAFE_WORDS);
  const shop = score(SHOP_WORDS);
  if (!cafe && !shop) return 'general';
  return cafe >= shop ? 'cafe' : 'shop';
}

export function layoutsForProject(project: Project): LayoutDef[] {
  return LAYOUT_FAMILIES[businessKindFor(project)];
}

export function layoutById(id: string): LayoutDef | undefined {
  return LAYOUTS.find((layout) => layout.id === id);
}

export function recommendLayouts(project: Project, limit = 4): LayoutDef[] {
  const text = normalizeWords(
    [
      project.description,
      project.description,
      project.dna.field,
      project.dna.audience,
      project.dna.goal,
      project.name,
    ].join(' '),
  );
  const pool = layoutsForProject(project);
  const score = (layout: LayoutDef): number =>
    layout.tags.reduce((total, tag) => {
      if (!containsKeyword(text, normalizeWords(tag))) return total;
      return total + (tag.length > 4 ? 3 : 2);
    }, 0);

  const matched = pool.filter((layout) => score(layout) > 0).sort((a, b) => score(b) - score(a));
  const picks = [...matched];
  for (const layout of pool) {
    if (picks.length >= limit) break;
    if (!picks.includes(layout)) picks.push(layout);
  }
  return picks.slice(0, limit);
}

export function shuffledLayouts(count = 4, exclude: string[] = [], pool: LayoutDef[] = LAYOUTS): LayoutDef[] {
  const fresh = pool.filter((layout) => !exclude.includes(layout.id));
  const source = fresh.length >= count ? fresh : [...pool];
  const picks: LayoutDef[] = [];
  while (picks.length < count && source.length) {
    const index = Math.floor(Math.random() * source.length);
    picks.push(source.splice(index, 1)[0]);
  }
  return picks;
}

const STANDARD_IDS = new Set<string>(SECTIONS.map((section) => section.id));

function sectionsMatch(project: Project, layout: LayoutDef): boolean {
  const order = project.wireframe.filter((id) => STANDARD_IDS.has(id));
  return order.length === layout.sections.length && layout.sections.every((id, index) => id === order[index]);
}

export function inferLayoutId(project: Project): LayoutId {
  const exact = LAYOUTS.find((layout) => layout.template === project.templateId && sectionsMatch(project, layout));
  return exact?.id ?? 'standard';
}

export function matchingLayout(project: Project): LayoutDef | null {
  const byId = layoutById(project.layoutId ?? '');
  if (byId && sectionsMatch(project, byId)) return byId;
  return layoutsForProject(project).find((layout) => sectionsMatch(project, layout)) ?? null;
}

const FAMILY_CTA: Record<BusinessKind, Record<SiteLang, string>> = {
  cafe: {
    en: 'Reserve a table',
    ar: 'احجز طاولة',
    fr: 'Réserver une table',
  },
  shop: {
    en: 'Shop the collection',
    ar: 'تسوّق المجموعة',
    fr: 'Voir la collection',
  },
  general: {
    en: 'Start a conversation',
    ar: 'ابدأ محادثة',
    fr: 'Démarrer une conversation',
  },
};

export function applyLayout(project: Project, layout: LayoutDef): Project {
  const custom = project.customSections.map((section) => section.id);
  const navStyle = layout.nav === 'pill' ? 'floating' : layout.nav === 'sidebar' ? 'sidebar' : 'classic';
  const look = normalizeLook({
    ...project.site.look,
    ...layout.look,
    navStyle,
    heroLayout: layout.look.heroLayout ?? 'auto',
  });
  const lang = project.site.lang;
  const ctaKey = `cta.${lang}`;
  const cta = project.site.textOverrides?.[ctaKey] ? project.site.texts[lang].cta : FAMILY_CTA[layout.kind][lang];
  return {
    ...project,
    templateId: layout.template,
    layoutId: layout.id,
    wireframe: [...layout.sections, ...custom],
    site: {
      ...project.site,
      look,
      texts: {
        ...project.site.texts,
        [lang]: { ...project.site.texts[lang], cta },
      },
    },
  };
}

export const TEMPLATES: {
  id: TemplateId;
  name: { en: string; ar: string };
  tagline: { en: string; ar: string };
  palette: [string, string];
  bg: string;
  serif: boolean;
}[] = [
  {
    id: 'north',
    name: { en: 'North', ar: 'نورث' },
    tagline: { en: 'Calm blue, split hero, clear navigation.', ar: 'أزرق هادئ، واجهة منقسمة، تنقل واضح.' },
    palette: ['#1769E0', '#45A78A'],
    bg: '#F7FAFF',
    serif: false,
  },
  {
    id: 'atelier',
    name: { en: 'Atelier', ar: 'أتيليه' },
    tagline: { en: 'Warm editorial, serif headlines, centered hero.', ar: 'تحريري دافئ، عناوين كلاسيكية، واجهة مُتمركزة.' },
    palette: ['#8A5A44', '#C9A227'],
    bg: '#FBF7F1',
    serif: true,
  },
  {
    id: 'verde',
    name: { en: 'Verde', ar: 'فيردي' },
    tagline: { en: 'Soft green, rounded cards, generous space.', ar: 'أخضر ناعم، بطاقات مستديرة، مساحات مريحة.' },
    palette: ['#2F7D5D', '#9BC53D'],
    bg: '#F4FAF6',
    serif: false,
  },
];

export function defaultDNA(name: string, lang: Lang): DNA {
  return {
    projectName: name,
    field: '',
    audience: '',
    primaryColor: '#16233A',
    accentColor: '#5C6B83',
    language: lang,
    goal: '',
  };
}

const GENERATED_BODY = {
  en: 'A focused place for the work that matters, shaped around the people it serves.',
  ar: 'مساحة مركّزة للعمل المهم، مبنيّة حول الأشخاص الذين يخدمهم المشروع.',
  fr: 'Un lieu dédié au travail qui compte, pensé pour les personnes qu’il sert.',
};

export function siteTextsFor(lang: SiteLang, dna: DNA, description: string): SiteTexts {
  const name = dna.projectName || 'New project';
  return {
    title: name,
    headline: L(
      lang,
      `${name}. Clear from the start.`,
      `${name}. واضح من البداية.`,
      `${name}. Clair dès le départ.`,
    ),
    body: description.trim() ? description : GENERATED_BODY[lang],
    cta: L(lang, 'Start a conversation', 'ابدأ محادثة', 'Démarrer une conversation'),
    footer: `© ${new Date().getFullYear()} ${name}`,
  };
}

const DEFAULT_LOOK: SiteLook = {
  gradient: 'clean',
  radius: 'auto',
  spacing: 'auto',
  heroLayout: 'auto',
  galleryCols: 'auto',
  logoSize: 'm',
  navStyle: 'classic',
};

export function normalizeLook(look: Partial<SiteLook> | undefined): SiteLook {
  const merged = { ...DEFAULT_LOOK, ...(look ?? {}) };
  const color = (value: unknown): string | undefined =>
    typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined;
  const theme = {
    ...(color(merged.pageBg) ? { pageBg: color(merged.pageBg) } : {}),
    ...(color(merged.buttonBg) ? { buttonBg: color(merged.buttonBg) } : {}),
    ...(color(merged.buttonInk) ? { buttonInk: color(merged.buttonInk) } : {}),
  };
  return {
    gradient: ['clean', 'soft', 'deep', 'sun', 'mesh'].includes(merged.gradient) ? merged.gradient : 'clean',
    radius: ['auto', 'sharp', 'soft', 'round'].includes(merged.radius) ? merged.radius : 'auto',
    spacing: ['auto', 'compact', 'balanced', 'airy'].includes(merged.spacing) ? merged.spacing : 'auto',
    heroLayout: ['auto', 'split', 'centered', 'media'].includes(merged.heroLayout) ? merged.heroLayout : 'auto',
    galleryCols: [2, 3, 4].includes(Number(merged.galleryCols)) ? (Number(merged.galleryCols) as 2 | 3 | 4) : 'auto',
    logoSize: ['s', 'm', 'l'].includes(merged.logoSize) ? merged.logoSize : 'm',
    navStyle: ['classic', 'floating', 'sidebar'].includes(merged.navStyle) ? merged.navStyle : 'classic',
    ...theme,
  } as SiteLook;
}

export function defaultSite(dna: DNA, description: string): SiteContent {
  const lang = dna.language;
  return {
    lang,
    texts: {
      en: siteTextsFor('en', dna, description),
      ar: siteTextsFor('ar', dna, description),
      fr: siteTextsFor('fr', dna, description),
    },
    font: 'sans',
    primaryColor: dna.primaryColor,
    accentColor: dna.accentColor,
    look: { ...DEFAULT_LOOK },
    logoDataUrl: null,
    heroDataUrl: null,
    galleryDataUrls: [null, null, null, null],
  };
}

type LegacySite = Partial<SiteContent> &
  Partial<SiteTexts> & { texts?: Partial<Record<SiteLang, SiteTexts>> };

export function normalizeSite(site: LegacySite | undefined, dna: DNA, description: string): SiteContent {
  const lang: SiteLang = site?.lang === 'ar' || site?.lang === 'en' || site?.lang === 'fr' ? site.lang : dna.language;
  const texts: Record<SiteLang, SiteTexts> = {
    en: site?.texts?.en ?? siteTextsFor('en', dna, description),
    ar: site?.texts?.ar ?? siteTextsFor('ar', dna, description),
    fr: site?.texts?.fr ?? siteTextsFor('fr', dna, description),
  };
  if (!site?.texts) {
    texts[lang] = {
      title: site?.title || dna.projectName,
      headline: site?.headline || texts[lang].headline,
      body: site?.body || (description.trim() ? description : GENERATED_BODY[lang]),
      cta: site?.cta || texts[lang].cta,
      footer: site?.footer || `© ${new Date().getFullYear()} ${dna.projectName}`,
    };
  }
  const gallery = site?.galleryDataUrls ?? [];
  const overrides: Record<string, string> = {};
  if (site?.textOverrides && typeof site.textOverrides === 'object') {
    Object.entries(site.textOverrides).forEach(([key, value]) => {
      if (typeof value === 'string') overrides[key] = value;
    });
  }
  const styles: Record<string, SiteTextStyle> = {};
  if (site?.textStyles && typeof site.textStyles === 'object') {
    Object.entries(site.textStyles).forEach(([key, value]) => {
      const clean = sanitizeTextStyle(value);
      if (clean) styles[key] = clean;
    });
  }
  const menu = site?.menuDataUrls ?? [];
  const sizes: Record<string, ImageSize> = {};
  if (site?.imageSizes && typeof site.imageSizes === 'object') {
    Object.entries(site.imageSizes).forEach(([key, value]) => {
      if (!/^(logo|hero|gallery\.\d{1,2}|menu\.\d{1,2})$/.test(key)) return;
      const clean = sanitizeImageSize(value);
      if (clean) sizes[key] = clean;
    });
  }
  const positions: Record<string, ImagePosition> = {};
  if (site?.imagePositions && typeof site.imagePositions === 'object') {
    Object.entries(site.imagePositions).forEach(([key, value]) => {
      if (!/^(logo|hero|gallery\.\d{1,2}|menu\.\d{1,2})$/.test(key)) return;
      const clean = sanitizeImagePosition(value);
      if (clean) positions[key] = clean;
    });
  }
  const moves: Record<string, { dx: number; dy: number }> = {};
  if (site?.moves && typeof site.moves === 'object') {
    Object.entries(site.moves).forEach(([key, value]) => {
      const clean = sanitizeMove(value);
      if (clean && /^[a-z0-9]+(?:\.[a-z0-9]+)*\.[a-z]{2,3}$/i.test(key)) moves[key] = clean;
    });
  }
  const inserted: InsertedImage[] = [];
  if (Array.isArray(site?.insertedImages)) {
    site.insertedImages.slice(0, 40).forEach((item) => {
      const clean = sanitizeInsertedImage(item);
      if (clean && !inserted.some((existing) => existing.id === clean.id)) inserted.push(clean);
    });
  }
  const freeNodes: FreeNode[] = [];
  if (Array.isArray(site?.freeNodes)) {
    site.freeNodes.slice(0, 60).forEach((item) => {
      const clean = sanitizeFreeNode(item);
      if (clean && !freeNodes.some((existing) => existing.id === clean.id)) freeNodes.push(clean);
    });
  }
  const deleted: string[] = [];
  if (Array.isArray(site?.deleted)) {
    site.deleted.forEach((item) => {
      if (typeof item !== 'string' || item.length > 80) return;
      if (!/^(text|btn):[a-z0-9]+(?:\.[a-z0-9]+)*$/i.test(item) && !/^img:(logo|hero|gallery\.\d{1,2}|menu\.\d{1,2})$/i.test(item)) return;
      if (!deleted.includes(item)) deleted.push(item);
    });
  }
  return {
    lang,
    texts,
    font: site?.font === 'serif' ? 'serif' : 'sans',
    primaryColor: site?.primaryColor ?? dna.primaryColor,
    accentColor: site?.accentColor ?? dna.accentColor,
    look: normalizeLook(site?.look),
    logoDataUrl: site?.logoDataUrl ?? null,
    heroDataUrl: site?.heroDataUrl ?? null,
    galleryDataUrls: Array.from({ length: 4 }, (_, index) => gallery[index] ?? null),
    ...(Array.from({ length: 3 }, (_, index) => menu[index]).some(Boolean)
      ? { menuDataUrls: Array.from({ length: 3 }, (_, index) => (typeof menu[index] === 'string' ? menu[index] : null)) }
      : {}),
    ...(Object.keys(moves).length ? { moves } : {}),
    ...(Object.keys(sizes).length ? { imageSizes: sizes } : {}),
    ...(Object.keys(positions).length ? { imagePositions: positions } : {}),
    ...(inserted.length ? { insertedImages: inserted } : {}),
    ...(freeNodes.length ? { freeNodes } : {}),
    ...(deleted.length ? { deleted } : {}),
    ...(Object.keys(overrides).length ? { textOverrides: overrides } : {}),
    ...(Object.keys(styles).length ? { textStyles: styles } : {}),
  };
}

export function sanitizeImageSize(raw: unknown): ImageSize | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  const clean: ImageSize = {};
  for (const axis of ['w', 'h'] as const) {
    const px = value[axis];
    if (typeof px === 'number' && Number.isFinite(px)) clean[axis] = Math.max(8, Math.min(2400, Math.round(px)));
  }
  return Object.keys(clean).length ? clean : null;
}

export function sanitizeImagePosition(raw: unknown): ImagePosition | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.dx !== 'number' || typeof value.dy !== 'number') return null;
  if (!Number.isFinite(value.dx) || !Number.isFinite(value.dy)) return null;
  const dx = Math.max(-1200, Math.min(1200, Math.round(value.dx)));
  const dy = Math.max(-1200, Math.min(1200, Math.round(value.dy)));
  return dx || dy ? { dx, dy } : null;
}

export function sanitizeInsertedImage(raw: unknown): InsertedImage | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.id !== 'string' || !/^[a-z0-9]{1,24}$/i.test(value.id)) return null;
  if (typeof value.src !== 'string' || value.src.length > 4_000_000 || !/^(data:image\/|https:\/\/)/i.test(value.src)) return null;
  if (typeof value.x !== 'number' || typeof value.y !== 'number' || typeof value.w !== 'number' || typeof value.h !== 'number') return null;
  if (![value.x, value.y, value.w, value.h].every((number) => Number.isFinite(number))) return null;
  return {
    id: value.id,
    src: value.src,
    x: Math.max(0, Math.min(6000, Math.round(value.x))),
    y: Math.max(0, Math.min(14000, Math.round(value.y))),
    w: Math.max(24, Math.min(2400, Math.round(value.w))),
    h: Math.max(24, Math.min(2400, Math.round(value.h))),
  };
}

export function sanitizeFreeNode(raw: unknown): FreeNode | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.id !== 'string' || !/^[a-z0-9]{1,24}$/i.test(value.id)) return null;
  const kind = value.kind as FreeNodeKind;
  if (kind !== 'heading' && kind !== 'paragraph' && kind !== 'button') return null;
  if (typeof value.text !== 'string') return null;
  const text = value.text.replace(/\u00a0/g, ' ').slice(0, 300);
  if (!text) return null;
  if (![value.x, value.y, value.w, value.h].every((number) => typeof number === 'number' && Number.isFinite(number))) return null;
  const color = typeof value.color === 'string' && /^#[0-9a-f]{6}$/i.test(value.color) ? value.color : kind === 'button' ? '#ffffff' : '#16233a';
  const bg = typeof value.bg === 'string' && (value.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(value.bg)) ? value.bg : undefined;
  const sizePx = typeof value.sizePx === 'number' && Number.isFinite(value.sizePx) ? Math.max(8, Math.min(160, Math.round(value.sizePx))) : kind === 'heading' ? 40 : kind === 'button' ? 15 : 18;
  return {
    id: value.id,
    kind,
    text,
    x: Math.max(0, Math.min(6000, Math.round(value.x as number))),
    y: Math.max(0, Math.min(14000, Math.round(value.y as number))),
    w: Math.max(40, Math.min(2400, Math.round(value.w as number))),
    h: Math.max(20, Math.min(1600, Math.round(value.h as number))),
    sizePx,
    color,
    ...(bg ? { bg } : {}),
  };
}

function sanitizeMove(raw: unknown): { dx: number; dy: number } | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (typeof value.dx !== 'number' || typeof value.dy !== 'number' || !Number.isFinite(value.dx) || !Number.isFinite(value.dy)) return null;
  return {
    dx: Math.max(-800, Math.min(800, Math.round(value.dx))),
    dy: Math.max(-800, Math.min(800, Math.round(value.dy))),
  };
}

function sanitizeTextStyle(raw: unknown): SiteTextStyle | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  const clean: SiteTextStyle = {};
  if (value.size === 's' || value.size === 'm' || value.size === 'l') clean.size = value.size;
  if (typeof value.sizePx === 'number' && Number.isFinite(value.sizePx)) {
    clean.sizePx = Math.max(8, Math.min(120, Math.round(value.sizePx)));
  }
  if (typeof value.color === 'string' && /^#[0-9a-f]{6}$/i.test(value.color)) clean.color = value.color;
  if (typeof value.bg === 'string' && (value.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(value.bg))) clean.bg = value.bg;
  if (value.dir === 'rtl' || value.dir === 'ltr') clean.dir = value.dir;
  if (value.lang === 'ar' || value.lang === 'en' || value.lang === 'fr') clean.lang = value.lang;
  return Object.keys(clean).length ? clean : null;
}

function textStyleCss(style: SiteTextStyle | undefined, extra: string[] = []): string {
  const css: string[] = [...extra];
  if (style) {
    if (style.size === 's') css.push('font-size:.85em');
    if (style.size === 'l') css.push('font-size:1.2em');
    if (style.sizePx) css.push(`font-size:${style.sizePx}px`);
    if (style.color) css.push(`color:${style.color}`);
    if (style.bg) css.push(style.bg === 'transparent' ? 'background-color:transparent' : `background-color:${style.bg};border-radius:6px`);
    const dir = style.dir ?? (style.lang ? (style.lang === 'ar' ? 'rtl' : 'ltr') : undefined);
    if (dir) css.push(`direction:${dir}`);
  }
  return css.length ? ` style="${css.join(';')}"` : '';
}

function btnColorsCss(style: SiteTextStyle | undefined, extra: string[] = []): string {
  const css: string[] = [...extra];
  if (style) {
    if (style.bg) css.push(`background-color:${style.bg}`);
    if (style.color) css.push(`color:${style.color}`);
  }
  return css.length ? ` style="${css.join(';')}"` : '';
}

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|rgba?\([0-9.,%\s]+\)|hsla?\([0-9.,%\s]+\)|[a-z]{3,20})$/i;
const NOT_A_COLOR = /^(transparent|none|inherit|initial|unset|currentcolor|auto)$/i;

type ColorResolver = (value: string | undefined) => string | undefined;

function safeColor(raw: string | undefined): string | undefined {
  const value = (raw ?? '').trim();
  if (!value || value.length > 48 || /var\(|url\(|;|\{|\}|</i.test(value)) return undefined;
  if (!SAFE_COLOR.test(value) || NOT_A_COLOR.test(value)) return undefined;
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    return `#${value
      .slice(1)
      .split('')
      .map((char) => char + char)
      .join('')}`.toLowerCase();
  }
  return value;
}

function cssBackground(block: string, resolve: ColorResolver): string | undefined {
  const match = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;}]+)/i.exec(block);
  return safeColor(resolve(match?.[1]?.trim()));
}

function cssColor(block: string, resolve: ColorResolver): string | undefined {
  const match = /(?:^|;)\s*color\s*:\s*([^;}]+)/i.exec(block);
  return safeColor(resolve(match?.[1]?.trim()));
}

function inlineBackground(declarations: string): string | undefined {
  const match = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;}]+)/i.exec(declarations);
  return safeColor(match?.[1]);
}

function inlineColor(declarations: string): string | undefined {
  const match = /(?:^|;)\s*color\s*:\s*([^;}]+)/i.exec(declarations);
  return safeColor(match?.[1]);
}

interface CodeColors {
  pageBg?: string;
  btnBg?: string;
  btnInk?: string;
  miniBg?: string;
  miniInk?: string;
}

function extractCodeColors(html: string, css: string): CodeColors {
  const colors: CodeColors = {};
  const sources = [css];
  for (const block of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) sources.push(block[1]);
  const sheet = sources.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');

  const vars: Record<string, string | undefined> = {};
  for (const name of ['bg', 'c1', 'c2']) {
    const match = new RegExp(`--${name}\\s*:\\s*([^;}]+)`, 'i').exec(sheet);
    vars[name] = match ? safeColor(match[1]) : undefined;
  }
  const resolve = (value: string | undefined): string | undefined => {
    const ref = value ? /^var\(--(bg|c1|c2)\)$/i.exec(value.trim()) : null;
    return ref ? vars[ref[1].toLowerCase()] : value;
  };

  for (const rule of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = rule[1].split(',').map((item) => item.trim().toLowerCase());
    const block = rule[2];
    if (selectors.some((item) => item === 'body' || item === 'html')) {
      colors.pageBg = cssBackground(block, resolve) ?? colors.pageBg;
    }
    const bare = (name: string): boolean =>
      selectors.some((item) => item === name || item === `body ${name}`);
    if (bare('.btn') || bare('button')) {
      colors.btnBg = cssBackground(block, resolve) ?? colors.btnBg;
      colors.btnInk = cssColor(block, resolve) ?? colors.btnInk;
    }
    if (bare('.mini-btn')) {
      colors.miniBg = cssBackground(block, resolve) ?? colors.miniBg;
      colors.miniInk = cssColor(block, resolve) ?? colors.miniInk;
    }
  }
  colors.pageBg = colors.pageBg ?? vars.bg;

  const bodyInline = /<body\b[^>]*style=["']([^"']*)["']/i.exec(html);
  if (bodyInline) colors.pageBg = inlineBackground(bodyInline[1]) ?? colors.pageBg;
  const btnInline =
    /<(?:a|button)\b[^>]*class=["'][^"']*\bbtn\b[^"']*["'][^>]*style=["']([^"']*)["']/i.exec(html) ??
    /<(?:a|button)\b[^>]*style=["']([^"']*)["'][^>]*class=["'][^"']*\bbtn\b[^"']*["']/i.exec(html);
  if (btnInline) {
    colors.btnBg = inlineBackground(btnInline[1]) ?? colors.btnBg;
    colors.btnInk = inlineColor(btnInline[1]) ?? colors.btnInk;
  }
  return colors;
}

/**
 * Compares the hand-edited Code Studio files with the generated originals and
 * returns only the colors the visitor actually changed, so Run can mirror them
 * into the live site preview without freezing anything else.
 */
export function extractThemeFromCode(
  html: string,
  css: string,
  baseHtml: string,
  baseCss: string,
): Pick<SiteLook, 'pageBg' | 'buttonBg' | 'buttonInk'> {
  const edited = extractCodeColors(html, css);
  const base = extractCodeColors(baseHtml, baseCss);
  const differs = (value: string | undefined, original: string | undefined): boolean =>
    Boolean(value && value.trim().toLowerCase() !== (original ?? '').trim().toLowerCase());
  const theme: Pick<SiteLook, 'pageBg' | 'buttonBg' | 'buttonInk'> = {};
  if (differs(edited.pageBg, base.pageBg)) theme.pageBg = edited.pageBg;
  if (differs(edited.btnBg, base.btnBg)) theme.buttonBg = edited.btnBg;
  else if (differs(edited.miniBg, base.miniBg)) theme.buttonBg = edited.miniBg;
  if (differs(edited.btnInk, base.btnInk)) theme.buttonInk = edited.btnInk;
  else if (differs(edited.miniInk, base.miniInk)) theme.buttonInk = edited.miniInk;
  return theme;
}

const IMAGE_TARGET = /^(logo|hero|gallery\.\d{1,2}|menu\.\d{1,2})$/;
const IMAGE_TARGET_IN_CSS = /\[data-img=["']?([a-z0-9.]+)["']?\]/gi;

function stylePx(block: string, prop: 'width' | 'height'): number | undefined {
  const match = new RegExp(`(?:^|;|\\s)${prop}\\s*:\\s*(\\d{1,4})px(?:\\s*[;!]|$)`, 'i').exec(block);
  return match ? Number(match[1]) : undefined;
}

/**
 * Reads pixel width/height for `[data-img]` targets from the hand-edited Code
 * Studio files (inline styles first, then CSS attribute rules) so Run can
 * mirror them into the live preview.
 */
export function extractImageSizesFromCode(html: string, css: string): Record<string, ImageSize> | undefined {
  const sizes: Record<string, ImageSize> = {};
  const setSize = (target: string, w: number | undefined, h: number | undefined): void => {
    if (!IMAGE_TARGET.test(target) || (!w && !h)) return;
    const next: ImageSize = { ...(sizes[target] ?? {}) };
    if (w) next.w = Math.max(8, Math.min(2400, w));
    if (h) next.h = Math.max(8, Math.min(2400, h));
    sizes[target] = next;
  };
  for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
    const target = /data-img="([^"]+)"/i.exec(tag[0])?.[1];
    if (!target) continue;
    const inline = /style="([^"]*)"/i.exec(tag[0])?.[1];
    if (!inline) continue;
    setSize(target, stylePx(inline, 'width'), stylePx(inline, 'height'));
  }
  const styles: string[] = [css];
  for (const block of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) styles.push(block[1]);
  const sheet = styles.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const rule of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const w = stylePx(rule[2], 'width');
    const h = stylePx(rule[2], 'height');
    if (!w && !h) continue;
    for (const match of rule[1].matchAll(IMAGE_TARGET_IN_CSS)) setSize(match[1], w, h);
  }
  return Object.keys(sizes).length ? sizes : undefined;
}

export function defaultCode(): CodeFiles {
  return {
    html: `<main class="frame">
  <p class="tag">Planora · Code Studio</p>
  <h1>Hello from your code files.</h1>
  <p>Edit the HTML5, CSS, and JavaScript, then press Run.</p>
  <button id="ping">Clicks: <span id="count">0</span></button>
</main>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f7faff;
  color: #11233f;
  font-family: 'Manrope', 'Segoe UI', sans-serif;
}
.frame {
  width: min(560px, calc(100% - 32px));
  padding: 40px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #dce7f5;
  box-shadow: 0 24px 60px -32px rgba(16, 59, 115, 0.35);
}
.tag {
  margin: 0 0 10px;
  color: #1769e0;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
h1 { margin: 0 0 12px; font-size: 32px; letter-spacing: -0.02em; }
p { margin: 0 0 20px; color: #60718c; line-height: 1.6; }
button {
  padding: 12px 22px;
  border: 0;
  border-radius: 999px;
  background: #1769e0;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}`,
    js: `let count = 0;
const output = document.getElementById('count');
document.getElementById('ping')?.addEventListener('click', () => {
  count += 1;
  if (output) output.textContent = String(count);
});`,
    jsx: `import React from 'react';

// Planora · Code Studio · React (JSX) starter
export default function App() {
  const [count, setCount] = React.useState(0);
  return (
    <main className="frame">
      <p className="tag">Planora · Code Studio</p>
      <h1>Hello from your React (JSX) component.</h1>
      <p>Edit the React (JSX), JavaScript, HTML5, and CSS, then press Run.</p>
      <button type="button" onClick={() => setCount(count + 1)}>Clicks: {count}</button>
    </main>
  );
}
`,
  };
}

/* Standalone sample shown only in the "Example code" tab. It is never
   merged into the user's site files or exports. */
export function exampleCode(): CodeFiles {
  return {
    html: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>مثال تجريبي</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="card">
    <p class="eyebrow">مثال تجريبي</p>
    <h1>ابدأ من هنا</h1>
    <p class="lead">
      ده مثال بسيط ومنسّق بـ HTML5 و CSS. جرّب تعدّل النص أو الألوان
      ثم اضغط «تشغيل» في المعاينة، وصدّر الملف لوحده لما ييعجبك.
    </p>
    <ul class="list">
      <li>غيّر العنوان من وسم h1</li>
      <li>غيّر الألوان من ملف style.css</li>
      <li>الملف المصدّر بيفتح لوحده بكل الستايل</li>
    </ul>
    <a class="cta" href="#top">زر تجريبي</a>
  </main>
</body>
</html>`,
    css: `:root {
  --ink: #11233f;
  --muted: #5b6b84;
  --blue: #1769e0;
  --line: #dce7f5;
  --paper: #ffffff;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(180deg, #f7faff 0%, #eef4fc 100%);
  color: var(--ink);
  font-family: 'Segoe UI', Tahoma, sans-serif;
}

.card {
  width: min(560px, 100%);
  padding: 40px 36px;
  border-radius: 22px;
  border: 1px solid var(--line);
  background: var(--paper);
  box-shadow: 0 30px 70px -40px rgba(16, 59, 115, 0.45);
}

.eyebrow {
  margin: 0 0 10px;
  color: var(--blue);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 14px;
  font-size: 34px;
  line-height: 1.2;
}

.lead {
  margin: 0 0 22px;
  color: var(--muted);
  line-height: 1.8;
}

.list {
  margin: 0 0 26px;
  padding-inline-start: 20px;
  color: var(--muted);
  line-height: 2;
}

.cta {
  display: inline-block;
  padding: 12px 26px;
  border-radius: 999px;
  background: var(--blue);
  color: #fff;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.cta:hover { background: #2b7bf0; }`,
    js: '',
  };
}

export function applyTemplate(project: Project, id: TemplateId): Project {
  const lang = project.site.lang;
  const name = project.dna.projectName || project.name;
  const field = project.dna.field || name;

  const headline =
    id === 'north'
      ? L(lang, `${name}. Clear from the start.`, `${name}. واضح من البداية.`, `${name}. Clair dès le départ.`)
      : id === 'atelier'
        ? L(
            lang,
            `A calmer way to present ${field}.`,
            `طريقة أهدأ لتقديم ${field}.`,
            `Une façon plus sereine de présenter ${field}.`,
          )
        : id === 'verde'
          ? L(lang, `${name}, ready to grow.`, `${name}، جاهز للنمو.`, `${name}, prêt à grandir.`)
          : project.site.texts[lang].headline;

  const body = project.description.trim() ? project.description : GENERATED_BODY[lang];

  return {
    ...project,
    templateId: id,
    site: {
      ...project.site,
      texts: {
        ...project.site.texts,
        [lang]: {
          ...project.site.texts[lang],
          headline,
          body,
          footer: `© ${new Date().getFullYear()} ${name}`,
        },
      },
    },
  };
}

function imageExt(dataUrl: string): string {
  const match = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)/.exec(dataUrl);
  if (!match) return 'png';
  const kind = match[1];
  if (kind === 'jpeg' || kind === 'jpg') return 'jpg';
  if (kind === 'svg+xml') return 'svg';
  return kind;
}

export function imageFileName(kind: 'logo' | 'hero', dataUrl: string): string {
  return `${kind}.${imageExt(dataUrl)}`;
}

export function galleryFileName(index: number, dataUrl: string): string {
  return `gallery-${index + 1}.${imageExt(dataUrl)}`;
}

export function dataUrlToBytes(dataUrl: string): Uint8Array | null {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return null;
  const meta = dataUrl.slice(0, comma);
  const payload = dataUrl.slice(comma + 1);
  try {
    if (meta.includes('base64')) {
      const binary = atob(payload);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return bytes;
    }
    return new TextEncoder().encode(decodeURIComponent(payload));
  } catch {
    return null;
  }
}

interface BiText {
  en: string;
  ar: string;
  fr?: string;
}

// French copy for the generated site, keyed by the English default.
const FR: Record<string, string> = {
  'Selected products': 'Produits sélectionnés',
  'From the menu': 'À la carte',
  'Selected work': 'Travaux sélectionnés',
  'How we help': 'Comment nous aidons',
  'Latest articles': 'Derniers articles',
  'Book a time': 'Réserver un créneau',
  'Request booking': 'Demander la réservation',
  'The work felt considered from the first page to the last.': 'Le travail a été pensé de la première à la dernière page.',
  'A happy client': 'Un client satisfait',
  'Get in touch': 'Contactez-nous',
  'Tell us about the idea. We will reply with the next step.': 'Parlez-nous de votre idée. Nous reviendrons avec la prochaine étape.',
  'Send message': 'Envoyer le message',
  'Built with Planora': 'Créé avec Planora',
  'What makes the work clearer': 'Ce qui rend le travail plus clair',
  'The team': 'L’équipe',
  'Your name': 'Votre nom',
  'Preferred date': 'Date souhaitée',
  'Anything we should know?': 'Quelque chose à savoir ?',
  'Email address': 'Adresse e-mail',
  'Your message': 'Votre message',
  'One workspace': 'Un seul espace',
  'Project context, content, and direction stay in one place.': 'Le contexte, le contenu et la direction du projet restent au même endroit.',
  'Shared context': 'Contexte partagé',
  'Every section follows the same colors, tone, and goals.': 'Chaque section suit les mêmes couleurs, ton et objectifs.',
  'Independent files': 'Fichiers indépendants',
  'Updates are deliberate, never overwriting finished work.': 'Les mises à jour sont réfléchies, sans écraser le travail terminé.',
  'Signature piece': 'Pièce signature',
  'A short description of your best seller.': 'Une courte description de votre best-seller.',
  'New arrival': 'Nouveauté',
  'Introduce the latest addition to the collection.': 'Présentez le dernier ajout à la collection.',
  'Limited edition': 'Édition limitée',
  'Highlight something rare and considered.': 'Mettez en avant une pièce rare et soignée.',
  'Morning plate': 'Assiette du matin',
  'A light start, prepared fresh every day.': 'Un début léger, préparé frais chaque jour.',
  'House special': 'Spécialité de la maison',
  'The recipe guests come back for.': 'La recette pour laquelle les clients reviennent.',
  'Sweet finish': 'Douceur finale',
  'A small dessert to close the table.': 'Un petit dessert pour conclure le repas.',
  Discovery: 'Découverte',
  'Understand the audience and the goal first.': 'Comprendre d’abord le public et l’objectif.',
  Creation: 'Création',
  'Shape the work with a clear visual direction.': 'Façonner le travail avec une direction visuelle claire.',
  Delivery: 'Livraison',
  'Ship the result with everything documented.': 'Livrer le résultat avec une documentation complète.',
  'A clearer beginning': 'Un début plus clair',
  'Why context matters before tools.': 'Pourquoi le contexte compte avant les outils.',
  'Working in phases': 'Travailler par étapes',
  'A small prototype beats a big promise.': 'Un petit prototype vaut mieux qu’une grande promesse.',
  'Design with intent': 'Concevoir avec intention',
  'Choosing direction for the audience you serve.': 'Choisir une direction pour le public que vous servez.',
  Strategy: 'Stratégie',
  'Keeps the project pointed at its goal.': 'Garde le projet orienté vers son objectif.',
  'Turns direction into a clear visual system.': 'Transforme la direction en un système visuel clair.',
  Build: 'Réalisation',
  'Makes the result real, tested, and usable.': 'Rend le résultat concret, testé et utilisable.',
  'Clear direction from week one': 'Une direction claire dès la première semaine',
  'Small steps with visible progress': 'De petits pas avec des progrès visibles',
  'A finished result you can launch': 'Un résultat fini, prêt à lancer',
};

const frText = (value: BiText): string => value.fr ?? FR[value.en] ?? value.en;

function bi(lang: SiteLang, value: BiText): string {
  return `<span data-en="${esc(value.en)}" data-ar="${esc(value.ar)}" data-fr="${esc(frText(value))}">${esc(
    lang === 'ar' ? value.ar : lang === 'fr' ? frText(value) : value.en,
  )}</span>`;
}

function biPlaceholder(lang: SiteLang, value: BiText): string {
  return `data-en-placeholder="${esc(value.en)}" data-ar-placeholder="${esc(value.ar)}" data-fr-placeholder="${esc(
    frText(value),
  )}" placeholder="${esc(lang === 'ar' ? value.ar : lang === 'fr' ? frText(value) : value.en)}"`;
}

function tileMarkup(src: string | null, extra = '', attrs = ''): string {
  return src
    ? `<div class="tile${extra}"${attrs}><img src="${esc(src)}" alt="" /></div>`
    : `<div class="tile ph${extra}"${attrs}></div>`;
}

const FEATURE_ITEMS = [
  {
    heading: { en: 'One workspace', ar: 'مساحة عمل واحدة' },
    body: { en: 'Project context, content, and direction stay in one place.', ar: 'سياق المشروع والمحتوى والاتجاه في مكان واحد.' },
  },
  {
    heading: { en: 'Shared context', ar: 'سياق مشترك' },
    body: { en: 'Every section follows the same colors, tone, and goals.', ar: 'كل قسم يتبع نفس الألوان والنبرة والأهداف.' },
  },
  {
    heading: { en: 'Independent files', ar: 'ملفات مستقلة' },
    body: { en: 'Updates are deliberate, never overwriting finished work.', ar: 'التحديثات مدروسة، ولا تستبدل العمل المكتمل.' },
  },
];

export const PRODUCT_ITEMS: {
  heading: BiText;
  body: BiText;
  price: BiText;
  tag: BiText;
  cat: string;
}[] = [
  {
    heading: { en: 'Signature piece', ar: 'القطعة المميزة' },
    body: { en: 'A short description of your best seller.', ar: 'وصف قصير لأكثر منتج مطلوب.' },
    price: { en: '$120', ar: '١٢٠٠ ج.م', fr: '120 €' },
    tag: { en: 'Bestseller', ar: 'الأكثر مبيعًا', fr: 'Best-seller' },
    cat: 'dresses',
  },
  {
    heading: { en: 'New arrival', ar: 'وصل حديثًا' },
    body: { en: 'Introduce the latest addition to the collection.', ar: 'قدّم أحدث إضافة للمجموعة.' },
    price: { en: '$95', ar: '٩٥٠ ج.م', fr: '95 €' },
    tag: { en: 'New in', ar: 'جديد', fr: 'Nouveau' },
    cat: 'dresses',
  },
  {
    heading: { en: 'Limited edition', ar: 'إصدار محدود' },
    body: { en: 'Highlight something rare and considered.', ar: 'أبرز شيئًا نادرًا ومميزًا.' },
    price: { en: '$180', ar: '١٨٠٠ ج.م', fr: '180 €' },
    tag: { en: 'Limited', ar: 'محدود', fr: 'Limité' },
    cat: 'outerwear',
  },
  {
    heading: { en: 'Everyday knit', ar: 'تريكو يومي' },
    body: { en: 'Soft layers made for repeat wear.', ar: 'طبقات ناعمة مصممة للاستخدام اليومي.' },
    price: { en: '$70', ar: '٧٠٠ ج.م', fr: '70 €' },
    tag: { en: 'Everyday', ar: 'يومي', fr: 'Quotidien' },
    cat: 'knitwear',
  },
  {
    heading: { en: 'Tailored coat', ar: 'بالطو مفصل' },
    body: { en: 'Clean lines with a relaxed silhouette.', ar: 'خطوط نظيفة بقَصّة مريحة.' },
    price: { en: '$210', ar: '٢١٠٠ ج.م', fr: '210 €' },
    tag: { en: 'Tailored', ar: 'مفصّل', fr: 'Sur mesure' },
    cat: 'outerwear',
  },
  {
    heading: { en: 'Leather tote', ar: 'شنطة جلد' },
    body: { en: 'A carry-all finished by hand.', ar: 'شنطة واسعة بتشطيب يدوي.' },
    price: { en: '$150', ar: '١٥٠٠ ج.م', fr: '150 €' },
    tag: { en: 'Leather', ar: 'جلد', fr: 'Cuir' },
    cat: 'bags',
  },
];

export const SHOP_FILTERS: { key: string; label: BiText }[] = [
  { key: 'all', label: { en: 'All', ar: 'الكل', fr: 'Tout' } },
  { key: 'dresses', label: { en: 'Dresses', ar: 'فساتين', fr: 'Robes' } },
  { key: 'knitwear', label: { en: 'Knitwear', ar: 'تريكو', fr: 'Mailles' } },
  { key: 'outerwear', label: { en: 'Outerwear', ar: 'جاكيتات', fr: 'Vestes' } },
  { key: 'bags', label: { en: 'Bags', ar: 'شنط', fr: 'Sacs' } },
];

export const MENU_ITEMS: {
  image: string;
  heading: BiText;
  body: BiText;
  price: BiText;
}[] = [
  {
    image: menuSample1,
    heading: { en: 'Morning plate', ar: 'طبق الصباح' },
    body: { en: 'A light start, prepared fresh every day.', ar: 'بداية خفيفة تُحضّر طازجة كل يوم.' },
    price: { en: '$14', ar: '١٤٠ ج.م', fr: '14 €' },
  },
  {
    image: menuSample2,
    heading: { en: 'House special', ar: 'طبق البيت' },
    body: { en: 'The recipe guests come back for.', ar: 'الوصفة التي يعود لها الضيوف.' },
    price: { en: '$18', ar: '١٨٠ ج.م', fr: '18 €' },
  },
  {
    image: menuSample3,
    heading: { en: 'Sweet finish', ar: 'ختام حلو' },
    body: { en: 'A small dessert to close the table.', ar: 'حلوى صغيرة لختام الجلسة.' },
    price: { en: '$9', ar: '٩٠ ج.م', fr: '9 €' },
  },
];

export const OPEN_HOURS: { day: BiText; time: BiText }[] = [
  {
    day: { en: 'Mon – Thu', ar: 'الاثنين – الخميس', fr: 'Lun – Jeu' },
    time: { en: '8:00 – 22:00', ar: '٨:٠٠ – ٢٢:٠٠', fr: '8h00 – 22h00' },
  },
  {
    day: { en: 'Fri – Sat', ar: 'الجمعة – السبت', fr: 'Ven – Sam' },
    time: { en: '8:00 – 00:00', ar: '٨:٠٠ – ١٢:٠٠', fr: '8h00 – minuit' },
  },
  {
    day: { en: 'Sunday', ar: 'الأحد', fr: 'Dimanche' },
    time: { en: '9:00 – 21:00', ar: '٩:٠٠ – ٢١:٠٠', fr: '9h00 – 21h00' },
  },
];

const SERVICE_ITEMS = [
  { heading: { en: 'Discovery', ar: 'الاستكشاف' }, body: { en: 'Understand the audience and the goal first.', ar: 'فهم الجمهور والهدف أولاً.' } },
  { heading: { en: 'Creation', ar: 'الإبداع' }, body: { en: 'Shape the work with a clear visual direction.', ar: 'تشكيل العمل باتجاه بصري واضح.' } },
  { heading: { en: 'Delivery', ar: 'التسليم' }, body: { en: 'Ship the result with everything documented.', ar: 'تسليم النتيجة مع توثيق كل شيء.' } },
];

const BLOG_ITEMS = [
  { heading: { en: 'A clearer beginning', ar: 'بداية أوضح' }, body: { en: 'Why context matters before tools.', ar: 'لماذا يهم السياق قبل الأدوات.' } },
  { heading: { en: 'Working in phases', ar: 'العمل على مراحل' }, body: { en: 'A small prototype beats a big promise.', ar: 'نموذج صغير أفضل من وعد كبير.' } },
  { heading: { en: 'Design with intent', ar: 'تصميم بنيّة' }, body: { en: 'Choosing direction for the audience you serve.', ar: 'اختيار اتجاه يخدم جمهورك.' } },
];

const TEAM_ITEMS = [
  { heading: { en: 'Strategy', ar: 'الاستراتيجية' }, body: { en: 'Keeps the project pointed at its goal.', ar: 'يحافظ على توجيه المشروع نحو هدفه.' } },
  { heading: { en: 'Design', ar: 'التصميم' }, body: { en: 'Turns direction into a clear visual system.', ar: 'يحوّل الاتجاه إلى نظام بصري واضح.' } },
  { heading: { en: 'Build', ar: 'التنفيذ' }, body: { en: 'Makes the result real, tested, and usable.', ar: 'يجعل النتيجة حقيقية ومختبَرة وقابلة للاستخدام.' } },
];

const CHECK_ITEMS: BiText[] = [
  { en: 'Clear direction from week one', ar: 'اتجاه واضح من الأسبوع الأول' },
  { en: 'Small steps with visible progress', ar: 'خطوات صغيرة بتقدم ظاهر' },
  { en: 'A finished result you can launch', ar: 'نتيجة مكتملة جاهزة للإطلاق' },
];

const sectionCards = (
  lang: SiteLang,
  section: string,
  title: BiText,
  items: { heading: BiText; body: BiText }[],
  site: SiteContent,
  edit: (key: string) => string,
): string => {
  const text = (key: string, fallback: BiText): string => site.textOverrides?.[`${key}.${lang}`] ?? bi(lang, fallback);
  return `<section class="sec"><div class="wrap">
  <h2${edit(`${section}.heading`)}>${text(`${section}.heading`, title)}</h2>
  <div class="cards">${items
    .map(
      (item, index) => `<article class="card">
    <h3${edit(`${section}.${index}.heading`)}>${text(`${section}.${index}.heading`, item.heading)}</h3>
    <p${edit(`${section}.${index}.body`)}>${text(`${section}.${index}.body`, item.body)}</p>
  </article>`,
    )
    .join('')}</div>
</div></section>`;
};

function renderCustomSection(section: CustomSection): string {
  const body = esc(section.body).replace(/\r\n|\r|\n/g, '<br />');
  return `<section class="sec"><div class="wrap about">
  <h2>${esc(section.title)}</h2>
  <p>${body}</p>
</div></section>`;
}

const SHOP_FEATURES = [
  {
    heading: { en: 'Free returns', ar: 'إرجاع مجاني' },
    body: { en: 'Changed your mind? Return any piece within 14 days.', ar: 'غيّرت رأيك؟ أرجع أي قطعة خلال ١٤ يومًا.' },
  },
  {
    heading: { en: 'Fast delivery', ar: 'توصيل سريع' },
    body: { en: 'Orders leave the studio within one working day.', ar: 'الطلبات تخرج من الاستوديو خلال يوم عمل.' },
  },
  {
    heading: { en: 'Secure checkout', ar: 'دفع آمن' },
    body: { en: 'A short, clear checkout with saved addresses.', ar: 'دفع قصير وواضح مع حفظ العناوين.' },
  },
];

const CAFE_FEATURES = [
  {
    heading: { en: 'Fresh daily', ar: 'طازج يوميًا' },
    body: { en: 'Everything is prepared the morning it is served.', ar: 'كل شيء يُحضّر في صباح تقديمه.' },
  },
  {
    heading: { en: 'Local roast', ar: 'تحميص محلي' },
    body: { en: 'Beans roasted nearby, ground for your cup.', ar: 'بن يُحمّص قريبًا ويُطحن لكوبك.' },
  },
  {
    heading: { en: 'Easy booking', ar: 'حجز سهل' },
    body: { en: 'Reserve a table in a few taps, no calls needed.', ar: 'احجز طاولة بلمسات قليلة بدون اتصال.' },
  },
];

type EditFn = (key: string) => string;
type TextFn = (key: string, fallback: BiText) => string;

function priceMarkup(price: BiText, key: string, edit: EditFn, text: TextFn): string {
  return `<span class="price"${edit(key)}>${text(key, price)}</span>`;
}

function renderProducts(
  layout: LayoutDef,
  site: SiteContent,
  photos: string[],
  slots: number[],
  edit: EditFn,
  text: TextFn,
  img: (target: string) => string,
  btn: (key: string) => string,
): string {
  const lang = site.lang;
  const variant = layout.products ?? 'grid';
  const items = PRODUCT_ITEMS;
  const image = (index: number): { src: string; slot: number } | null => {
    if (!photos.length) return null;
    const at = index % photos.length;
    return { src: photos[at], slot: slots[at] ?? at };
  };
  const heading = `<h2${edit('products.heading')}>${text('products.heading', {
    en: 'Selected products',
    ar: 'منتجات مختارة',
    fr: 'Produits sélectionnés',
  })}</h2>`;
  const addLabel = text('cart.add', { en: 'Add', ar: 'أضف', fr: 'Ajouter' });
  const addButton = (index: number): string =>
    `<button class="mini-btn" type="button" data-add${btn(`product.${index}.add`)}><span${edit('cart.add')}>+ ${addLabel}</span></button>`;

  const card = (item: (typeof PRODUCT_ITEMS)[number], index: number, extra = ''): string => {
    const entry = image(index);
    return `<article class="prod-card${extra}" data-cat="${item.cat}">
  <div class="prod-media"${img(`gallery.${entry ? entry.slot : index % 4}`)}>${entry ? `<img src="${esc(entry.src)}" alt="" />` : ''}<span class="badge"${edit(`product.${index}.tag`)}>${text(`product.${index}.tag`, item.tag)}</span></div>
  <div class="prod-copy">
    <h3${edit(`product.${index}.heading`)}>${text(`product.${index}.heading`, item.heading)}</h3>
    <p${edit(`product.${index}.body`)}>${text(`product.${index}.body`, item.body)}</p>
    <div class="prod-foot">${priceMarkup(item.price, `product.${index}.price`, edit, text)}${addButton(index)}</div>
  </div>
</article>`;
  };

  const chips = `<div class="chips" data-chips>${SHOP_FILTERS.map(
    (filter, index) =>
      `<button class="chip${index === 0 ? ' is-on' : ''}" type="button" data-filter="${filter.key}"${
        index === 0 ? ' data-filter-on' : ''
      }>${bi(lang, filter.label)}</button>`,
  ).join('')}</div>`;

  if (variant === 'table') {
    return `<section class="sec"><div class="wrap">
  ${heading}
  <div class="prod-table-wrap"><table class="prod-table">
    <thead><tr><th>${bi(lang, { en: 'Piece', ar: 'القطعة', fr: 'Pièce' })}</th><th>${bi(lang, {
      en: 'Price',
      ar: 'السعر',
      fr: 'Prix',
    })}</th><th></th></tr></thead>
    <tbody>${items
      .map(
        (item, index) => `<tr data-cat="${item.cat}">
      <td><span class="table-name"${edit(`product.${index}.heading`)}>${text(`product.${index}.heading`, item.heading)}</span><span class="table-sub"${edit(
        `product.${index}.body`,
      )}>${text(`product.${index}.body`, item.body)}</span></td>
      <td>${priceMarkup(item.price, `product.${index}.price`, edit, text)}</td>
      <td>${addButton(index)}</td>
    </tr>`,
      )
      .join('')}</tbody>
  </table></div>
</div></section>`;
  }

  if (variant === 'featured') {
    return `<section class="sec"><div class="wrap">
  ${heading}
  <div class="prod-featured">${card(items[0], 0, ' prod-feature-main')}<div class="prod-feature-side">${items
    .slice(1, 4)
    .map((item, offset) => card(item, offset + 1, ' prod-feature-row'))
    .join('')}</div></div>
</div></section>`;
  }

  const shown = variant === 'duo' ? items.slice(0, 4) : variant === 'rail' ? items.slice(0, 3) : variant === 'strip' ? items.slice(0, 4) : variant === 'drop' ? items.slice(0, 4) : items;
  return `<section class="sec"><div class="wrap">
  ${heading}
  ${variant === 'filter-grid' ? chips : ''}
  <div class="prod-grid prod-v-${variant}">${shown.map((item, index) => card(item, index)).join('')}</div>
</div></section>`;
}

function renderMenu(
  layout: LayoutDef,
  site: SiteContent,
  edit: EditFn,
  text: TextFn,
  img: (target: string) => string,
): string {
  const lang = site.lang;
  const variant = layout.menu ?? 'rows';
  const head = `<h2${edit('menu.heading')}>${text('menu.heading', { en: 'From the menu', ar: 'من القائمة', fr: 'À la carte' })}</h2>`;
  const items = MENU_ITEMS;
  const photo = (index: number): string => site.menuDataUrls?.[index] || items[index].image;
  const photoAttr = (index: number): string => `${img(`menu.${index}`)}`;

  if (variant === 'cols') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-cols">${items
    .map(
      (item, index) => `<div class="menu-col-row">
    <div class="menu-col-head"><span${edit(`menu.${index}.heading`)}>${text(`menu.${index}.heading`, item.heading)}</span><i></i>${priceMarkup(
        item.price,
        `menu.${index}.price`,
        edit,
        text,
      )}</div>
    <p${edit(`menu.${index}.body`)}>${text(`menu.${index}.body`, item.body)}</p>
  </div>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'cards' || variant === 'priced-cards') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-cards${variant === 'priced-cards' ? ' menu-priced' : ''}">${items
    .map(
      (item, index) => `<article class="menu-card">
    <div class="menu-card-media"${photoAttr(index)}><img src="${photo(index)}" alt="" />${
      variant === 'priced-cards' ? priceMarkup(item.price, `menu.${index}.price`, edit, text) : ''
    }</div>
    <div class="menu-card-copy"><h3${edit(`menu.${index}.heading`)}>${text(`menu.${index}.heading`, item.heading)}</h3><p${edit(
        `menu.${index}.body`,
      )}>${text(`menu.${index}.body`, item.body)}</p>${
        variant === 'priced-cards' ? '' : `<div class="menu-card-foot">${priceMarkup(item.price, `menu.${index}.price`, edit, text)}</div>`
      }</div>
  </article>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'prices') {
    return `<section class="sec"><div class="wrap narrow">
  ${head}
  <div class="menu-prices">${items
    .map(
      (item, index) => `<div class="menu-price-row"><div><span class="menu-price-name"${edit(`menu.${index}.heading`)}>${text(
        `menu.${index}.heading`,
        item.heading,
      )}</span><p${edit(`menu.${index}.body`)}>${text(`menu.${index}.body`, item.body)}</p></div>${priceMarkup(
        item.price,
        `menu.${index}.price`,
        edit,
        text,
      )}</div>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'tasting') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-tasting">${items
    .map(
      (item, index) => `<div class="taste-row">
    <span class="taste-num">0${index + 1}</span>
    <div class="taste-copy"><h3${edit(`menu.${index}.heading`)}>${text(`menu.${index}.heading`, item.heading)}</h3><p${edit(
        `menu.${index}.body`,
      )}>${text(`menu.${index}.body`, item.body)}</p></div>
    ${priceMarkup(item.price, `menu.${index}.price`, edit, text)}
  </div>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'board') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-board">${items
    .map(
      (item, index) => `<div class="board-col"><span class="board-tag">0${index + 1}</span><h3${edit(`menu.${index}.heading`)}>${text(
        `menu.${index}.heading`,
        item.heading,
      )}</h3><p${edit(`menu.${index}.body`)}>${text(`menu.${index}.body`, item.body)}</p>${priceMarkup(
        item.price,
        `menu.${index}.price`,
        edit,
        text,
      )}</div>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'featured') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-featured">
    <article class="menu-feature-main"${photoAttr(0)}><img src="${photo(0)}" alt="" /><div class="menu-feature-copy"><span class="eyebrow">${bi(
      lang,
      { en: 'Chef pick', ar: 'اختيار الشيف', fr: 'Choix du chef' },
    )}</span><h3${edit('menu.0.heading')}>${text('menu.0.heading', items[0].heading)}</h3><p${edit('menu.0.body')}>${text(
      'menu.0.body',
      items[0].body,
    )}</p>${priceMarkup(items[0].price, 'menu.0.price', edit, text)}</div></article>
    <div class="menu-feature-list">${items
      .slice(1)
      .map(
        (item, offset) => `<div class="menu-feature-row"><div><h3${edit(`menu.${offset + 1}.heading`)}>${text(
          `menu.${offset + 1}.heading`,
          item.heading,
        )}</h3><p${edit(`menu.${offset + 1}.body`)}>${text(`menu.${offset + 1}.body`, item.body)}</p></div>${priceMarkup(
          item.price,
          `menu.${offset + 1}.price`,
          edit,
          text,
        )}</div>`,
      )
      .join('')}</div>
  </div>
</div></section>`;
  }

  if (variant === 'duo') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-duo">${items
    .map(
      (item, index) => `<article class="duo-card"><h3${edit(`menu.${index}.heading`)}>${text(
        `menu.${index}.heading`,
        item.heading,
      )}</h3><p${edit(`menu.${index}.body`)}>${text(`menu.${index}.body`, item.body)}</p>${priceMarkup(
        item.price,
        `menu.${index}.price`,
        edit,
        text,
      )}</article>`,
    )
    .join('')}</div>
</div></section>`;
  }

  if (variant === 'list') {
    return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-list menu-compact">${items
    .map(
      (item, index) => `<div class="menu-row">
    <img class="menu-thumb" src="${photo(index)}" alt=""${photoAttr(index)} />
    <div class="menu-row-copy"><h3${edit(`menu.${index}.heading`)}>${text(`menu.${index}.heading`, item.heading)}</h3><p${edit(
        `menu.${index}.body`,
      )}>${text(`menu.${index}.body`, item.body)}</p></div>
    ${priceMarkup(item.price, `menu.${index}.price`, edit, text)}
  </div>`,
    )
    .join('')}</div>
</div></section>`;
  }

  return `<section class="sec"><div class="wrap">
  ${head}
  <div class="menu-list">${items
    .map(
      (item, index) => `<div class="menu-row">
    <img class="menu-thumb" src="${photo(index)}" alt=""${photoAttr(index)} />
    <div class="menu-row-copy"><h3${edit(`menu.${index}.heading`)}>${text(`menu.${index}.heading`, item.heading)}</h3><p${edit(
        `menu.${index}.body`,
      )}>${text(`menu.${index}.body`, item.body)}</p></div>
    ${priceMarkup(item.price, `menu.${index}.price`, edit, text)}
  </div>`,
    )
    .join('')}</div>
</div></section>`;
}

function renderHours(layout: LayoutDef, site: SiteContent, edit: EditFn, text: TextFn): string {
  const variant = layout.hours ?? 'rows';
  const head = `<h2${edit('hours.heading')}>${text('hours.heading', { en: 'Opening hours', ar: 'أوقات العمل', fr: 'Horaires' })}</h2>`;
  const rows = OPEN_HOURS.map(
    (item, index) => `<div class="hours-row"><span${edit(`hours.day.${index}`)}>${text(`hours.day.${index}`, item.day)}</span>${priceMarkup(
      item.time,
      `hours.time.${index}`,
      edit,
      text,
    )}</div>`,
  ).join('');

  if (variant === 'strip') {
    return `<section class="sec hours-sec"><div class="wrap">
  ${head}
  <div class="hours-strip">${OPEN_HOURS.map(
    (item, index) => `<div class="hours-cell"><span${edit(`hours.day.${index}`)}>${text(
      `hours.day.${index}`,
      item.day,
    )}</span><strong${edit(`hours.time.${index}`)}>${text(`hours.time.${index}`, item.time)}</strong></div>`,
  ).join('')}</div>
</div></section>`;
  }

  if (variant === 'inline') {
    return `<section class="sec hours-sec"><div class="wrap">
  <div class="hours-inline"><span class="hours-label">${head.replace('<h2', '<h2 class="hours-inline-title"')}</span>${rows}</div>
</div></section>`;
  }

  if (variant === 'card') {
    return `<section class="sec hours-sec"><div class="wrap narrow"><div class="hours-card">
  ${head}${rows}
</div></div></section>`;
  }

  if (variant === 'board') {
    return `<section class="sec hours-sec"><div class="wrap"><div class="hours-board">
  ${head}${rows}
</div></div></section>`;
  }

  return `<section class="sec hours-sec"><div class="wrap narrow">
  ${head}<div class="hours-list">${rows}</div>
</div></section>`;
}

function renderBooking(
  layout: LayoutDef,
  site: SiteContent,
  edit: EditFn,
  text: TextFn,
  btn: (key: string) => string,
): string {
  const lang = site.lang;
  const variant = layout.booking ?? 'form';
  const title = `<h2${edit('booking.heading')}>${text('booking.heading', { en: 'Reserve a table', ar: 'احجز طاولة', fr: 'Réserver une table' })}</h2>`;
  const fields = `<input ${biPlaceholder(lang, { en: 'Your name', ar: 'اسمك', fr: 'Votre nom' })} />
    <input ${biPlaceholder(lang, { en: 'Preferred date', ar: 'التاريخ المفضل', fr: 'Date souhaitée' })} />
    <textarea rows="3" ${biPlaceholder(lang, {
      en: 'Anything we should know?',
      ar: 'أي شيء نحتاج معرفته؟',
      fr: 'Quelque chose à savoir ?',
    })}></textarea>`;
  const button = `<button class="btn" type="submit"${edit('booking.cta')}${btn('booking.cta')}>${text('booking.cta', {
    en: 'Request booking',
    ar: 'اطلب الحجز',
    fr: 'Demander la réservation',
  })}</button>`;

  if (variant === 'bar') {
    return `<section class="sec"><div class="wrap">
  ${title}
  <form class="booking-bar" onsubmit="event.preventDefault(); this.reset();">
    <input ${biPlaceholder(lang, { en: 'Your name', ar: 'اسمك', fr: 'Votre nom' })} />
    <input ${biPlaceholder(lang, { en: 'Preferred date', ar: 'التاريخ المفضل', fr: 'Date souhaitée' })} />
    <input ${biPlaceholder(lang, { en: 'Guests', ar: 'عدد الأشخاص', fr: 'Personnes' })} />
    ${button}
  </form>
</div></section>`;
  }

  if (variant === 'split') {
    return `<section class="sec"><div class="wrap booking-split">
  <div class="booking-copy">${title}<p class="lead">${bi(lang, {
    en: 'Pick a day and we will hold the table for you.',
    ar: 'اختر يومًا وسنحفظ لك الطاولة.',
    fr: 'Choisissez un jour et nous garderons la table.',
  })}</p></div>
  <form class="form booking-form" onsubmit="event.preventDefault(); this.reset();">${fields}${button}</form>
</div></section>`;
  }

  if (variant === 'card') {
    return `<section class="sec"><div class="wrap narrow"><div class="booking-card">
  ${title}
  <form class="form" onsubmit="event.preventDefault(); this.reset();">${fields}${button}</form>
</div></div></section>`;
  }

  return `<section class="sec"><div class="wrap narrow">
  ${title}
  <form class="form" onsubmit="event.preventDefault(); this.reset();">${fields}${button}</form>
</div></section>`;
}

function renderGallery(
  layout: LayoutDef,
  site: SiteContent,
  photos: string[],
  slots: number[],
  edit: EditFn,
  text: TextFn,
  img: (target: string) => string,
): string {
  if (!photos.length) return '';
  const variant = layout.gallery ?? '4';
  const heading = `<h2${edit('gallery.heading')}>${text('gallery.heading', {
    en: layout.kind === 'cafe' ? 'From the room' : 'Selected work',
    ar: layout.kind === 'cafe' ? 'من داخل المكان' : 'أعمال مختارة',
    fr: layout.kind === 'cafe' ? 'Dans la salle' : 'Travaux sélectionnés',
  })}</h2>`;
  return `<section class="sec"><div class="wrap">
  ${heading}
  <div class="gallery gallery-v-${variant}">${photos
    .map((src, index) => tileMarkup(src, '', img(`gallery.${slots[index] ?? index}`)))
    .join('')}</div>
</div></section>`;
}

function renderSection(
  id: string,
  site: SiteContent,
  dna: DNA,
  gallery: (string | null)[],
  layout: LayoutDef,
  edit: EditFn,
  img: (target: string) => string,
  btn: (key: string) => string,
): string {
  const lang = site.lang;
  const layoutId = layout.id;
  const name: BiText = {
    en: site.texts.en.title || dna.projectName,
    ar: site.texts.ar.title || dna.projectName,
    fr: site.texts.fr.title || dna.projectName,
  };
  const text: TextFn = (key, fallback) => site.textOverrides?.[`${key}.${lang}`] ?? bi(lang, fallback);
  const entries = gallery
    .map((src, slot) => (src ? { src, slot } : null))
    .filter((entry): entry is { src: string; slot: number } => Boolean(entry));
  const photos = entries.map((entry) => entry.src);
  const slots = entries.map((entry) => entry.slot);

  if (id === 'about') {
    return `<section class="sec"><div class="wrap about">
  <h2${edit('about.heading')}>${text('about.heading', { en: `About ${name.en}`, ar: `عن ${name.ar}`, fr: `À propos de ${name.fr}` })}</h2>
  <p${edit('about.body')}>${text('about.body', { en: site.texts.en.body, ar: site.texts.ar.body, fr: site.texts.fr.body })}</p>
</div></section>`;
  }
  if (id === 'features') {
    const items = layout.kind === 'shop' ? SHOP_FEATURES : layout.kind === 'cafe' ? CAFE_FEATURES : FEATURE_ITEMS;
    return sectionCards(
      lang,
      'features',
      {
        en: layout.kind === 'shop' ? 'Why shop with us' : layout.kind === 'cafe' ? 'Why visit' : 'What makes the work clearer',
        ar: layout.kind === 'shop' ? 'لماذا تتسوق معنا' : layout.kind === 'cafe' ? 'لماذا تزورنا' : 'ما يجعل العمل أوضح',
      },
      items,
      site,
      edit,
    );
  }
  if (id === 'products') return renderProducts(layout, site, photos, slots, edit, text, img, btn);
  if (id === 'menu') return renderMenu(layout, site, edit, text, img);
  if (id === 'hours') return renderHours(layout, site, edit, text);
  if (id === 'gallery') return renderGallery(layout, site, photos, slots, edit, text, img);
  if (id === 'services') {
    if (layout.hero === 'media-first' || layout.id === 'split-studio' || layout.id === 'general-ledger') {
      return `<section class="sec"><div class="wrap">
  <h2${edit('services.heading')}>${text('services.heading', { en: 'How we help', ar: 'كيف نساعد' })}</h2>
  <div class="svc-list">${SERVICE_ITEMS.map(
    (item, index) => `<div class="svc-row">
    <span class="svc-num">0${index + 1}</span>
    <div><h3${edit(`services.${index}.heading`)}>${text(`services.${index}.heading`, item.heading)}</h3><p${edit(`services.${index}.body`)}>${text(`services.${index}.body`, item.body)}</p></div>
  </div>`,
  ).join('')}</div>
</div></section>`;
    }
    return sectionCards(lang, 'services', { en: 'How we help', ar: 'كيف نساعد' }, SERVICE_ITEMS, site, edit);
  }
  if (id === 'blog') {
    if (layoutId === 'editorial') {
      return `<section class="sec"><div class="wrap">
  <h2${edit('blog.heading')}>${text('blog.heading', { en: 'Latest articles', ar: 'أحدث المقالات' })}</h2>
  <div class="stories">${BLOG_ITEMS.map(
    (item, index) => `<article class="story">
    <h3${edit(`blog.${index}.heading`)}>${text(`blog.${index}.heading`, item.heading)}</h3>
    <p${edit(`blog.${index}.body`)}>${text(`blog.${index}.body`, item.body)}</p>
  </article>`,
  ).join('')}</div>
</div></section>`;
    }
    return sectionCards(lang, 'blog', { en: 'Latest articles', ar: 'أحدث المقالات' }, BLOG_ITEMS, site, edit);
  }
  if (id === 'booking') return renderBooking(layout, site, edit, text, btn);
  if (id === 'testimonial') {
    return `<section class="sec"><div class="wrap narrow quote">
  <blockquote${edit('testimonial.quote')}>“${text('testimonial.quote', { en: 'The work felt considered from the first page to the last.', ar: 'كان العمل مدروسًا من أول صفحة إلى آخرها.' })}”</blockquote>
  <p class="who"${edit('testimonial.who')}>${text('testimonial.who', { en: 'A happy client', ar: 'عميل سعيد' })}</p>
</div></section>`;
  }
  if (id === 'team') {
    return sectionCards(lang, 'team', { en: 'The team', ar: 'الفريق' }, TEAM_ITEMS, site, edit);
  }
  return `<section class="sec"><div class="wrap narrow">
  <h2${edit('contact.heading')}>${text('contact.heading', { en: 'Get in touch', ar: 'تواصل معنا' })}</h2>
  <p class="lead"${edit('contact.body')}>${text('contact.body', { en: 'Tell us about the idea. We will reply with the next step.', ar: 'أخبرنا عن الفكرة، وسنرد بالخطوة التالية.' })}</p>
  <form class="form" onsubmit="event.preventDefault(); this.reset();">
    <input ${biPlaceholder(lang, { en: 'Email address', ar: 'البريد الإلكتروني' })} />
    <textarea rows="3" ${biPlaceholder(lang, { en: 'Your message', ar: 'رسالتك' })}></textarea>
    <button class="btn" type="submit"${edit('contact.cta')}${btn('contact.cta')}>${text('contact.cta', { en: 'Send message', ar: 'أرسل الرسالة' })}</button>
  </form>
</div></section>`;
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(23,105,224,${alpha})`;
  const num = parseInt(full, 16);
  return `rgba(${(num >> 16) & 255},${(num >> 8) & 255},${num & 255},${alpha})`;
}

const HERO_GRADIENTS: Record<SiteLook['gradient'], string> = {
  clean: 'linear-gradient(135deg,var(--c1),var(--c1) 55%,var(--c2))',
  soft: 'linear-gradient(135deg,var(--c1),var(--c1) 40%,var(--c2))',
  deep: 'linear-gradient(160deg,var(--c1),#0b1c33)',
  sun: 'linear-gradient(135deg,var(--c2),var(--c1))',
  mesh: 'radial-gradient(circle at 22% 18%,var(--c2),transparent 58%),linear-gradient(135deg,var(--c1),var(--c1))',
};

function lookStyles(site: SiteContent): string {
  const { look } = site;
  const rules: string[] = [`.hero-media{background:${HERO_GRADIENTS[look.gradient] ?? HERO_GRADIENTS.clean}}`];

  if (look.gradient !== 'clean') {
    const washes: Record<string, string> = {
      soft: `radial-gradient(900px 420px at 88% -5%, ${withAlpha(site.accentColor, 0.16)}, transparent 65%)`,
      deep: `radial-gradient(1000px 480px at 80% -8%, ${withAlpha(site.primaryColor, 0.22)}, transparent 62%)`,
      sun: `radial-gradient(900px 460px at 12% -4%, ${withAlpha(site.accentColor, 0.24)}, transparent 64%)`,
      mesh: `radial-gradient(720px 400px at 10% 0%, ${withAlpha(site.primaryColor, 0.16)}, transparent 60%), radial-gradient(780px 430px at 90% 2%, ${withAlpha(site.accentColor, 0.18)}, transparent 62%)`,
    };
    const wash = washes[look.gradient];
    if (wash) rules.push(`.hero{background:${wash}}`);
  }

  const radiusValue = look.radius === 'sharp' ? '0px' : look.radius === 'soft' ? '12px' : look.radius === 'round' ? '24px' : '';
  if (radiusValue) {
    rules.push(
      '.hero-media,.hero-overlay,.hero-cover,.poster-media,.cover-media,.hero-strip,.tile,.tile img,.showcase-grid .tile,.menu-thumb,.menu-compact .menu-thumb,.menu-card,.menu-card-media,.menu-feature-main,.menu-feature-row,.menu-board,.prod-card,.prod-media,.prod-v-list .prod-media,.prod-feature-row .prod-media,.duo-card,.hours-cell,.hours-card,.hours-board,.booking-card,.hero-panel,.hero-ticket,.hero-checks,.showcase-copy,.cover-copy,.card,.pl-free-img,.pl-free-el,.btn,.chip,.cart-chip,.mini-btn,.pl-free-btn,.form input,.form textarea,.booking-bar input{border-radius:' +
        radiusValue +
        ' !important}',
    );
  }

  if (look.spacing === 'compact') rules.push('.hero{padding:28px 0 40px}.sec{padding:34px 0}');
  if (look.spacing === 'balanced') rules.push('.hero{padding:44px 0 64px}.sec{padding:58px 0}');
  if (look.spacing === 'airy') rules.push('.hero{padding:60px 0 88px}.sec{padding:80px 0}');

  if (look.heroLayout === 'split') {
    rules.push(
      '.hero.hero-layout-split .hero-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,48px);align-items:center;text-align:start}',
      '.hero.hero-layout-split .hero-grid>.hero-media{order:0;width:100%;max-width:none;margin:0;aspect-ratio:auto;min-height:clamp(320px,34vw,440px)}',
      '.hero.hero-layout-split .hero-grid>.hero-copy{order:0;display:flex;flex-direction:column;align-items:flex-start;text-align:start}',
      '.hero.hero-layout-split .hero-ticket-grid,.hero.hero-layout-split .hero-panel-grid{grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:32px;text-align:start}',
      '.hero.hero-layout-split .poster-body{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px}',
      '.hero.hero-layout-split .poster-copy{display:flex;flex-direction:column;align-items:flex-start;text-align:start;max-width:none}',
      '.hero.hero-layout-split .poster-copy .lead{margin:16px 0 26px}',
      '.hero.hero-layout-split .poster-body .poster-media{width:100%;min-height:clamp(340px,36vw,460px)}',
      '.hero.hero-layout-split.hero-cover{grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:520px}',
      '.hero.hero-layout-split.hero-overlay{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:center;min-height:520px;padding:0;overflow:hidden;background:linear-gradient(160deg,var(--c1),#0b1c33);background-image:none}',
      '.hero.hero-layout-split.hero-overlay::before{content:"";grid-column:2;grid-row:1;height:100%;min-height:520px;background-image:var(--hero-src,linear-gradient(160deg,var(--c1),var(--c2)));background-size:cover;background-position:center}',
      '.hero.hero-layout-split.hero-overlay>.wrap{grid-column:1;grid-row:1;width:100%;max-width:none;margin:0;padding:64px clamp(24px,4vw,56px);text-align:start}',
      '.hero.hero-layout-split.hero-centered{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;column-gap:40px;row-gap:0;padding:36px 24px;text-align:start}',
      '.hero.hero-layout-split.hero-centered>.hero-eyebrow{grid-column:1;grid-row:1;justify-self:start;margin:0 0 8px}',
      '.hero.hero-layout-split.hero-centered>.hero-centered-copy{grid-column:1;grid-row:2;width:auto;max-width:none;margin:0;text-align:start}',
      '.hero.hero-layout-split.hero-centered>.hero-centered-copy .lead{margin:16px 0 24px}',
      '.hero.hero-layout-split.hero-centered>.wrap:last-child{grid-column:2;grid-row:1/span 2;width:auto;max-width:none;margin:0}',
      '.hero.hero-layout-split.hero-centered .hero-strip{aspect-ratio:4/3;min-height:320px;margin-top:0}',
      '.hero.hero-layout-split.hero-showcase{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:center;padding:12px 24px 24px}',
      '.hero.hero-layout-split.hero-showcase .showcase-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:0}',
      '.hero.hero-layout-split.hero-showcase>.wrap{padding:0;margin:0}',
      '.hero.hero-layout-split.hero-showcase .showcase-copy{display:flex;flex-direction:column;align-items:flex-start;gap:16px;margin:0;padding:0;border:0;background:transparent;box-shadow:none;text-align:start}',
    );
  }
  if (look.heroLayout === 'centered') {
    rules.push(
      '.hero{text-align:center}',
      '.hero.hero-layout-centered .hero-copy,.hero.hero-layout-centered .showcase-copy .hero-copy{display:flex;flex-direction:column;align-items:center;text-align:center}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid){position:relative;display:grid;grid-template-columns:1fr;gap:0;justify-items:stretch;text-align:center}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-media{grid-area:1/1;position:relative;z-index:0;order:0;width:100%;max-width:none;margin:0;aspect-ratio:auto;min-height:clamp(430px,46vw,560px)}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-media::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,21,39,.38),rgba(10,21,39,.72));z-index:1}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-copy{grid-area:1/1;position:relative;z-index:2;justify-content:center;width:100%;padding:40px clamp(24px,6vw,80px);color:#fff}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-copy h1{color:#fff;max-width:24ch;margin-inline:auto}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-copy .lead{color:rgba(255,255,255,.9);margin:16px auto 28px;max-width:52ch}',
      '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-copy .btn{background:#fff;color:var(--c1);margin-inline:auto}',
      '.hero.hero-layout-centered .hero-ticket-grid,.hero.hero-layout-centered .hero-panel-grid{grid-template-columns:1fr;justify-items:center;gap:30px;text-align:center}',
      '.hero.hero-layout-centered .hero-ticket,.hero.hero-layout-centered .hero-panel{width:min(540px,100%)}',
      '.hero.hero-layout-centered.hero-centered{position:relative;padding:0;text-align:center}',
      '.hero.hero-layout-centered.hero-centered>.hero-eyebrow{position:absolute;top:28px;left:50%;transform:translateX(-50%);z-index:3;margin:0;color:rgba(255,255,255,.82)}',
      '.hero.hero-layout-centered.hero-centered>.hero-centered-copy{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;width:min(1440px,calc(100% - 48px));max-width:none;margin:0 auto;padding:64px clamp(24px,6vw,80px);text-align:center;color:#fff}',
      '.hero.hero-layout-centered.hero-centered>.hero-centered-copy h1{color:#fff;max-width:24ch;margin-inline:auto}',
      '.hero.hero-layout-centered.hero-centered>.hero-centered-copy .lead{color:rgba(255,255,255,.9);margin:16px auto 28px;max-width:52ch}',
      '.hero.hero-layout-centered.hero-centered>.hero-centered-copy .btn{background:#fff;color:var(--c1);margin-inline:auto}',
      '.hero.hero-layout-centered.hero-centered>.wrap:last-child{position:relative;z-index:1;margin:0 auto}',
      '.hero.hero-layout-centered.hero-centered .hero-strip{aspect-ratio:auto;min-height:clamp(430px,46vw,560px);margin-top:0}',
      '.hero.hero-layout-centered.hero-centered .hero-strip::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,21,39,.38),rgba(10,21,39,.72));z-index:1}',
      '.hero.hero-layout-centered .poster-body{display:grid;grid-template-columns:1fr;gap:0;min-height:clamp(460px,48vw,600px);align-items:center}',
      '.hero.hero-layout-centered .poster-backdrop{grid-area:1/1;width:100%;height:100%;min-height:clamp(460px,48vw,600px)}',
      '.hero.hero-layout-centered .poster-backdrop::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,21,39,.38),rgba(10,21,39,.72));z-index:1}',
      '.hero.hero-layout-centered .poster-overlay-copy{grid-area:1/1;position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;max-width:none;padding:40px clamp(24px,6vw,80px);color:#fff}',
      '.hero.hero-layout-centered .poster-overlay-copy .hero-eyebrow{color:rgba(255,255,255,.82)}',
      '.hero.hero-layout-centered .poster-overlay-copy h1{color:#fff;max-width:24ch;margin-inline:auto}',
      '.hero.hero-layout-centered .poster-overlay-copy .lead{color:rgba(255,255,255,.9);margin:16px auto 28px;max-width:52ch}',
      '.hero.hero-layout-centered .poster-overlay-copy .btn{background:#fff;color:var(--c1);margin-inline:auto}',
      '.hero.hero-layout-centered.hero-cover{display:block;position:relative;min-height:0;padding:0;overflow:hidden}',
      '.hero.hero-layout-centered.hero-cover .cover-media{width:100%;min-height:clamp(460px,48vw,600px)}',
      '.hero.hero-layout-centered.hero-cover .cover-wrap{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;grid-column:auto;width:100%;max-width:none;margin:0;padding:36px}',
      '.hero.hero-layout-centered.hero-cover .cover-copy{display:flex;flex-direction:column;align-items:center;text-align:center;max-width:640px}',
      '.hero.hero-layout-centered.hero-cover .cover-copy .lead{margin:16px 0 26px}',
      '.hero.hero-layout-centered.hero-cover .cover-copy .btn{margin-inline:auto}',
      '.hero.hero-layout-centered.hero-overlay{padding:0;text-align:center}',
      '.hero.hero-layout-centered.hero-overlay>.wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:clamp(460px,52vw,620px);text-align:center}',
      '.hero.hero-layout-centered.hero-overlay .hero-eyebrow{margin-inline:auto;justify-content:center}',
      '.hero.hero-layout-centered.hero-overlay h1{max-width:24ch;margin-inline:auto}',
      '.hero.hero-layout-centered.hero-overlay .lead{margin:16px auto 28px;max-width:52ch}',
      '.hero.hero-layout-centered.hero-overlay .btn{margin-inline:auto}',
      '.hero.hero-layout-centered.hero-showcase{position:relative;display:grid;padding:12px 24px 24px;text-align:center}',
      '.hero.hero-layout-centered.hero-showcase .showcase-grid{grid-area:1/1;padding:0}',
      '.hero.hero-layout-centered.hero-showcase>.wrap{grid-area:1/1;z-index:2;display:flex;align-items:center;justify-content:center;width:auto;max-width:none;margin:0;padding:32px}',
      '.hero.hero-layout-centered.hero-showcase::after{content:"";grid-area:1/1;z-index:1;background:linear-gradient(180deg,rgba(10,21,39,.4),rgba(10,21,39,.72))}',
      '.hero.hero-layout-centered.hero-showcase .showcase-copy{display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;max-width:760px;margin:0;padding:0;border:0;background:transparent;box-shadow:none;text-align:center}',
      '.hero.hero-layout-centered.hero-showcase .showcase-copy>div{display:flex;flex-direction:column;align-items:center;width:100%}',
      '.hero.hero-layout-centered.hero-showcase .showcase-copy h1{color:#fff;max-width:24ch;margin:0 auto}',
      '.hero.hero-layout-centered.hero-showcase .showcase-copy .lead{color:rgba(255,255,255,.9);margin:0 auto 24px;max-width:52ch}',
      '.hero.hero-layout-centered.hero-showcase .showcase-copy .btn{background:#fff;color:var(--c1);margin:0 auto}',
    );
  }
  if (look.heroLayout === 'media') {
    rules.push(
      '.hero.hero-layout-media .hero-grid{grid-template-columns:1fr;gap:28px;text-align:start}',
      '.hero.hero-layout-media .hero-grid>.hero-media{order:-1;width:100%;max-width:none;margin:0;aspect-ratio:auto;min-height:clamp(300px,42vw,520px)}',
      '.hero.hero-layout-media .hero-grid>.hero-copy{order:0;display:flex;flex-direction:column;align-items:flex-start;text-align:start}',
      '.hero.hero-layout-media .hero-ticket-grid,.hero.hero-layout-media .hero-panel-grid{grid-template-columns:1fr;gap:26px;text-align:start}',
      '.hero.hero-layout-media.hero-centered{display:flex;flex-direction:column;align-items:stretch;gap:20px;padding:0 0 40px;text-align:start}',
      '.hero.hero-layout-media.hero-centered>.wrap:last-child{order:1;width:100%;max-width:none;margin:0}',
      '.hero.hero-layout-media.hero-centered .hero-strip{aspect-ratio:auto;min-height:clamp(280px,38vw,480px);margin:0}',
      '.hero.hero-layout-media.hero-centered>.hero-eyebrow{order:2;align-self:flex-start;margin:0 24px;text-align:start}',
      '.hero.hero-layout-media.hero-centered>.hero-centered-copy{order:3;width:min(1440px,calc(100% - 48px));max-width:none;margin:0 auto;padding:0;text-align:start}',
      '.hero.hero-layout-media.hero-centered>.hero-centered-copy .lead{margin:16px 0 24px}',
      '.hero.hero-layout-media.hero-overlay{padding:0;overflow:hidden;background:linear-gradient(160deg,var(--c1),#0b1c33);background-image:none}',
      '.hero.hero-layout-media.hero-overlay::before{content:"";display:block;width:100%;height:clamp(300px,40vw,480px);background-image:var(--hero-src,linear-gradient(160deg,var(--c1),var(--c2)));background-size:cover;background-position:center}',
      '.hero.hero-layout-media.hero-overlay>.wrap{padding:44px 0 64px}',
      '.hero.hero-layout-media.hero-overlay .lead{margin:16px 0 26px}',
      '.hero.hero-layout-media.hero-poster .wrap{display:flex;flex-direction:column;gap:26px}',
      '.hero.hero-layout-media .poster-banner{width:100%;min-height:clamp(300px,42vw,500px)}',
      '.hero.hero-layout-media .poster-copy{max-width:none;text-align:start}',
      '.hero.hero-layout-media .poster-copy .hero-eyebrow{margin-bottom:12px}',
      '.hero.hero-layout-media .poster-copy .lead{margin:16px 0 26px}',
      '.hero.hero-layout-media.hero-cover{display:block;min-height:0;padding:0;overflow:hidden}',
      '.hero.hero-layout-media.hero-cover .cover-media{width:100%;min-height:clamp(300px,40vw,480px)}',
      '.hero.hero-layout-media.hero-cover .cover-wrap{grid-column:auto;display:block;width:min(1440px,100%);max-width:none;margin:0 auto;padding:36px clamp(24px,5vw,72px) 48px}',
      '.hero.hero-layout-media.hero-cover .cover-copy{max-width:none;padding:0;border:0;background:transparent;box-shadow:none}',
      '.hero.hero-layout-media.hero-cover .cover-copy .lead{margin:16px 0 26px}',
      '.hero.hero-layout-media.hero-showcase{padding:12px 0 24px;text-align:start}',
      '.hero.hero-layout-media.hero-showcase .showcase-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:0 24px}',
      '.hero.hero-layout-media.hero-showcase>.wrap{margin-top:26px}',
      '.hero.hero-layout-media.hero-showcase .showcase-copy{display:flex;flex-direction:column;align-items:flex-start;gap:14px;max-width:none;margin:0;padding:0;border:0;background:transparent;box-shadow:none;text-align:start}',
      '.hero.hero-layout-media.hero-showcase .showcase-copy .lead{margin:0 0 18px}',
    );
  }
  if (look.heroLayout !== 'auto') {
    rules.push(
      '@media (max-width:640px){' +
        '.hero.hero-layout-split .hero-grid,.hero.hero-layout-split .poster-body,.hero.hero-layout-media .hero-grid{grid-template-columns:1fr;gap:24px}' +
        '.hero.hero-layout-split .hero-grid>.hero-media{min-height:240px}' +
        '.hero.hero-layout-split.hero-cover{grid-template-columns:1fr;min-height:0}' +
        '.hero.hero-layout-split.hero-overlay,.hero.hero-layout-split.hero-centered,.hero.hero-layout-split.hero-showcase{display:flex;flex-direction:column;align-items:stretch;gap:18px;padding:18px 0}' +
        '.hero.hero-layout-split.hero-overlay::before{order:-1;grid-column:auto;grid-row:auto;width:100%;height:240px;min-height:240px}' +
        '.hero.hero-layout-split.hero-overlay>.wrap{grid-column:auto;grid-row:auto;padding:20px 18px}' +
        '.hero.hero-layout-split.hero-centered>.hero-eyebrow,.hero.hero-layout-split.hero-centered>.hero-centered-copy,.hero.hero-layout-split.hero-centered>.wrap:last-child{grid-column:auto;grid-row:auto}' +
        '.hero.hero-layout-split.hero-centered>.hero-centered-copy{padding:0 24px}' +
        '.hero.hero-layout-split.hero-centered .hero-strip{min-height:240px}' +
        '.hero.hero-layout-split.hero-showcase{padding:12px 16px 24px}' +
        '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-media,.hero.hero-layout-centered.hero-centered .hero-strip,.hero.hero-layout-centered.hero-cover .cover-media,.hero.hero-layout-centered .poster-backdrop{min-height:380px}' +
        '.hero.hero-layout-centered .hero-grid:not(.hero-ticket-grid):not(.hero-panel-grid)>.hero-copy,.hero.hero-layout-centered.hero-centered>.hero-centered-copy,.hero.hero-layout-centered .poster-overlay-copy{padding:32px 20px}' +
        '.hero.hero-layout-centered.hero-overlay>.wrap{min-height:380px}' +
        '.hero.hero-layout-media.hero-overlay>.wrap{padding:32px 0 44px}' +
        '.hero.hero-layout-media.hero-cover .cover-wrap{padding:28px 20px 36px}' +
      '}',
    );
  }

  if (look.galleryCols !== 'auto') {
    rules.push(`@media (min-width:641px){.gallery{grid-template-columns:repeat(${look.galleryCols},minmax(0,1fr))}}`);
  }
  if (look.logoSize === 's') rules.push('.brand img{height:26px}');
  if (look.logoSize === 'l') rules.push('.brand img{height:44px}');

  if (look.navStyle === 'floating') {
    // A calm floating capsule: 1rem safe space from the preview edges,
    // a clean white bar, a soft distinct shadow, and airy inner spacing.
    // The [class*="nav-"] selectors keep the capsule readable on every layout nav variant.
    rules.push(
      '.site-head{position:sticky;top:16px;z-index:60;background:transparent;border:0;margin:16px 16px 12px;padding:0;width:calc(100% - 2rem);border-radius:999px}',
    );
    rules.push(
      '.site-head.nav-dark,.site-head.nav-minimal,.site-head.nav-rule,.site-head.nav-sidebar{background:transparent;border:0;border-radius:999px;box-shadow:none;backdrop-filter:none}',
    );
    rules.push(
      '.site-head[class*="nav-"] .nav{display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;position:relative;background:#fff;color:var(--ink);border:1px solid rgba(22,35,58,.08);border-radius:999px;box-shadow:0 10px 30px -16px rgba(22,35,58,.38),0 2px 8px rgba(22,35,58,.06);padding:10px clamp(20px,2.6vw,32px);min-height:68px;width:100%;max-width:none;margin:0 auto;gap:clamp(18px,2.4vw,34px)}',
    );
    rules.push(
      '.site-head[class*="nav-"] .brand{display:flex;align-items:center;gap:12px;flex:none;width:auto;order:0;color:var(--ink);font-size:19px;font-weight:800;letter-spacing:-.02em;text-transform:none;white-space:nowrap;padding:0;border:0;text-decoration:none}',
    );
    rules.push(
      '.site-head[class*="nav-"] .brand img{display:block;width:auto;max-width:none;object-fit:contain;flex:none;border:0;border-radius:0}',
    );
    rules.push(
      '.site-head[class*="nav-"] .nav-links{display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:center;flex:1 1 auto;width:auto;flex-basis:auto;order:0;margin:0;padding:0;border:0;gap:clamp(18px,2.2vw,30px);font-size:15px;font-weight:600;letter-spacing:0;text-transform:none;color:var(--muted);white-space:nowrap}',
    );
    rules.push('.site-head[class*="nav-"] .nav-links a{color:inherit;text-decoration:none;white-space:nowrap;transition:color .18s ease}');
    rules.push('.site-head[class*="nav-"] .nav-links a:hover{color:var(--c1)}');
    rules.push(
      '.site-head[class*="nav-"] .nav-right{display:flex;flex-direction:row;align-items:center;justify-content:flex-end;position:static;inset:auto;order:0;flex:none;width:auto;margin:0;gap:12px}',
    );
    rules.push(
      '.site-head[class*="nav-"] .cart-chip{display:inline-flex;align-items:center;gap:6px;background:#fff;color:var(--ink);border:1px solid rgba(22,35,58,.16);border-radius:999px;padding:8px 12px;font-weight:700;text-decoration:none}',
    );
    rules.push(
      '.site-head[class*="nav-"] .nav-right .btn{display:inline-flex;align-items:center;justify-content:center;background-color:var(--c1);color:#fff;border:0;border-radius:999px;min-height:44px;padding:11px 24px;font-size:14px;font-weight:700;letter-spacing:.02em;white-space:nowrap;text-decoration:none;box-shadow:none}',
    );
    rules.push(
      '.site-head[class*="nav-"] .nav-burger{display:none;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:42px;height:42px;padding:0;border:1px solid rgba(22,35,58,.14);border-radius:999px;background:#fff;color:var(--ink);cursor:pointer;flex:none}',
    );
    rules.push(
      '@media (max-width:1023px){.site-head[class*="nav-"] .nav{padding:10px 18px;gap:16px}.site-head[class*="nav-"] .nav-links{gap:16px;font-size:14px}.site-head[class*="nav-"] .brand{font-size:18px}}',
    );
    rules.push(
      '@media (max-width:640px){.site-head{top:12px;margin:12px 16px 10px}.site-head[class*="nav-"] .nav{padding:8px 10px 8px 16px;min-height:58px;border-radius:999px;gap:10px}.site-head[class*="nav-"] .brand{font-size:18px}.site-head[class*="nav-"] .nav-links{display:none}.site-head[class*="nav-"] .nav-right{gap:8px;margin-inline-start:auto}.site-head[class*="nav-"] .nav-right .btn{display:none}.site-head[class*="nav-"] .nav-burger{display:inline-flex;width:40px;height:40px;border-radius:999px;background:rgba(22,35,58,.04)}.site-head[class*="nav-"] .nav-drawer{position:absolute;top:calc(100% + 10px);inset-inline:0;flex-direction:column;gap:0;background:#fff;border:1px solid var(--line);border-radius:18px;padding:8px 18px 12px;box-shadow:0 20px 40px -24px rgba(22,35,58,.35);z-index:70}.site-head[class*="nav-"] .nav-drawer.is-open{display:flex;animation:nav-drop .22s ease}.site-head[class*="nav-"] .nav-drawer a{display:block;padding:14px 4px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:16px}.site-head[class*="nav-"] .nav-drawer a:last-child{border-bottom:0}}',
    );
  } else if (look.navStyle === 'sidebar') {
    rules.push(
      '.site-head{position:fixed;inset-block:0;inset-inline-start:0;width:188px;z-index:30;background:#fff;border-inline-end:1px solid var(--line);overflow-y:auto}',
    );
    rules.push(
      '.site-head .nav{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;height:100%;width:100%;max-width:none;margin:0;padding:24px 16px;gap:22px}',
    );
    rules.push('.site-head .nav-links{flex-direction:column;gap:12px;font-size:13px}');
    rules.push('.site-head .nav-right{flex-direction:column;align-items:flex-start;gap:12px;width:100%}');
    rules.push('.site-head .nav-right .btn{width:100%;padding-inline:12px}');
    rules.push('body{padding-inline-start:188px}');
    rules.push(
      '@media (max-width:760px){.site-head{position:sticky;inset-block:auto;inset-inline-start:auto;top:0;width:auto;height:auto;border-inline-end:0;border-bottom:1px solid var(--line);background:rgba(255,255,255,.92);overflow:visible}.site-head .nav{flex-direction:row;align-items:center;justify-content:space-between;height:auto;gap:20px;padding:16px 0;width:min(1440px,calc(100% - 40px));margin:0 auto}.site-head .nav-right{flex-direction:row;align-items:center;width:auto}.site-head .nav-right .btn{width:auto}.site-head.nav-sidebar .brand{width:auto;padding-bottom:0;border-bottom:0}body{padding-inline-start:0}}',
    );
  } else {
    rules.push('.site-head{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}');
  }

  if (look.pageBg) rules.push(`body{background-color:${look.pageBg}}`);
  if (look.buttonBg) {
    rules.push(
      `.btn,.mini-btn,.site-head .nav-right .btn,.site-head[class*="nav-"] .nav-right .btn,.site-head.nav-right .nav-right .btn,.site-head.nav-category .nav-right .btn,.site-head.nav-outline .nav-right .btn{background-color:${look.buttonBg}}`,
    );
  }
  if (look.buttonInk) {
    rules.push(
      `.btn,.mini-btn,.site-head .nav-right .btn,.site-head[class*="nav-"] .nav-right .btn,.site-head.nav-right .nav-right .btn,.site-head.nav-category .nav-right .btn,.site-head.nav-outline .nav-right .btn{color:${look.buttonInk}}`,
    );
  }

  return `\n/* Look */\n${rules.join('\n')}`;
}

function layoutStyles(): string {
  return `
.tile.ph{background:linear-gradient(45deg,transparent calc(50% - .5px),#d7dfe9 calc(50% - .5px),#d7dfe9 calc(50% + .5px),transparent calc(50% + .5px)),linear-gradient(-45deg,transparent calc(50% - .5px),#d7dfe9 calc(50% - .5px),#d7dfe9 calc(50% + .5px),transparent calc(50% + .5px)),linear-gradient(135deg,#f3f6fa,#e9eef5)}
.site-head.nav-centered .nav{position:relative;flex-wrap:wrap;justify-content:center;row-gap:10px;padding:24px 0}
.site-head.nav-centered .brand{width:100%;justify-content:center;order:1}
.site-head.nav-centered .nav-links{width:100%;justify-content:center;order:2}
.site-head.nav-centered .nav-right{position:absolute;inset-inline-end:0;top:16px;order:0}
.site-head.nav-right .nav-links{margin-inline-start:auto;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.site-head.nav-right .nav-right .btn{background:var(--ink)}
.site-head.nav-pill .brand{letter-spacing:.14em;text-transform:uppercase;font-size:15px}
.site-head.nav-dark{background:#101b2e;border-bottom:1px solid rgba(255,255,255,.14)}
.site-head.nav-dark .brand{color:#fff}
.site-head.nav-dark .nav-links{color:rgba(255,255,255,.66)}
.site-head.nav-dark .nav-links a:hover{color:#fff}
.site-head.nav-dark .nav-right .btn{background:#fff;color:#101b2e}
.site-head.nav-dark .cart-chip{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);color:#fff}
.site-head.nav-dark .nav-burger{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.site-head.nav-rule{border-top:4px solid var(--ink)}
.site-head.nav-rule .nav{padding-top:18px}
.site-head.nav-rule .brand{font-family:Georgia,'Iowan Old Style',serif;font-size:21px;letter-spacing:.02em}
.site-head.nav-rule .nav-links{flex:1;justify-content:center}
.site-head.nav-sidebar .brand{width:100%;padding-bottom:14px;border-bottom:1px solid var(--line)}
.site-head.nav-ticket .nav{padding:18px 0}
.site-head.nav-ticket .brand{border:1px solid var(--ink);border-radius:4px;padding:7px 12px;font-size:15px;letter-spacing:.04em}
.site-head.nav-ticket .nav-links{margin-inline-start:auto;font-size:11px;letter-spacing:.14em;text-transform:uppercase}
.site-head.nav-ticket .nav-right{gap:12px}
.site-head.nav-ticket .nav-right .btn{background:transparent;color:var(--c1);border:1px solid var(--c1);border-radius:4px;padding:10px 16px}
.site-head.nav-minimal{background:transparent;border-bottom:1px solid var(--line);backdrop-filter:none}
.site-head.nav-minimal .brand{text-transform:uppercase;letter-spacing:.2em;font-size:13px}
.site-head.nav-minimal .nav-links{flex:1;justify-content:flex-end;font-size:12px;letter-spacing:.06em}
.site-head.nav-minimal .nav-right .btn{background:transparent;color:var(--ink);border:0;border-bottom:1px solid currentColor;border-radius:0;padding:4px 0;font-size:13px}
.site-head.nav-category .nav{flex-wrap:wrap;row-gap:12px;padding:18px 0 0}
.site-head.nav-category .nav-links{order:3;flex-basis:100%;border-top:1px solid var(--line);padding-top:12px;justify-content:flex-start;gap:20px}
.site-head.nav-category .nav-right{order:2;margin-inline-start:auto}
.site-head.nav-category .nav-right .btn{background:var(--ink)}
.site-head.nav-outline .nav-links{flex:1;justify-content:center}
.site-head.nav-outline .nav-right .btn{background:#fff;color:var(--c1);border:1px solid var(--c1);padding:11px 20px}
.cart-chip{display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border:1px solid var(--line);border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.02em;color:var(--ink);background:#fff}
.cart-count{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:var(--c1);color:#fff;font-size:11px}
.cart-count.is-bump{animation:cart-bump .35s ease}
@keyframes cart-bump{0%{transform:scale(.7)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
.hero-eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--c2);margin-bottom:16px}
.eyebrow{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--c2);margin-bottom:10px}
.hero-media-first .hero-grid-media-first{grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr)}
.hero-media-first .hero-grid-media-first .hero-media{order:-1}
.hero-centered{text-align:center}
.hero-centered .hero-eyebrow{margin-inline:auto}
.hero-centered .hero-centered-copy .lead{margin:18px auto 26px}
.hero-strip{width:100%;max-width:none;aspect-ratio:21/9;min-height:0;margin-top:36px}
.hero-strip img{min-height:0;height:100%}
.hero-rail .hero-grid{grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);gap:46px}
.hero-rail .hero-media{max-width:none;width:100%;margin-inline:0;aspect-ratio:4/5;min-height:0}
.hero-rail .hero-media img{min-height:0;height:100%}
.boutique-rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:24px}
.boutique-rail .tile{aspect-ratio:16/10}
.hero-overlay{position:relative;color:#fff;text-align:start;padding:104px 0 92px;--hero-scrim:linear-gradient(180deg,rgba(11,22,40,.34),rgba(11,22,40,.8));background-image:var(--hero-scrim),var(--hero-src,linear-gradient(160deg,var(--c1),#0b1c33));background-size:cover;background-position:center}
.hero-overlay h1{font-size:clamp(38px,5.4vw,64px);max-width:20ch}
.hero-overlay .lead{color:rgba(255,255,255,.86);margin-inline:0}
.hero-overlay .hero-eyebrow{color:rgba(255,255,255,.72)}
.hero-overlay .btn{background:#fff;color:var(--c1)}
.hero-poster{background:linear-gradient(150deg,#fff,rgba(22,35,58,.05));padding-bottom:64px}
.poster-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:18px;margin-bottom:26px}
.poster-head h1{font-size:clamp(42px,6.2vw,76px);max-width:16ch;margin:0}
.poster-badge{justify-self:end;border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);background:#fff;white-space:nowrap}
.poster-body{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:32px;align-items:center}
.poster-copy .lead{margin-top:0}
.poster-media{position:relative;border-radius:22px;overflow:hidden;min-height:300px;background:var(--hero-src,linear-gradient(135deg,var(--c1),var(--c2)));background-size:cover;background-position:center}
.poster-media img{width:100%;height:100%;min-height:300px;object-fit:cover}
.hero-showcase{text-align:start;padding:12px 0 0}
.hero-showcase .lead{margin-inline:0}
.showcase-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:0 24px}
.showcase-grid .tile{height:auto;aspect-ratio:16/9;border-radius:18px}
.showcase-grid .tile:first-child{grid-row:auto}
.showcase-copy{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:36px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:22px;padding:30px 34px;margin-top:-46px;position:relative;z-index:2;box-shadow:0 26px 54px -38px rgba(22,35,58,.42)}
.showcase-copy .lead{margin:0 0 16px;max-width:none}
.hero-cover{position:relative;display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);min-height:520px;padding:0;overflow:hidden;background:#fff}
.cover-media{position:relative;background:var(--hero-src,linear-gradient(150deg,var(--c1),var(--c2)));background-size:cover;background-position:center;min-height:340px}
.cover-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover-wrap{grid-column:2;display:flex;align-items:center;width:100%;max-width:none;margin:0;padding:56px 48px}
.cover-copy{max-width:470px;background:rgba(255,255,255,.94);border:1px solid var(--line);border-radius:22px;padding:34px;box-shadow:0 30px 60px -40px rgba(22,35,58,.4)}
.cover-copy h1{font-size:clamp(34px,4.2vw,54px)}
.cover-copy .lead{margin-top:16px}
.hero-ticket-grid,.hero-panel-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)}
.hero-panel,.hero-ticket{background:#fff;border:1px solid var(--line);border-radius:20px;padding:26px;display:grid;gap:14px;align-content:start;box-shadow:0 24px 48px -36px rgba(22,35,58,.42)}
.panel-label{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.panel-rows{display:grid;gap:10px;border-top:1px solid var(--line);padding-top:12px}
.panel-row{display:flex;justify-content:space-between;gap:12px;font-size:14px;color:var(--muted)}
.panel-row b{color:var(--ink);font-weight:700}
.panel-chips{display:flex;flex-wrap:wrap;gap:8px}
.hero-panel .btn,.hero-ticket .btn{width:100%;margin-top:4px}
.hero-ticket .ticket-title{font-size:26px;letter-spacing:-.02em;line-height:1.2}
.hero-ticket p{color:var(--muted);font-size:14px;line-height:1.6}
.ticket-price{font-size:22px;font-weight:800;color:var(--c2)}
.hero-ticket-sale .ticket-title{color:var(--c1);font-size:40px}
.hero-checks{background:#fff;border:1px solid var(--line);border-radius:22px;padding:24px;display:grid;gap:16px;align-content:start;box-shadow:0 24px 48px -36px rgba(22,35,58,.35)}
.hc-row{display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:center;font-size:14px}
.hc-dot{width:24px;height:24px;border-radius:999px;background:var(--c2);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}
.chip{display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--muted);font:inherit;font-size:12px;font-weight:700;cursor:pointer;text-decoration:none}
.chip.is-on{background:var(--ink);border-color:var(--ink);color:#fff}
.price{font-weight:800;color:var(--ink);font-size:15px;white-space:nowrap}
.menu-list{display:grid;margin-top:24px}
.menu-row{display:flex;align-items:center;gap:18px;padding:18px 0;border-bottom:1px dashed var(--line)}
.menu-row-copy{flex:1;min-width:0}
.menu-row h3{margin:0 0 4px;font-size:20px}
.menu-row p{margin:0;color:var(--muted);font-size:14px;line-height:1.55}
.menu-thumb{flex:none;width:64px;height:64px;border-radius:50%;object-fit:cover;box-shadow:0 8px 18px -10px rgba(22,35,58,.4)}
.menu-row .price{margin-inline-start:auto}
.menu-compact .menu-row{padding:12px 0;gap:14px}
.menu-compact .menu-thumb{width:48px;height:48px;border-radius:12px}
.menu-compact .menu-row h3{font-size:17px}
.menu-compact .menu-row p{display:none}
.menu-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 44px;margin-top:24px}
.menu-col-row{padding:12px 0;border-bottom:1px dashed var(--line)}
.menu-col-head{display:flex;align-items:baseline;gap:10px;font-weight:700;font-size:17px}
.menu-col-head i{flex:1;border-bottom:1px dotted var(--line);transform:translateY(-4px)}
.menu-col-row p{color:var(--muted);font-size:14px;margin-top:6px}
.menu-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:24px}
.menu-card{border:1px solid var(--line);border-radius:18px;overflow:visible;background:#fff}
.menu-card-media{position:relative;aspect-ratio:16/10;border-radius:18px 18px 0 0;background:linear-gradient(135deg,var(--c1),var(--c2))}
.menu-card-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.menu-card-copy{padding:18px 20px 20px}
.menu-card-copy h3{font-size:19px;margin-bottom:6px}
.menu-card-copy p{color:var(--muted);font-size:14px;line-height:1.6}
.menu-card-foot{margin-top:12px}
.menu-priced .menu-card-media .price{position:absolute;inset-inline-end:12px;bottom:12px;background:#fff;padding:5px 10px;border-radius:999px;font-size:13px}
.menu-prices{display:grid;margin-top:24px}
.menu-price-row{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:16px 0;border-bottom:1px dashed var(--line)}
.menu-price-name{font-weight:700;font-size:18px}
.menu-price-row p{color:var(--muted);font-size:14px;margin-top:4px}
.menu-tasting{display:grid;margin-top:24px;border-top:1px solid var(--line)}
.taste-row{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:22px;align-items:center;padding:22px 0;border-bottom:1px solid var(--line)}
.taste-num{font-size:12px;font-weight:800;letter-spacing:.16em;color:var(--c2)}
.taste-row h3{font-size:22px;margin-bottom:4px}
.taste-row p{color:var(--muted);font-size:14px}
.menu-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;margin-top:24px;background:#101b2e;border-radius:20px;overflow:hidden}
.board-col{padding:28px 24px;background:#101b2e;color:#fff;display:grid;gap:8px;align-content:start}
.board-tag{font-size:11px;font-weight:800;letter-spacing:.18em;color:rgba(255,255,255,.5)}
.board-col h3{color:#fff;font-size:20px}
.board-col p{color:rgba(255,255,255,.62);font-size:14px;line-height:1.6}
.board-col .price{color:#fff;border-top:1px solid rgba(255,255,255,.16);padding-top:10px;margin-top:4px}
.menu-featured{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:24px;margin-top:24px;align-items:stretch}
.menu-feature-main{position:relative;border-radius:20px;overflow:hidden;min-height:330px;background:linear-gradient(135deg,var(--c1),var(--c2))}
.menu-feature-main img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.menu-feature-copy{position:absolute;inset-inline:0;bottom:0;padding:26px;background:linear-gradient(0deg,rgba(11,22,40,.85),transparent);color:#fff}
.menu-feature-copy h3{color:#fff;font-size:26px}
.menu-feature-copy p{color:rgba(255,255,255,.75);font-size:14px}
.menu-feature-copy .price{color:#fff;display:inline-block;margin-top:10px}
.menu-feature-list{display:grid;gap:14px;align-content:start}
.menu-feature-row{display:flex;justify-content:space-between;gap:16px;padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:#fff}
.menu-feature-row h3{font-size:18px;margin-bottom:4px}
.menu-feature-row p{color:var(--muted);font-size:13px}
.menu-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:24px}
.duo-card{border:1px solid var(--line);border-radius:16px;padding:22px;background:#fff}
.duo-card h3{font-size:19px;margin-bottom:6px}
.duo-card p{color:var(--muted);font-size:14px;margin-bottom:12px}
.prod-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:28px}
.prod-card{border:1px solid var(--line);border-radius:18px;overflow:visible;background:#fff;display:flex;flex-direction:column}
.prod-media{position:relative;aspect-ratio:16/10;border-radius:18px 18px 0 0;background:linear-gradient(135deg,var(--c1),var(--c2))}
.prod-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.badge{position:absolute;inset-inline-start:12px;top:12px;background:#fff;color:var(--ink);font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:5px 9px;border-radius:999px}
.prod-copy{padding:16px 18px 18px;display:flex;flex-direction:column;gap:6px;flex:1}
.prod-copy h3{font-size:17px;margin:0}
.prod-copy p{color:var(--muted);font-size:13px;line-height:1.55;margin:0}
.prod-foot{margin-top:auto;padding-top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.mini-btn{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:12px;font-weight:800;color:var(--c1);cursor:pointer;transition:background-color .2s ease,color .2s ease}
.mini-btn:hover{background:var(--c1);color:#fff;border-color:var(--c1)}
.mini-btn.is-added{background:var(--c2);border-color:var(--c2);color:#fff}
.prod-v-strip{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.prod-v-strip .prod-copy p{display:none}
.prod-v-duo{grid-template-columns:repeat(2,minmax(0,1fr))}
.prod-v-rail{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.prod-v-rail .prod-copy p{display:none}
.prod-v-masonry{grid-template-columns:repeat(2,minmax(0,1fr))}
.prod-v-drop .prod-card{position:relative}
.prod-v-list{grid-template-columns:1fr;gap:12px}
.prod-v-list .prod-card{flex-direction:row;align-items:stretch}
.prod-v-list .prod-media{width:132px;flex:none;aspect-ratio:1/1;border-radius:17px 0 0 17px}
.prod-v-list .prod-copy{padding:16px 18px}
.prod-featured{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:22px;margin-top:24px}
.prod-feature-main{height:100%}
.prod-feature-main .prod-media{aspect-ratio:4/3}
.prod-feature-side{display:grid;gap:14px;align-content:start}
.prod-feature-row{flex-direction:row;align-items:stretch}
.prod-feature-row .prod-media{width:104px;flex:none;aspect-ratio:1/1;border-radius:15px 0 0 15px}
.prod-feature-row .prod-copy{padding:12px 14px}
.prod-feature-row .prod-copy p,.prod-feature-row .badge{display:none}
.prod-table-wrap{margin-top:24px;overflow-x:auto}
.prod-table{width:100%;border-collapse:collapse;min-width:520px}
.prod-table th{text-align:start;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--ink)}
.prod-table td{padding:16px 12px;border-bottom:1px solid var(--line);vertical-align:middle}
.table-name{display:block;font-weight:700;font-size:16px}
.table-sub{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.prod-table tr.is-hidden{display:none}
.prod-table td:last-child{text-align:end}
.gallery.gallery-v-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery.gallery-v-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.gallery.gallery-v-4{grid-template-columns:repeat(4,minmax(0,1fr))}
.gallery.gallery-v-wide{grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery.gallery-v-wide .tile:first-child{grid-column:span 2;aspect-ratio:21/9}
.gallery.gallery-v-mosaic{grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery.gallery-v-mosaic .tile:first-child{grid-column:span 2;aspect-ratio:21/9}
.gallery.gallery-v-mosaic .tile:nth-child(4){grid-column:auto}
.gallery.gallery-v-staggered{grid-template-columns:repeat(2,minmax(0,1fr))}
.gallery.gallery-v-staggered .tile:nth-child(even){margin-top:24px}
.gallery.gallery-v-band{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:1100px){
  .gallery.gallery-v-3,.gallery.gallery-v-4,.gallery.gallery-v-band{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:900px){
  .menu-cards{grid-template-columns:repeat(2,minmax(0,1fr))}
}
.hours-sec .hours-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:22px}
.hours-cell{border:1px solid var(--line);border-radius:16px;padding:18px 20px;background:#fff;display:grid;gap:6px}
.hours-cell span{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.hours-cell strong{font-size:18px}
.hours-list,.hours-card .hours-row{display:grid}
.hours-card{border:1px solid var(--line);border-radius:20px;padding:26px;background:#fff;box-shadow:0 24px 48px -38px rgba(22,35,58,.3)}
.hours-row{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px dashed var(--line);font-size:15px}
.hours-row:last-child{border-bottom:0}
.hours-row .price{font-size:15px}
.hours-sec .hours-card h2{margin-bottom:10px}
.hours-board{background:#101b2e;color:#fff;border-radius:22px;padding:28px;margin-top:0}
.hours-board h2{color:#fff}
.hours-board .hours-row{color:rgba(255,255,255,.7);border-bottom-color:rgba(255,255,255,.14)}
.hours-board .price{color:#fff}
.hours-inline{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;border-block:1px solid var(--line);padding:18px 0}
.hours-inline-title{font-size:15px;margin:0;letter-spacing:.06em;text-transform:uppercase}
.hours-inline .hours-row{border:0;padding:0;gap:10px;font-size:13px;color:var(--muted)}
.hours-inline .price{font-size:13px}
.booking-bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto;gap:10px;margin-top:18px}
.booking-bar input{padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;background:#fff;color:var(--ink);min-width:0}
.booking-split{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:36px;align-items:start}
.booking-split .booking-copy .lead{margin-top:6px}
.booking-form{max-width:none;margin-top:0}
.booking-card{border:1px solid var(--line);border-radius:22px;padding:28px;background:#fff;box-shadow:0 26px 52px -38px rgba(22,35,58,.35)}
.booking-card .form{max-width:none}
.is-hidden{display:none!important}
@media (max-width:640px){
  .hero-rail .hero-grid,.hero-media-first .hero-grid-media-first,.poster-body,.menu-featured,.prod-featured,.booking-split,.hero-ticket-grid,.hero-panel-grid{grid-template-columns:1fr;gap:26px}
  .hero-media-first .hero-grid-media-first .hero-media{order:0}
  .hero-cover{grid-template-columns:1fr;min-height:0}
  .cover-wrap{grid-column:auto;padding:0 24px;margin-top:-40px;position:relative;z-index:2}
  .cover-copy{padding:24px}
  .poster-head{grid-template-columns:1fr}
  .poster-badge{justify-self:start}
  .menu-cols,.menu-cards,.menu-board,.menu-duo{grid-template-columns:1fr}
  .menu-cards{gap:14px}
  .prod-grid,.prod-v-strip,.prod-v-duo,.prod-v-rail,.prod-v-masonry,.prod-v-drop{grid-template-columns:repeat(2,minmax(0,1fr))}
  .prod-v-list .prod-media{width:96px}
  .prod-feature-row .prod-media{width:88px}
  .gallery.gallery-v-3,.gallery.gallery-v-4,.gallery.gallery-v-band{grid-template-columns:repeat(2,minmax(0,1fr))}
  .gallery.gallery-v-mosaic .tile:first-child{aspect-ratio:16/9}
  .gallery.gallery-v-staggered .tile:nth-child(even){margin-top:0}
  .hours-sec .hours-strip{grid-template-columns:1fr}
  .booking-bar{grid-template-columns:1fr}
  .hero-showcase{padding:8px 0 0}
  .showcase-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:0 18px}
  .showcase-copy{grid-template-columns:1fr;gap:18px;padding:22px 20px;margin-top:-24px}
  .site-head.nav-centered .nav-right{position:static;width:100%;justify-content:center;order:3}
  .cart-chip{padding:6px 10px;font-size:11px}
}
`;
}

function siteStyles(site: SiteContent, templateId: TemplateId): string {
  const font =
    site.font === 'serif'
      ? "'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
      : "'Manrope', 'Noto Sans Arabic', 'Segoe UI', sans-serif";

  const base = `
:root{--c1:${site.primaryColor};--c2:${site.accentColor};--bg:#FFFFFF;--ink:#16233a;--muted:#5c6b83;--line:rgba(22,35,58,.12);--font:${font}}
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:var(--font);background:var(--bg);color:var(--ink);line-height:1.8;letter-spacing:.01em}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
[data-img]{object-fit:cover}
.pl-free-img{position:absolute;max-width:none;object-fit:cover;border-radius:18px;box-shadow:0 26px 70px -38px rgba(22,35,58,.55);z-index:3}
.pl-free-el{position:absolute;max-width:none;margin:0;z-index:4;box-sizing:border-box;overflow-wrap:break-word}
h2.pl-free-el{font-size:40px;line-height:1.14;letter-spacing:-.015em;color:var(--ink)}
p.pl-free-el{font-size:18px;line-height:1.6;letter-spacing:.01em;color:var(--muted)}
.pl-free-btn{display:inline-flex;align-items:center;justify-content:center;text-align:center;padding:10px 22px;border:0;border-radius:999px;background:var(--c1);color:#fff;font-family:inherit;font-weight:700;font-size:15px;line-height:1.2;letter-spacing:.02em;cursor:pointer;box-shadow:0 14px 30px -18px rgba(22,35,58,.5)}
.wrap{width:min(1440px,calc(100% - 48px));margin:0 auto}
.narrow{max-width:760px}
h1,h2,h3{letter-spacing:-.015em;line-height:1.14;margin:0}
h1{font-size:clamp(40px,5vw,64px);margin:0 0 22px}
h2{font-size:clamp(30px,3.6vw,44px);margin:0 0 24px}
h3{font-size:22px;margin:0 0 12px}
p{margin:0}
[dir='rtl'] body{line-height:1.95;letter-spacing:0}
[dir='rtl'] h1,[dir='rtl'] h2,[dir='rtl'] h3{letter-spacing:0;line-height:1.36}
[lang='fr'] h1,[lang='fr'] h2{letter-spacing:-.01em;line-height:1.18}
[lang='fr'] body{line-height:1.82}
.nav{display:flex;align-items:center;justify-content:space-between;gap:26px;padding:22px 0}
.brand{display:flex;align-items:center;gap:12px;font-weight:800;font-size:20px;letter-spacing:-.02em}
.brand img{height:36px;width:auto}
.nav-links{display:flex;gap:28px;font-size:15px;font-weight:600;letter-spacing:.01em;color:var(--muted)}
.nav-burger{display:none}
.nav-drawer{display:none}
.nav-right{display:flex;align-items:center;gap:20px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:15px 30px;border-radius:999px;background:var(--c1);color:#fff;font-weight:700;font-size:15px;letter-spacing:.02em;border:0;cursor:pointer;font-family:inherit;white-space:nowrap}
.btn.alt{background:transparent;color:var(--c1);border:1px solid var(--c1)}
.hero{padding:56px 0 84px}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:56px;align-items:center}
.lead{color:var(--muted);font-size:20px;line-height:1.8;letter-spacing:.01em;max-width:52ch;margin:22px 0 32px}
.hero-media{border-radius:22px;overflow:hidden;background:linear-gradient(135deg,var(--c1),var(--c1) 55%,var(--c2));min-height:320px;display:grid;place-items:center;position:relative}
.hero-media img{width:100%;height:100%;object-fit:cover;min-height:320px}
.hero-media:empty,.poster-media:empty,.cover-media:empty{background:linear-gradient(45deg,transparent calc(50% - .5px),#d7dfe9 calc(50% - .5px),#d7dfe9 calc(50% + .5px),transparent calc(50% + .5px)),linear-gradient(-45deg,transparent calc(50% - .5px),#d7dfe9 calc(50% - .5px),#d7dfe9 calc(50% + .5px),transparent calc(50% + .5px)),linear-gradient(135deg,#f3f6fa,#e9eef5)}
.sec{padding:84px 0;border-top:1px solid var(--line)}
.sec h2{max-width:26ch}
.about p{color:var(--muted);font-size:19px;max-width:68ch;line-height:1.9;margin-top:4px}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;margin-top:30px}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:30px}
.card h3{margin-bottom:12px}
.card p{color:var(--muted);font-size:16px;line-height:1.85}
.gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-top:28px}
.tile{position:relative;aspect-ratio:16/10;border-radius:16px;background:#eef0f3;display:grid;place-items:center;overflow:hidden}
.tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.quote{text-align:center}
blockquote{font-size:clamp(24px,2.7vw,32px);line-height:1.55;margin:0 0 16px;letter-spacing:-.01em}
.quote .who{color:var(--muted)}
.form{display:grid;gap:14px;margin-top:22px;max-width:560px}
.form input,.form textarea{padding:14px 16px;border:1px solid var(--line);border-radius:12px;font:inherit;font-size:16px;background:#fff;color:var(--ink)}
.foot{padding:40px 0 48px;border-top:1px solid var(--line);display:flex;justify-content:space-between;gap:18px;color:var(--muted);font-size:14px;flex-wrap:wrap}
@media (max-width:900px){
  .nav-right .btn{display:none}
}
@media (max-width:640px){
  .wrap{width:calc(100% - 36px)}
  .hero{padding:40px 0 60px}
  .hero-grid{grid-template-columns:1fr;gap:30px}
  .lead{font-size:18px;margin:18px 0 26px}
  .cards{grid-template-columns:1fr}
  .gallery{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sec{padding:64px 0}
  .nav-links{display:none}
  .nav-burger{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:42px;height:42px;padding:0;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink);cursor:pointer;flex:none}
  .nav-burger span{display:block;width:17px;height:2px;border-radius:2px;background:currentColor}
  .nav-drawer{position:absolute;top:100%;inset-inline:0;flex-direction:column;gap:0;background:#fff;border-bottom:1px solid var(--line);box-shadow:0 18px 30px rgba(22,35,58,.12);padding:6px 24px 14px;z-index:29}
  .nav-drawer.is-open{display:flex;animation:nav-drop .22s ease}
  .nav-drawer a{display:block;padding:14px 4px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:16px}
  .nav-drawer a:last-child{border-bottom:0}
  @keyframes nav-drop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
}`;

  const templateCss =
    templateId === 'atelier'
      ? `
.hero{text-align:center;padding-top:64px}
.hero-grid{grid-template-columns:1fr;gap:34px}
.lead{margin-inline:auto}
.hero-media{border-radius:6px;max-width:680px;margin-inline:auto;min-height:260px}
.hero-media img{min-height:260px}
.card{border-radius:8px}
.tile{border-radius:6px}
.btn{border-radius:2px}
`
      : templateId === 'verde'
        ? `
.hero-grid{grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:40px}
.hero-media{border-radius:32px;min-height:360px}
.card{border-radius:22px;background:rgba(255,255,255,.8)}
.tile{border-radius:22px}
.btn{padding:16px 32px}
.sec{padding:72px 0}
`
        : '';

  return `${base}${templateCss}${layoutStyles()}${lookStyles(site)}${PRESERVE_TEXT_SPACE_CSS}`;
}

const PRESERVE_TEXT_SPACE_CSS = `
h1,h2,h3,h4,h5,h6,p,blockquote,figcaption,li,dd,dt,[data-pl-text],.pl-free-el,[data-free-node]{white-space:pre-wrap}
.site-head[class*="nav-"] .nav-links a[data-pl-text],.site-head[class*="nav-"] .nav-right .btn[data-pl-text]{white-space:pre-wrap}
`;

interface RenderedSite {
  html: string;
  css: string;
  js: string;
  jsx?: string;
}

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

const JSX_ATTR_ALIASES: Record<string, string> = {
  class: 'className',
  for: 'htmlFor',
  tabindex: 'tabIndex',
  contenteditable: 'contentEditable',
  spellcheck: 'spellCheck',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  colspan: 'colSpan',
  rowspan: 'rowSpan',
  srcset: 'srcSet',
  crossorigin: 'crossOrigin',
  referrerpolicy: 'referrerPolicy',
  allowfullscreen: 'allowFullScreen',
  playsinline: 'playsInline',
  frameborder: 'frameBorder',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  autoplay: 'autoPlay',
  novalidate: 'noValidate',
  datetime: 'dateTime',
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  'http-equiv': 'httpEquiv',
  'accept-charset': 'acceptCharset',
};

const JSX_BOOLEAN_ATTRS = new Set([
  'disabled',
  'checked',
  'required',
  'hidden',
  'autoplay',
  'controls',
  'loop',
  'muted',
  'playsinline',
  'allowfullscreen',
  'novalidate',
  'readonly',
  'multiple',
  'open',
]);

function splitCssDeclarations(style: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let i = 0; i < style.length; i += 1) {
    const char = style[i];
    if (quote) {
      if (char === quote && style[i - 1] !== '\\') quote = '';
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth += 1;
    else if (char === ')') depth = Math.max(0, depth - 1);
    else if (char === ';' && depth === 0) {
      parts.push(style.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(style.slice(start));
  return parts;
}

function styleAttrToJsx(style: string): string {
  const entries = splitCssDeclarations(style)
    .map((decl) => {
      const index = decl.indexOf(':');
      if (index < 0) return null;
      const prop = decl.slice(0, index).trim();
      const value = decl.slice(index + 1).trim();
      if (!prop || !value) return null;
      const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      return `${JSON.stringify(key)}: ${JSON.stringify(value)}`;
    })
    .filter((entry): entry is string => entry !== null);
  return entries.length ? `{{ ${entries.join(', ')} }}` : '';
}

function htmlNodeToJsx(node: ChildNode, indent: string): string {
  if (node.nodeType === 3) {
    const text = node.textContent ?? '';
    if (!text) return '';
    if (!text.trim()) {
      if (text.includes('\n')) return '';
      return `${indent}{' '}`;
    }
    return `${indent}{${JSON.stringify(text)}}`;
  }
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  if (tag === 'script' || tag === 'style' || tag === 'noscript') return '';
  const attrs: string[] = [];
  Array.from(el.attributes).forEach((attr) => {
    const rawName = attr.name.toLowerCase();
    const value = attr.value;
    if (rawName === 'style') {
      const style = styleAttrToJsx(value);
      if (style) attrs.push(`style=${style}`);
      return;
    }
    if (rawName.startsWith('on')) {
      const eventName = `on${rawName.slice(2).charAt(0).toUpperCase()}${rawName.slice(3)}`;
      const body = value.replace(/\bthis\b/g, 'event.currentTarget');
      attrs.push(`${eventName}={(event) => { ${body} }}`);
      return;
    }
    const name =
      rawName.startsWith('data-') || rawName.startsWith('aria-')
        ? rawName
        : JSX_ATTR_ALIASES[rawName] ??
          (rawName.includes('-') ? rawName.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()) : rawName);
    if (value === '' && JSX_BOOLEAN_ATTRS.has(rawName)) {
      attrs.push(`${name}={true}`);
      return;
    }
    attrs.push(`${name}={${JSON.stringify(value)}}`);
  });
  const attrText = attrs.length ? ` ${attrs.join(' ')}` : '';
  if (VOID_TAGS.has(tag)) return `${indent}<${tag}${attrText} />`;
  const children = Array.from(el.childNodes)
    .map((child) => htmlNodeToJsx(child, `${indent}  `))
    .filter(Boolean);
  if (!children.length) return `${indent}<${tag}${attrText}></${tag}>`;
  return `${indent}<${tag}${attrText}>\n${children.join('\n')}\n${indent}</${tag}>`;
}

/** Turns the generated page markup into a readable React (JSX) component. */
export function htmlToJsxComponent(markup: string): string {
  try {
    if (typeof DOMParser === 'undefined') throw new Error('no dom parser');
    const isDocument = /<body[\s>]/i.test(markup);
    const doc = new DOMParser().parseFromString(
      isDocument ? markup : `<div id="planora-jsx-root">${markup}</div>`,
      'text/html',
    );
    const root = isDocument ? doc.body : doc.getElementById('planora-jsx-root');
    if (!root) throw new Error('no root');
    const body = Array.from(root.childNodes)
      .map((child) => htmlNodeToJsx(child, '      '))
      .filter(Boolean)
      .join('\n');
    return `import React from 'react';

// Planora · generated React (JSX) component for this page.
export default function App() {
  return (
    <>
${body}
    </>
  );
}
`;
  } catch {
    return `import React from 'react';

// Planora · generated React (JSX) component for this page.
export default function App() {
  return <div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(markup)} }} />;
}
`;
  }
}

/** Removes every element tagged with data-pl-del (and its children) from generated markup. */
function stripDeletedMarkup(markup: string): string {
  if (!markup.includes('data-pl-del')) return markup;
  let out = '';
  let i = 0;
  let removeCount = 0;
  let removeTag = '';
  while (i < markup.length) {
    const lt = markup.indexOf('<', i);
    if (lt < 0) {
      if (!removeCount) out += markup.slice(i);
      break;
    }
    if (lt > i && !removeCount) out += markup.slice(i, lt);
    let j = lt + 1;
    let quote = '';
    while (j < markup.length) {
      const ch = markup[j];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j += 1;
    }
    const raw = markup.slice(lt, j + 1);
    i = j + 1;
    const closeMatch = /^<\s*\/\s*([a-zA-Z0-9-]+)/.exec(raw);
    if (closeMatch) {
      const tag = closeMatch[1].toLowerCase();
      if (removeCount) {
        if (tag === removeTag) removeCount -= 1;
      } else {
        out += raw;
      }
      continue;
    }
    const openMatch = /^<\s*([a-zA-Z0-9-]+)/.exec(raw);
    if (!openMatch) {
      if (!removeCount) out += raw;
      continue;
    }
    const tag = openMatch[1].toLowerCase();
    const selfClosing = /\/\s*>$/.test(raw) || VOID_TAGS.has(tag);
    const marked = /\sdata-pl-del\s*=\s*["']?1["']?/i.test(raw);
    if (removeCount) {
      if (!selfClosing && tag === removeTag) removeCount += 1;
      continue;
    }
    if (marked) {
      if (!selfClosing) {
        removeTag = tag;
        removeCount = 1;
      }
      continue;
    }
    out += raw;
  }
  return out;
}

export function renderSite(project: Project, mode: 'preview' | 'file'): RenderedSite {
  const { site, dna, wireframe } = project;
  const selectedId: LayoutId = project.layoutId ?? inferLayoutId(project);
  const layout =
    layoutById(selectedId) ??
    matchingLayout(project) ??
    GENERAL_LAYOUTS.find((item) => item.id === 'standard') ??
    GENERAL_LAYOUTS[0];
  const layoutId: LayoutId = layout.id;
  const customSections = project.customSections ?? [];
  const lang = site.lang;
  const texts = site.texts[lang];
  const textsEn = site.texts.en;
  const textsAr = site.texts.ar;
  const textsFr = site.texts.fr;
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const deleted = new Set(site.deleted ?? []);
  const delMark = (token: string): string => (deleted.has(token) ? ' data-pl-del="1"' : '');
  const moveOf = (key: string) => site.moves?.[`${key}.${lang}`];
  const moveCss = (key: string): string[] => {
    const move = moveOf(key);
    if (!move) return [];
    return [`position:relative`, `left:${move.dx}px`, `top:${move.dy}px`];
  };
  const moveData = (key: string): string => {
    const move = moveOf(key);
    if (!move) return '';
    const values = ` data-move="${key}" data-move-x="${move.dx}" data-move-y="${move.dy}"`;
    return mode === 'preview' ? values : ` data-move="${key}"`;
  };
  const edit = (key: string): string => {
    const style = site.textStyles?.[`${key}.${lang}`];
    const marker = ` data-pl-text="${esc(key)}"`;
    if (mode !== 'preview') return `${marker}${delMark(`text:${key}`)}${moveData(key)}${textStyleCss(style, moveCss(key))}`;
    const dataStyle = style ? ` data-edit-style='${esc(JSON.stringify(style))}'` : '';
    return ` data-edit="${key}"${marker}${delMark(`text:${key}`)}${dataStyle}${moveData(key)}${textStyleCss(style, moveCss(key))}`;
  };
  const text = (key: string, value: BiText): string => site.textOverrides?.[`${key}.${lang}`] ?? bi(lang, value);
  const sizeCss = (target: string): string[] => {
    const size = site.imageSizes?.[target];
    const position = site.imagePositions?.[target];
    const css: string[] = ['object-fit:cover'];
    if (size?.w) css.push(`width:${size.w}px`, 'max-width:none');
    if (size?.h) css.push(`height:${size.h}px`, 'min-height:0');
    if (position) css.push('position:relative', `left:${position.dx}px`, `top:${position.dy}px`, 'z-index:2');
    return css;
  };
  const img = (target: string): string => {
    const css = sizeCss(target);
    const position = site.imagePositions?.[target];
    const posAttrs =
      mode === 'preview' && position ? ` data-img-x="${position.dx}" data-img-y="${position.dy}"` : '';
    return ` data-img="${target}"${delMark(`img:${target}`)}${posAttrs}${css.length ? ` style="${css.join(';')}"` : ''}`;
  };
  const btn = (key: string): string => {
    const style = site.textStyles?.[`${key}.${lang}`];
    const css = btnColorsCss(style, moveCss(key));
    if (mode !== 'preview') return `${delMark(`btn:${key}`)}${moveData(key)}${css}`;
    const preset = style ? ` data-btn-style-style='${esc(JSON.stringify(style))}'` : '';
    return ` data-btn-style="${key}"${delMark(`btn:${key}`)}${preset}${moveData(key)}${css}`;
  };
  const htmlMeta = `lang="${lang}" dir="${dir}" data-title-en="${esc(textsEn.title)}" data-title-ar="${esc(textsAr.title)}" data-title-fr="${esc(textsFr.title)}"`;

  const asset = (kind: 'logo' | 'hero', dataUrl: string): string =>
    mode === 'preview' ? dataUrl : imageFileName(kind, dataUrl);

  const gallery = Array.from({ length: 4 }, (_, index) => {
    const dataUrl = site.galleryDataUrls[index];
    if (!dataUrl) return null;
    return mode === 'preview' ? dataUrl : galleryFileName(index, dataUrl);
  });

  const logo = site.logoDataUrl && !deleted.has('img:logo')
    ? `<img src="${asset('logo', site.logoDataUrl)}" alt="${esc(texts.title)}"${img('logo')} />`
    : `<span${edit('title')}>${bi(lang, {
        en: textsEn.title || dna.projectName,
        ar: textsAr.title || dna.projectName,
        fr: textsFr.title || dna.projectName,
      })}</span>`;

  const heroMedia = site.heroDataUrl
    ? `<img src="${asset('hero', site.heroDataUrl)}" alt="" />`
    : '';

  const visibleWireframe = wireframe.filter((id) => id !== 'gallery' || gallery.some(Boolean));

  const links = visibleWireframe
    .filter((id) => id !== 'hero')
    .slice(0, 3)
    .map((id) => {
      const custom = customSections.find((section) => section.id === id);
      return `<a href="#${id}"${edit(`nav.${id}`)}>${text(`nav.${id}`, {
        en: custom ? custom.title : sectionLabel(id, 'en'),
        ar: custom ? custom.title : sectionLabel(id, 'ar'),
        fr: custom ? custom.title : sectionLabel(id, 'fr'),
      })}</a>`;
    })
    .join('');

  const sections = visibleWireframe
    .filter((id) => id !== 'hero')
    .map((id) => {
      const custom = customSections.find((section) => section.id === id);
      return `<div id="${id}">${custom ? renderCustomSection(custom) : renderSection(id, site, dna, gallery, layout, edit, img, btn)}</div>`;
    })
    .join('\n');

  const headline = bi(lang, { en: textsEn.headline, ar: textsAr.headline, fr: textsFr.headline });
  const lead = `<p class="lead"${edit('body')}>${bi(lang, {
    en: textsEn.body,
    ar: textsAr.body,
    fr: textsFr.body,
  })}</p>`;
  const cta = `<a class="btn" href="#contact"${edit('cta')}${btn('cta')}>${bi(lang, {
    en: textsEn.cta,
    ar: textsAr.cta,
    fr: textsFr.cta,
  })}</a>`;
  const photoEntries = gallery
    .map((src, slot) => (src ? { src, slot } : null))
    .filter((entry): entry is { src: string; slot: number } => Boolean(entry));
  const photos = photoEntries.map((entry) => entry.src);
  const heroPhoto = deleted.has('img:hero') ? null : site.heroDataUrl ? asset('hero', site.heroDataUrl) : photos[0] ?? null;
  const heroPhotoStyle = (target: string): string => {
    const css: string[] = [];
    if (heroPhoto) css.push(`--hero-src:url('${esc(heroPhoto)}')`);
    css.push(...sizeCss(target));
    return css.length ? ` style="${css.join(';')}"` : '';
  };
  const heroCopy = `<div class="hero-copy"><h1${edit('headline')}>${headline}</h1>${lead}${cta}</div>`;

  const kindLabel: BiText =
    layout.kind === 'cafe'
      ? { en: 'Coffee & kitchen', ar: 'قهوة ومطبخ', fr: 'Café & cuisine' }
      : layout.kind === 'shop'
        ? { en: 'New collection', ar: 'مجموعة جديدة', fr: 'Nouvelle collection' }
        : { en: 'Independent studio', ar: 'استوديو مستقل', fr: 'Studio indépendant' };
  const eyebrow = `<span class="hero-eyebrow">${bi(lang, kindLabel)}</span>`;
  const bookingHref = `#${visibleWireframe.includes('booking') ? 'booking' : 'contact'}`;
  const panelHours = OPEN_HOURS.slice(0, 2)
    .map(
      (item) =>
        `<div class="panel-row"><span>${bi(lang, item.day)}</span><b>${bi(lang, item.time)}</b></div>`,
    )
    .join('');
  const panelShopChips = SHOP_FILTERS.slice(0, 4)
    .map(
      (filter, index) =>
        `<a class="chip${index === 0 ? ' is-on' : ''}" href="#products" data-filter="${filter.key}">${bi(lang, filter.label)}</a>`,
    )
    .join('');
  const heroPanel =
    layout.kind === 'cafe'
      ? `<aside class="hero-panel">
    <span class="panel-label">${bi(lang, { en: 'Open today', ar: 'مفتوح اليوم', fr: "Ouvert aujourd'hui" })}</span>
    <div class="panel-rows">${panelHours}</div>
    <a class="btn" href="${bookingHref}"${edit('cta')}${btn('panel.cta')}>${bi(lang, { en: textsEn.cta, ar: textsAr.cta, fr: textsFr.cta })}</a>
  </aside>`
      : layout.kind === 'shop'
        ? `<aside class="hero-panel">
    <span class="panel-label">${bi(lang, { en: 'Shop by category', ar: 'تسوّق حسب القسم', fr: 'Acheter par catégorie' })}</span>
    <div class="panel-chips">${panelShopChips}</div>
    <a class="btn" href="#products"${edit('cta')}${btn('panel.cta')}>${bi(lang, { en: textsEn.cta, ar: textsAr.cta, fr: textsFr.cta })}</a>
  </aside>`
        : `<aside class="hero-panel">
    <span class="panel-label">${bi(lang, { en: 'What you get', ar: 'ما تحصل عليه', fr: 'Ce que vous obtenez' })}</span>
    <div class="hero-checks">${CHECK_ITEMS.map(
      (item, index) =>
        `<div class="hc-row"><span class="hc-dot">✓</span><span${edit(`hero.check.${index}`)}>${text(`hero.check.${index}`, item)}</span></div>`,
    ).join('')}</div>
  </aside>`;
  const heroTicket =
    layout.kind === 'cafe'
      ? `<aside class="hero-ticket">
    <span class="eyebrow">${bi(lang, { en: "Chef's pick", ar: 'اختيار الشيف', fr: 'Choix du chef' })}</span>
    <strong class="ticket-title"${edit('menu.1.heading')}>${text('menu.1.heading', MENU_ITEMS[1].heading)}</strong>
    <p${edit('menu.1.body')}>${text('menu.1.body', MENU_ITEMS[1].body)}</p>
    <div class="ticket-price"${edit('menu.1.price')}>${text('menu.1.price', MENU_ITEMS[1].price)}</div>
    <a class="btn" href="${bookingHref}"${edit('cta')}${btn('ticket.cta')}>${bi(lang, { en: textsEn.cta, ar: textsAr.cta, fr: textsFr.cta })}</a>
  </aside>`
      : layout.kind === 'shop'
        ? `<aside class="hero-ticket hero-ticket-sale">
    <span class="eyebrow">${bi(lang, { en: 'Mid-season edit', ar: 'عرض منتصف الموسم', fr: 'Vente de mi-saison' })}</span>
    <strong class="ticket-title">−30%</strong>
    <p>${bi(lang, { en: 'Selected pieces, this week only.', ar: 'قطع مختارة، هذا الأسبوع فقط.', fr: 'Pièces sélectionnées, cette semaine.' })}</p>
    <div class="ticket-price">${bi(lang, { en: 'Shop now', ar: 'اطلب الآن', fr: 'Profiter' })}</div>
    <a class="btn" href="#products"${edit('cta')}${btn('ticket.cta')}>${bi(lang, { en: textsEn.cta, ar: textsAr.cta, fr: textsFr.cta })}</a>
  </aside>`
        : `${heroPanel}`;

  const heroClass = site.look.heroLayout === 'auto' ? '' : ` hero-layout-${site.look.heroLayout}`;
  const heroMarkup = (() => {
    switch (layout.hero) {
      case 'media-first':
        return `<section class="hero hero-media-first${heroClass}" id="top"><div class="wrap"><div class="hero-grid hero-grid-media-first">
  <div class="hero-media"${img('hero')}>${heroMedia}</div>
  ${heroCopy}
</div></div></section>`;
      case 'centered-strip':
        return `<section class="hero hero-centered${heroClass}" id="top">
  ${eyebrow}
  <div class="wrap narrow hero-centered-copy"><h1${edit('headline')}>${headline}</h1>${lead}${cta}</div>
  <div class="wrap"><div class="hero-media hero-strip"${img('hero')}>${heroMedia}</div></div>
</section>`;
      case 'overlay':
        return `<section class="hero hero-overlay${heroClass}"${heroPhoto ? ` data-img="hero"${heroPhotoStyle('hero')}` : ''} id="top"><div class="wrap">
  ${eyebrow}<h1${edit('headline')}>${headline}</h1>${lead}${cta}
</div></section>`;
      case 'poster':
        if (site.look.heroLayout === 'centered') {
          return `<section class="hero hero-poster${heroClass}" id="top"><div class="wrap">
  <div class="poster-body poster-centered-body">
    <div class="poster-media poster-backdrop" data-img="hero"${delMark('img:hero')}${heroPhotoStyle('hero')}>${heroMedia}</div>
    <div class="poster-copy poster-overlay-copy">${eyebrow}<h1${edit('headline')}>${headline}</h1>${lead}${cta}</div>
  </div>
</div></section>`;
        }
        if (site.look.heroLayout === 'media') {
          return `<section class="hero hero-poster${heroClass}" id="top"><div class="wrap">
  <div class="poster-media poster-banner" data-img="hero"${delMark('img:hero')}${heroPhotoStyle('hero')}>${heroMedia}</div>
  <div class="poster-copy poster-below">${eyebrow}<h1${edit('headline')}>${headline}</h1>${lead}${cta}</div>
</div></section>`;
        }
        if (site.look.heroLayout === 'split') {
          return `<section class="hero hero-poster${heroClass}" id="top"><div class="wrap">
  <div class="poster-body">
    <div class="poster-copy">${eyebrow}<h1${edit('headline')}>${headline}</h1>${lead}${cta}</div>
    <div class="poster-media" data-img="hero"${delMark('img:hero')}${heroPhotoStyle('hero')}>${heroMedia}</div>
  </div>
</div></section>`;
        }
        return `<section class="hero hero-poster" id="top"><div class="wrap">
  <div class="poster-head">${eyebrow}<h1${edit('headline')}>${headline}</h1><span class="poster-badge">${bi(lang, kindLabel)}</span></div>
  <div class="poster-body">
    <div class="poster-copy">${lead}${cta}</div>
    <div class="poster-media" data-img="hero"${delMark('img:hero')}${heroPhotoStyle('hero')}>${heroMedia}</div>
  </div>
</div></section>`;
      case 'showcase':
        return `<section class="hero hero-showcase${heroClass}" id="top">
  <div class="showcase-grid">${[0, 1, 2, 3]
    .map((index) => {
      const entry = photoEntries[index];
      return tileMarkup(entry?.src ?? null, '', img(`gallery.${entry ? entry.slot : index}`));
    })
    .join('')}</div>
  <div class="wrap"><div class="showcase-copy">
    <div class="hero-copy"><h1${edit('headline')}>${headline}</h1></div>
    <div>${lead}${cta}</div>
  </div></div>
</section>`;
      case 'cover-left':
        return `<section class="hero hero-cover${heroClass}" id="top">
  <div class="cover-media" data-img="hero"${delMark('img:hero')}${heroPhotoStyle('hero')}>${heroMedia}</div>
  <div class="wrap cover-wrap"><div class="cover-copy">${eyebrow}<h1${edit('headline')}>${headline}</h1>${lead}${cta}</div></div>
</section>`;
      case 'ticket':
        return `<section class="hero${heroClass}" id="top"><div class="wrap"><div class="hero-grid hero-ticket-grid">
  ${heroCopy}${heroTicket}
</div></div></section>`;
      case 'split-panel':
        return `<section class="hero${heroClass}" id="top"><div class="wrap"><div class="hero-grid hero-panel-grid">
  ${heroCopy}${heroPanel}
</div></div></section>`;
      case 'boutique-rail':
        return `<section class="hero hero-rail${heroClass}" id="top"><div class="wrap">
  <div class="hero-grid">${heroCopy}<div class="hero-media hero-portrait"${img('hero')}>${heroMedia}</div></div>
  <div class="boutique-rail">${[0, 1, 2]
    .map((index) => {
      const entry = photoEntries[index];
      return tileMarkup(entry?.src ?? null, '', img(`gallery.${entry ? entry.slot : index}`));
    })
    .join('')}</div>
</div></section>`;
      default:
        return `<section class="hero${heroClass}" id="top"><div class="wrap"><div class="hero-grid">
  ${heroCopy}
  <div class="hero-media"${img('hero')}>${heroMedia}</div>
</div></div></section>`;
    }
  })();

  const cartChip =
    layout.kind === 'shop'
      ? `<a class="cart-chip" href="#products"><span${edit('cart.label')}>${text('cart.label', {
          en: 'Cart',
          ar: 'السلة',
          fr: 'Panier',
        })}</span><b class="cart-count">0</b></a>`
      : '';

  const insertedMarkup = (site.insertedImages ?? [])
    .map((image, index) => {
      const x = Math.max(0, Math.round(image.x));
      const y = Math.max(0, Math.round(image.y));
      const w = Math.max(24, Math.round(image.w));
      const h = Math.max(24, Math.round(image.h));
      return `<img class="pl-free-img" src="${esc(image.src)}" alt="" data-img="insert.${esc(image.id)}" data-free="1" data-img-x="${x}" data-img-y="${y}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${3 + index}" draggable="false" />`;
    })
    .join('\n');

  const freeNodesMarkup = (site.freeNodes ?? [])
    .map((node, index) => {
      const x = Math.max(0, Math.round(node.x));
      const y = Math.max(0, Math.round(node.y));
      const w = Math.max(40, Math.round(node.w));
      const h = Math.max(20, Math.round(node.h));
      const size = Math.max(8, Math.min(160, Math.round(node.sizePx)));
      const styleParts = [`left:${x}px`, `top:${y}px`, `width:${w}px`, `z-index:${4 + index}`, `font-size:${size}px`, `color:${esc(node.color)}`];
      if (node.bg) styleParts.push(`background-color:${esc(node.bg)}`);
      if (node.kind === 'button') styleParts.push(`height:${h}px`);
      else styleParts.push(`min-height:${h}px`);
      const previewAttrs =
        mode === 'preview'
          ? ` data-free-node="${esc(node.id)}" data-free-kind="${node.kind}" data-free-x="${x}" data-free-y="${y}" data-free-w="${w}" data-free-h="${h}" data-free-size="${size}" data-free-color="${esc(node.color)}"${node.bg ? ` data-free-bg="${esc(node.bg)}"` : ''}`
          : '';
      const dragAttr = mode === 'preview' ? ' draggable="false"' : '';
      const styleAttr = ` style="${styleParts.join(';')}"`;
      if (node.kind === 'button') {
        return `<button type="button" class="pl-free-el pl-free-btn"${previewAttrs}${dragAttr}${styleAttr}>${esc(node.text)}</button>`;
      }
      if (node.kind === 'heading') {
        return `<h2 class="pl-free-el pl-free-heading"${previewAttrs}${dragAttr}${styleAttr}>${esc(node.text)}</h2>`;
      }
      return `<p class="pl-free-el pl-free-para"${previewAttrs}${dragAttr}${styleAttr}>${esc(node.text)}</p>`;
    })
    .join('\n');

  const markup = stripDeletedMarkup(`<header class="site-head head-${layout.id} nav-${layout.nav}"><nav class="nav wrap">
  <a class="brand" href="#top">${logo}</a>
  <div class="nav-links">${links}</div>
  <div class="nav-right">${cartChip}
    <a class="btn" href="#contact"${edit('cta')}${btn('nav.cta')}>${bi(lang, {
      en: textsEn.cta,
      ar: textsAr.cta,
      fr: textsFr.cta,
    })}</a>
    <button class="nav-burger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
  <div class="nav-drawer">${links}</div>
</nav></header>
<main>
  ${heroMarkup}
  ${sections}
</main>
<footer class="foot wrap"><span${edit('footer')}>${bi(lang, {
        en: textsEn.footer,
        ar: textsAr.footer,
        fr: textsFr.footer,
      })}</span><span${edit('footer.brand')}>${text('footer.brand', {
        en: 'Built with Planora',
        ar: 'صُنع بـ Planora',
      })}</span></footer>
${insertedMarkup ? `\n${insertedMarkup}` : ''}${freeNodesMarkup ? `\n${freeNodesMarkup}` : ''}`);

  const js = `document.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener('click', function (event) {
    var target = document.querySelector(link.getAttribute('href'));
    if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});
var burger = document.querySelector('.nav-burger');
var drawer = document.querySelector('.nav-drawer');
var cartCount = 0;
document.querySelectorAll('[data-add]').forEach(function (button) {
  button.addEventListener('click', function () {
    cartCount += 1;
    document.querySelectorAll('.cart-count').forEach(function (badge) {
      badge.textContent = String(cartCount);
      badge.classList.remove('is-bump');
      void badge.offsetWidth;
      badge.classList.add('is-bump');
    });
    button.classList.add('is-added');
    setTimeout(function () { button.classList.remove('is-added'); }, 700);
  });
});
document.querySelectorAll('[data-filter]').forEach(function (chip) {
  chip.addEventListener('click', function () {
    var key = chip.getAttribute('data-filter') || 'all';
    document.querySelectorAll('[data-filter]').forEach(function (other) {
      other.classList.toggle('is-on', other === chip);
    });
    document.querySelectorAll('[data-cat]').forEach(function (card) {
      var hide = key !== 'all' && card.getAttribute('data-cat') !== key;
      card.classList.toggle('is-hidden', hide);
    });
  });
});
if (burger && drawer) {
  burger.addEventListener('click', function () {
    var open = drawer.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  drawer.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      drawer.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', function (event) {
    if (!drawer.classList.contains('is-open')) return;
    var target = event.target;
    if (target instanceof Element && target.closest('.site-head')) return;
    drawer.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  });
}`;

  const editBridge = `
(function () {
  var active = null;
  var navGuardUntil = 0;
  var lastScrollX = -1;
  var lastScrollY = -1;
  function postPreviewScroll(force) {
    var x = window.scrollX || 0;
    var y = window.scrollY || 0;
    if (!force && x === lastScrollX && y === lastScrollY) return;
    lastScrollX = x;
    lastScrollY = y;
    try { window.parent.postMessage({ source: 'planora-preview-scroll', x: x, y: y }, '*'); } catch (error) {}
  }
  var style = document.createElement('style');
  style.textContent = '[data-edit]{cursor:text;border-radius:6px;transition:background-color .15s ease,outline-color .15s ease}' +
    '[data-edit][contenteditable="true"]{outline:1.5px solid rgba(23,105,224,.85);outline-offset:4px;background:rgba(23,105,224,.08)}' +
    '.mini-btn [data-edit]{display:inline-block}' +
    'html{scrollbar-width:thin;scrollbar-color:rgba(22,35,58,.18) transparent}' +
    '::-webkit-scrollbar{width:10px;height:10px}' +
    '::-webkit-scrollbar-track{background:transparent}' +
    '::-webkit-scrollbar-thumb{background:rgba(22,35,58,.16);border-radius:999px}' +
    '::-webkit-scrollbar-button{display:none;width:0;height:0}' +
    '.pl-edit-bar{position:absolute;z-index:2147483003;display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;padding:8px 10px;background:#fff;border:1px solid rgba(22,35,58,.12);border-radius:14px;box-shadow:0 18px 42px -18px rgba(22,35,58,.45);direction:ltr;max-width:calc(100vw - 24px)}' +
    '.pl-edit-group{display:flex;align-items:center;gap:4px}' +
    '.pl-edit-label{font:800 9px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8a97a8;margin-inline-end:2px}' +
    '.pl-edit-btn{border:0;background:#f2f6fc;border-radius:9px;padding:6px 9px;font-family:inherit;font-size:11.5px;font-weight:700;line-height:1;color:#3f5473;cursor:pointer}' +
    '.pl-edit-btn:hover{background:#e6eefb}' +
    '.pl-edit-btn.is-on{background:#1769e0;color:#fff}' +
    '.pl-edit-sep{width:1px;height:18px;background:rgba(22,35,58,.1)}' +
    '.pl-edit-size{width:46px;border:1px solid rgba(22,35,58,.16);border-radius:8px;padding:5px 4px;font:700 11px/1 "Segoe UI",system-ui,sans-serif;color:#3f5473;text-align:center;background:#fff}' +
    '.pl-edit-size:focus{outline:2px solid rgba(23,105,224,.45);outline-offset:0}' +
    '.pl-edit-colors{display:flex;align-items:center;gap:4px}' +
    '.pl-edit-color{display:inline-block;width:18px;height:18px;padding:0;border:1px solid rgba(22,35,58,.18);border-radius:50%;cursor:pointer}' +
    '.pl-edit-color.is-on{box-shadow:0 0 0 2px #fff,0 0 0 3.5px #1769e0}' +
    '.pl-edit-custom{position:relative;overflow:hidden;background:conic-gradient(#f87171,#fbbf24,#4ade80,#60a5fa,#c084fc,#f87171)}' +
    '.pl-edit-custom input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0;padding:0}' +
    '.pl-edit-nobg{position:relative;overflow:hidden;border-radius:4px;background:#fff}' +
    '.pl-edit-nobg::after{content:"";position:absolute;left:-2px;right:-2px;top:50%;height:2px;margin-top:-1px;background:#e11d48;transform:rotate(-45deg)}' +
    '.pl-edit-done{border:0;background:#16233a;color:#fff;border-radius:9px;padding:7px 12px;font-family:inherit;font-size:12px;font-weight:700;line-height:1;cursor:pointer}' +
    '.pl-edit-done:hover{background:#0d1626}' +
    '.pl-edit-tip{position:absolute;z-index:2147482999;display:none;align-items:center;gap:6px;padding:5px 10px;background:#fff;border:1px solid rgba(22,35,58,.12);border-radius:999px;box-shadow:0 10px 24px -16px rgba(22,35,58,.4);font:600 11px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.01em;color:#5c6b83;white-space:nowrap;pointer-events:none}' +
    '.pl-edit-tip.is-on{display:inline-flex}' +
    '.pl-edit-tip::before{content:"✎";color:#1769e0;font-size:11px}' +
    '.pl-edit-frame{position:absolute;z-index:2147483004;display:none;pointer-events:none;border:1.5px solid rgba(23,105,224,.75);border-radius:6px}' +
    '.pl-edit-frame.is-on{display:block;opacity:1!important;visibility:visible!important}' +
    '.pl-edit-frame.is-dragging{border-style:dashed;background:rgba(23,105,224,.05)}' +
    '.pl-edit-chip{position:absolute;left:0;top:-27px;display:inline-flex;padding:4px 9px;background:#16233a;color:#fff;border-radius:999px;font:700 10.5px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none;direction:ltr}' +
    '.pl-edit-frame.is-editing .pl-edit-chip{display:none}' +
    '.pl-edit-handle{position:absolute;width:11px;height:11px;padding:0;border:1.5px solid #1769e0;border-radius:50%;background:#fff;pointer-events:auto;touch-action:none;box-shadow:0 2px 6px -2px rgba(22,35,58,.4)}' +
    '.pl-edit-handle:hover,.pl-edit-frame.is-dragging .pl-edit-handle{background:#1769e0}' +
    '.pl-edit-handle[data-edit-corner="nw"]{top:-6px;left:-6px;cursor:nwse-resize}' +
    '.pl-edit-handle[data-edit-corner="ne"]{top:-6px;right:-6px;cursor:nesw-resize}' +
    '.pl-edit-handle[data-edit-corner="sw"]{bottom:-6px;left:-6px;cursor:nesw-resize}' +
    '.pl-edit-handle[data-edit-corner="se"]{bottom:-6px;right:-6px;cursor:nwse-resize}' +
    '.pl-edit-handle[data-edit-corner="n"]{top:-6px;left:50%;margin-left:-5.5px;cursor:ns-resize}' +
    '.pl-edit-handle[data-edit-corner="s"]{bottom:-6px;left:50%;margin-left:-5.5px;cursor:ns-resize}' +
    '.pl-edit-handle[data-edit-corner="e"]{right:-6px;top:50%;margin-top:-5.5px;cursor:ew-resize}' +
    '.pl-edit-handle[data-edit-corner="w"]{left:-6px;top:50%;margin-top:-5.5px;cursor:ew-resize}' +
    '.pl-edit-movechip{cursor:grab}' +
    '.pl-frame-move{position:absolute;left:50%;bottom:-34px;transform:translateX(-50%);display:inline-flex;align-items:center;justify-content:center;width:36px;height:23px;padding:0;border:1.5px solid #1769e0;border-radius:999px;background:#fff;color:#1769e0;pointer-events:auto;touch-action:none;cursor:grab;box-shadow:0 4px 12px -4px rgba(22,35,58,.45)}' +
    '.pl-frame-move:hover{background:#1769e0;color:#fff}' +
    '.pl-frame-move:active,.is-dragging .pl-frame-move{cursor:grabbing}' +
    '.pl-frame-move svg{display:block;pointer-events:none}' +
    'body.pl-edit-dragging,body.pl-edit-dragging *{user-select:none!important;-webkit-user-select:none!important;overflow-anchor:none!important}' +
    'body.pl-edit-dragging [data-edit]{cursor:grabbing}' +
    '.pl-img-btn{position:fixed;z-index:2147482000;display:none;align-items:center;gap:6px;padding:6px 10px;border:1px solid rgba(22,35,58,.14);border-radius:999px;background:rgba(255,255,255,.96);box-shadow:0 12px 26px -16px rgba(22,35,58,.5);font:700 11px/1 "Segoe UI",system-ui,sans-serif;color:#33608f;cursor:pointer;backdrop-filter:blur(4px)}' +
    '.pl-img-btn.is-on{display:inline-flex}' +
    '.pl-img-btn:hover{background:#fff;border-color:rgba(23,105,224,.4);color:#1769e0}' +
    '.pl-img-btn svg{flex:none}' +
    '.pl-img-menu{position:fixed;z-index:2147482001;display:none;flex-direction:column;gap:2px;min-width:158px;padding:5px;background:#fff;border:1px solid rgba(22,35,58,.12);border-radius:12px;box-shadow:0 18px 42px -18px rgba(22,35,58,.45)}' +
    '.pl-img-menu.is-on{display:flex}' +
    '.pl-img-item{border:0;background:transparent;border-radius:8px;padding:8px 10px;text-align:start;font:600 12px/1.2 "Segoe UI",system-ui,sans-serif;color:#33465f;cursor:pointer;display:block;width:100%}' +
    '.pl-img-item:hover{background:#f2f6fc;color:#1769e0}' +
    '.pl-img-frame{position:absolute;z-index:2147483004;display:none;pointer-events:none;border:1.5px solid rgba(23,105,224,.7);border-radius:6px}' +
    '.pl-img-frame.is-on{display:block;opacity:1!important;visibility:visible!important}' +
    '.pl-img-frame.is-dragging{border-style:dashed;background:rgba(23,105,224,.05)}' +
    '.pl-img-handle{position:absolute;width:12px;height:12px;border-radius:4px;background:#fff;border:1.5px solid #1769e0;pointer-events:auto;touch-action:none;box-shadow:0 2px 6px -2px rgba(22,35,58,.4);padding:0}' +
    '.pl-img-handle:hover,.pl-img-frame.is-dragging .pl-img-handle{background:#1769e0}' +
    '.pl-img-handle[data-img-corner="nw"]{top:-7px;left:-7px;cursor:nwse-resize}' +
    '.pl-img-handle[data-img-corner="ne"]{top:-7px;right:-7px;cursor:nesw-resize}' +
    '.pl-img-handle[data-img-corner="sw"]{bottom:-7px;left:-7px;cursor:nesw-resize}' +
    '.pl-img-handle[data-img-corner="se"]{bottom:-7px;right:-7px;cursor:nwse-resize}' +
    '.pl-img-handle[data-img-corner="n"]{top:-6px;left:50%;margin-left:-6px;cursor:ns-resize}' +
    '.pl-img-handle[data-img-corner="s"]{bottom:-6px;left:50%;margin-left:-6px;cursor:ns-resize}' +
    '.pl-img-handle[data-img-corner="e"]{right:-6px;top:50%;margin-top:-6px;cursor:ew-resize}' +
    '.pl-img-handle[data-img-corner="w"]{left:-6px;top:50%;margin-top:-6px;cursor:ew-resize}' +
    '.pl-img-chip{position:absolute;left:0;top:-28px;display:inline-flex;padding:4px 9px;background:#16233a;color:#fff;border-radius:999px;font:700 10.5px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;pointer-events:none;direction:ltr}' +
    '.pl-ctx-menu{z-index:2147483007}' +
    '.pl-frame-del{position:absolute;right:-2px;top:-28px;z-index:2147483005;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:2px solid #fff;border-radius:50%;background:#e5384f;color:#fff;pointer-events:auto;cursor:pointer;opacity:1!important;visibility:visible!important;box-shadow:0 4px 12px -4px rgba(229,56,79,.7);touch-action:none}' +
    '.pl-frame-del:hover{background:#c81e37}' +
    '.pl-frame-del::after{content:"";position:absolute;inset:-8px;border-radius:50%}' +
    '.pl-frame-del svg{display:block;pointer-events:none}' +
    '.pl-free-bar{gap:6px}' +
    '[data-free-node]{cursor:grab;touch-action:none;-webkit-user-drag:none;user-select:none}' +
    '[data-free-node].pl-free-editing{cursor:text;user-select:text;-webkit-user-select:text}' +
    '[data-img]{cursor:grab;touch-action:none}' +
    'img[data-img],.tile[data-img]{-webkit-user-drag:none;user-select:none}' +
    'body.pl-img-dragging,body.pl-img-dragging *{cursor:grabbing!important;user-select:none!important}' +
    'body.pl-img-dragging .pl-img-frame{border-style:dashed;background:rgba(23,105,224,.05)}';
  document.head.appendChild(style);
  var tip = document.createElement('div');
  tip.className = 'pl-edit-tip';
  tip.setAttribute('dir', document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr');
  tip.textContent = document.documentElement.lang === 'ar' ? 'اضغط مرة واحدة للتعديل' : document.documentElement.lang === 'fr' ? 'Cliquez pour modifier' : 'Click to edit';
  document.body.appendChild(tip);
  function makeDelBtn(title) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'pl-frame-del';
    button.title = title;
    button.setAttribute('aria-label', title);
    button.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9.5 7V4.8h5V7M7 7l.9 12.2h8.2L17 7M10 11v4.6M14 11v4.6"/></svg>';
    return button;
  }
  function delTitle() {
    var code = document.documentElement.lang;
    return code === 'ar' ? 'حذف العنصر' : code === 'fr' ? 'Supprimer l’élément' : 'Delete element';
  }
  var frame = document.createElement('div');
  frame.className = 'pl-edit-frame';
  frame.innerHTML =
    '<span class="pl-edit-chip"></span>' +
    ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map(function (corner) {
      return '<span class="pl-edit-handle" data-edit-corner="' + corner + '"></span>';
    }).join('');
  document.body.appendChild(frame);
  function moveTitle() {
    var code = document.documentElement.lang;
    return code === 'ar' ? 'اسحب لتحريك العنصر' : code === 'fr' ? 'Glisser pour déplacer' : 'Drag to move';
  }
  function makeMoveBtn() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'pl-frame-move';
    button.setAttribute('data-frame-move', '1');
    button.title = moveTitle();
    button.setAttribute('aria-label', button.title);
    button.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 12h18M12 3l-2.7 2.7M12 3l2.7 2.7M12 21l-2.7-2.7M12 21l2.7-2.7M3 12l2.7-2.7M3 12l2.7 2.7M21 12l-2.7-2.7M21 12l-2.7 2.7"/></svg>';
    return button;
  }
  var frameDel = makeDelBtn(delTitle());
  frame.appendChild(frameDel);
  frame.appendChild(makeMoveBtn());
  var editChip = frame.querySelector('.pl-edit-chip');
  var frameHost = null;
  var frameSelectedHost = null;
  var selectedElementId = null;
  var selectedKind = null;
  function selectionIdFor(kind, el) {
    if (!el) return null;
    if (kind === 'img') return 'img:' + (el.getAttribute('data-img') || '');
    if (kind === 'free') return 'free:' + (el.getAttribute('data-free-node') || '');
    var ctx = contextFor(el);
    return 'text:' + (ctx.styleKey || ctx.key || '');
  }
  function markSelected(kind, el) {
    selectedKind = kind;
    selectedElementId = selectionIdFor(kind, el);
  }
  function clearSelected(kind) {
    if (!kind || selectedKind === kind) {
      selectedKind = null;
      selectedElementId = null;
    }
  }
  function isSelected(kind, el) {
    return selectedKind === kind && selectedElementId !== null && selectedElementId === selectionIdFor(kind, el);
  }

  var isAr = function () { return document.documentElement.lang === 'ar'; };
  var isFr = function () { return document.documentElement.lang === 'fr'; };
  var imgBtn = document.createElement('button');
  imgBtn.type = 'button';
  imgBtn.className = 'pl-img-btn';
  imgBtn.setAttribute('dir', 'ltr');
  imgBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="10.3" r="1.5"/><path d="m21 15-4.5-4.5L6 21"/></svg><span></span>';
  imgBtn.querySelector('span').textContent = isAr() ? 'تغيير الصورة' : isFr() ? 'Changer l’image' : 'Replace image';
  var imgMenu = document.createElement('div');
  imgMenu.className = 'pl-img-menu';
  imgMenu.setAttribute('dir', document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr');
  document.body.appendChild(imgBtn);
  document.body.appendChild(imgMenu);
  var imgFrame = document.createElement('div');
  imgFrame.className = 'pl-img-frame';
  var imgChip = document.createElement('span');
  imgChip.className = 'pl-img-chip';
  imgFrame.appendChild(imgChip);
  ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (corner) {
    var handle = document.createElement('span');
    handle.className = 'pl-img-handle';
    handle.setAttribute('data-img-corner', corner);
    imgFrame.appendChild(handle);
  });
  var imgDel = makeDelBtn(delTitle());
  imgFrame.appendChild(imgDel);
  imgFrame.appendChild(makeMoveBtn());
  document.body.appendChild(imgFrame);
  var imgFrameHost = null;
  var imgHideTimer = null;
  var imgPinned = false;
  var menuTarget = null;
  var insertPoint = null;
  var pendingInsertPoint = null;
  var toolbarMenuOpen = false;
  var freeFrame = document.createElement('div');
  freeFrame.className = 'pl-img-frame pl-free-frame';
  var freeChip = document.createElement('span');
  freeChip.className = 'pl-img-chip';
  freeFrame.appendChild(freeChip);
  ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (corner) {
    var handle = document.createElement('span');
    handle.className = 'pl-img-handle';
    handle.setAttribute('data-img-corner', corner);
    freeFrame.appendChild(handle);
  });
  var freeDel = makeDelBtn(delTitle());
  freeFrame.appendChild(freeDel);
  freeFrame.appendChild(makeMoveBtn());
  document.body.appendChild(freeFrame);
  var freeFrameHost = null;
  var freePinned = false;
  var freeBar = null;
  var freeEdit = null;
  var freeDrag = null;
  var ctxMenu = document.createElement('div');
  ctxMenu.className = 'pl-img-menu pl-ctx-menu';
  ctxMenu.setAttribute('dir', document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr');
  document.body.appendChild(ctxMenu);
  var addAnchor = null;

  function isBlankSpot(node) {
    if (!(node instanceof Element)) return false;
    if (node.closest('.pl-edit-frame, .pl-edit-bar, .pl-edit-tip, .pl-img-btn, .pl-img-menu, .pl-img-frame, .pl-free-frame, .pl-free-bar')) return false;
    if (node.closest('a, button, input, textarea, select, label, [data-edit], [data-img], [data-btn-style], [data-free-node]')) return false;
    return true;
  }
  function hideCtxMenu() {
    ctxMenu.classList.remove('is-on');
  }
  function postFree(message) {
    try { window.parent.postMessage(message, '*'); } catch (error) {}
  }
  function sendUndoRequest() {
    try { window.parent.postMessage({ source: 'planora-request-undo' }, '*'); } catch (error) {}
  }
  function hideFreeFrame() {
    freeFrame.classList.remove('is-on');
    freePinned = false;
    freeFrameHost = null;
    clearSelected('free');
    removeFreeBar();
  }
  function hideFreeUi() {
    hideFreeFrame();
    if (freeEdit) {
      var editing = freeEdit.el;
      var original = freeEdit.original;
      editing.removeEventListener('keydown', onFreeKey);
      editing.removeEventListener('blur', onFreeBlur);
      editing.removeAttribute('contenteditable');
      editing.removeAttribute('spellcheck');
      editing.classList.remove('pl-free-editing');
      editing.textContent = original;
      freeEdit = null;
    }
  }
  function removeFreeBar() {
    if (freeBar && freeBar.parentNode) freeBar.parentNode.removeChild(freeBar);
    freeBar = null;
  }
  function showFreeFrame(el) {
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) { hideFreeFrame(); return; }
    freeFrame.style.left = (rect.left + window.scrollX - 4) + 'px';
    freeFrame.style.top = (rect.top + window.scrollY - 4) + 'px';
    freeFrame.style.width = (rect.width + 8) + 'px';
    freeFrame.style.height = (rect.height + 8) + 'px';
    freeFrame.classList.add('is-on');
    freeFrameHost = el;
    markSelected('free', el);
    freeChip.textContent = Math.round(rect.width) + ' \u00d7 ' + Math.round(rect.height) + ' px';
  }
  function removeAll(selector) {
    var nodes;
    try { nodes = document.querySelectorAll(selector); } catch (error) { nodes = []; }
    for (var i = nodes.length - 1; i >= 0; i -= 1) {
      if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
    }
  }
  function requestDelete(kind, host) {
    if (!host) return;
    if (kind === 'img') {
      var target = host.getAttribute('data-img');
      if (!target) return;
      hideImgUi();
      imgPinned = false;
      removeAll('[data-img="' + target.replace(/["\\\\]/g, '') + '"]');
      postFree({ source: 'planora-delete', target: /^insert\\./i.test(target) ? target : 'img:' + target, sx: window.scrollX, sy: window.scrollY });
      return;
    }
    if (kind === 'free') {
      var id = host.getAttribute('data-free-node');
      if (!id) return;
      hideFreeUi();
      removeAll('[data-free-node="' + id.replace(/["\\\\]/g, '') + '"]');
      postFree({ source: 'planora-delete', target: 'free:' + id, sx: window.scrollX, sy: window.scrollY });
      return;
    }
    if (kind === 'edit') {
      var ctx = contextFor(host);
      var key = ctx.styleKey ? 'btn:' + ctx.styleKey : ctx.key ? 'text:' + ctx.key : '';
      if (!key) return;
      if (active) finish(false);
      hideFrame();
      if (ctx.styleKey) removeAll('[data-btn-style="' + String(ctx.styleKey).replace(/["\\\\]/g, '') + '"]');
      else if (ctx.key) removeAll('[data-edit="' + String(ctx.key).replace(/["\\\\]/g, '') + '"]');
      postFree({ source: 'planora-delete', target: key, sx: window.scrollX, sy: window.scrollY });
    }
  }
  function hideImgUi() {
    clearTimeout(imgHideTimer);
    imgBtn.classList.remove('is-on');
    imgMenu.classList.remove('is-on');
    hideImgFrame();
    menuTarget = null;
    imgPinned = false;
  }
  function paintImgChip(rect) {
    imgChip.textContent = Math.round(rect.width) + ' \u00d7 ' + Math.round(rect.height) + ' px';
  }
  function showImgFrame(el) {
    var rect = el.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12) { hideImgFrame(); return; }
    imgFrame.style.left = (rect.left + window.scrollX - 4) + 'px';
    imgFrame.style.top = (rect.top + window.scrollY - 4) + 'px';
    imgFrame.style.width = (rect.width + 8) + 'px';
    imgFrame.style.height = (rect.height + 8) + 'px';
    imgFrame.classList.add('is-on');
    imgFrameHost = el;
    markSelected('img', el);
    paintImgChip(rect);
  }
  function hideImgFrame() {
    imgFrame.classList.remove('is-on');
    imgFrameHost = null;
    clearSelected('img');
  }
  function selectImage(el) {
    if (!el) return;
    if (active) finish(true);
    if (freeEdit) finishFreeEdit(true);
    clearTimeout(imgHideTimer);
    hideTip();
    if (frame.classList.contains('is-on')) hideFrame();
    if (freeFrame.classList.contains('is-on') || freePinned) hideFreeUi();
    imgPinned = true;
    imgBtn.setAttribute('data-target', el.getAttribute('data-img') || 'hero');
    imgBtn.classList.add('is-on');
    placeImgBtn(el);
    showImgFrame(el);
  }
  function applyImgSize(target, w, h) {
    var nodes = document.querySelectorAll('[data-img="' + target + '"]');
    for (var index = 0; index < nodes.length; index += 1) {
      var node = nodes[index];
      node.style.width = w + 'px';
      node.style.height = h + 'px';
      node.style.maxWidth = 'none';
      node.style.minHeight = '0';
      node.style.objectFit = 'cover';
    }
  }
  function scheduleHideImg() {
    if (imgPinned) return;
    clearTimeout(imgHideTimer);
    imgHideTimer = setTimeout(function () {
      if (imgPinned) return;
      if (imgBtn.matches(':hover') || imgMenu.matches(':hover') || imgFrame.matches(':hover')) return;
      if (imgFrame.classList.contains('is-dragging')) return;
      hideImgUi();
    }, 180);
  }
  function placeImgBtn(el) {
    var rect = el.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12) { hideImgUi(); return; }
    var w = imgBtn.offsetWidth || 122;
    var h = imgBtn.offsetHeight || 26;
    var x;
    var y;
    if (rect.width > w + 16 && rect.height > h + 16) {
      x = rect.right - w - 8;
      y = rect.top + 8;
    } else {
      x = rect.left;
      y = rect.bottom + 8;
      if (y + h > window.innerHeight - 8) y = rect.top - h - 8;
    }
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    y = Math.max(8, Math.min(y, window.innerHeight - h - 8));
    imgBtn.style.left = x + 'px';
    imgBtn.style.top = y + 'px';
  }
  function buildImgMenu(target) {
    menuTarget = target;
    var uploadLabel = isAr() ? 'رفع صورة من جهازك' : isFr() ? 'Téléverser une image' : 'Upload your image';
    var sampleLabel = isAr() ? 'اختيار صورة تجريبية' : isFr() ? 'Choisir un exemple' : 'Use a sample image';
    var html = '<button type="button" class="pl-img-item" data-img-act="pick">' + uploadLabel + '</button>';
    if (target !== 'logo') html += '<button type="button" class="pl-img-item" data-img-act="sample">' + sampleLabel + '</button>';
    imgMenu.innerHTML = html;
  }
  imgBtn.addEventListener('mouseenter', function () { clearTimeout(imgHideTimer); });
  imgBtn.addEventListener('mouseleave', scheduleHideImg);
  imgMenu.addEventListener('mouseenter', function () { clearTimeout(imgHideTimer); });
  imgMenu.addEventListener('mouseleave', scheduleHideImg);
  imgBtn.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (imgMenu.classList.contains('is-on')) { imgMenu.classList.remove('is-on'); return; }
    buildImgMenu(imgBtn.getAttribute('data-target') || 'hero');
    imgMenu.classList.add('is-on');
    var rect = imgBtn.getBoundingClientRect();
    var mw = imgMenu.offsetWidth || 168;
    var mh = imgMenu.offsetHeight || 76;
    var x = Math.max(8, Math.min(rect.left, window.innerWidth - mw - 8));
    var y = rect.bottom + 6;
    if (y + mh > window.innerHeight - 8) y = rect.top - mh - 6;
    imgMenu.style.left = x + 'px';
    imgMenu.style.top = y + 'px';
  });
  var pendingTarget = null;
  var fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);
  function postImgError() {
    try { window.parent.postMessage({ source: 'planora-image', action: 'error' }, '*'); } catch (error) {}
  }
  function postUpload(target, dataUrl) {
    try { window.parent.postMessage({ source: 'planora-image-upload', target: target, dataUrl: dataUrl }, '*'); } catch (error) {}
    hideImgUi();
  }
  function insertUploadData(dataUrl, imgW, imgH, point) {
    var w = 320;
    var ratio = imgW > 0 ? imgH / imgW : 0.69;
    var h = Math.max(120, Math.min(1200, Math.round(w * ratio) || 220));
    var maxX = Math.max(8, document.documentElement.scrollWidth - w - 8);
    var maxY = Math.max(8, document.documentElement.scrollHeight - h - 8);
    var x = Math.max(8, Math.min(Math.round(point.docX), maxX));
    var y = Math.max(8, Math.min(Math.round(point.docY), maxY));
    postFree({ source: 'planora-insert-image-upload', id: 'im' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), x: x, y: y, w: w, h: h, dataUrl: dataUrl, sx: window.scrollX, sy: window.scrollY });
  }
  fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0];
    var target = pendingTarget;
    fileInput.value = '';
    if (!file || !target) return;
    if (file.size > 1572864) { postImgError(); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var raw = String(reader.result || '');
      if (target === 'logo') { postUpload(target, raw); return; }
      var image = new Image();
      image.onload = function () {
        var scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        var context = canvas.getContext('2d');
        var result = raw;
        if (context) {
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          try { result = canvas.toDataURL('image/jpeg', 0.84); } catch (error) { result = raw; }
        }
        if (target === 'insert-upload') {
          var point = pendingInsertPoint || { docX: 24 + window.scrollX, docY: 24 + window.scrollY };
          pendingInsertPoint = null;
          pendingTarget = null;
          insertUploadData(result, image.width, image.height, point);
          return;
        }
        postUpload(target, result);
      };
      image.onerror = postImgError;
      image.src = raw;
    };
    reader.onerror = postImgError;
    reader.readAsDataURL(file);
  });
  imgMenu.addEventListener('click', function (event) {
    var node = event.target instanceof Element ? event.target.closest('[data-img-act]') : null;
    if (!node || !menuTarget) return;
    event.preventDefault();
    event.stopPropagation();
    if (node.getAttribute('data-img-act') === 'sample') {
      try { window.parent.postMessage({ source: 'planora-image', action: 'sample', target: menuTarget }, '*'); } catch (error) {}
      hideImgUi();
      return;
    }
    pendingTarget = menuTarget;
    fileInput.click();
  });
  function requestInsert() {
    if (active || !insertPoint) return;
    var w = 320;
    var h = 220;
    var maxX = Math.max(8, document.documentElement.scrollWidth - w - 8);
    var maxY = Math.max(8, document.documentElement.scrollHeight - h - 8);
    var x = Math.max(8, Math.min(Math.round(insertPoint.docX), maxX));
    var y = Math.max(8, Math.min(Math.round(insertPoint.docY), maxY));
    try {
      window.parent.postMessage({ source: 'planora-insert-image', x: x, y: y, w: w, h: h, sx: window.scrollX, sy: window.scrollY }, '*');
    } catch (error) {}
  }
  function buildAddMenu() {
    var t = function (ar, fr, en) { return isAr() ? ar : isFr() ? fr : en; };
    ctxMenu.innerHTML =
      '<button type="button" class="pl-img-item" data-add-act="image">' + t('صورة جديدة (تجريبية)', 'Nouvelle image (exemple)', 'New image (sample)') + '</button>' +
      '<button type="button" class="pl-img-item" data-add-act="upload">' + t('رفع صورة من الجهاز', 'Téléverser une image', 'Upload image') + '</button>' +
      '<button type="button" class="pl-img-item" data-add-act="heading">' + t('عنوان جديد', 'Nouveau titre', 'New heading') + '</button>' +
      '<button type="button" class="pl-img-item" data-add-act="paragraph">' + t('نص / باراغراف', 'Texte / paragraphe', 'Text / paragraph') + '</button>' +
      '<button type="button" class="pl-img-item" data-add-act="button">' + t('زر جديد', 'Nouveau bouton', 'New button') + '</button>';
  }
  function openAddMenu(clientX, clientY, anchor) {
    if (active) finish(true);
    if (freeEdit) finishFreeEdit(true);
    hideFrame();
    hideFreeUi();
    hideImgUi();
    hideTip();
    buildAddMenu();
    ctxMenu.classList.add('is-on');
    var mw = ctxMenu.offsetWidth || 190;
    var mh = ctxMenu.offsetHeight || 200;
    var x = Math.max(8, Math.min(clientX, window.innerWidth - mw - 8));
    var y = Math.max(8, Math.min(clientY, window.innerHeight - mh - 8));
    ctxMenu.style.left = x + 'px';
    ctxMenu.style.top = y + 'px';
    addAnchor = anchor || { clientX: clientX, clientY: clientY, docX: clientX + window.scrollX, docY: clientY + window.scrollY };
  }
  function defaultAddPoint() {
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = document.documentElement.clientHeight || window.innerHeight;
    return {
      clientX: Math.round(vw / 2),
      clientY: Math.round(vh / 2),
      docX: window.scrollX + Math.max(16, Math.round(vw / 2 - 190)),
      docY: window.scrollY + Math.max(90, Math.round(vh * 0.3)),
    };
  }
  function prepareAddAction() {
    if (active) finish(true);
    if (freeEdit) { finishFreeEdit(true); hideFreeUi(); }
    hideCtxMenu();
  }
  function runAddAction(act, point) {
    if (act === 'image') {
      insertPoint = { clientX: point.clientX, clientY: point.clientY, docX: point.docX, docY: point.docY };
      requestInsert();
      return;
    }
    if (act === 'heading' || act === 'paragraph' || act === 'button') freeAddMessage(act, point);
  }
  function makeFreeId() {
    return 'fr' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function freeAddMessage(kind, point) {
    var size = kind === 'heading' ? [460, 74] : kind === 'paragraph' ? [380, 110] : [210, 52];
    var maxX = Math.max(8, document.documentElement.scrollWidth - size[0] - 8);
    var maxY = Math.max(8, document.documentElement.scrollHeight - size[1] - 8);
    var x = Math.max(8, Math.min(Math.round(point.docX), maxX));
    var y = Math.max(8, Math.min(Math.round(point.docY), maxY));
    postFree({ source: 'planora-free-add', id: makeFreeId(), kind: kind, x: x, y: y, w: size[0], h: size[1], sx: window.scrollX, sy: window.scrollY });
  }
  ctxMenu.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    event.stopPropagation();
  });
  ctxMenu.addEventListener('click', function (event) {
    var node = event.target instanceof Element ? event.target.closest('[data-add-act]') : null;
    if (!node || !addAnchor) return;
    event.preventDefault();
    event.stopPropagation();
    var act = node.getAttribute('data-add-act');
    var point = addAnchor;
    hideCtxMenu();
    if (act === 'upload') {
      pendingTarget = 'insert-upload';
      pendingInsertPoint = { docX: point.docX, docY: point.docY };
      fileInput.click();
      return;
    }
    runAddAction(act, point);
  });
  document.addEventListener('pointerdown', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    if (!node) return;
    if (!node.closest('.pl-ctx-menu')) hideCtxMenu();
  }, true);
  document.addEventListener('pointerdown', function () {
    if (!toolbarMenuOpen) return;
    toolbarMenuOpen = false;
    postFree({ source: 'planora-toolbar-menu-close' });
  }, true);
  document.addEventListener('contextmenu', function (event) {
    if (imgDrag || textDrag || freeDrag) return;
    var node = event.target instanceof Element ? event.target : null;
    if (!node || !isBlankSpot(node)) return;
    event.preventDefault();
    insertPoint = {
      clientX: event.clientX,
      clientY: event.clientY,
      docX: event.clientX + window.scrollX,
      docY: event.clientY + window.scrollY,
    };
    openAddMenu(event.clientX, event.clientY);
  });
  window.addEventListener('scroll', function () {
    postPreviewScroll(false);
    if (!imgPinned) hideImgUi();
  }, true);
  document.addEventListener('mousedown', function (event) {
    var node = event.target instanceof Element ? event.target.closest('button') : null;
    if (node) event.preventDefault();
  }, true);
  window.addEventListener('resize', function () { if (!imgPinned) hideImgUi(); });
  setTimeout(function () { postPreviewScroll(true); }, 0);
  imgDel.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    event.stopPropagation();
  });
  imgDel.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (imgFrameHost && isSelected('img', imgFrameHost)) requestDelete('img', imgFrameHost);
  });
  imgFrame.addEventListener('mouseenter', function () { clearTimeout(imgHideTimer); });
  imgFrame.addEventListener('mouseleave', scheduleHideImg);
  imgFrame.addEventListener('pointerdown', function (event) {
    if (active) return;
    var moveBtn = event.target instanceof Element ? event.target.closest('[data-frame-move]') : null;
    if (moveBtn) {
      if (!imgFrameHost) return;
      event.preventDefault();
      event.stopPropagation();
      startImageMove(imgFrameHost, event);
      return;
    }
    var handle = event.target instanceof Element ? event.target.closest('[data-img-corner]') : null;
    if (!handle || !imgFrameHost) return;
    event.preventDefault();
    event.stopPropagation();
    var host = imgFrameHost;
    var target = host.getAttribute('data-img');
    if (!target) return;
    var rect = host.getBoundingClientRect();
    var startW = Math.max(24, Math.round(rect.width));
    var startH = Math.max(24, Math.round(rect.height));
    var corner = handle.getAttribute('data-img-corner') || 'se';
    var startX = event.clientX;
    var startY = event.clientY;
    var moved = false;
    var currentW = startW;
    var currentH = startH;
    imgFrame.classList.add('is-dragging');
    document.body.classList.add('pl-edit-dragging');
    function onMove(moveEvent) {
      var dx = moveEvent.clientX - startX;
      var dy = moveEvent.clientY - startY;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 2) return;
      moved = true;
      var w = startW + (corner.indexOf('e') > -1 ? dx : corner.indexOf('w') > -1 ? -dx : 0);
      var h = startH + (corner.indexOf('s') > -1 ? dy : corner.indexOf('n') > -1 ? -dy : 0);
      currentW = Math.max(24, Math.min(2400, Math.round(w)));
      currentH = Math.max(24, Math.min(2400, Math.round(h)));
      applyImgSize(target, currentW, currentH);
      var live = host.getBoundingClientRect();
      imgFrame.style.left = (live.left + window.scrollX - 4) + 'px';
      imgFrame.style.top = (live.top + window.scrollY - 4) + 'px';
      imgFrame.style.width = (live.width + 8) + 'px';
      imgFrame.style.height = (live.height + 8) + 'px';
      imgFrameHost = host;
      paintImgChip(live);
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      imgFrame.classList.remove('is-dragging');
      document.body.classList.remove('pl-edit-dragging');
      if (!moved) return;
      try {
        window.parent.postMessage({ source: 'planora-image-size', target: target, w: currentW, h: currentH, sx: window.scrollX, sy: window.scrollY }, '*');
      } catch (error) {}
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });

  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data) return;
    if (data.source === 'planora-scroll') {
      window.scrollTo(Number(data.x) || 0, Number(data.y) || 0);
      postPreviewScroll(true);
      requestAnimationFrame(function () { postPreviewScroll(true); });
      return;
    }
    if (data.source === 'planora-image-applied' && typeof data.target === 'string' && typeof data.src === 'string') {
      var appliedTarget = data.target.replace(/[^a-z0-9.]/gi, '');
      var appliedSrc = data.src;
      if (appliedSrc.indexOf('data:image/') !== 0 && !/^https?:\\/\\//i.test(appliedSrc)) return;
      var appliedNodes = document.querySelectorAll('[data-img="' + appliedTarget + '"]');
      for (var appliedIndex = 0; appliedIndex < appliedNodes.length; appliedIndex += 1) {
        var appliedEl = appliedNodes[appliedIndex];
        if (appliedEl.tagName === 'IMG') {
          appliedEl.setAttribute('src', appliedSrc);
        } else {
          appliedEl.style.setProperty('--hero-src', "url('" + appliedSrc + "')");
          var appliedImg = appliedEl.querySelector('img');
          if (appliedImg) appliedImg.setAttribute('src', appliedSrc);
        }
      }
      return;
    }
    if (data.source === 'planora-toolbar-menu') {
      toolbarMenuOpen = data.open === true;
      if (toolbarMenuOpen) hideCtxMenu();
      return;
    }
    if (data.source === 'planora-add-action' && typeof data.act === 'string') {
      if (data.act !== 'image' && data.act !== 'heading' && data.act !== 'paragraph' && data.act !== 'button') return;
      prepareAddAction();
      runAddAction(data.act, defaultAddPoint());
      return;
    }
    if (data.source === 'planora-add-upload' && typeof data.dataUrl === 'string') {
      if (data.dataUrl.indexOf('data:image/') !== 0 || data.dataUrl.length > 4000000) return;
      prepareAddAction();
      var uploadPoint = defaultAddPoint();
      var uploadImage = new Image();
      uploadImage.onload = function () {
        insertUploadData(data.dataUrl, uploadImage.width, uploadImage.height, uploadPoint);
      };
      uploadImage.onerror = postImgError;
      uploadImage.src = data.dataUrl;
      return;
    }
    if (data.source === 'planora-select-image' && typeof data.target === 'string') {
      var target = data.target.replace(/[^a-z0-9.]/gi, '');
      var el = document.querySelector('[data-img="' + target + '"]');
      if (!el) return;
      hideCtxMenu();
      selectImage(el);
    }
    if (data.source === 'planora-select-free' && typeof data.id === 'string') {
      var freeId = data.id.replace(/[^a-z0-9]/gi, '');
      var freeEl = document.querySelector('[data-free-node="' + freeId + '"]');
      if (!freeEl) return;
      hideCtxMenu();
      hideImgUi();
      hideFrame();
      hideTip();
      showFreeFrame(freeEl);
      if (data.edit) startFreeEdit(freeEl);
      else openFreeBar(freeEl);
    }
    if (data.source === 'planora-free-confirm' && data.node && typeof data.node.id === 'string') {
      var node = data.node;
      var nodeId = String(node.id).replace(/[^a-z0-9]/gi, '');
      if (!nodeId || document.querySelector('[data-free-node="' + nodeId + '"]')) return;
      var nodeKind = node.kind === 'button' ? 'button' : node.kind === 'heading' ? 'heading' : 'paragraph';
      var nodeEl = document.createElement(nodeKind === 'button' ? 'button' : nodeKind === 'heading' ? 'h2' : 'p');
      if (nodeKind === 'button') nodeEl.type = 'button';
      nodeEl.className = 'pl-free-el ' + (nodeKind === 'button' ? 'pl-free-btn' : nodeKind === 'heading' ? 'pl-free-heading' : 'pl-free-para');
      var nx = Math.max(0, Math.round(Number(node.x) || 0));
      var ny = Math.max(0, Math.round(Number(node.y) || 0));
      var nw = Math.max(40, Math.round(Number(node.w) || 40));
      var nh = Math.max(20, Math.round(Number(node.h) || 20));
      var nSize = Math.max(8, Math.min(160, Math.round(Number(node.sizePx) || 16)));
      var nColor = typeof node.color === 'string' && /^#[0-9a-f]{6}$/i.test(node.color) ? node.color : '#16233a';
      var nBg = typeof node.bg === 'string' && (node.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(node.bg)) ? node.bg : '';
      nodeEl.setAttribute('data-free-node', nodeId);
      nodeEl.setAttribute('data-free-kind', nodeKind);
      nodeEl.setAttribute('data-free-x', String(nx));
      nodeEl.setAttribute('data-free-y', String(ny));
      nodeEl.setAttribute('data-free-w', String(nw));
      nodeEl.setAttribute('data-free-h', String(nh));
      nodeEl.setAttribute('data-free-size', String(nSize));
      nodeEl.setAttribute('data-free-color', nColor);
      if (nBg) nodeEl.setAttribute('data-free-bg', nBg);
      nodeEl.setAttribute('draggable', 'false');
      nodeEl.style.left = nx + 'px';
      nodeEl.style.top = ny + 'px';
      nodeEl.style.width = nw + 'px';
      nodeEl.style.zIndex = String(4 + document.querySelectorAll('[data-free-node]').length);
      nodeEl.style.fontSize = nSize + 'px';
      nodeEl.style.color = nColor;
      if (nodeKind === 'button') nodeEl.style.height = nh + 'px';
      else nodeEl.style.minHeight = nh + 'px';
      if (nBg) nodeEl.style.backgroundColor = nBg;
      nodeEl.textContent = typeof node.text === 'string' ? node.text : '';
      document.body.appendChild(nodeEl);
      hideTip();
      hideCtxMenu();
      hideImgUi();
      hideFrame();
      showFreeFrame(nodeEl);
      if (nodeKind === 'button') openFreeBar(nodeEl);
      else startFreeEdit(nodeEl);
      return;
    }
    if (data.source === 'planora-insert-confirm' && typeof data.id === 'string') {
      var insertId = data.id.replace(/[^a-z0-9]/gi, '');
      if (!insertId || typeof data.src !== 'string' || (data.src.indexOf('data:image/') !== 0 && !/^https?:\\/\\//i.test(data.src))) return;
      if (document.querySelector('[data-img="insert.' + insertId + '"]')) return;
      var newImg = document.createElement('img');
      newImg.className = 'pl-free-img';
      newImg.src = data.src;
      newImg.alt = '';
      var px = Math.max(0, Math.round(Number(data.x) || 0));
      var py = Math.max(0, Math.round(Number(data.y) || 0));
      var pw = Math.max(24, Math.round(Number(data.w) || 320));
      var ph = Math.max(24, Math.round(Number(data.h) || 220));
      newImg.setAttribute('data-img', 'insert.' + insertId);
      newImg.setAttribute('data-free', '1');
      newImg.setAttribute('data-img-x', String(px));
      newImg.setAttribute('data-img-y', String(py));
      newImg.setAttribute('draggable', 'false');
      newImg.style.left = px + 'px';
      newImg.style.top = py + 'px';
      newImg.style.width = pw + 'px';
      newImg.style.height = ph + 'px';
      newImg.style.zIndex = String(3 + document.querySelectorAll('.pl-free-img').length);
      document.body.appendChild(newImg);
      hideTip();
      hideCtxMenu();
      selectImage(newImg);
    }
  });
  var imgDrag = null;
  function startImageMove(node, event) {
    if (active || imgDrag || freeEdit) return;
    if (!node || event.button !== 0) return;
    var target = node.getAttribute('data-img');
    if (!target) return;
    event.preventDefault();
    hideCtxMenu();
    var isFree = node.hasAttribute('data-free');
    var startX = event.clientX;
    var startY = event.clientY;
    var baseX = parseFloat(node.getAttribute('data-img-x') || '0') || 0;
    var baseY = parseFloat(node.getAttribute('data-img-y') || '0') || 0;
    var dx = baseX;
    var dy = baseY;
    var moved = false;
    selectImage(node);
    imgDrag = { target: target };
    document.body.classList.add('pl-img-dragging');
    function onDragMove(moveEvent) {
      var deltaX = moveEvent.clientX - startX;
      var deltaY = moveEvent.clientY - startY;
      if (!moved && Math.abs(deltaX) + Math.abs(deltaY) < 3) return;
      moved = true;
      if (isFree) {
        dx = Math.max(0, Math.min(Math.round(baseX + deltaX), Math.max(0, document.documentElement.scrollWidth - node.offsetWidth)));
        dy = Math.max(0, Math.min(Math.round(baseY + deltaY), Math.max(0, document.documentElement.scrollHeight - node.offsetHeight)));
        node.style.left = dx + 'px';
        node.style.top = dy + 'px';
        node.setAttribute('data-img-x', String(dx));
        node.setAttribute('data-img-y', String(dy));
      } else {
        dx = Math.round(baseX + deltaX);
        dy = Math.round(baseY + deltaY);
        var nodes = document.querySelectorAll('[data-img="' + target + '"]');
        for (var index = 0; index < nodes.length; index += 1) {
          var el = nodes[index];
          el.style.position = 'relative';
          el.style.left = dx + 'px';
          el.style.top = dy + 'px';
          el.style.zIndex = '2';
          el.setAttribute('data-img-x', String(dx));
          el.setAttribute('data-img-y', String(dy));
        }
      }
      showImgFrame(node);
    }
    function onDragUp() {
      window.removeEventListener('pointermove', onDragMove);
      window.removeEventListener('pointerup', onDragUp);
      window.removeEventListener('pointercancel', onDragUp);
      document.body.classList.remove('pl-img-dragging');
      imgDrag = null;
      if (!moved) return;
      var swallow = function (clickEvent) {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        document.removeEventListener('click', swallow, true);
      };
      document.addEventListener('click', swallow, true);
      setTimeout(function () { document.removeEventListener('click', swallow, true); }, 350);
      try {
        window.parent.postMessage({ source: 'planora-image-pos', target: target, dx: dx, dy: dy, sx: window.scrollX, sy: window.scrollY }, '*');
      } catch (error) {}
    }
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragUp);
    window.addEventListener('pointercancel', onDragUp);
  }
  document.addEventListener('pointerdown', function (event) {
    if (active || imgDrag || freeEdit) return;
    if (event.button !== 0) return;
    var node = event.target instanceof Element ? event.target.closest('[data-img]') : null;
    if (!node) return;
    if (event.target instanceof Element && event.target.closest('.pl-img-handle, .pl-img-btn, .pl-img-menu, .pl-img-frame, .pl-free-bar, .pl-ctx-menu, .pl-frame-move')) return;
    if (event.target instanceof Element && event.target.closest('[data-edit], a, button, input, textarea')) return;
    startImageMove(node, event);
  });
  var textDrag = null;
  document.addEventListener('pointerdown', function (event) {
    if (active || imgDrag || textDrag || freeDrag || freeEdit) return;
    if (event.button !== 0) return;
    if (event.pointerType && event.pointerType !== 'mouse') return;
    var node = event.target instanceof Element ? event.target : null;
    if (!node) return;
    if (node.closest('.pl-edit-frame, .pl-edit-bar, .pl-img-btn, .pl-img-menu, .pl-img-frame, .pl-free-frame, .pl-free-bar, .pl-ctx-menu')) return;
    var target = node.closest('[data-edit]');
    var btnHost = node.closest('[data-btn-style]');
    if (!target && !btnHost) return;
    hideImgUi();
    if (freeFrame.classList.contains('is-on') || freePinned) hideFreeUi();
    var ctx = contextFor(target || btnHost);
    var visual = ctx.visual;
    var baseDx = numAttr(visual, 'data-move-x');
    var baseDy = numAttr(visual, 'data-move-y');
    var startX = event.clientX;
    var startY = event.clientY;
    var moved = false;
    hideTip();
    placeFrame(visual);
    textDrag = visual;
    function onTextMove(moveEvent) {
      if (!moved && Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) < 3) return;
      if (!moved) {
        moved = true;
        document.body.classList.add('pl-edit-dragging');
        frame.classList.add('is-dragging');
      }
      if (moveEvent.cancelable) moveEvent.preventDefault();
      moveEvent.stopPropagation();
      clampMove(
        visual,
        Math.round(baseDx + moveEvent.clientX - startX),
        Math.round(baseDy + moveEvent.clientY - startY),
      );
      placeFrame(visual);
    }
    function onTextUp(upEvent) {
      window.removeEventListener('pointermove', onTextMove);
      window.removeEventListener('pointerup', onTextUp);
      window.removeEventListener('pointercancel', onTextUp);
      textDrag = null;
      document.body.classList.remove('pl-edit-dragging');
      frame.classList.remove('is-dragging');
      if (!moved) return;
      navGuardUntil = Date.now() + 450;
      if (upEvent.cancelable) upEvent.preventDefault();
      upEvent.stopPropagation();
      var swallow = function (clickEvent) {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        document.removeEventListener('click', swallow, true);
      };
      document.addEventListener('click', swallow, true);
      setTimeout(function () { document.removeEventListener('click', swallow, true); }, 350);
      var label = (ctx.label.textContent || '').replace(/\\s+/g, ' ').trim();
      post({
        key: ctx.key || ctx.styleKey,
        styleKey: ctx.styleKey || undefined,
        text: label,
        textChanged: false,
        move: { dx: numAttr(visual, 'data-move-x'), dy: numAttr(visual, 'data-move-y') },
        sx: window.scrollX,
        sy: window.scrollY,
      });
    }
    window.addEventListener('pointermove', onTextMove, { passive: false });
    window.addEventListener('pointerup', onTextUp);
    window.addEventListener('pointercancel', onTextUp);
  });
  document.addEventListener('dblclick', function (event) {
    var editable = event.target instanceof Element ? event.target.closest('[data-edit]') : null;
    if (active || freeEdit || editable) return;
    var node = event.target instanceof Element ? event.target.closest('[data-img]') : null;
    if (!node || node.hasAttribute('data-free')) return;
    var target = node.getAttribute('data-img');
    if (!target) return;
    try {
      window.parent.postMessage({ source: 'planora-image-pos', target: target, dx: 0, dy: 0, sx: window.scrollX, sy: window.scrollY }, '*');
    } catch (error) {}
  });

  function positionFreeBar() {
    if (!freeBar || !freeFrameHost) return;
    var rect = freeFrameHost.getBoundingClientRect();
    var barW = freeBar.offsetWidth || 300;
    var barH = freeBar.offsetHeight || 44;
    var x = rect.left + window.scrollX + Math.min(0, (rect.width - barW) / 2);
    var maxX = window.scrollX + document.documentElement.clientWidth - barW - 12;
    x = Math.max(window.scrollX + 12, Math.min(x, maxX));
    var y = rect.top + window.scrollY - barH - 38;
    if (y < window.scrollY + 8) y = rect.bottom + window.scrollY + 20;
    freeBar.style.left = x + 'px';
    freeBar.style.top = y + 'px';
  }
  function paintFreeBar() {
    if (!freeBar || !freeFrameHost) return;
    var el = freeFrameHost;
    var c = (el.getAttribute('data-free-color') || '').toLowerCase();
    var b = (el.getAttribute('data-free-bg') || '').toLowerCase();
    freeBar.querySelectorAll('[data-free-color-btn]').forEach(function (button) {
      button.classList.toggle('is-on', (button.getAttribute('data-free-color-btn') || '').toLowerCase() === c);
    });
    freeBar.querySelectorAll('[data-free-bg-btn]').forEach(function (button) {
      button.classList.toggle('is-on', (button.getAttribute('data-free-bg-btn') || '').toLowerCase() === b);
    });
    var tp = freeBar.querySelector('[data-free-text-pick]');
    if (tp && c) tp.value = c;
    var bp = freeBar.querySelector('[data-free-bg-pick]');
    if (bp && /^#[0-9a-f]{6}$/i.test(b)) bp.value = b;
  }
  function applyFreeStyle(patch) {
    if (!freeFrameHost) return;
    var el = freeFrameHost;
    var message = { source: 'planora-free-style', id: el.getAttribute('data-free-node'), sx: window.scrollX, sy: window.scrollY };
    if (patch.color && /^#[0-9a-f]{6}$/i.test(patch.color)) {
      el.style.color = patch.color;
      el.setAttribute('data-free-color', patch.color);
      message.color = patch.color;
      message.coalesce = 'free-style:color:' + el.getAttribute('data-free-node');
    }
    if (patch.bg && (patch.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(patch.bg))) {
      if (patch.bg === 'transparent') {
        el.style.backgroundColor = 'transparent';
        el.style.backgroundImage = 'none';
      } else {
        el.style.backgroundColor = patch.bg;
        el.style.backgroundImage = '';
      }      el.setAttribute('data-free-bg', patch.bg);
      message.bg = patch.bg;
      message.coalesce = 'free-style:bg:' + el.getAttribute('data-free-node');
    }
    paintFreeBar();
    showFreeFrame(el);
    positionFreeBar();
    postFree(message);
  }
  function openFreeBar(el) {
    freePinned = true;
    if (freeBar || !el) return;
    var bar = document.createElement('div');
    bar.className = 'pl-edit-bar pl-free-bar';
    bar.setAttribute('dir', document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr');
    var root = getComputedStyle(document.documentElement);
    var ink = '#16233a';
    var c1 = (root.getPropertyValue('--c1') || ink).trim() || ink;
    var isBtn = el.getAttribute('data-free-kind') === 'button';
    var textColors = isBtn ? ['#ffffff', '#16233a', c1] : ['#16233a', '#5c6b83', c1, '#ffffff'];
    var bgColors = ['#ffffff', '#16233a', c1, '#f2f6fc'];
    var curColor = el.getAttribute('data-free-color') || ink;
    var curBg = el.getAttribute('data-free-bg') || '';
    var doneLabel = isAr() ? 'تم' : isFr() ? 'OK' : 'Done';
    bar.innerHTML =
      '<div class="pl-edit-group"><span class="pl-edit-label">Text</span><div class="pl-edit-colors">' +
        textColors.map(function (color) {
          return '<button type="button" class="pl-edit-color" data-free-color-btn="' + color + '" style="background:' + color + '" title="' + color + '"></button>';
        }).join('') +
        '<label class="pl-edit-color pl-edit-custom" title="' + (isAr() ? 'لون نص مخصص' : 'Custom text color') + '"><input type="color" data-free-text-pick value="' + curColor + '"></label>' +
      '</div></div>' +
      '<span class="pl-edit-sep"></span>' +
      '<div class="pl-edit-group"><span class="pl-edit-label">BG</span><div class="pl-edit-colors">' +
        bgColors.map(function (color) {
          return '<button type="button" class="pl-edit-color" data-free-bg-btn="' + color + '" style="background:' + color + '" title="' + color + '"></button>';
        }).join('') +
        '<button type="button" class="pl-edit-color pl-edit-nobg" data-free-bg-btn="transparent" title="' + (isAr() ? 'بدون خلفية' : isFr() ? 'Sans arrière-plan' : 'No background') + '"></button>' +
        '<label class="pl-edit-color pl-edit-custom" title="' + (isAr() ? 'لون خلفية مخصص' : 'Custom background color') + '"><input type="color" data-free-bg-pick value="' + (/^#[0-9a-f]{6}$/i.test(curBg) ? curBg : '#ffffff') + '"></label>' +
      '</div></div>' +
      '<button type="button" class="pl-edit-done pl-free-done">' + doneLabel + '</button>';
    bar.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
    bar.addEventListener('mousedown', function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.pl-edit-custom') || target.tagName === 'INPUT') return;
      if (target.closest('button')) event.preventDefault();
    });
    bar.addEventListener('click', function (event) {
      var target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      var button = target.closest('button');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      if (button.classList.contains('pl-free-done')) { hideFreeUi(); return; }
      var tc = button.getAttribute('data-free-color-btn');
      if (tc) { applyFreeStyle({ color: tc }); return; }
      var bc = button.getAttribute('data-free-bg-btn');
      if (bc) applyFreeStyle({ bg: bc });
    });
    bar.addEventListener('change', function (event) {
      var target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.hasAttribute('data-free-text-pick')) applyFreeStyle({ color: target.value });
      else if (target.hasAttribute('data-free-bg-pick')) applyFreeStyle({ bg: target.value });
    });
    document.body.appendChild(bar);
    freeBar = bar;
    paintFreeBar();
    positionFreeBar();
  }
  function onFreeKey(event) {
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && (event.key === 'z' || event.key === 'Z')) {
      if (freeEdit && (freeEdit.el.textContent || '').replace(/\\u00a0/g, ' ') === (freeEdit.original || '').replace(/\\u00a0/g, ' ')) {
        event.preventDefault();
        sendUndoRequest();
      }
      return;
    }
    if (event.key === 'Enter') { event.preventDefault(); if (freeEdit) freeEdit.el.blur(); }
    else if (event.key === 'Escape') { event.preventDefault(); finishFreeEdit(false); }
  }
  function onFreeBlur() {
    if (freeDrag) return;
    finishFreeEdit(true);
  }
  function finishFreeEdit(save) {
    if (!freeEdit) return;
    var el = freeEdit.el;
    var original = freeEdit.original;
    el.removeEventListener('keydown', onFreeKey);
    el.removeEventListener('blur', onFreeBlur);
    el.removeAttribute('contenteditable');
    el.removeAttribute('spellcheck');
    el.classList.remove('pl-free-editing');
    freeEdit = null;
    if (!save) { el.textContent = original; showFreeFrame(el); openFreeBar(el); return; }
    var text = (el.textContent || '').replace(/\\u00a0/g, ' ').slice(0, 300);
    if (!text) { el.textContent = original; showFreeFrame(el); openFreeBar(el); return; }
    el.textContent = text;
    showFreeFrame(el);
    openFreeBar(el);
    if (text === (original || '').replace(/\\u00a0/g, ' ').slice(0, 300)) return;
    postFree({ source: 'planora-free-text', id: el.getAttribute('data-free-node'), text: text, sx: window.scrollX, sy: window.scrollY });
  }
  function startFreeEdit(el) {
    if (!el) return;
    if (active) finish(true);
    if (freeEdit) finishFreeEdit(true);
    hideImgUi();
    if (frame.classList.contains('is-on')) hideFrame();
    freePinned = true;
    removeFreeBar();
    freeEdit = { el: el, original: el.textContent || '' };
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    el.classList.add('pl-free-editing');
    el.addEventListener('keydown', onFreeKey);
    el.addEventListener('blur', onFreeBlur);
    el.focus();
    var range = document.createRange();
    range.selectNodeContents(el);
    var selection = window.getSelection();
    if (selection) { selection.removeAllRanges(); selection.addRange(range); }
    showFreeFrame(el);
  }
  freeDel.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    event.stopPropagation();
  });
  freeDel.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (freeFrameHost && isSelected('free', freeFrameHost)) requestDelete('free', freeFrameHost);
  });
  freeFrame.addEventListener('pointerdown', function (event) {
    var moveBtn = event.target instanceof Element ? event.target.closest('[data-frame-move]') : null;
    if (moveBtn) {
      if (!freeFrameHost) return;
      event.preventDefault();
      event.stopPropagation();
      if (freeEdit) finishFreeEdit(true);
      startFreeMove(freeFrameHost, event);
      return;
    }
    if (freeEdit) return;
    var handle = event.target instanceof Element ? event.target.closest('[data-img-corner]') : null;
    if (!handle || !freeFrameHost) return;
    event.preventDefault();
    event.stopPropagation();
    var host = freeFrameHost;
    var id = host.getAttribute('data-free-node');
    if (!id) return;
    var rect = host.getBoundingClientRect();
    var startW = Math.max(40, Math.round(rect.width));
    var startH = Math.max(20, Math.round(rect.height));
    var corner = handle.getAttribute('data-img-corner') || 'se';
    var startX = event.clientX;
    var startY = event.clientY;
    var startLeft = parseFloat(host.style.left) || 0;
    var startTop = parseFloat(host.style.top) || 0;
    var left = startLeft;
    var top = startTop;
    var currentW = startW;
    var currentH = startH;
    var moved = false;
    freeFrame.classList.add('is-dragging');
    document.body.classList.add('pl-edit-dragging');
    function onResizeMove(moveEvent) {
      var dx = moveEvent.clientX - startX;
      var dy = moveEvent.clientY - startY;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 2) return;
      moved = true;
      var w = startW + (corner.indexOf('e') > -1 ? dx : corner.indexOf('w') > -1 ? -dx : 0);
      var h = startH + (corner.indexOf('s') > -1 ? dy : corner.indexOf('n') > -1 ? -dy : 0);
      currentW = Math.max(40, Math.min(2400, Math.round(w)));
      currentH = Math.max(20, Math.min(1600, Math.round(h)));
      if (corner.indexOf('w') > -1) left = Math.max(0, Math.round(startLeft - (currentW - startW)));
      if (corner.indexOf('n') > -1) top = Math.max(0, Math.round(startTop - (currentH - startH)));
      host.style.width = currentW + 'px';
      host.style.minHeight = currentH + 'px';
      host.style.left = left + 'px';
      host.style.top = top + 'px';
      host.setAttribute('data-free-x', String(left));
      host.setAttribute('data-free-y', String(top));
      var live = host.getBoundingClientRect();
      freeFrame.style.left = (live.left + window.scrollX - 4) + 'px';
      freeFrame.style.top = (live.top + window.scrollY - 4) + 'px';
      freeFrame.style.width = (live.width + 8) + 'px';
      freeFrame.style.height = (live.height + 8) + 'px';
      freeChip.textContent = Math.round(live.width) + ' \u00d7 ' + Math.round(live.height) + ' px';
      positionFreeBar();
    }
    function onResizeUp() {
      window.removeEventListener('pointermove', onResizeMove);
      window.removeEventListener('pointerup', onResizeUp);
      window.removeEventListener('pointercancel', onResizeUp);
      freeFrame.classList.remove('is-dragging');
      document.body.classList.remove('pl-edit-dragging');
      if (!moved) return;
      postFree({ source: 'planora-free-size', id: id, w: currentW, h: currentH, x: left, y: top, sx: window.scrollX, sy: window.scrollY });
    }
    window.addEventListener('pointermove', onResizeMove);
    window.addEventListener('pointerup', onResizeUp);
    window.addEventListener('pointercancel', onResizeUp);
  });
  function startFreeMove(el, event) {
    if (active || imgDrag || textDrag || freeDrag || freeEdit) return;
    if (!el || event.button !== 0) return;
    event.preventDefault();
    hideCtxMenu();
    hideTip();
    hideImgUi();
    if (frame.classList.contains('is-on')) hideFrame();
    var baseX = numAttr(el, 'data-free-x');
    var baseY = numAttr(el, 'data-free-y');
    var startX = event.clientX;
    var startY = event.clientY;
    var dx = baseX;
    var dy = baseY;
    var moved = false;
    freeDrag = { el: el };
    freePinned = true;
    showFreeFrame(el);
    removeFreeBar();
    document.body.classList.add('pl-img-dragging');
    function onFreeMove(moveEvent) {
      var deltaX = moveEvent.clientX - startX;
      var deltaY = moveEvent.clientY - startY;
      if (!moved && Math.abs(deltaX) + Math.abs(deltaY) < 3) return;
      moved = true;
      dx = Math.max(0, Math.min(Math.round(baseX + deltaX), Math.max(0, document.documentElement.scrollWidth - el.offsetWidth)));
      dy = Math.max(0, Math.min(Math.round(baseY + deltaY), Math.max(0, document.documentElement.scrollHeight - el.offsetHeight)));
      el.style.left = dx + 'px';
      el.style.top = dy + 'px';
      el.setAttribute('data-free-x', String(dx));
      el.setAttribute('data-free-y', String(dy));
      showFreeFrame(el);
    }
    function onFreeUp() {
      window.removeEventListener('pointermove', onFreeMove);
      window.removeEventListener('pointerup', onFreeUp);
      window.removeEventListener('pointercancel', onFreeUp);
      document.body.classList.remove('pl-img-dragging');
      freeDrag = null;
      if (!moved) { showFreeFrame(el); openFreeBar(el); return; }
      var swallow = function (clickEvent) {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        document.removeEventListener('click', swallow, true);
      };
      document.addEventListener('click', swallow, true);
      setTimeout(function () { document.removeEventListener('click', swallow, true); }, 350);
      showFreeFrame(el);
      openFreeBar(el);
      postFree({ source: 'planora-free-pos', id: el.getAttribute('data-free-node'), x: dx, y: dy, sx: window.scrollX, sy: window.scrollY });
    }
    window.addEventListener('pointermove', onFreeMove);
    window.addEventListener('pointerup', onFreeUp);
    window.addEventListener('pointercancel', onFreeUp);
  }
  document.addEventListener('pointerdown', function (event) {
    if (active || imgDrag || textDrag || freeDrag || freeEdit) return;
    if (event.button !== 0) return;
    var node = event.target instanceof Element ? event.target : null;
    if (!node) return;
    if (node.closest('.pl-edit-frame, .pl-edit-bar, .pl-img-btn, .pl-img-menu, .pl-img-frame, .pl-free-frame, .pl-free-bar, .pl-ctx-menu')) return;
    var el = node.closest('[data-free-node]');
    if (!el) return;
    startFreeMove(el, event);
  });

  function hideTip() {
    tip.classList.remove('is-on');
  }
  function placeTip(el) {
    var rect = el.getBoundingClientRect();
    var anchor = rect;
    var header = el.closest('header');
    if (header) anchor = header.getBoundingClientRect();
    tip.classList.add('is-on');
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var maxX = window.scrollX + document.documentElement.clientWidth - tw - 12;
    var x = Math.max(window.scrollX + 12, Math.min(rect.left + window.scrollX + (rect.width - tw) / 2, maxX));
    var y = anchor.bottom + window.scrollY + 10;
    if (y + th > window.scrollY + document.documentElement.clientHeight - 8) {
      y = anchor.top + window.scrollY - th - 10;
    }
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }

  function parseStyle(el, attribute) {
    try { return JSON.parse(el.getAttribute(attribute || 'data-edit-style') || '{}'); } catch (error) { return {}; }
  }
  function numAttr(el, name) {
    var value = parseFloat(el.getAttribute(name) || '0');
    return isNaN(value) ? 0 : value;
  }
  function contextFor(host) {
    var btn = host.matches('[data-btn-style]') ? host : host.closest('[data-btn-style]');
    var visual = btn || host;
    var label = btn ? (btn.querySelector('[data-edit]') || btn) : host;
    var styleKey = btn ? btn.getAttribute('data-btn-style') : null;
    var key = (label.getAttribute('data-edit')) || styleKey;
    var preset = btn ? parseStyle(btn, 'data-btn-style-style') : parseStyle(host, 'data-edit-style');
    return { host: host, visual: visual, label: label, key: key, styleKey: styleKey, preset: preset };
  }
  function paintEditChip(el) {
    var label = el.matches('[data-btn-style]') ? (el.querySelector('[data-edit]') || el) : el;
    editChip.textContent = Math.round(parseFloat(getComputedStyle(label).fontSize) || 16) + ' px';
  }
  function placeFrame(el) {
    if (!el) return;
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) { hideFrame(); return; }
    frame.style.left = (rect.left + window.scrollX - 3) + 'px';
    frame.style.top = (rect.top + window.scrollY - 3) + 'px';
    frame.style.width = (rect.width + 6) + 'px';
    frame.style.height = (rect.height + 6) + 'px';
    frame.classList.add('is-on');
    frame.classList.toggle('is-editing', Boolean(active));
    paintEditChip(el);
    if (frameSelectedHost && frameSelectedHost !== el) frameSelectedHost.classList.remove('pl-edit-selected');
    el.classList.add('pl-edit-selected');
    frameSelectedHost = el;
    frameHost = el;
    markSelected('text', el);
  }
  function hideFrame() {
    frame.classList.remove('is-on');
    frame.classList.remove('is-editing');
    if (frameSelectedHost) frameSelectedHost.classList.remove('pl-edit-selected');
    frameSelectedHost = null;
    frameHost = null;
    clearSelected('text');
  }
  function post(message) {
    message.source = 'planora-edit';
    try { window.parent.postMessage(message, '*'); } catch (error) {}
  }
  function clampMove(visual, dx, dy) {
    visual.style.position = 'relative';
    visual.style.left = dx + 'px';
    visual.style.top = dy + 'px';
    var rect = visual.getBoundingClientRect();
    var leftInDoc = rect.left + window.scrollX;
    var topInDoc = rect.top + window.scrollY;
    var maxLeft = Math.max(2, document.documentElement.scrollWidth - rect.width - 2);
    var maxTop = Math.max(2, document.documentElement.scrollHeight - rect.height - 2);
    if (leftInDoc < 2) dx += Math.round(2 - leftInDoc);
    else if (leftInDoc > maxLeft) dx -= Math.round(leftInDoc - maxLeft);
    if (topInDoc < 2) dy += Math.round(2 - topInDoc);
    else if (topInDoc > maxTop) dy -= Math.round(topInDoc - maxTop);
    visual.style.left = dx + 'px';
    visual.style.top = dy + 'px';
    visual.setAttribute('data-move-x', String(dx));
    visual.setAttribute('data-move-y', String(dy));
    return { dx: dx, dy: dy };
  }
  function beginDrag(ctx, mode, event, corner) {
    var visual = ctx.visual;
    var startX = event.clientX;
    var startY = event.clientY;
    var session = Boolean(active) && (active.el === ctx.label || active.styleEl === visual || active.key === ctx.key);
    var baseDx = 0;
    var baseDy = 0;
    if (mode === 'move') {
      if (session && active.move) {
        baseDx = active.move.dx;
        baseDy = active.move.dy;
      } else {
        baseDx = numAttr(visual, 'data-move-x');
        baseDy = numAttr(visual, 'data-move-y');
      }
    }
    var startSize = parseFloat(getComputedStyle(visual).fontSize) || 16;
    var currentSize = startSize;
    var moved = false;
    hideTip();
    navGuardUntil = Date.now() + 650;
    document.body.classList.add('pl-edit-dragging');
    frame.classList.add('is-dragging');
    function onMove(moveEvent) {
      if (moveEvent.cancelable) moveEvent.preventDefault();
      moveEvent.stopPropagation();
      if (!moved && Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) < 2) return;
      moved = true;
      if (mode === 'move') {
        var pos = clampMove(
          visual,
          Math.round(baseDx + moveEvent.clientX - startX),
          Math.round(baseDy + moveEvent.clientY - startY),
        );
        if (session) active.move = pos;
      } else {
        var axisX = corner ? (corner.indexOf('e') > -1 ? 1 : corner.indexOf('w') > -1 ? -1 : 0) : 0;
        var axisY = corner ? (corner.indexOf('s') > -1 ? 1 : corner.indexOf('n') > -1 ? -1 : 0) : 1;
        var delta = (moveEvent.clientX - startX) * axisX + (moveEvent.clientY - startY) * axisY;
        var rawSize = startSize + delta * 0.25;
        currentSize = Math.max(8, Math.min(120, Math.round(rawSize * 10) / 10));
        visual.style.fontSize = currentSize + 'px';
        if (session) {
          active.style.sizePx = Math.round(currentSize);
          active.style.size = undefined;
          if (active.bar) paint();
        } else {
          ctx.preset.sizePx = Math.round(currentSize);
          ctx.preset.size = undefined;
        }
      }
      placeFrame(session ? (active.styleEl || active.el) : visual);
      if (session) positionBar();
    }
    function onUp(upEvent) {
      if (upEvent.cancelable) upEvent.preventDefault();
      upEvent.stopPropagation();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      navGuardUntil = Date.now() + 450;
      document.body.classList.remove('pl-edit-dragging');
      frame.classList.remove('is-dragging');
      if (!moved || (session && mode !== 'move')) return;
      var label = (ctx.label.textContent || '').replace(/\\s+/g, ' ').trim();
      if (mode === 'move') {
        post({
          key: ctx.key || ctx.styleKey,
          styleKey: ctx.styleKey || undefined,
          text: label,
          textChanged: false,
          move: { dx: numAttr(visual, 'data-move-x'), dy: numAttr(visual, 'data-move-y') },
          sx: window.scrollX,
          sy: window.scrollY,
        });
        return;
      }
      var style = {
        size: ctx.preset.size,
        sizePx: Math.round(currentSize),
        color: ctx.preset.color,
        bg: ctx.preset.bg,
        dir: ctx.preset.dir,
        lang: ctx.preset.lang,
      };
      post({
        key: ctx.key || ctx.styleKey,
        styleKey: ctx.styleKey || undefined,
        text: label,
        textChanged: false,
        style: style,
        sx: window.scrollX,
        sy: window.scrollY,
      });
    }
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  frameDel.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    event.stopPropagation();
  });
  frameDel.addEventListener('click', function (event) {
    event.preventDefault();
    event.stopPropagation();
    if (active) { requestDelete('edit', active.styleEl || active.el); return; }
    if (frameHost && isSelected('text', frameHost)) requestDelete('edit', frameHost);
  });
  frame.addEventListener('pointerdown', function (event) {
    var moveBtn = event.target instanceof Element ? event.target.closest('[data-frame-move]') : null;
    var handle = event.target instanceof Element ? event.target.closest('[data-edit-corner]') : null;
    if (!moveBtn && !handle) return;
    event.preventDefault();
    event.stopPropagation();
    var host = active ? (active.styleEl || active.el) : frameHost;
    if (!host) return;
    var ctx;
    if (active) {
      ctx = { host: host, visual: active.styleEl || active.el, label: active.el, key: active.key, styleKey: active.styleKey, preset: active.style };
    } else {
      ctx = contextFor(host);
    }
    if (moveBtn) {
      if (active) finish(true);
      beginDrag(ctx, 'move', event);
      return;
    }
    beginDrag(ctx, 'size', event, handle.getAttribute('data-edit-corner') || 'se');
  });
  function positionBar() {
    if (!active || !active.bar) return;
    var rect = active.el.getBoundingClientRect();
    var bar = active.bar;
    var barW = bar.offsetWidth || 330;
    var barH = bar.offsetHeight || 44;
    var x = rect.left + window.scrollX + Math.min(0, (rect.width - barW) / 2);
    var maxX = window.scrollX + document.documentElement.clientWidth - barW - 12;
    x = Math.max(window.scrollX + 12, Math.min(x, maxX));
    var y = rect.top + window.scrollY - barH - 38;
    if (y < window.scrollY + 8) y = rect.bottom + window.scrollY + 18;
    bar.style.left = x + 'px';
    bar.style.top = y + 'px';
  }
  function paint() {
    if (!active) return;
    var visual = active.styleEl || active.el;
    var st = active.style;
    visual.style.fontSize = st.sizePx ? st.sizePx + 'px' : st.size === 's' ? '.85em' : st.size === 'l' ? '1.2em' : '';
    visual.style.color = st.color || '';
    if (st.bg === 'transparent') {
      visual.style.backgroundColor = 'transparent';
      visual.style.backgroundImage = 'none';
    } else {
      visual.style.backgroundColor = st.bg || '';
      visual.style.backgroundImage = '';
    }
    if (!active.styleEl) visual.style.borderRadius = st.bg && st.bg !== 'transparent' ? '6px' : '';
    var langDir = st.lang === 'ar' ? 'rtl' : st.lang ? 'ltr' : '';
    visual.style.direction = langDir || st.dir || '';
    if (!active.bar) return;
    var bar = active.bar;
    bar.querySelectorAll('[data-size]').forEach(function (button) {
      button.classList.toggle('is-on', !st.sizePx && (button.getAttribute('data-size') || 'm') === (st.size || 'm'));
    });
    var sizePx = bar.querySelector('[data-size-px]');
    if (sizePx && document.activeElement !== sizePx) sizePx.value = st.sizePx || '';
    var textColor = bar.querySelector('[data-text-color]');
    if (textColor && st.color) textColor.value = st.color;
    var bgColor = bar.querySelector('[data-bg-color]');
    if (bgColor && st.bg && /^#[0-9a-f]{6}$/i.test(st.bg)) bgColor.value = st.bg;
    bar.querySelectorAll('[data-color]').forEach(function (button) {
      button.classList.toggle('is-on', (button.getAttribute('data-color') || '').toLowerCase() === (st.color || '').toLowerCase());
    });
    bar.querySelectorAll('[data-bg]').forEach(function (button) {
      button.classList.toggle('is-on', (button.getAttribute('data-bg') || '').toLowerCase() === (st.bg || '').toLowerCase());
    });
  }
  function commitActiveStyle(prop) {
    if (!active) return;
    var el = active.el;
    var key = active.key || active.styleKey;
    if (!key) return;
    var st = active.style;
    post({
      key: key,
      styleKey: active.styleKey || undefined,
      text: (el.textContent || '').replace(/\\u00a0/g, ' ').slice(0, 300) || active.originalText || '-',
      textChanged: false,
      style: { size: st.size, sizePx: st.sizePx, color: st.color, bg: st.bg, dir: st.dir, lang: st.lang },
      coalesce: 'tool-style:' + (prop || 'style') + ':' + key,
      sx: window.scrollX,
      sy: window.scrollY,
    });
  }
  function buildBar() {
    var bar = document.createElement('div');
    bar.className = 'pl-edit-bar';
    bar.setAttribute('dir', document.documentElement.getAttribute('dir') === 'rtl' ? 'rtl' : 'ltr');
    var root = getComputedStyle(document.documentElement);
    var ink = '#16233a';
    var muted = '#5c6b83';
    var c1 = (root.getPropertyValue('--c1') || ink).trim() || ink;
    var textColors = [ink, muted, c1];
    var bgColors = ['#ffffff', '#f2f6fc', c1];
    bar.innerHTML =
      '<div class="pl-edit-group">' +
        '<button type="button" class="pl-edit-btn" data-size="s" title="صغير">ص</button>' +
        '<button type="button" class="pl-edit-btn" data-size="m" title="وسط">م</button>' +
        '<button type="button" class="pl-edit-btn" data-size="l" title="كبير">ك</button>' +
        '<input type="number" class="pl-edit-size" data-size-px min="8" max="120" step="1" placeholder="px" title="حجم مخصص (px)" />' +
      '</div>' +
      '<span class="pl-edit-sep"></span>' +
      '<div class="pl-edit-group">' +
        '<span class="pl-edit-label">Text</span>' +
        '<div class="pl-edit-colors">' +
          textColors.map(function (color) {
            return '<button type="button" class="pl-edit-color" data-color="' + color + '" style="background:' + color + '" title="' + color + '"></button>';
          }).join('') +
          '<label class="pl-edit-color pl-edit-custom" title="لون نص مخصص"><input type="color" data-text-color value="' + (active.style.color || ink) + '"></label>' +
        '</div>' +
      '</div>' +
      '<span class="pl-edit-sep"></span>' +
      '<div class="pl-edit-group">' +
        '<span class="pl-edit-label">BG</span>' +
        '<div class="pl-edit-colors">' +
          bgColors.map(function (color) {
            return '<button type="button" class="pl-edit-color" data-bg="' + color + '" style="background:' + color + '" title="' + color + '"></button>';
          }).join('') +
          '<button type="button" class="pl-edit-color pl-edit-nobg" data-bg="transparent" title="' + (isAr() ? 'بدون خلفية' : isFr() ? 'Sans arrière-plan' : 'No background') + '"></button>' +
          '<label class="pl-edit-color pl-edit-custom" title="لون خلفية مخصص"><input type="color" data-bg-color value="' + (/^#[0-9a-f]{6}$/i.test(active.style.bg || '') ? active.style.bg : '#ffffff') + '"></label>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="pl-edit-btn pl-edit-movechip" data-move-chip title="' + (isAr() ? 'اسحب لتحريك العنصر' : isFr() ? 'Glisser pour déplacer' : 'Drag to move element') + '">✥</button>' +
      '<button type="button" class="pl-edit-done">تم</button>';
    bar.addEventListener('mousedown', function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('.pl-edit-custom') || target.tagName === 'INPUT') return;
      if (target.closest('button')) event.preventDefault();
    });
    bar.addEventListener('pointerdown', function (event) {
      if (!active || !(event.target instanceof Element)) return;
      var chip = event.target.closest('[data-move-chip]');
      if (!chip) return;
      event.preventDefault();
      event.stopPropagation();
      beginDrag(
        {
          host: active.styleEl || active.el,
          visual: active.styleEl || active.el,
          label: active.el,
          key: active.key,
          styleKey: active.styleKey,
          preset: active.style,
        },
        'move',
        event,
      );
    });
    bar.addEventListener('click', function (event) {
      if (!active || !(event.target instanceof Element)) return;
      var button = event.target.closest('button');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      if (button.hasAttribute('data-size')) {
        var size = button.getAttribute('data-size');
        active.style.size = size === 'm' ? undefined : size;
        active.style.sizePx = undefined;
        paint();
        commitActiveStyle('size');
        return;
      }
      if (button.hasAttribute('data-color')) { active.style.color = button.getAttribute('data-color'); paint(); commitActiveStyle('color'); return; }
      if (button.hasAttribute('data-bg')) { active.style.bg = button.getAttribute('data-bg'); paint(); commitActiveStyle('bg'); return; }
      if (button.classList.contains('pl-edit-done')) finish(true);
    });
    bar.addEventListener('input', function (event) {
      var target = event.target;
      if (!active || !(target instanceof HTMLInputElement)) return;
      if (target.hasAttribute('data-text-color')) {
        active.style.color = target.value;
        paint();
        commitActiveStyle('color');
        return;
      }
      if (target.hasAttribute('data-bg-color')) {
        active.style.bg = target.value;
        paint();
        commitActiveStyle('bg');
        return;
      }
      if (target.hasAttribute('data-size-px')) {
        var value = parseInt(target.value, 10);
        if (!isNaN(value)) {
          active.style.sizePx = Math.max(8, Math.min(120, value));
          active.style.size = undefined;
          paint();
          commitActiveStyle('size');
        }
      }
    });
    return bar;
  }
  function clearToolbar() {
    if (active && active.bar && active.bar.parentNode) active.bar.parentNode.removeChild(active.bar);
    if (active) active.bar = null;
  }
  function finish(save) {
    if (!active) return;
    navGuardUntil = Date.now() + 500;
    var el = active.el;
    var visual = active.styleEl || el;
    var key = active.key;
    var styleKey = active.styleKey;
    var originalText = active.originalText;
    var originalStyle = active.originalStyle;
    var originalBtnStyle = active.originalBtnStyle;
    var startMoveX = active.startMoveX || 0;
    var startMoveY = active.startMoveY || 0;
    var move = active.move;
    var st = active.style;
    clearToolbar();
    active = null;
    frame.classList.remove('is-editing');
    el.removeAttribute('contenteditable');
    el.removeAttribute('spellcheck');
    el.removeEventListener('keydown', onKey);
    el.removeEventListener('blur', onBlur);
    if (!save) {
      el.textContent = originalText;
      if (originalStyle === null) el.removeAttribute('style'); else el.setAttribute('style', originalStyle);
      if (styleKey) {
        if (originalBtnStyle === null) visual.removeAttribute('style'); else visual.setAttribute('style', originalBtnStyle);
      }
      visual.setAttribute('data-move-x', String(startMoveX));
      visual.setAttribute('data-move-y', String(startMoveY));
      if (frame.classList.contains('is-on')) placeFrame(visual);
      return;
    }
    var text = (el.textContent || '').replace(/\\u00a0/g, ' ').slice(0, 300);
    if (!text) { el.textContent = originalText; return; }
    el.textContent = text;
    var unchanged = text === (originalText || '').replace(/\\u00a0/g, ' ').slice(0, 300);
    try {
      window.parent.postMessage(
        {
          source: 'planora-edit',
          key: key || styleKey,
          styleKey: styleKey || undefined,
          text: text,
          textChanged: !unchanged,
          style: st,
          move: move || undefined,
          sx: window.scrollX,
          sy: window.scrollY,
        },
        '*',
      );
    } catch (error) {}
    if (frame.classList.contains('is-on')) placeFrame(visual);
  }
  function onKey(event) {
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && (event.key === 'z' || event.key === 'Z')) {
      if (active && (active.el.textContent || '').replace(/\\u00a0/g, ' ') === (active.originalText || '').replace(/\\u00a0/g, ' ')) {
        event.preventDefault();
        sendUndoRequest();
      }
      return;
    }
    if (event.key === 'Enter') { event.preventDefault(); if (active) active.el.blur(); }
    else if (event.key === 'Escape') { event.preventDefault(); finish(false); }
  }
  function onBlur(event) {
    if (frame.classList.contains('is-dragging') || document.body.classList.contains('pl-edit-dragging')) return;
    if (
      active &&
      event.relatedTarget instanceof Node &&
      ((active.bar && active.bar.contains(event.relatedTarget)) || frame.contains(event.relatedTarget))
    ) {
      return;
    }
    finish(true);
  }
  function startEdit(target) {
    if (active && active.el !== target) finish(true);
    if (active) return;
    hideTip();
    var btnHost = target.closest('[data-btn-style]');
    var styleEl = btnHost || target;
    var preset = btnHost ? parseStyle(btnHost, 'data-btn-style-style') : parseStyle(target);
    active = {
      el: target,
      styleEl: btnHost || null,
      key: target.getAttribute('data-edit') || (btnHost ? btnHost.getAttribute('data-btn-style') : null),
      styleKey: btnHost ? btnHost.getAttribute('data-btn-style') : null,
      originalText: target.textContent || '',
      originalStyle: target.getAttribute('style'),
      originalBtnStyle: btnHost ? (btnHost === target ? target.getAttribute('style') : btnHost.getAttribute('style')) : null,
      startMoveX: numAttr(styleEl, 'data-move-x'),
      startMoveY: numAttr(styleEl, 'data-move-y'),
      style: { size: preset.size, sizePx: preset.sizePx, color: preset.color, bg: preset.bg, dir: preset.dir, lang: preset.lang },
      bar: null
    };
    target.setAttribute('contenteditable', 'true');
    target.setAttribute('spellcheck', 'false');
    target.addEventListener('keydown', onKey);
    target.addEventListener('blur', onBlur);
    target.focus();
    var range = document.createRange();
    range.selectNodeContents(target);
    var selection = window.getSelection();
    if (selection) { selection.removeAllRanges(); selection.addRange(range); }
    var bar = buildBar();
    document.body.appendChild(bar);
    active.bar = bar;
    paint();
    positionBar();
    placeFrame(styleEl);
  }
  document.addEventListener('mouseover', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    if (active) {
      placeFrame(active.styleEl || active.el);
      return;
    }
    if (frameHost || imgPinned || freePinned || freeEdit || freeDrag) return;
    var target = node ? node.closest('[data-edit]') : null;
    if (!target) { hideTip(); return; }
    placeTip(target);
  });
  document.addEventListener('mouseout', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    var from = node ? node.closest('[data-edit]') : null;
    if (!from) return;
    var to = event.relatedTarget;
    if (to instanceof Element && (from.contains(to) || to.closest('[data-edit]') === from)) return;
    hideTip();
  });
  document.addEventListener('click', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    if (!node) return;
    if (freeEdit && freeEdit.el.contains(node)) return;
    var inUi = node.closest('.pl-edit-frame') || node.closest('.pl-edit-bar') || node.closest('.pl-free-bar');
    if (Date.now() < navGuardUntil && !inUi && node.closest('a, .site-head button, .site-head .cart-chip, footer a, footer button')) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (inUi || node.closest('.pl-img-btn') || node.closest('.pl-img-menu') || node.closest('.pl-img-frame') || node.closest('.pl-ctx-menu') || node.closest('.pl-free-frame')) return;
    if (active && active.bar && active.bar.contains(node)) return;
    var freeEl = node.closest('[data-free-node]');
    if (freeEl) {
      if (active) finish(true);
      hideTip();
      hideImgUi();
      if (frame.classList.contains('is-on')) hideFrame();
      freePinned = true;
      showFreeFrame(freeEl);
      if (freeEl.getAttribute('data-free-kind') === 'button') openFreeBar(freeEl);
      else startFreeEdit(freeEl);
      return;
    }
    var target = node.closest('[data-edit]');
    if (!target) {
      var host = node.closest('[data-btn-style]');
      if (host) target = host.querySelector('[data-edit]') || host.firstElementChild || host;
    }
    if (!target) {
      var clickedImg = node.closest('[data-img]');
      if (clickedImg) {
        if (active) {
          event.preventDefault();
          event.stopPropagation();
          finish(true);
        }
        selectImage(clickedImg);
        return;
      }
      if (active) {
        event.preventDefault();
        event.stopPropagation();
        finish(true);
        hideFrame();
      } else {
        if (freeEdit) finishFreeEdit(true);
        hideTip();
        if (frame.classList.contains('is-on')) hideFrame();
        if (freeFrame.classList.contains('is-on') || freePinned) hideFreeUi();
        if (imgPinned) hideImgUi();
      }
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    hideTip();
    if (active && active.el === target) return;
    if (freeEdit) finishFreeEdit(true);
    if (freeFrame.classList.contains('is-on') || freePinned) hideFreeUi();
    if (imgPinned) hideImgUi();
    startEdit(target);
  }, true);
  document.addEventListener('dblclick', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    if (!node || node.closest('.pl-edit-frame') || node.closest('.pl-edit-bar') || node.closest('.pl-free-frame') || node.closest('.pl-free-bar')) return;
    var freeEl = node.closest('[data-free-node]');
    if (freeEl) {
      event.preventDefault();
      event.stopPropagation();
      hideTip();
      if (freeEl.getAttribute('data-free-kind') === 'button') {
        freePinned = true;
        showFreeFrame(freeEl);
        openFreeBar(freeEl);
        return;
      }
      startFreeEdit(freeEl);
      return;
    }
    var target = node.closest('[data-edit]');
    if (!target) {
      var host = node.closest('[data-btn-style]');
      if (host) target = host.querySelector('[data-edit]') || host.firstElementChild || host;
    }
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    hideTip();
    if (active && active.el === target) return;
    if (freeEdit) finishFreeEdit(true);
    startEdit(target);
  }, true);
  document.addEventListener('keydown', function (event) {
    if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
    if (event.key !== 'z' && event.key !== 'Z') return;
    if (event.defaultPrevented) return;
    var target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    sendUndoRequest();
  }, true);
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (active || freeEdit) return;
    var target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (freeFrameHost && isSelected('free', freeFrameHost)) {
      event.preventDefault();
      requestDelete('free', freeFrameHost);
      return;
    }
    if (imgFrameHost && isSelected('img', imgFrameHost)) {
      event.preventDefault();
      requestDelete('img', imgFrameHost);
      return;
    }
    if (frameHost && isSelected('text', frameHost)) {
      event.preventDefault();
      requestDelete('edit', frameHost);
    }
  }, true);
  document.addEventListener('dragstart', function (event) {
    var node = event.target instanceof Element ? event.target : null;
    if (!node) return;
    if (Date.now() < navGuardUntil || node.closest('[data-edit]') || node.closest('[data-btn-style]')) {
      event.preventDefault();
    }
  }, true);
  function refreshFrame() {
    if (imgFrameHost && isSelected('img', imgFrameHost) && !imgDrag) { showImgFrame(imgFrameHost); placeImgBtn(imgFrameHost); }
    if (active) placeFrame(active.styleEl || active.el);
    else if (frameHost && isSelected('text', frameHost)) placeFrame(frameHost);
    if (freeFrameHost && isSelected('free', freeFrameHost) && !freeDrag && !freeEdit) {
      showFreeFrame(freeFrameHost);
      positionFreeBar();
    }
  }
  window.addEventListener('scroll', function () {
    hideTip();
    positionBar();
    refreshFrame();
  }, true);
  window.addEventListener('resize', function () {
    hideTip();
    positionBar();
    refreshFrame();
  });
})();`;

  if (mode === 'file') {
    return {
      html: `<!doctype html>
<html ${htmlMeta}>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="generator" content="Planora · React (JSX) + JavaScript + HTML5 + CSS" />
  <title>${esc(texts.title)}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body class="layout-${layoutId}">
${markup}
<script src="script.js"></script>
</body>
</html>`,
      css: siteStyles(site, project.templateId),
      js,
      jsx: htmlToJsxComponent(markup),
    };
  }

  return {
    html: `<!doctype html>
<html ${htmlMeta}>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(texts.title)}</title>
  <style>${siteStyles(site, project.templateId)}</style>
</head>
<body class="layout-${layoutId}">
${markup}
<script>${js}${editBridge}</script>
</body>
</html>`,
    css: '',
    js: '',
  };
}

export function estimatePreviewSize(project: Project): number {
  const parts = renderSite(project, 'preview');
  return parts.html.length + project.code.html.length + project.code.css.length + project.code.js.length;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const value = hex.trim().replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const channel = (value: number): number => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

function contrastWithWhite(hex: string): number {
  const l = luminance(hex);
  return (1.05) / (l + 0.05);
}

export function runSiteChecks(project: Project, lang: Lang): CheckResult[] {
  const { site, description, wireframe } = project;
  const texts = site.texts[site.lang];
  const results: CheckResult[] = [];
  const ok = (text: string): void => {
    results.push({ level: 'ok', text });
  };
  const warn = (text: string): void => {
    results.push({ level: 'warn', text });
  };

  if (texts.title.trim().length >= 3) ok(L(lang, 'Page title is set.', 'عنوان الصفحة موجود.'));
  else warn(L(lang, 'Add a page title (at least 3 characters).', 'أضف عنوانًا للصفحة (3 أحرف على الأقل).'));

  if (texts.headline.trim().length >= 8) ok(L(lang, 'Hero headline is clear enough to scan.', 'عنوان الواجهة واضح وقابل للقراءة السريعة.'));
  else warn(L(lang, 'The hero headline is very short.', 'عنوان الواجهة قصير جدًا.'));

  if ((description.trim() || texts.body.trim()).length >= 20)
    ok(L(lang, 'Project description gives the page context.', 'وصف المشروع يمنح الصفحة سياقًا.'));
  else warn(L(lang, 'Add a project description of 20+ characters.', 'أضف وصفًا للمشروع لا يقل عن 20 حرفًا.'));

  if (texts.cta.trim().length > 0) ok(L(lang, 'Call-to-action text is present.', 'نص زر الإجراء موجود.'));
  else warn(L(lang, 'The call-to-action button has no text.', 'زر الإجراء بدون نص.'));

  const ratio = contrastWithWhite(site.primaryColor);
  if (ratio >= 3)
    ok(L(lang, `Button contrast is ${ratio.toFixed(1)}:1 against white text.`, `تباين الزر ${ratio.toFixed(1)}:1 مع النص الأبيض.`));
  else
    warn(
      L(
        lang,
        `Low button contrast (${ratio.toFixed(1)}:1). Darken the primary color.`,
        `تباين الزر منخفض (${ratio.toFixed(1)}:1). اجعل اللون الأساسي أغمق.`,
      ),
    );

  if (site.heroDataUrl || site.logoDataUrl || site.galleryDataUrls.some(Boolean))
    ok(L(lang, 'Branding assets are attached.', 'أصول الهوية مرفقة.'));
  else warn(L(lang, 'No logo or hero image uploaded yet.', 'لم يتم رفع لوجو أو صورة واجهة بعد.'));

  if (wireframe.length >= 3)
    ok(L(lang, `The wireframe defines ${wireframe.length} sections.`, `يحدد التخطيط ${wireframe.length} أقسام.`));
  else warn(L(lang, 'Keep at least three sections in the wireframe.', 'احتفظ بثلاثة أقسام على الأقل في التخطيط.'));

  return results;
}

export interface ExportEntry {
  name: string;
  text?: string;
  dataUrl?: string;
}

function stripVisitorLangControl(html: string): string {
  return html
    .replace(/<div\b[^>]*class=["'][^"']*lang-switch[^"']*["'][^>]*>[\s\S]*?<\/div>\s*/gi, '')
    .replace(
      /<(?:button|a)\b[^>]*\bdata-(?:set|switch)-lang\b[^>]*>[\s\S]*?<\/(?:button|a)>\s*/gi,
      '',
    );
}

// Export-only hardening: the standalone file must never show scrollbars or
// scroll arrows under the hero/sections, and the nav needs safe space below it.
function withExportFixes(css: string): string {
  // Normalize every explicit scroll overflow declaration, including x/y axes.
  const sanitized = css.replace(
    /\boverflow(-[xy])?\s*:\s*scroll\b/gi,
    (_match, axis: string | undefined) => `overflow${axis ?? ''}: hidden`,
  );

  return `${sanitized}

/* Planora standalone export fixes */
html, body {
  max-width: 100%;
  overflow-x: hidden !important;
}
.hero, section, .wrap {
  max-width: 100%;
  overflow-x: hidden !important;
}
.hero, .poster-media, .hero-media, .tile {
  overflow: hidden;
}
.site-head {
  margin-bottom: 24px !important;
}
`;
}

function standaloneSiteHtml(project: Project, site: ReturnType<typeof renderSite>): string {
  const withCss = /<link\b[^>]*href=["']style\.css["'][^>]*>/i.test(site.html)
    ? site.html.replace(/<link\b[^>]*href=["']style\.css["'][^>]*>/i, `<style>${withExportFixes(site.css)}</style>`)
    : site.html.replace(/<\/head>/i, `<style>${withExportFixes(site.css)}</style></head>`);
  const withJs = /<script\b[^>]*src=["']script\.js["'][^>]*><\/script>/i.test(withCss)
    ? withCss.replace(/<script\b[^>]*src=["']script\.js["'][^>]*><\/script>/i, `<script>${site.js}</script>`)
    : withCss.replace(/<\/body>/i, `<script>${site.js}</script></body>`);

  const assets: Record<string, string> = {};
  if (project.site.logoDataUrl) {
    assets[imageFileName('logo', project.site.logoDataUrl)] = project.site.logoDataUrl;
  }
  if (project.site.heroDataUrl) {
    assets[imageFileName('hero', project.site.heroDataUrl)] = project.site.heroDataUrl;
  }
  project.site.galleryDataUrls.forEach((dataUrl, index) => {
    if (dataUrl) assets[galleryFileName(index, dataUrl)] = dataUrl;
  });

  const embedded = Object.keys(assets).reduce(
    (html, name) => html.split(name).join(assets[name]),
    withJs,
  );
  return stripVisitorLangControl(embedded);
}

export function exportEntries(project: Project): ExportEntry[] {
  const site = renderSite(project, 'file');
  const starter = defaultCode();
  const codeJsx =
    project.code.jsx ??
    (project.code.html === starter.html ? starter.jsx ?? '' : htmlToJsxComponent(project.code.html));
  const entries: ExportEntry[] = [
    { name: 'website/index.html', text: standaloneSiteHtml(project, site) },
    { name: 'website/style.css', text: withExportFixes(site.css) },
    { name: 'website/script.js', text: site.js },
    { name: 'code/index.html', text: stripVisitorLangControl(project.code.html) },
    { name: 'code/style.css', text: project.code.css },
    { name: 'code/app.js', text: project.code.js },
    { name: 'code/App.jsx', text: codeJsx },
  ];

  if (project.site.logoDataUrl) {
    entries.push({
      name: `website/${imageFileName('logo', project.site.logoDataUrl)}`,
      dataUrl: project.site.logoDataUrl,
    });
  }
  if (project.site.heroDataUrl) {
    entries.push({
      name: `website/${imageFileName('hero', project.site.heroDataUrl)}`,
      dataUrl: project.site.heroDataUrl,
    });
  }
  project.site.galleryDataUrls.forEach((dataUrl, index) => {
    if (!dataUrl) return;
    entries.push({
      name: `website/${galleryFileName(index, dataUrl)}`,
      dataUrl,
    });
  });

  const meta = {
    name: project.name,
    description: project.description,
    stack: ['React (JSX)', 'JavaScript', 'HTML5', 'CSS'],
    dna: { ...project.dna, language: project.dna.language },
    wireframe: project.wireframe,
    customSections: project.customSections,
    template: project.templateId,
    layout: project.layoutId,
    site: {
      ...project.site,
      logoDataUrl: undefined,
      heroDataUrl: undefined,
      galleryDataUrls: undefined,
    },
    savedAt: new Date(project.updatedAt).toISOString(),
  };
  entries.push({ name: 'project.json', text: JSON.stringify(meta, null, 2) });
  entries.push({
    name: 'README.txt',
    text: [
      'Planora prototype export',
      `Project: ${project.name}`,
      'Stack: React (JSX), JavaScript, HTML5, and CSS',
      '',
      'website/  - the generated website. index.html is fully standalone: CSS, JavaScript, and uploaded images are embedded and it opens offline.',
      '            style.css and script.js are kept as editable source copies.',
      'code/     - independent code files from the Code editor: App.jsx (React JSX), index.html (HTML5), style.css (CSS), app.js (JavaScript)',
      'project.json - project DNA, wireframe, site languages and template settings',
      '',
      'Open website/index.html directly in any browser; no server or connection is required.',
    ].join('\n'),
  });

  return entries;
}
