export type Lang = 'en' | 'ar';

export type SiteLang = Lang | 'fr';

export type TemplateId = 'north' | 'atelier' | 'verde' | 'blank';

export type LayoutId = string;

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  lang: Lang;
  createdAt: number;
}

export interface DNA {
  projectName: string;
  field: string;
  audience: string;
  primaryColor: string;
  accentColor: string;
  language: Lang;
  goal: string;
}

export interface SiteTexts {
  title: string;
  headline: string;
  body: string;
  cta: string;
  footer: string;
}

export interface SiteLook {
  gradient: 'clean' | 'soft' | 'deep' | 'sun' | 'mesh';
  radius: 'auto' | 'sharp' | 'soft' | 'round';
  spacing: 'auto' | 'compact' | 'balanced' | 'airy';
  heroLayout: 'auto' | 'split' | 'centered' | 'media';
  galleryCols: 'auto' | 2 | 3 | 4;
  logoSize: 's' | 'm' | 'l';
  navStyle: 'classic' | 'floating' | 'sidebar';
  /** Theme values written by hand in Code Studio and applied on Run. */
  pageBg?: string;
  buttonBg?: string;
  buttonInk?: string;
}

export interface SiteTextStyle {
  size?: 's' | 'm' | 'l';
  sizePx?: number;
  color?: string;
  bg?: string;
  dir?: 'rtl' | 'ltr';
  lang?: SiteLang;
}

export interface ImageSize {
  /** Pixel width chosen in the preview or panel; omitted means auto (layout default). */
  w?: number;
  h?: number;
}

export interface ImagePosition {
  dx: number;
  dy: number;
}

export interface InsertedImage {
  id: string;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type FreeNodeKind = 'heading' | 'paragraph' | 'button';

export interface FreeNode {
  id: string;
  kind: FreeNodeKind;
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sizePx: number;
  color: string;
  bg?: string;
}

export interface SiteContent {
  lang: SiteLang;
  texts: Record<SiteLang, SiteTexts>;
  font: 'sans' | 'serif';
  primaryColor: string;
  accentColor: string;
  look: SiteLook;
  logoDataUrl: string | null;
  heroDataUrl: string | null;
  galleryDataUrls: (string | null)[];
  /** Replacement photos for the cafe menu thumbnails/cards, keyed by item index. */
  menuDataUrls?: (string | null)[];
  /** Explicit image box sizes per target (logo, hero, gallery.N, menu.N), in px. */
  imageSizes?: Record<string, ImageSize>;
  /** Free drag offsets per image target, in px, written from the preview. */
  imagePositions?: Record<string, ImagePosition>;
  /** Images inserted freely into the page from the preview. */
  insertedImages?: InsertedImage[];
  /** Free text blocks and buttons added from the preview. */
  freeNodes?: FreeNode[];
  /** Elements the user removed from the page, e.g. "img:hero", "text:headline", "btn:cta". */
  deleted?: string[];
  /** Free drag offsets per editable key, in px, written from the preview. */
  moves?: Record<string, { dx: number; dy: number }>;
  textOverrides?: Record<string, string>;
  textStyles?: Record<string, SiteTextStyle>;
}

export interface CodeFiles {
  html: string;
  css: string;
  js: string;
  /** React (JSX) component source generated from the page; optional for older saved projects. */
  jsx?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  body: string;
}

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  dna: DNA;
  wireframe: string[];
  customSections: CustomSection[];
  templateId: TemplateId;
  layoutId: LayoutId;
  site: SiteContent;
  code: CodeFiles;
  createdAt: number;
  updatedAt: number;
}

export interface CheckResult {
  level: 'ok' | 'warn';
  text: string;
}
