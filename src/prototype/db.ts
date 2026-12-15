import { TEMPLATES, GALLERY_SAMPLES, applyLayout, defaultCode, defaultDNA, defaultSite, inferLayoutId, normalizeSite, recommendLayouts, wireframeFor } from './content';
import type { Lang, Project, User } from './types';

const USERS_KEY = 'planora.users.v1';
const SESSION_KEY = 'planora.session.v1';
const PROJECTS_KEY = 'planora.projects.v1';
const LANG_KEY = 'planora.lang.v1';
const SAMPLE_CLEANUP_KEY = 'planora.gallery-samples-cleanup.v1';
const NEUTRAL_PALETTE_KEY = 'planora.palette-neutral.v1';

export type ErrorCode = 'required' | 'email' | 'short' | 'exists' | 'creds';
export type Result<T> = { ok: true; value: T } | { ok: false; error: ErrorCode };

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function storedLang(): Lang {
  return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en';
}

export function persistLang(lang: Lang): void {
  localStorage.setItem(LANG_KEY, lang);
}

function users(): User[] {
  return readJson<User[]>(USERS_KEY, []);
}

export function register(name: string, email: string, password: string, lang: Lang): Result<User> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanName || !cleanEmail || !password) return { ok: false, error: 'required' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { ok: false, error: 'email' };
  if (password.length < 6) return { ok: false, error: 'short' };
  const list = users();
  if (list.some((user) => user.email === cleanEmail)) return { ok: false, error: 'exists' };

  const user: User = {
    id: uid(),
    name: cleanName,
    email: cleanEmail,
    password,
    lang,
    createdAt: Date.now(),
  };
  if (!writeJson(USERS_KEY, [...list, user])) return { ok: false, error: 'required' };
  localStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, value: user };
}

export function login(email: string, password: string): Result<User> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) return { ok: false, error: 'required' };
  const user = users().find((item) => item.email === cleanEmail && item.password === password);
  if (!user) return { ok: false, error: 'creds' };
  localStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, value: user };
}

export function ensureDemoUser(lang: Lang): User {
  const demoEmail = 'demo@planora.app';
  const existing = users().find((user) => user.email === demoEmail);
  if (existing) {
    localStorage.setItem(SESSION_KEY, existing.id);
    return existing;
  }
  const user: User = {
    id: uid(),
    name: 'Demo user',
    email: demoEmail,
    password: 'demo1234',
    lang,
    createdAt: Date.now(),
  };
  writeJson(USERS_KEY, [...users(), user]);
  localStorage.setItem(SESSION_KEY, user.id);

  createProject(
    user.id,
    'Fashion House',
    'A clothing store for young people: products, lookbook, and a simple way to get in touch.',
    lang,
  );

  return user;
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): User | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  return users().find((user) => user.id === id) ?? null;
}

export function updateUserLang(id: string, lang: Lang): void {
  const list = users().map((user) => (user.id === id ? { ...user, lang } : user));
  writeJson(USERS_KEY, list);
}

const OLD_DEFAULT_PALETTES: [string, string][] = [
  ['#1769E0', '#45A78A'],
  ...TEMPLATES.map((template): [string, string] => template.palette),
];

function sameColor(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

function allProjects(): Project[] {
  const cleanupSamples = !localStorage.getItem(SAMPLE_CLEANUP_KEY);
  const fixPalette = !localStorage.getItem(NEUTRAL_PALETTE_KEY);
  let changed = false;
  const list = readJson<Project[]>(PROJECTS_KEY, []).map((project) => {
    let dna = project.dna;
    let site = normalizeSite(project.site, dna, project.description);
    let layoutId = project.layoutId;
    if (!layoutId) {
      layoutId = inferLayoutId(project);
      changed = true;
    }

    if (cleanupSamples) {
      const gallery = site.galleryDataUrls.map((url) => (url && GALLERY_SAMPLES.includes(url) ? null : url));
      if (gallery.some((url, index) => url !== site.galleryDataUrls[index])) {
        site = { ...site, galleryDataUrls: gallery };
        changed = true;
      }
    }

    if (fixPalette) {
      const ours = OLD_DEFAULT_PALETTES.some(
        ([primary, accent]) => sameColor(primary, site.primaryColor) && sameColor(accent, site.accentColor),
      );
      if (ours) {
        const neutral = defaultDNA(dna.projectName, dna.language);
        dna = { ...dna, primaryColor: neutral.primaryColor, accentColor: neutral.accentColor };
        site = { ...site, primaryColor: neutral.primaryColor, accentColor: neutral.accentColor, font: 'sans' };
        changed = true;
      }
    }

    return {
      ...project,
      dna,
      layoutId,
      customSections: project.customSections ?? [],
      site,
    };
  });
  if (cleanupSamples) localStorage.setItem(SAMPLE_CLEANUP_KEY, '1');
  if (fixPalette) localStorage.setItem(NEUTRAL_PALETTE_KEY, '1');
  if (changed) writeJson(PROJECTS_KEY, list);
  return list;
}

export function listProjects(ownerId: string): Project[] {
  return allProjects()
    .filter((project) => project.ownerId === ownerId)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function createProject(
  ownerId: string,
  name: string,
  description: string,
  lang: Lang,
  persist = true,
): Project | null {
  const cleanName = name.trim();
  if (!cleanName) return null;
  const dna = defaultDNA(cleanName, lang);
  const now = Date.now();
  const project: Project = {
    id: uid(),
    ownerId,
    name: cleanName,
    description: description.trim(),
    dna,
    wireframe: wireframeFor(description),
    customSections: [],
    templateId: 'north',
    layoutId: 'standard',
    site: defaultSite(dna, description),
    code: defaultCode(),
    createdAt: now,
    updatedAt: now,
  };
  // Start the new project on the layout that best matches its DNA.
  const suggested = recommendLayouts(project, 1)[0];
  const next = suggested ? { ...applyLayout(project, suggested), createdAt: now, updatedAt: now } : project;
  if (persist) saveProject(next);
  return next;
}

export function saveProject(project: Project): boolean {
  const list = allProjects();
  const index = list.findIndex((item) => item.id === project.id);
  const next = { ...project, updatedAt: Date.now() };
  if (index >= 0) list[index] = next;
  else list.push(next);
  return writeJson(PROJECTS_KEY, list);
}

export function deleteProject(id: string): void {
  writeJson(
    PROJECTS_KEY,
    allProjects().filter((project) => project.id !== id),
  );
}

export function renameProject(id: string, name: string): void {
  const cleanName = name.trim();
  if (!cleanName) return;
  const list = allProjects().map((project) =>
    project.id === id
      ? {
          ...project,
          name: cleanName,
          dna: { ...project.dna, projectName: cleanName },
          updatedAt: Date.now(),
        }
      : project,
  );
  writeJson(PROJECTS_KEY, list);
}
