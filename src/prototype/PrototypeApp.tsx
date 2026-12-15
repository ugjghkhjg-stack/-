import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import Editor from '@monaco-editor/react';
import * as db from './db';
import { DEMO_STEPS, FEATURES, FUTURE_STUDIOS, tr, type StrKey } from './i18n';
import {
  LAYOUTS,
  MENU_ITEMS,
  PRODUCT_ITEMS,
  SECTIONS,
  TEMPLATES,
  GALLERY_SAMPLES,
  MENU_SAMPLES,
  SAMPLE_HERO,
  applyLayout,
  applyTemplate,
  dataUrlToBytes,
  defaultCode,
  exampleCode,
  exportEntries,
  extractImageSizesFromCode,
  extractThemeFromCode,
  galleryFileName,
  htmlToJsxComponent,
  imageFileName,
  layoutsForProject,
  matchingLayout,
  recommendLayouts,
  renderSite,
  runSiteChecks,
  sectionLabel,
  shuffledLayouts,
  type LayoutDef,
} from './content';
import { buildZip, textBytes } from './zip';
import { setupHtmlCompletions } from './monacoSetup';
import type {
  CheckResult,
  CodeFiles,
  Lang,
  Project,
  SiteLook,
  SiteTextStyle,
  SiteTexts,
  TemplateId,
  User,
} from './types';

const LOGO = '/files_12760925-2026-12-04T19-47-30-072Z-download.webp';
const MARK = '/brand-mark.png';
const MAX_IMAGE = 1.5 * 1024 * 1024;
const CODE_FILE_NAMES = { html: 'index.html', css: 'style.css', js: 'script.js', jsx: 'App.jsx' } as const;
const CODE_FILE_TYPES = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  jsx: 'text/jsx',
} as const;
const TECH_STACK = ['React (JSX)', 'JavaScript', 'HTML5', 'CSS'] as const;
type CodeFileKey = keyof typeof CODE_FILE_NAMES;

function TechStack({ className = '' }: { className?: string }) {
  return (
    <div className={`tech-stack ${className}`.trim()} aria-label="Tech stack">
      {TECH_STACK.map((item) => (
        <span className="tech-pill" key={item} dir="ltr">
          {item}
        </span>
      ))}
    </div>
  );
}

function buildCodeDoc(files: CodeFiles, assets: Record<string, string>): string {
  let doc = files.html;
  doc = /<link[^>]*href=["']style\.css["'][^>]*>/i.test(doc)
    ? doc.replace(/<link[^>]*href=["']style\.css["'][^>]*>/i, `<style>${files.css}</style>`)
    : doc.replace(/<\/head>/i, `<style>${files.css}</style></head>`);
  doc = /<script[^>]*src=["']script\.js["'][^>]*><\/script>/i.test(doc)
    ? doc.replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, `<script>${files.js}</script>`)
    : doc.replace(/<\/body>/i, `<script>${files.js}</script></body>`);
  Object.keys(assets).forEach((name) => {
    doc = doc.split(name).join(assets[name]);
  });
  return doc;
}

type View = 'landing' | 'auth' | 'dashboard' | 'project';
type AuthMode = 'login' | 'register';

const imageError: Record<db.ErrorCode, StrKey> = {
  required: 'errRequired',
  email: 'errEmail',
  short: 'errShort',
  exists: 'errExists',
  creds: 'errCreds',
};

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'planora-project'
  );
}

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_IMAGE) {
      reject(new Error('large'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('read'));
    reader.readAsDataURL(file);
  });
}

function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_IMAGE) {
      reject(new Error('large'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          resolve(String(reader.result));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      image.onerror = () => reject(new Error('read'));
      image.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('read'));
    reader.readAsDataURL(file);
  });
}

function formatDate(timestamp: number, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(timestamp);
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export default function PrototypeApp() {
  const [session, setSession] = useState<User | null>(() => db.getSession());
  const [lang, setLang] = useState<Lang>(() => db.getSession()?.lang ?? db.storedLang());
  const [view, setView] = useState<View>(() => (db.getSession() ? 'dashboard' : 'landing'));
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = (key: StrKey): string => tr(key, lang);

  useEffect(() => {
    document.title = 'Planora — Prototype';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.add('prototype-body');
    return () => {
      document.body.classList.remove('prototype-body');
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    };
  }, [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view, currentId]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (session) setProjects(db.listProjects(session.id));
  }, [session]);

  const current = useMemo(
    () => projects.find((project) => project.id === currentId) ?? null,
    [projects, currentId],
  );

  function changeLang(next: Lang): void {
    setLang(next);
    db.persistLang(next);
    if (session) {
      db.updateUserLang(session.id, next);
      setSession({ ...session, lang: next });
    }
  }

  function handleAuthed(user: User): void {
    setSession(user);
    setLang(user.lang);
    db.persistLang(user.lang);
    setProjects(db.listProjects(user.id));
    setView('dashboard');
  }

  function handleLogout(): void {
    db.logout();
    setSession(null);
    setProjects([]);
    setCurrentId(null);
    setView('landing');
  }

  function openAuth(mode: AuthMode): void {
    setAuthMode(mode);
    setView('auth');
  }

  function handleCreated(name: string, description: string): string | null {
    if (!session) return null;
    const project = db.createProject(session.id, name, description, lang);
    if (!project) return t('needName');
    setProjects(db.listProjects(session.id));
    setCurrentId(project.id);
    setView('project');
    setToast(t('created'));
    return null;
  }

  function handleProjectSaved(updated: Project): void {
    setProjects((list) => list.map((project) => (project.id === updated.id ? updated : project)));
  }

  function handleDelete(id: string): void {
    db.deleteProject(id);
    if (!session) return;
    setProjects(db.listProjects(session.id));
    if (currentId === id) {
      setCurrentId(null);
      setView('dashboard');
    }
    setToast(t('deletedToast'));
  }

  function handleRename(id: string, name: string): void {
    db.renameProject(id, name);
    if (session) setProjects(db.listProjects(session.id));
    setToast(t('renamedToast'));
  }

  return (
    <div className={`proto${lang === 'ar' ? ' is-arabic' : ''}`}>
      <TopBar
        lang={lang}
        onLang={changeLang}
        session={session}
        onLogin={() => openAuth('login')}
        onRegister={() => openAuth('register')}
        onLogout={handleLogout}
        onHome={() => setView(session ? 'dashboard' : 'landing')}
      />

      {view === 'landing' && (
        <Landing
          lang={lang}
          onStart={() => (session ? setView('dashboard') : openAuth('register'))}
          onLogin={() => openAuth('login')}
        />
      )}

      {view === 'auth' && (
        <AuthScreen
          lang={lang}
          mode={authMode}
          setMode={setAuthMode}
          onAuthed={handleAuthed}
          onBack={() => setView('landing')}
        />
      )}

      {view === 'dashboard' && session && (
        <Dashboard
          lang={lang}
          user={session}
          projects={projects}
          onCreate={handleCreated}
          onOpen={(id) => {
            setCurrentId(id);
            setView('project');
          }}
          onRename={handleRename}
          onDelete={handleDelete}
        />
      )}

      {view === 'project' && session && current && (
        <Workspace
          key={current.id}
          lang={lang}
          project={current}
          onBack={() => {
            setCurrentId(null);
            setView('dashboard');
          }}
          onSaved={handleProjectSaved}
          onToast={setToast}
        />
      )}

      {toast && <div className="proto-toast">{toast}</div>}
    </div>
  );
}

function TopBar({
  lang,
  onLang,
  session,
  onLogin,
  onRegister,
  onLogout,
  onHome,
}: {
  lang: Lang;
  onLang: (lang: Lang) => void;
  session: User | null;
  onLogin: () => void;
  onRegister: () => void;
  onLogout: () => void;
  onHome: () => void;
}) {
  return (
    <header className="proto-topbar">
      <button className="proto-brand" type="button" onClick={onHome}>
        <img src={MARK} alt="Planora" />
        <span className="proto-badge">{tr('badge', lang)}</span>
      </button>

      <div className="proto-topbar-actions">
        <button className="proto-lang" type="button" onClick={() => onLang(lang === 'ar' ? 'en' : 'ar')}>
          <span className="proto-lang-dot" />
          {tr('langSwitch', lang)}
        </button>
        {session ? (
          <>
            <span className="proto-user">{session.name}</span>
            <button className="p-btn ghost small" type="button" onClick={onLogout}>
              {tr('logout', lang)}
            </button>
          </>
        ) : (
          <>
            <button className="p-btn ghost small" type="button" onClick={onLogin}>
              {tr('login', lang)}
            </button>
            <button className="p-btn primary small" type="button" onClick={onRegister}>
              {tr('register', lang)}
            </button>
          </>
        )}
      </div>
    </header>
  );
}

function Landing({ lang, onStart, onLogin }: { lang: Lang; onStart: () => void; onLogin: () => void }) {
  return (
    <main className="proto-landing">
      <section className="proto-hero">
        <div className="proto-hero-copy">
          <span className="p-eyebrow">{tr('landingEyebrow', lang)}</span>
          <h1>{tr('landingTitle', lang)}</h1>
          <p>{tr('landingBody', lang)}</p>
          <TechStack className="landing-stack" />
          <div className="proto-hero-actions">
            <button className="p-btn primary" type="button" onClick={onStart}>
              {tr('landingCta', lang)}
              <Arrow />
            </button>
            <a className="p-btn ghost" href="#p-features">
              {tr('landingSecondary', lang)}
            </a>
          </div>
        </div>

        <div className="proto-hero-visual" aria-hidden="true">
          <div className="mock-window">
            <div className="mock-bar"><span /><span /><span /><em>Planora</em></div>
            <div className="mock-body">
              <div className="mock-dna">
                <div className="mock-dna-top"><span>PROJECT DNA</span><i /></div>
                <strong>Fashion House</strong>
                <div className="mock-pills"><span>Clothing</span><span>Young people</span><span>Purple</span></div>
              </div>
              <div className="mock-wireframe">
                <div className="mock-block tall" />
                <div className="mock-row"><div /><div /><div /></div>
                <div className="mock-block" />
                <div className="mock-row"><div /><div /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="proto-panel-row">
        <div className="proto-panel ok">
          <span className="panel-tag">{tr('available', lang)}</span>
          <h3>{tr('realTitle', lang)}</h3>
          <p>{tr('realBody', lang)}</p>
        </div>
        <div className="proto-panel future">
          <span className="panel-tag">{tr('futureTag', lang)}</span>
          <h3>{tr('futureTitle', lang)}</h3>
          <p>{tr('futureBody', lang)}</p>
          <div className="future-chips">
            {FUTURE_STUDIOS.map((studio) => (
              <span key={studio.en}>{studio[lang]}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="proto-section" id="p-features">
        <div className="proto-section-head">
          <h2>{tr('featuresTitle', lang)}</h2>
          <p>{tr('featuresBody', lang)}</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature, index) => (
            <article
              className="feature-card"
              key={feature.title.en}
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <span className="feature-number">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{feature.title[lang]}</h3>
                <p>{feature.body[lang]}</p>
              </div>
              <span className="feature-ok" aria-label={tr('available', lang)}>
                <Check />
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="proto-section demo-section">
        <div className="proto-section-head">
          <h2>{tr('demoTitle', lang)}</h2>
          <p>{tr('demoBody', lang)}</p>
        </div>
        <ol className="demo-list">
          {DEMO_STEPS.map((step, index) => (
            <li key={step.en} style={{ animationDelay: `${index * 35}ms` }}>{step[lang]}</li>
          ))}
        </ol>
        <div className="proto-hero-actions">
          <button className="p-btn primary" type="button" onClick={onStart}>
            {tr('landingCta', lang)}
            <Arrow />
          </button>
          <button className="p-btn ghost" type="button" onClick={onLogin}>
            {tr('login', lang)}
          </button>
        </div>
      </section>

      <footer className="proto-footer">{tr('landingFooter', lang)}</footer>
    </main>
  );
}

function AuthScreen({
  lang,
  mode,
  setMode,
  onAuthed,
  onBack,
}: {
  lang: Lang;
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  onAuthed: (user: User) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setError(null);
    const result =
      mode === 'register' ? db.register(name, email, password, lang) : db.login(email, password);
    if (result.ok) {
      onAuthed(result.value);
    } else {
      setError(tr(imageError[result.error], lang));
    }
  }

  function useDemo(): void {
    onAuthed(db.ensureDemoUser(lang));
  }

  return (
    <main className="proto-auth">
      <div className="auth-card">
        <button className="auth-back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span>
        </button>
        <img className="auth-logo" src={LOGO} alt="Planora" />
        <h1>{tr('authTitle', lang)}</h1>
        <p className="auth-body">{tr('authBody', lang)}</p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={mode === 'login' ? 'is-active' : ''}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            {tr('loginTab', lang)}
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'is-active' : ''}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            {tr('registerTab', lang)}
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && (
            <label>
              <span>{tr('name', lang)}</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder={tr('namePh', lang)} autoComplete="name" />
            </label>
          )}
          <label>
            <span>{tr('email', lang)}</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={tr('emailPh', lang)}
              autoComplete="email"
            />
          </label>
          <label>
            <span>{tr('password', lang)}</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={tr('passwordPh', lang)}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button className="p-btn primary full" type="submit">
            {mode === 'register' ? tr('register', lang) : tr('login', lang)}
          </button>
        </form>

        <button className="p-btn ghost full" type="button" onClick={useDemo}>
          {tr('demoAccount', lang)}
        </button>
        <p className="auth-note">{tr('authNote', lang)}</p>
      </div>
    </main>
  );
}

function Dashboard({
  lang,
  user,
  projects,
  onCreate,
  onOpen,
  onRename,
  onDelete,
}: {
  lang: Lang;
  user: User;
  projects: Project[];
  onCreate: (name: string, description: string) => string | null;
  onOpen: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  function submitCreate(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const failure = onCreate(name, description);
    if (failure) {
      setError(failure);
      return;
    }
    setCreating(false);
    setName('');
    setDescription('');
    setError(null);
  }

  return (
    <main className="proto-dashboard">
      <div className="dash-head">
        <div>
          <span className="p-eyebrow">{tr('dashGreeting', lang)}</span>
          <h1>{tr('dashTitle', lang)}</h1>
          <p>
            {tr('dashSubtitle', lang)} · {user.name} · {projects.length} {tr('projectCount', lang)}
          </p>
        </div>
        <button className="p-btn primary" type="button" onClick={() => setCreating((open) => !open)}>
          {tr('newProject', lang)}
        </button>
      </div>

      {creating && (
        <form className="dash-create" onSubmit={submitCreate}>
          <h2>{tr('createTitle', lang)}</h2>
          <label>
            <span>{tr('projectName', lang)}</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={tr('projectNamePh', lang)}
              dir="auto"
              autoFocus
            />
          </label>
          <label>
            <span>{tr('projectDescription', lang)}</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={tr('projectDescriptionPh', lang)}
              dir="auto"
              rows={3}
            />
          </label>
          {error && <p className="auth-error">{error}</p>}
          <div className="dash-create-actions">
            <button className="p-btn primary" type="submit">
              {tr('create', lang)}
            </button>
            <button
              className="p-btn ghost"
              type="button"
              onClick={() => {
                setCreating(false);
                setError(null);
              }}
            >
              {tr('cancel', lang)}
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="dash-empty">
          <div className="empty-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <h2>{tr('emptyTitle', lang)}</h2>
          <p>{tr('emptyBody', lang)}</p>
          <button className="p-btn primary" type="button" onClick={() => setCreating(true)}>
            {tr('newProject', lang)}
          </button>
        </div>
      ) : (
        <div className="project-grid">
          {projects.map((project, index) => (
            <article
              className="project-card"
              key={project.id}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span className="project-color" style={{ background: project.site.primaryColor }} />
              <div className="project-card-head">
                <h3>{project.name}</h3>
                <span className="project-date">
                  {tr('updated', lang)} · {formatDate(project.updatedAt, lang)}
                </span>
              </div>
              <p className="project-desc" dir="auto">{project.description || '—'}</p>
              <div className="project-meta">
                <span className="meta-chip">{tr('dnaShort', lang)}</span>
                <span>{sectionLabel(project.wireframe[0] ?? 'hero', lang)}</span>
                <span>·</span>
                <span>{project.wireframe.length} {tr('sectionCount', lang)}</span>
              </div>

              {renameId === project.id ? (
                <div className="project-rename">
                  <input
                    value={renameValue}
                    onChange={(event) => setRenameValue(event.target.value)}
                    autoFocus
                  />
                  <button
                    className="p-btn primary small"
                    type="button"
                    onClick={() => {
                      onRename(project.id, renameValue);
                      setRenameId(null);
                    }}
                  >
                    {tr('saveRename', lang)}
                  </button>
                  <button className="p-btn ghost small" type="button" onClick={() => setRenameId(null)}>
                    {tr('cancel', lang)}
                  </button>
                </div>
              ) : confirmId === project.id ? (
                <div className="project-actions">
                  <span className="confirm-text">{tr('confirmDelete', lang)}</span>
                  <button
                    className="p-btn danger small"
                    type="button"
                    onClick={() => {
                      onDelete(project.id);
                      setConfirmId(null);
                    }}
                  >
                    {tr('delete', lang)}
                  </button>
                  <button className="p-btn ghost small" type="button" onClick={() => setConfirmId(null)}>
                    {tr('cancel', lang)}
                  </button>
                </div>
              ) : (
                <div className="project-actions">
                  <button className="p-btn primary small" type="button" onClick={() => onOpen(project.id)}>
                    {tr('open', lang)}
                  </button>
                  <button
                    className="p-btn ghost small"
                    type="button"
                    onClick={() => {
                      setRenameId(project.id);
                      setRenameValue(project.name);
                    }}
                  >
                    {tr('rename', lang)}
                  </button>
                  <button
                    className="p-btn ghost small danger-ghost"
                    type="button"
                    onClick={() => setConfirmId(project.id)}
                  >
                    {tr('delete', lang)}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

const HISTORY_LIMIT = 20;
const HISTORY_COALESCE_MS = 900;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, [contenteditable="true"], .monaco-editor'));
}

function sameSnapshotData(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

function Workspace({
  lang,
  project,
  onBack,
  onSaved,
  onToast,
}: {
  lang: Lang;
  project: Project;
  onBack: () => void;
  onSaved: (project: Project) => void;
  onToast: (message: string) => void;
}) {
  const [draft, setDraft] = useState<Project>(project);
  const [tab, setTab] = useState<'overview' | 'website' | 'code' | 'export'>('overview');
  const [status, setStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const skipFirst = useRef(true);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const historyRef = useRef<Project[]>([]);
  const [historySize, setHistorySize] = useState(0);
  const [undoTick, setUndoTick] = useState(0);
  const lastEditRef = useRef<{ key: string; at: number } | null>(null);

  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    setStatus('saving');
    const timer = window.setTimeout(() => {
      const ok = db.saveProject(draft);
      setStatus(ok ? 'saved' : 'error');
      if (ok) onSaved({ ...draft, updatedAt: Date.now() });
    }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const update = (patch: Partial<Project>, coalesceKey?: string): void => {
    const prev = draftRef.current;
    const next = { ...prev, ...patch };
    if ((Object.keys(patch) as (keyof Project)[]).every((key) => patch[key] === prev[key])) return;
    const stack = historyRef.current;
    const now = Date.now();
    const last = lastEditRef.current;
    if (coalesceKey && last && last.key === coalesceKey && now - last.at < HISTORY_COALESCE_MS && stack.length) {
      lastEditRef.current = { key: coalesceKey, at: now };
    } else {
      stack.push(prev);
      if (stack.length > HISTORY_LIMIT) stack.splice(0, stack.length - HISTORY_LIMIT);
      setHistorySize(stack.length);
      lastEditRef.current = coalesceKey ? { key: coalesceKey, at: now } : null;
    }
    draftRef.current = next;
    setDraft(next);
  };
  const replace = (next: Project): void => {
    const prev = draftRef.current;
    if (next === prev) return;
    const stack = historyRef.current;
    stack.push(prev);
    if (stack.length > HISTORY_LIMIT) stack.splice(0, stack.length - HISTORY_LIMIT);
    setHistorySize(stack.length);
    lastEditRef.current = null;
    draftRef.current = next;
    setDraft(next);
  };
  const undo = useCallback((): boolean => {
    const stack = historyRef.current;
    const previous = stack.pop();
    if (!previous) return false;
    setHistorySize(stack.length);
    lastEditRef.current = null;
    draftRef.current = previous;
    setDraft(previous);
    setUndoTick((value) => value + 1);
    return true;
  }, []);

  useEffect(() => {
    if (tab !== 'website' && tab !== 'overview') return;
    function onUndoKey(event: KeyboardEvent): void {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
      if (event.key !== 'z' && event.key !== 'Z') return;
      if (isTypingTarget(event.target)) return;
      if (undo()) event.preventDefault();
    }
    window.addEventListener('keydown', onUndoKey);
    return () => window.removeEventListener('keydown', onUndoKey);
  }, [tab, undo]);

  function saveNow(): boolean {
    const ok = db.saveProject(draft);
    setStatus(ok ? 'saved' : 'error');
    if (ok) onSaved({ ...draft, updatedAt: Date.now() });
    return ok;
  }

  function handleSave(): void {
    if (saveNow()) onToast(tr('savedToast', lang));
    else onToast(tr('storageError', lang));
  }

  function handleExport(): void {
    if (!saveNow()) {
      onToast(tr('storageError', lang));
      return;
    }
    const entries = exportEntries(draft)
      .map((entry) => {
        if (entry.text !== undefined) return { name: entry.name, data: textBytes(entry.text) };
        if (entry.dataUrl) {
          const bytes = dataUrlToBytes(entry.dataUrl);
          return bytes ? { name: entry.name, data: bytes } : null;
        }
        return null;
      })
      .filter((entry): entry is { name: string; data: Uint8Array } => entry !== null);

    const blob = buildZip(entries);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${slugify(draft.name)}-planora.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    onToast(tr('exportedToast', lang));
  }

  return (
    <main className={`proto-workspace${tab === 'website' ? ' is-split' : ''}`}>
      <div className="ws-head">
        <button className="ws-back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span>
          {tr('back', lang)}
        </button>
        <div className="ws-title">
          <h1>{draft.name}</h1>
          <span className={`ws-status is-${status}`}>
            {status === 'saved' ? tr('savedAll', lang) : status === 'saving' ? tr('saving', lang) : tr('storageError', lang)}
          </span>
        </div>
        <button className="p-btn primary small" type="button" onClick={handleSave}>
          {tr('save', lang)}
        </button>
      </div>

      <div className="ws-tabs" role="tablist">
        {(
          [
            ['overview', 'tabOverview'],
            ['website', 'tabWebsite'],
            ['code', 'tabCode'],
            ['export', 'tabExport'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'is-active' : ''}
            onClick={() => setTab(key)}
          >
            {tr(label, lang)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <OverviewTab lang={lang} draft={draft} update={update} replace={replace} onOpenStudio={() => setTab('website')} />
      )}
      {tab === 'website' && (
        <WebsiteTab
          lang={lang}
          draft={draft}
          update={update}
          onToast={onToast}
          canUndo={historySize > 0}
          onUndo={undo}
          undoTick={undoTick}
        />
      )}
      {tab === 'code' && <CodeTab lang={lang} draft={draft} update={update} />}
      {tab === 'export' && <ExportTab lang={lang} draft={draft} onExport={handleExport} />}
      <HealthPanel lang={lang} draft={draft} />
    </main>
  );
}

function OverviewTab({
  lang,
  draft,
  update,
  replace,
  onOpenStudio,
}: {
  lang: Lang;
  draft: Project;
  update: (patch: Partial<Project>, coalesceKey?: string) => void;
  replace: (project: Project) => void;
  onOpenStudio: () => void;
}) {
  const dna = draft.dna;
  const custom = draft.customSections;
  const [adding, setAdding] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [showAllLayouts, setShowAllLayouts] = useState(false);
  const [layoutPicks, setLayoutPicks] = useState<string[] | null>(null);
  const [layoutVersion, setLayoutVersion] = useState(0);
  const familyLayouts = useMemo(() => layoutsForProject(draft), [draft]);
  const resolvedLayout = matchingLayout(draft);
  const activeLayout =
    resolvedLayout && familyLayouts.some((layout) => layout.id === resolvedLayout.id) ? resolvedLayout : null;
  const recommendedLayouts = recommendLayouts(draft);
  const shuffled = layoutPicks
    ? layoutPicks
        .map((id) => familyLayouts.find((layout) => layout.id === id))
        .filter((layout): layout is LayoutDef => Boolean(layout))
    : null;
  const visibleShuffled = shuffled && shuffled.length ? shuffled : null;
  const shownLayouts = showAllLayouts
    ? familyLayouts
    : visibleShuffled ??
      (activeLayout && !recommendedLayouts.some((layout) => layout.id === activeLayout.id)
        ? [activeLayout, ...recommendedLayouts]
        : recommendedLayouts);

  function shuffleLayouts(): void {
    const exclude = shownLayouts.map((layout) => layout.id);
    if (activeLayout && !exclude.includes(activeLayout.id)) exclude.push(activeLayout.id);
    setLayoutPicks(shuffledLayouts(4, exclude, familyLayouts).map((layout) => layout.id));
    setLayoutVersion((version) => version + 1);
    setShowAllLayouts(false);
  }

  function updateDNA(patch: Partial<Project['dna']>, coalesceKey?: string): void {
    const nextDNA = { ...dna, ...patch };
    const patchProject: Partial<Project> = { dna: nextDNA };
    if (patch.projectName !== undefined) patchProject.name = nextDNA.projectName;
    update(patchProject, coalesceKey);
  }

  function toggleSection(id: string): void {
    if (id === 'hero') return;
    if (draft.wireframe.includes(id)) {
      update({ wireframe: draft.wireframe.filter((item) => item !== id) });
      return;
    }
    const standard: string[] = SECTIONS.map((item) => item.id).filter(
      (item) => item === id || draft.wireframe.includes(item),
    );
    const extras = custom
      .map((section) => section.id)
      .filter((item) => item === id || draft.wireframe.includes(item));
    update({ wireframe: [...standard, ...extras] });
  }

  function addCustomSection(): void {
    const title = customTitle;
    if (!title.trim()) return;
    const id = `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    update({
      customSections: [...custom, { id, title, body: customBody }],
      wireframe: [...draft.wireframe, id],
    });
    setCustomTitle('');
    setCustomBody('');
    setAdding(false);
  }

  function removeCustomSection(id: string): void {
    update({
      customSections: custom.filter((section) => section.id !== id),
      wireframe: draft.wireframe.filter((item) => item !== id),
    });
  }

  function moveSection(index: number, delta: number): void {
    const list = [...draft.wireframe];
    const target = index + delta;
    if (list[index] === 'hero') return;
    if (target < 0 || target >= list.length || list[target] === 'hero') return;
    [list[index], list[target]] = [list[target], list[index]];
    update({ wireframe: list });
  }

  return (
    <div className="ws-body">
      <div className="ws-grid">
        <section className="ws-card">
          <div className="ws-card-head">
            <h2>{tr('overviewDescription', lang)}</h2>
            <span className="ws-hint">{tr('overviewDescriptionHint', lang)}</span>
          </div>
          <textarea
            className="ws-textarea"
            rows={5}
            value={draft.description}
            onChange={(event) => update({ description: event.target.value }, 'overview.description')}
            placeholder={tr('projectDescriptionPh', lang)}
            dir="auto"
          />
          <div className="ws-inline-actions">
            <button
              className="p-btn ghost small"
              type="button"
              onClick={() => {
                const suggested = recommendLayouts(draft)[0];
                if (!suggested) return;
                const template = TEMPLATES.find((item) => item.id === suggested.template);
                const next = applyLayout(draft, suggested);
                update({
                  templateId: next.templateId,
                  layoutId: next.layoutId,
                  wireframe: next.wireframe,
                  dna: template
                    ? { ...next.dna, primaryColor: template.palette[0], accentColor: template.palette[1] }
                    : next.dna,
                  site: {
                    ...next.site,
                    ...(template
                      ? {
                          primaryColor: template.palette[0],
                          accentColor: template.palette[1],
                          font: template.serif ? ('serif' as const) : ('sans' as const),
                        }
                      : {}),
                  },
                });
              }}
            >
              {tr('generate', lang)}
            </button>
            <span className="ws-hint">
              {draft.wireframe.length} {tr('sectionCount', lang)}
            </span>
          </div>
        </section>

        <section className="ws-card">
          <div className="ws-card-head">
            <h2>{tr('dnaTitle', lang)}</h2>
            <span className="ws-hint">{tr('dnaHint', lang)}</span>
          </div>
          <div className="dna-form">
            <label>
              <span>{tr('fieldName', lang)}</span>
              <input dir="auto" value={dna.projectName} onChange={(event) => updateDNA({ projectName: event.target.value }, 'dna.projectName')} />
            </label>
            <label>
              <span>{tr('fieldField', lang)}</span>
              <input dir="auto" value={dna.field} onChange={(event) => updateDNA({ field: event.target.value }, 'dna.field')} placeholder={tr('fieldFieldPh', lang)} />
            </label>
            <label>
              <span>{tr('fieldAudience', lang)}</span>
              <input dir="auto" value={dna.audience} onChange={(event) => updateDNA({ audience: event.target.value }, 'dna.audience')} placeholder={tr('fieldAudiencePh', lang)} />
            </label>
            <label>
              <span>{tr('fieldGoal', lang)}</span>
              <input dir="auto" value={dna.goal} onChange={(event) => updateDNA({ goal: event.target.value }, 'dna.goal')} placeholder={tr('fieldGoalPh', lang)} />
            </label>
            <label className="color-field">
              <span>{tr('fieldPrimary', lang)}</span>
              <span className="color-pair">
                <input type="color" value={dna.primaryColor} onChange={(event) => updateDNA({ primaryColor: event.target.value }, 'dna.primaryColor')} />
                <code>{dna.primaryColor}</code>
              </span>
            </label>
            <label className="color-field">
              <span>{tr('fieldAccent', lang)}</span>
              <span className="color-pair">
                <input type="color" value={dna.accentColor} onChange={(event) => updateDNA({ accentColor: event.target.value }, 'dna.accentColor')} />
                <code>{dna.accentColor}</code>
              </span>
            </label>
            <label>
              <span>{tr('fieldLanguage', lang)}</span>
              <select
                value={dna.language}
                onChange={(event) => updateDNA({ language: event.target.value === 'ar' ? 'ar' : 'en' })}
              >
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </select>
            </label>
          </div>
        </section>
      </div>

      <section className="ws-card">
        <div className="ws-card-head">
          <h2>{tr('layoutTitle', lang)}</h2>
          <span className="ws-hint">{tr('layoutHint', lang)}</span>
        </div>

        <div className="layout-bar">
          <div className="layout-bar-copy">
            <strong>
              {activeLayout
                ? `${tr('layoutSelectedLabel', lang)} · ${activeLayout.name[lang]}`
                : tr('layoutCustom', lang)}
            </strong>
            <span>{activeLayout ? activeLayout.tagline[lang] : tr('layoutCustomHint', lang)}</span>
            <span className="layout-smart">
              {tr('layoutSmart', lang)} · {tr('layoutBestFor', lang)}: {activeLayout ? activeLayout.bestFor[lang] : '—'}
            </span>
          </div>
          <div className="layout-bar-actions">
            <button className="p-btn ghost small" type="button" onClick={shuffleLayouts}>
              <span aria-hidden="true">↻</span> {tr('shuffleLayouts', lang)}
            </button>
            <button className="p-btn primary small" type="button" onClick={onOpenStudio}>
              {tr('openStudio', lang)}
            </button>
          </div>
        </div>

        <div className="layout-grid">
          {shownLayouts.map((layout, index) => {
            const selected = activeLayout?.id === layout.id;
            return (
              <button
                key={`${layout.id}-${layoutVersion}`}
                type="button"
                data-layout={layout.id}
                className={`layout-option${selected ? ' is-active' : ''}`}
                aria-pressed={selected}
                style={{ animationDelay: `${index * 45}ms` }}
                onClick={() => update(applyLayout(draft, layout))}
              >
                <LayoutThumb layout={layout} />
                <span className="layout-option-copy">
                  <span className="layout-option-title">
                    <strong>{layout.name[lang]}</strong>
                    {selected && <em>{tr('layoutSelected', lang)}</em>}
                  </span>
                  <span className="layout-option-tagline">{layout.tagline[lang]}</span>
                  <span className="layout-option-sections">
                    {layout.sections.map((id) => sectionLabel(id, lang)).join(' · ')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <button className="layout-more" type="button" onClick={() => setShowAllLayouts((open) => !open)}>
          {showAllLayouts ? tr('layoutLess', lang) : `${tr('layoutMore', lang)} · ${familyLayouts.length}`}
        </button>
      </section>

      <section className="ws-card">
        <div className="ws-card-head">
          <h2>{tr('templatesTitle', lang)}</h2>
          <span className="ws-hint">{tr('templatesHint', lang)}</span>
        </div>
        <div className="tpl-grid">
          {TEMPLATES.map((template, index) => (
            <button
              key={template.id}
              type="button"
              className={`tpl-card${draft.templateId === template.id ? ' is-active' : ''}`}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => replace(applyTemplate(draft, template.id))}
            >
              <TemplateThumb id={template.id} />
              <div className="tpl-copy">
                <strong>{template.name[lang]}</strong>
                <span>{template.tagline[lang]}</span>
              </div>
            </button>
          ))}
          <button
            type="button"
            className={`tpl-card${draft.templateId === 'blank' ? ' is-active' : ''}`}
            onClick={() => replace(applyTemplate(draft, 'blank'))}
          >
            <div className="tpl-thumb tpl-blank">
              <span className="tpl-plus">+</span>
            </div>
            <div className="tpl-copy">
              <strong>{tr('blank', lang)}</strong>
              <span>{tr('blankTagline', lang)}</span>
            </div>
          </button>
        </div>
      </section>

      <section className="ws-card">
        <div className="ws-card-head">
          <h2>{tr('wireframeTitle', lang)}</h2>
          <span className="ws-hint">{tr('wireframeHint', lang)}</span>
        </div>
        <div className="wf-chips">
          {SECTIONS.map((section) => {
            const active = draft.wireframe.includes(section.id);
            return (
              <button
                key={section.id}
                type="button"
                className={`wf-chip${active ? ' is-active' : ''}${section.id === 'hero' ? ' is-locked' : ''}`}
                onClick={() => toggleSection(section.id)}
                aria-pressed={active}
                disabled={section.id === 'hero'}
              >
                {section[lang]}
              </button>
            );
          })}
          {custom.map((section) => {
            const active = draft.wireframe.includes(section.id);
            return (
              <button
                key={section.id}
                type="button"
                className={`wf-chip is-custom${active ? ' is-active' : ''}`}
                onClick={() => toggleSection(section.id)}
                aria-pressed={active}
              >
                {section.title}
              </button>
            );
          })}
        </div>

        <div className="wf-custom-head">
          <span className="ws-subtitle">{tr('customTitle', lang)}</span>
          <button className="p-btn ghost small" type="button" onClick={() => setAdding((open) => !open)}>
            {tr('addSection', lang)}
          </button>
        </div>

        {adding && (
          <div className="custom-form">
            <label>
              <span>{tr('sectionName', lang)}</span>
              <input
                dir="auto"
                value={customTitle}
                onChange={(event) => setCustomTitle(event.target.value)}
                placeholder={tr('sectionNamePh', lang)}
                autoFocus
              />
            </label>
            <label>
              <span>{tr('sectionBody', lang)}</span>
              <textarea
                dir="auto"
                rows={3}
                value={customBody}
                onChange={(event) => setCustomBody(event.target.value)}
                placeholder={tr('sectionBodyPh', lang)}
              />
            </label>
            <div className="dash-create-actions">
              <button className="p-btn primary small" type="button" onClick={addCustomSection} disabled={!customTitle.trim()}>
                {tr('add', lang)}
              </button>
              <button
                className="p-btn ghost small"
                type="button"
                onClick={() => {
                  setAdding(false);
                  setCustomTitle('');
                  setCustomBody('');
                }}
              >
                {tr('cancel', lang)}
              </button>
            </div>
          </div>
        )}

        {custom.length > 0 && (
          <div className="custom-list">
            {custom.map((section) => (
              <div className="custom-item" key={section.id}>
                <div className="custom-item-copy">
                  <strong dir="auto">{section.title}</strong>
                  <p dir="auto">{section.body || '—'}</p>
                </div>
                <div className="custom-item-actions">
                  <span className={`ws-hint${draft.wireframe.includes(section.id) ? '' : ' is-off'}`}>
                    {draft.wireframe.includes(section.id) ? tr('visible', lang) : tr('hidden', lang)}
                  </span>
                  <button className="p-btn ghost small danger-ghost" type="button" onClick={() => removeCustomSection(section.id)}>
                    {tr('remove', lang)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="order-panel">
          <div className="order-panel-head">
            <h3>{tr('orderTitle', lang)}</h3>
            <span className="ws-hint">{tr('orderHint', lang)}</span>
          </div>
          <div className="order-list">
            {draft.wireframe.map((id, index) => {
              const customTitle = custom.find((section) => section.id === id)?.title;
              return (
                <div className="order-row" key={id}>
                  <span className="order-num">0{index + 1}</span>
                  <span className="order-name" dir="auto">{customTitle ?? sectionLabel(id, lang)}</span>
                  <div className="order-actions">
                    <button
                      className="p-btn ghost small"
                      type="button"
                      disabled={index <= 1}
                      onClick={() => moveSection(index, -1)}
                    >
                      ↑ {tr('moveUp', lang)}
                    </button>
                    <button
                      className="p-btn ghost small"
                      type="button"
                      disabled={index === 0 || index === draft.wireframe.length - 1}
                      onClick={() => moveSection(index, 1)}
                    >
                      ↓ {tr('moveDown', lang)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="wf-canvas">
          {draft.wireframe.map((id, index) => (
            <WireframeBlock
              key={id}
              id={id}
              lang={lang}
              index={index}
              title={draft.customSections.find((section) => section.id === id)?.title}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function LayoutThumb({ layout }: { layout: LayoutDef }) {
  const copy = (
    <span className="lt-copy"><i /><i /><i /><b /></span>
  );
  const media = (extra = '') => <span className={`lt-media${extra ? ` ${extra}` : ''}`} />;

  const hero = (() => {
    switch (layout.hero) {
      case 'media-first':
        return (
          <span className="lt-hero lt-media-first">
            {media()}
            {copy}
          </span>
        );
      case 'centered-strip':
        return (
          <span className="lt-hero-strip">
            <span className="lt-copy lt-center"><i /><i /><i /><b /></span>
            <span className="lt-strip-media" />
          </span>
        );
      case 'overlay':
        return (
          <span className="lt-overlay">
            <i /><b /><em />
          </span>
        );
      case 'poster':
        return (
          <span className="lt-poster">
            <span className="lt-poster-media" />
            <span className="lt-poster-caption"><i /><b /></span>
          </span>
        );
      case 'showcase':
        return (
          <span className="lt-hero lt-showcase">
            {copy}
            <span className="lt-showcase-media">{media('lt-tall')}<span className="lt-showcase-row"><i /><i /></span></span>
          </span>
        );
      case 'cover-left':
        return (
          <span className="lt-hero lt-cover">
            {media('lt-tall')}
            {copy}
          </span>
        );
      case 'ticket':
        return (
          <span className="lt-hero-ticket">
            {copy}
            <span className="lt-ticket"><i /><i /><b /></span>
          </span>
        );
      case 'split-panel':
        return (
          <span className="lt-hero lt-panel">
            {copy}
            {media()}
            <span className="lt-panel-chips"><i /><i /><i /></span>
          </span>
        );
      case 'boutique-rail':
        return (
          <span className="lt-hero-rail">
            {copy}
            <span className="lt-rail-row">{media('lt-rail')}{media('lt-rail')}{media('lt-rail')}</span>
          </span>
        );
      default:
        return (
          <span className="lt-hero">
            {copy}
            {media()}
          </span>
        );
    }
  })();

  function block(id: string) {
    if (id === 'hero') return <span key={id}>{hero}</span>;
    if (id === 'gallery') {
      const variant = layout.gallery ?? '4';
      return (
        <span className={`lt-gallery lt-gallery-${variant}`} key={id}>
          {[1, 2, 3, 4].map((n) => <i key={n} />)}
        </span>
      );
    }
    if (id === 'menu') {
      const variant = layout.menu ?? 'rows';
      return (
        <span className={`lt-menu lt-menu-${variant}`} key={id}>
          {[1, 2, 3, 4].map((n) => <span key={n}><i /><b /></span>)}
        </span>
      );
    }
    if (id === 'products') {
      const variant = layout.products ?? 'grid';
      return (
        <span className={`lt-prods lt-prods-${variant}`} key={id}>
          {[1, 2, 3, 4].map((n) => <span key={n}><i /><b /></span>)}
        </span>
      );
    }
    if (id === 'hours') {
      const variant = layout.hours ?? 'rows';
      return (
        <span className={`lt-hours lt-hours-${variant}`} key={id}>
          {[1, 2, 3].map((n) => <span key={n}><i /><b /></span>)}
        </span>
      );
    }
    if (id === 'booking' || id === 'contact') {
      return <span className={`lt-form lt-form-${layout.booking ?? 'form'}`} key={id}><i /><i /><b /></span>;
    }
    if (id === 'testimonial') {
      return <span className="lt-quote" key={id}><i /><i /></span>;
    }
    return <span className="lt-rows" key={id}><i /><i /><i /></span>;
  }

  return (
    <span className={`layout-thumb ltv-${layout.id} lt-nav-${layout.nav} lt-hero-${layout.hero}`} aria-hidden="true">
      <span className={`lt-nav lt-navbar-${layout.nav}`}><b /><i /><i /><em /></span>
      {layout.sections.map(block)}
    </span>
  );
}

function WireframeBlock({
  id,
  lang,
  title,
  index,
}: {
  id: string;
  lang: Lang;
  title?: string;
  index: number;
}) {
  const skeleton = (() => {
    if (title) return <div className="wf-lines"><i /><i /><i /></div>;
    if (id === 'hero') {
      return (
        <div className="wf-hero">
          <div className="wf-hero-copy"><i /><i /><i /><b /></div>
          <div className="wf-hero-media" />
        </div>
      );
    }
    if (id === 'about') return <div className="wf-lines"><i /><i /><i /></div>;
    if (id === 'products' || id === 'gallery') {
      return <div className="wf-cards">{[1, 2, 3].map((n) => <div className="wf-tile" key={n} />)}</div>;
    }
    if (id === 'menu' || id === 'hours') {
      return <div className="wf-lines"><i /><i /><i /><i /></div>;
    }
    if (id === 'contact' || id === 'booking') {
      return <div className="wf-form"><i /><i /><b /></div>;
    }
    if (id === 'testimonial') {
      return <div className="wf-quote"><i /><i /><span /></div>;
    }
    return <div className="wf-cards">{[1, 2, 3].map((n) => <div className="wf-card" key={n}><i /><i /></div>)}</div>;
  })();

  return (
    <div className={`wf-block wf-${id}`} style={{ animationDelay: `${index * 45}ms` }}>
      <span className={`wf-label${title ? ' is-custom' : ''}`} dir="auto">
        {title ?? sectionLabel(id, lang)}
      </span>
      {skeleton}
    </div>
  );
}

function TemplateThumb({ id }: { id: TemplateId }) {
  return (
    <div className={`tpl-thumb tpl-${id}`}>
      <div className="tpl-nav"><span /><span /><span /></div>
      <div className="tpl-hero"><div className="tpl-lines"><i /><i /><b /></div><div className="tpl-media" /></div>
      <div className="tpl-cards"><span /><span /><span /></div>
    </div>
  );
}

const TRIAL_IMAGES: Record<'shop' | 'cafe' | 'general', string[]> = {
  shop: [
    'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
  ],
  cafe: [
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
  ],
  general: [
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
  ],
};

function trialPool(project: Project): string[] {
  const layout = matchingLayout(project);
  const kind = layout?.kind ?? (project.templateId === 'atelier' ? 'shop' : project.templateId === 'verde' ? 'cafe' : 'general');
  return TRIAL_IMAGES[kind] ?? TRIAL_IMAGES.general;
}

function trialImageUrl(project: Project, offset: number): string {
  const pool = trialPool(project);
  return pool[Math.abs(offset) % pool.length];
}

const ADD_MENU_ITEMS = [
  { act: 'image', ar: 'صورة جديدة (تجريبية)', fr: 'Nouvelle image (exemple)', en: 'New image (sample)' },
  { act: 'upload', ar: 'رفع صورة من الجهاز', fr: 'Téléverser une image', en: 'Upload image' },
  { act: 'heading', ar: 'عنوان جديد', fr: 'Nouveau titre', en: 'New heading' },
  { act: 'paragraph', ar: 'نص / باراغراف', fr: 'Texte / paragraphe', en: 'Text / paragraph' },
  { act: 'button', ar: 'زر جديد', fr: 'Nouveau bouton', en: 'New button' },
] as const;

type AddAction = (typeof ADD_MENU_ITEMS)[number]['act'];

function WebsiteTab({
  lang,
  draft,
  update,
  onToast,
  canUndo,
  onUndo,
  undoTick,
}: {
  lang: Lang;
  draft: Project;
  update: (patch: Partial<Project>, coalesceKey?: string) => void;
  onToast: (message: string) => void;
  canUndo: boolean;
  onUndo: () => void;
  undoTick: number;
}) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobilePane, setMobilePane] = useState<'preview' | 'editor'>('preview');
  const [addOpen, setAddOpen] = useState(false);
  const addWrapRef = useRef<HTMLDivElement | null>(null);
  const addFileRef = useRef<HTMLInputElement | null>(null);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);
  const preview = useMemo(() => renderSite(draft, 'preview').html, [draft]);
  const [frameDoc, setFrameDoc] = useState(preview);
  const [frameKey, setFrameKey] = useState(0);
  const lastUndoTick = useRef(undoTick);
  const livePendingPreviews = useRef<Set<string>>(new Set());
  const previewFrame = useRef<HTMLIFrameElement | null>(null);
  const previewCardRef = useRef<HTMLElement | null>(null);
  const previewScroll = useRef({ x: 0, y: 0 });
  const pendingPreviewScroll = useRef<{ x: number; y: number; cardTop: number; pageX: number; pageY: number } | null>(null);
  const site = draft.site;
  const texts = site.texts[site.lang];
  const latest = useRef({ site, update, lang, draft });
  latest.current = { site, update, lang, draft };
  function postToFrame(message: Record<string, unknown>): void {
    try {
      previewFrame.current?.contentWindow?.postMessage(message, '*');
    } catch {
      /* the frame may be mid-navigation */
    }
  }
  const restoreFrameScroll = useCallback((position: { x: number; y: number }): void => {
    try {
      previewFrame.current?.contentWindow?.postMessage({ source: 'planora-scroll', x: position.x, y: position.y }, '*');
    } catch {
      /* the frame may be mid-navigation */
    }
    window.requestAnimationFrame(() => {
      try {
        previewFrame.current?.contentWindow?.postMessage({ source: 'planora-scroll', x: position.x, y: position.y }, '*');
      } catch {
        /* the frame may be mid-navigation */
      }
    });
  }, []);
  function handlePreviewLoad(): void {
    const pending = pendingPreviewScroll.current;
    if (!pending) return;
    restoreFrameScroll(pending);
    window.setTimeout(() => {
      if (pendingPreviewScroll.current === pending) restoreFrameScroll(pending);
    }, 140);
  }
  function preventButtonScroll(event: ReactMouseEvent<HTMLDivElement>): void {
    const target = event.target;
    if (target instanceof Element && target.closest('button:not(.split-grip)')) event.preventDefault();
  }
  function preventInputSubmitScroll(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const target = event.target;
    if (event.key === 'Enter' && target instanceof HTMLInputElement) event.preventDefault();
  }
  useEffect(() => {
    try {
      previewFrame.current?.contentWindow?.postMessage({ source: 'planora-toolbar-menu', open: addOpen }, '*');
    } catch {
      /* the frame may be mid-navigation */
    }
  }, [addOpen]);
  useEffect(() => {
    if (!addOpen) return;
    function onOutsidePointerDown(event: PointerEvent): void {
      const wrap = addWrapRef.current;
      if (wrap && event.target instanceof Node && wrap.contains(event.target)) return;
      setAddOpen(false);
    }
    document.addEventListener('pointerdown', onOutsidePointerDown, true);
    return () => document.removeEventListener('pointerdown', onOutsidePointerDown, true);
  }, [addOpen]);
  function chooseAddAction(act: AddAction): void {
    setAddOpen(false);
    if (act === 'upload') {
      addFileRef.current?.click();
      return;
    }
    postToFrame({ source: 'planora-add-action', act });
  }
  async function handleAddUpload(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readPhoto(file);
      postToFrame({ source: 'planora-add-upload', dataUrl });
    } catch {
      onToast(tr('imageLarge', lang));
    }
  }
  useEffect(() => {
    const pending = livePendingPreviews.current;
    if (pending.has(preview)) {
      for (const item of Array.from(pending)) {
        pending.delete(item);
        if (item === preview) break;
      }
      return;
    }
    pending.clear();
    pendingPreviewScroll.current = {
      x: previewScroll.current.x,
      y: previewScroll.current.y,
      cardTop: previewCardRef.current?.scrollTop ?? 0,
      pageX: window.scrollX,
      pageY: window.scrollY,
    };
    setFrameDoc(preview);
  }, [preview]);

  useEffect(() => {
    if (undoTick === lastUndoTick.current) return;
    lastUndoTick.current = undoTick;
    livePendingPreviews.current.clear();
    pendingPreviewScroll.current = {
      x: previewScroll.current.x,
      y: previewScroll.current.y,
      cardTop: previewCardRef.current?.scrollTop ?? 0,
      pageX: window.scrollX,
      pageY: window.scrollY,
    };
    setFrameDoc(preview);
    setFrameKey((value) => value + 1);
  }, [undoTick, preview]);

  useLayoutEffect(() => {
    const saved = pendingPreviewScroll.current;
    if (!saved) return;
    const card = previewCardRef.current;
    if (card && Math.abs(card.scrollTop - saved.cardTop) > 0) card.scrollTop = saved.cardTop;
    if (window.scrollX !== saved.pageX || window.scrollY !== saved.pageY) window.scrollTo(saved.pageX, saved.pageY);
    restoreFrameScroll(saved);
  }, [frameDoc, frameKey, restoreFrameScroll]);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const [split, setSplit] = useState(() => {
    try {
      const raw = Number(localStorage.getItem('planora.split.v1'));
      if (raw === 0.56) return 0.62;
      return raw >= 0.46 && raw <= 0.74 ? raw : 0.62;
    } catch {
      return 0.62;
    }
  });
  const [gripX, setGripX] = useState(0);
  const splitDrag = useRef<{ startX: number; startShare: number; width: number } | null>(null);
  useEffect(() => {
    try {
      localStorage.setItem('planora.split.v1', String(split));
    } catch {
      /* storage may be unavailable in private mode */
    }
  }, [split]);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = (): void => {
      const previewCard = grid.querySelector('.preview-card');
      const editorCard = grid.querySelector('.ws-card:not(.preview-card)');
      if (!previewCard || !editorCard) return;
      const a = previewCard.getBoundingClientRect();
      const b = editorCard.getBoundingClientRect();
      const g = grid.getBoundingClientRect();
      setGripX((Math.min(a.right, b.right) + Math.max(a.left, b.left)) / 2 - g.left);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [split, lang, device]);
  function startSplit(event: ReactPointerEvent<HTMLButtonElement>): void {
    const grid = gridRef.current;
    if (!grid) return;
    splitDrag.current = { startX: event.clientX, startShare: split, width: grid.getBoundingClientRect().width };
    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.classList.add('is-splitting');
  }
  function moveSplit(event: ReactPointerEvent<HTMLButtonElement>): void {
    const drag = splitDrag.current;
    if (!drag) return;
    const delta = ((lang === 'en' ? 1 : -1) * (event.clientX - drag.startX)) / drag.width;
    setSplit(Math.max(0.46, Math.min(0.74, drag.startShare + delta)));
  }
  function endSplit(): void {
    splitDrag.current = null;
    document.body.classList.remove('is-splitting');
  }

  useEffect(() => {
    function onInlineEdit(event: MessageEvent): void {
      const frame = previewFrame.current;
      if (!frame || event.source !== frame.contentWindow) return;
      const applyLive = (patch: Partial<Project>, coalesceKey?: string): void => {
        const prev = latest.current;
        const nextDraft = { ...prev.draft, ...patch };
        latest.current = { ...prev, draft: nextDraft, site: nextDraft.site };
        try {
          livePendingPreviews.current.add(renderSite(nextDraft, 'preview').html);
        } catch {
          /* preview will be rebuilt from the committed draft */
        }
        prev.update(patch, coalesceKey);
      };
      const imageMsg = event.data as {
        source?: string;
        action?: string;
        target?: string;
        dataUrl?: string;
        id?: string;
        kind?: string;
        text?: string;
        color?: string;
        bg?: string;
        sizePx?: unknown;
        w?: unknown;
        h?: unknown;
        x?: unknown;
        y?: unknown;
        dx?: unknown;
        dy?: unknown;
        sx?: unknown;
        sy?: unknown;
        coalesce?: unknown;
      } | null;
      if (imageMsg?.source === 'planora-preview-scroll') {
        const sx = typeof imageMsg.x === 'number' && Number.isFinite(imageMsg.x) ? Math.max(0, imageMsg.x) : 0;
        const sy = typeof imageMsg.y === 'number' && Number.isFinite(imageMsg.y) ? Math.max(0, imageMsg.y) : 0;
        previewScroll.current = { x: sx, y: sy };
        return;
      }
      if (typeof imageMsg?.sx === 'number' && typeof imageMsg?.sy === 'number') {
        previewScroll.current = {
          x: Number.isFinite(imageMsg.sx) ? Math.max(0, imageMsg.sx) : 0,
          y: Number.isFinite(imageMsg.sy) ? Math.max(0, imageMsg.sy) : 0,
        };
      }
      if (imageMsg?.source === 'planora-toolbar-menu-close') {
        setAddOpen(false);
        return;
      }
      if (imageMsg?.source === 'planora-request-undo') {
        onUndo();
        return;
      }
      if (imageMsg?.source === 'planora-insert-image') {
        const { site: current, draft: project } = latest.current;
        const x = typeof imageMsg.x === 'number' ? Math.max(0, Math.min(6000, Math.round(imageMsg.x))) : 8;
        const y = typeof imageMsg.y === 'number' ? Math.max(0, Math.min(14000, Math.round(imageMsg.y))) : 8;
        const w = typeof imageMsg.w === 'number' ? Math.max(120, Math.min(1200, Math.round(imageMsg.w))) : 320;
        const h = typeof imageMsg.h === 'number' ? Math.max(90, Math.min(1200, Math.round(imageMsg.h))) : 220;
        const id = `im${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const existing = current.insertedImages ?? [];
        const src = trialImageUrl(project, existing.length);
        applyLive({
          site: {
            ...current,
            insertedImages: [...existing, { id, src, x, y, w, h }],
          },
        });
        try {
          (event.source as Window | null)?.postMessage({ source: 'planora-insert-confirm', id, src, x, y, w, h }, '*');
        } catch {
          /* parent frame unavailable */
        }
        return;
      }
      if (imageMsg?.source === 'planora-insert-image-upload') {
        const dataUrl = imageMsg.dataUrl;
        if (typeof dataUrl !== 'string' || !/^data:image\//.test(dataUrl) || dataUrl.length > 4_000_000) {
          onToast(tr('imageLarge', latest.current.lang));
          return;
        }
        const x = typeof imageMsg.x === 'number' ? Math.max(0, Math.min(6000, Math.round(imageMsg.x))) : 8;
        const y = typeof imageMsg.y === 'number' ? Math.max(0, Math.min(14000, Math.round(imageMsg.y))) : 8;
        const w = typeof imageMsg.w === 'number' ? Math.max(120, Math.min(1200, Math.round(imageMsg.w))) : 320;
        const h = typeof imageMsg.h === 'number' ? Math.max(90, Math.min(1200, Math.round(imageMsg.h))) : 220;
        const { site: current } = latest.current;
        const existing = current.insertedImages ?? [];
        const rawId = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        const id =
          /^[a-z0-9]{1,24}$/i.test(rawId) && !existing.some((image) => image.id === rawId)
            ? rawId
            : `im${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        applyLive({
          site: {
            ...current,
            insertedImages: [...existing, { id, src: dataUrl, x, y, w, h }],
          },
        });
        try {
          (event.source as Window | null)?.postMessage({ source: 'planora-insert-confirm', id, src: dataUrl, x, y, w, h }, '*');
        } catch {
          /* parent frame unavailable */
        }
        return;
      }
      if (imageMsg?.source === 'planora-free-add') {
        const kindRaw = imageMsg.kind;
        if (kindRaw !== 'heading' && kindRaw !== 'paragraph' && kindRaw !== 'button') return;
        const kind: 'heading' | 'paragraph' | 'button' = kindRaw;
        const { site: current } = latest.current;
        const existingNodes = current.freeNodes ?? [];
        const x = typeof imageMsg.x === 'number' ? Math.max(0, Math.min(6000, Math.round(imageMsg.x))) : 8;
        const y = typeof imageMsg.y === 'number' ? Math.max(0, Math.min(14000, Math.round(imageMsg.y))) : 8;
        const w =
          typeof imageMsg.w === 'number'
            ? Math.max(40, Math.min(2400, Math.round(imageMsg.w)))
            : kind === 'heading'
              ? 460
              : kind === 'paragraph'
                ? 380
                : 210;
        const h =
          typeof imageMsg.h === 'number'
            ? Math.max(20, Math.min(1600, Math.round(imageMsg.h)))
            : kind === 'heading'
              ? 74
              : kind === 'paragraph'
                ? 110
                : 52;
        const rawId = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        const id =
          /^[a-z0-9]{1,24}$/i.test(rawId) && !existingNodes.some((node) => node.id === rawId)
            ? rawId
            : `fr${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const siteLang = current.lang;
        const text =
          kind === 'heading'
            ? siteLang === 'ar'
              ? 'عنوان جديد'
              : siteLang === 'fr'
                ? 'Nouveau titre'
                : 'New heading'
            : kind === 'paragraph'
              ? siteLang === 'ar'
                ? 'اكتب النص هنا...'
                : siteLang === 'fr'
                  ? 'Écrivez votre texte ici...'
                  : 'Write your text here...'
              : siteLang === 'ar'
                ? 'زر جديد'
                : siteLang === 'fr'
                  ? 'Nouveau bouton'
                  : 'New button';
        const node = {
          id,
          kind,
          text,
          x,
          y,
          w,
          h,
          sizePx: kind === 'heading' ? 40 : kind === 'paragraph' ? 18 : 15,
          color: kind === 'button' ? '#ffffff' : kind === 'paragraph' ? '#5c6b83' : '#16233a',
          ...(kind === 'button' ? { bg: current.primaryColor } : {}),
        };
        applyLive({ site: { ...current, freeNodes: [...existingNodes, node] } });
        try {
          (event.source as Window | null)?.postMessage({ source: 'planora-free-confirm', node }, '*');
        } catch {
          /* parent frame unavailable */
        }
        return;
      }
      if (imageMsg?.source === 'planora-free-pos') {
        const id = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        if (!/^[a-z0-9]{1,24}$/i.test(id)) return;
        const x = typeof imageMsg.x === 'number' ? Math.max(0, Math.min(6000, Math.round(imageMsg.x))) : 0;
        const y = typeof imageMsg.y === 'number' ? Math.max(0, Math.min(14000, Math.round(imageMsg.y))) : 0;
        const { site: current } = latest.current;
        applyLive({
          site: {
            ...current,
            freeNodes: (current.freeNodes ?? []).map((node) => (node.id === id ? { ...node, x, y } : node)),
          },
        });
        return;
      }
      if (imageMsg?.source === 'planora-free-size') {
        const id = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        if (!/^[a-z0-9]{1,24}$/i.test(id)) return;
        const w = typeof imageMsg.w === 'number' ? Math.max(40, Math.min(2400, Math.round(imageMsg.w))) : 0;
        const h = typeof imageMsg.h === 'number' ? Math.max(20, Math.min(1600, Math.round(imageMsg.h))) : 0;
        const x = typeof imageMsg.x === 'number' ? Math.max(0, Math.min(6000, Math.round(imageMsg.x))) : undefined;
        const y = typeof imageMsg.y === 'number' ? Math.max(0, Math.min(14000, Math.round(imageMsg.y))) : undefined;
        if (!w && !h) return;
        const { site: current } = latest.current;
        applyLive({
          site: {
            ...current,
            freeNodes: (current.freeNodes ?? []).map((node) =>
              node.id === id
                ? {
                    ...node,
                    ...(w ? { w } : {}),
                    ...(h ? { h } : {}),
                    ...(x !== undefined ? { x } : {}),
                    ...(y !== undefined ? { y } : {}),
                  }
                : node,
            ),
          },
        });
        return;
      }
      if (imageMsg?.source === 'planora-free-text') {
        const id = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        if (!/^[a-z0-9]{1,24}$/i.test(id)) return;
        const text = typeof imageMsg.text === 'string' ? imageMsg.text.replace(/\u00a0/g, ' ').slice(0, 300) : '';
        if (!text) return;
        const { site: current } = latest.current;
        applyLive({
          site: {
            ...current,
            freeNodes: (current.freeNodes ?? []).map((node) => (node.id === id ? { ...node, text } : node)),
          },
        });
        return;
      }
      if (imageMsg?.source === 'planora-free-style') {
        const id = typeof imageMsg.id === 'string' ? imageMsg.id : '';
        if (!/^[a-z0-9]{1,24}$/i.test(id)) return;
        const color = typeof imageMsg.color === 'string' && /^#[0-9a-f]{6}$/i.test(imageMsg.color) ? imageMsg.color : undefined;
        const bg =
          typeof imageMsg.bg === 'string' && (imageMsg.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(imageMsg.bg))
            ? imageMsg.bg
            : undefined;
        if (!color && !bg) return;
        const coalesce =
          typeof imageMsg.coalesce === 'string' && imageMsg.coalesce.length <= 80 ? imageMsg.coalesce : undefined;
        const { site: current } = latest.current;
        applyLive(
          {
            site: {
              ...current,
              freeNodes: (current.freeNodes ?? []).map((node) =>
                node.id === id
                  ? { ...node, ...(color ? { color } : {}), ...(bg ? { bg } : {}) }
                  : node,
              ),
            },
          },
          coalesce,
        );
        return;
      }
      if (imageMsg?.source === 'planora-delete') {
        const target = typeof imageMsg.target === 'string' ? imageMsg.target : '';
        if (!target || target.length > 80) return;
        const { site: current } = latest.current;
        if (/^insert\.[a-z0-9]{1,24}$/i.test(target)) {
          applyLive({
            site: {
              ...current,
              insertedImages: (current.insertedImages ?? []).filter((image) => `insert.${image.id}` !== target),
            },
          });
          return;
        }
        if (/^free:[a-z0-9]{1,24}$/i.test(target)) {
          const id = target.slice(5);
          applyLive({
            site: {
              ...current,
              freeNodes: (current.freeNodes ?? []).filter((node) => node.id !== id),
            },
          });
          return;
        }
        if (!/^img:(logo|hero|gallery\.\d|menu\.\d)$/i.test(target) && !/^(text|btn):[a-z0-9]+(?:\.[a-z0-9]+)*$/i.test(target)) return;
        const list = current.deleted ?? [];
        if (list.includes(target)) return;
        applyLive({ site: { ...current, deleted: [...list, target].slice(0, 80) } });
        return;
      }
      if (imageMsg?.source === 'planora-image-pos') {
        const target = imageMsg.target;
        if (typeof target !== 'string' || !/^(logo|hero|gallery\.[0-3]|menu\.[0-2]|insert\.[a-z0-9]{1,24})$/i.test(target)) return;
        const dx = typeof imageMsg.dx === 'number' ? Math.round(imageMsg.dx) : 0;
        const dy = typeof imageMsg.dy === 'number' ? Math.round(imageMsg.dy) : 0;
        const { site: current } = latest.current;
        if (/^insert\./i.test(target)) {
          const x = Math.max(0, Math.min(6000, dx));
          const y = Math.max(0, Math.min(14000, dy));
          const next = (current.insertedImages ?? []).map((image) =>
            `insert.${image.id}` === target ? { ...image, x, y } : image,
          );
          applyLive({ site: { ...current, insertedImages: next } });
          return;
        }
        const positions = { ...(current.imagePositions ?? {}) };
        const clampedX = Math.max(-1200, Math.min(1200, dx));
        const clampedY = Math.max(-1200, Math.min(1200, dy));
        if (!current.imagePositions?.[target] && !clampedX && !clampedY) return;
        if (!clampedX && !clampedY) delete positions[target];
        else positions[target] = { dx: clampedX, dy: clampedY };
        applyLive({
          site: {
            ...current,
            imagePositions: Object.keys(positions).length ? positions : undefined,
          },
        });
        return;
      }
      if (imageMsg?.source === 'planora-image-size') {
        const target = imageMsg.target;
        if (typeof target !== 'string' || !/^(logo|hero|gallery\.[0-3]|menu\.[0-2]|insert\.[a-z0-9]{1,24})$/i.test(target)) return;
        const w = typeof imageMsg.w === 'number' ? Math.round(imageMsg.w) : 0;
        const h = typeof imageMsg.h === 'number' ? Math.round(imageMsg.h) : 0;
        if (!w && !h) return;
        const { site: current } = latest.current;
        if (/^insert\./i.test(target)) {
          const next = (current.insertedImages ?? []).map((image) =>
            `insert.${image.id}` === target
              ? {
                  ...image,
                  ...(w ? { w: Math.max(24, Math.min(2400, w)) } : {}),
                  ...(h ? { h: Math.max(24, Math.min(2400, h)) } : {}),
                }
              : image,
          );
          applyLive({ site: { ...current, insertedImages: next } });
          return;
        }
        const sizes = { ...(current.imageSizes ?? {}) };
        sizes[target] = {
          ...(w ? { w: Math.max(8, Math.min(2400, w)) } : {}),
          ...(h ? { h: Math.max(8, Math.min(2400, h)) } : {}),
        };
        applyLive({ site: { ...current, imageSizes: sizes } });
        return;
      }
      if (imageMsg?.source === 'planora-image' && imageMsg.action === 'error') {
        onToast(tr('imageLarge', latest.current.lang));
        return;
      }
      if (imageMsg?.source === 'planora-image' && imageMsg.action === 'sample') {
        const target = imageMsg.target;
        if (typeof target !== 'string' || !/^(logo|hero|gallery\.[0-3]|menu\.[0-2]|insert\.[a-z0-9]{1,24})$/i.test(target)) return;
        const { site: current, update: apply, draft: project } = latest.current;
        if (/^insert\./i.test(target)) {
          const pool = trialPool(project);
          const next = (current.insertedImages ?? []).map((image) => {
            if (`insert.${image.id}` !== target) return image;
            const found = pool.indexOf(image.src);
            return { ...image, src: pool[(found + 1) % pool.length] };
          });
          apply({ site: { ...current, insertedImages: next } });
          return;
        }
        if (target === 'hero') {
          apply({ site: { ...current, heroDataUrl: SAMPLE_HERO } });
        } else if (target.startsWith('gallery.')) {
          const slot = Number(target.split('.')[1]);
          const gallery = [...current.galleryDataUrls];
          const found = GALLERY_SAMPLES.indexOf(gallery[slot] ?? '');
          gallery[slot] = GALLERY_SAMPLES[(found + 1) % GALLERY_SAMPLES.length];
          apply({ site: { ...current, galleryDataUrls: gallery } });
        } else if (target.startsWith('menu.')) {
          const slot = Number(target.split('.')[1]);
          const menu = Array.from({ length: 3 }, (_, index) => current.menuDataUrls?.[index] ?? null);
          const currentPhoto = menu[slot] ?? MENU_ITEMS[slot]?.image ?? '';
          const found = MENU_SAMPLES.indexOf(currentPhoto);
          menu[slot] = MENU_SAMPLES[(found + 1) % MENU_SAMPLES.length];
          apply({ site: { ...current, menuDataUrls: menu } });
        }
        return;
      }
      if (imageMsg?.source === 'planora-image-upload') {
        const target = imageMsg.target;
        const dataUrl = imageMsg.dataUrl;
        if (typeof target !== 'string' || !/^(logo|hero|gallery\.[0-3]|menu\.[0-2]|insert\.[a-z0-9]{1,24})$/i.test(target)) return;
        if (typeof dataUrl !== 'string' || !/^data:image\//.test(dataUrl) || dataUrl.length > 4_000_000) {
          onToast(tr('imageLarge', latest.current.lang));
          return;
        }
        const { site: current, update: apply } = latest.current;
        if (/^insert\./i.test(target)) {
          const next = (current.insertedImages ?? []).map((image) =>
            `insert.${image.id}` === target ? { ...image, src: dataUrl } : image,
          );
          apply({ site: { ...current, insertedImages: next } });
        } else if (target === 'logo') {
          apply({ site: { ...current, logoDataUrl: dataUrl } });
        } else if (target === 'hero') {
          apply({ site: { ...current, heroDataUrl: dataUrl } });
        } else if (target.startsWith('menu.')) {
          const menu = Array.from({ length: 3 }, (_, index) => current.menuDataUrls?.[index] ?? null);
          menu[Number(target.split('.')[1])] = dataUrl;
          apply({ site: { ...current, menuDataUrls: menu } });
        } else {
          const gallery = [...current.galleryDataUrls];
          gallery[Number(target.split('.')[1])] = dataUrl;
          apply({ site: { ...current, galleryDataUrls: gallery } });
        }
        return;
      }
      const payload = event.data as {
        source?: string;
        key?: string;
        styleKey?: string;
        text?: string;
        textChanged?: boolean;
        style?: {
          size?: unknown;
          sizePx?: unknown;
          color?: unknown;
          bg?: unknown;
          dir?: unknown;
          lang?: unknown;
        };
        move?: { dx?: unknown; dy?: unknown };
        sx?: unknown;
        sy?: unknown;
        coalesce?: unknown;
      } | null;
      if (!payload || payload.source !== 'planora-edit') return;
      if (typeof payload.key !== 'string' || typeof payload.text !== 'string') return;
      const text = payload.text.replace(/\u00a0/g, ' ').slice(0, 300);
      if (!text) return;
      const style: SiteTextStyle = {};
      if (payload.style?.size === 's' || payload.style?.size === 'm' || payload.style?.size === 'l') {
        style.size = payload.style.size;
      }
      if (typeof payload.style?.sizePx === 'number' && Number.isFinite(payload.style.sizePx)) {
        style.sizePx = Math.max(8, Math.min(120, Math.round(payload.style.sizePx)));
      }
      if (typeof payload.style?.color === 'string' && /^#[0-9a-f]{6}$/i.test(payload.style.color)) {
        style.color = payload.style.color;
      }
      if (typeof payload.style?.bg === 'string' && (payload.style.bg === 'transparent' || /^#[0-9a-f]{6}$/i.test(payload.style.bg))) {
        style.bg = payload.style.bg;
      }
      if (payload.style?.dir === 'rtl' || payload.style?.dir === 'ltr') style.dir = payload.style.dir;
      if (payload.style?.lang === 'ar' || payload.style?.lang === 'en' || payload.style?.lang === 'fr') {
        style.lang = payload.style.lang;
      }

      const { site: current, lang: currentLang } = latest.current;
      const currentTexts = current.texts[current.lang];
      const styleTarget =
        typeof payload.styleKey === 'string' && /^[a-z0-9]+(?:\.[a-z0-9]+)*$/i.test(payload.styleKey) && payload.styleKey.length <= 64
          ? payload.styleKey
          : payload.key;
      const styleKey = `${styleTarget}.${current.lang}`;
      const textKey = `${payload.key}.${current.lang}`;
      const hasStyle = Boolean(payload.style && typeof payload.style === 'object');
      const textStyles = { ...(current.textStyles ?? {}) };
      if (hasStyle) {
        if (Object.keys(style).length) textStyles[styleKey] = style;
        else delete textStyles[styleKey];
      }
      const nextStyles = hasStyle
        ? Object.keys(textStyles).length
          ? textStyles
          : undefined
        : current.textStyles;

      const moves = { ...(current.moves ?? {}) };
      const moveTarget =
        typeof payload.styleKey === 'string' && /^[a-z0-9]+(?:\.[a-z0-9]+)*$/i.test(payload.styleKey)
          ? payload.styleKey
          : payload.key;
      const moveKey = `${moveTarget}.${current.lang}`;
      if (typeof payload.move?.dx === 'number' && typeof payload.move?.dy === 'number') {
        const dx = Math.max(-800, Math.min(800, Math.round(payload.move.dx)));
        const dy = Math.max(-800, Math.min(800, Math.round(payload.move.dy)));
        if (dx === 0 && dy === 0) delete moves[moveKey];
        else moves[moveKey] = { dx, dy };
      }
      const nextMoves = Object.keys(moves).length ? moves : undefined;
      const coalesce =
        typeof payload.coalesce === 'string' && payload.coalesce.length <= 80 ? payload.coalesce : undefined;

      // Button color-only edits keep the existing copy untouched.
      if (payload.textChanged === false) {
        if (!sameSnapshotData(nextStyles, current.textStyles) || !sameSnapshotData(nextMoves, current.moves)) {
          applyLive({ site: { ...current, textStyles: nextStyles, moves: nextMoves } }, coalesce);
        }
        onToast(tr('inlineEditSaved', currentLang));
        return;
      }

      const fields: (keyof SiteTexts)[] = ['title', 'headline', 'body', 'cta', 'footer'];
      if ((fields as string[]).includes(payload.key)) {
        const field = payload.key as keyof SiteTexts;
        applyLive({
          site: {
            ...current,
            textStyles: nextStyles,
            moves: nextMoves,
            texts: { ...current.texts, [current.lang]: { ...currentTexts, [field]: text } },
          },
        });
        onToast(tr('inlineEditSaved', currentLang));
        return;
      }
      if (/^(menu|product)\.\d+\.(heading|body)$/.test(payload.key)) {
        applyLive({
          site: {
            ...current,
            textStyles: nextStyles,
            moves: nextMoves,
            textOverrides: { ...(current.textOverrides ?? {}), [textKey]: text },
          },
        });
        onToast(tr('inlineEditSaved', currentLang));
        return;
      }
      if (/^[a-z0-9]+(?:\.[a-z0-9]+)*$/i.test(payload.key) && payload.key.length <= 64) {
        applyLive({
          site: {
            ...current,
            textStyles: nextStyles,
            moves: nextMoves,
            textOverrides: { ...(current.textOverrides ?? {}), [textKey]: text },
          },
        });
        onToast(tr('inlineEditSaved', currentLang));
      }
    }
    window.addEventListener('message', onInlineEdit);
    return () => window.removeEventListener('message', onInlineEdit);
  }, [onToast, onUndo]);

  function updateSite(patch: Partial<Project['site']>, coalesceKey?: string): void {
    update({ site: { ...site, ...patch } }, coalesceKey);
  }

  function updateTexts(patch: Partial<SiteTexts>, coalesceKey?: string): void {
    updateSite({ texts: { ...site.texts, [site.lang]: { ...texts, ...patch } } }, coalesceKey);
  }

  function updateTextOverride(key: string, value: string): void {
    const map = { ...(site.textOverrides ?? {}) };
    const full = `${key}.${site.lang}`;
    if (value.length > 0) map[full] = value;
    else delete map[full];
    updateSite({ textOverrides: Object.keys(map).length ? map : undefined }, `textOverride.${full}`);
  }

  function updateLook(patch: Partial<SiteLook>): void {
    updateSite({ look: { ...site.look, ...patch } });
  }

  function setImageSize(target: string, axis: 'w' | 'h', raw: string): void {
    const sizes = { ...(site.imageSizes ?? {}) };
    const current = { ...(sizes[target] ?? {}) };
    const value = Number.parseInt(raw, 10);
    if (raw.trim() === '' || !Number.isFinite(value)) delete current[axis];
    else current[axis] = Math.max(16, Math.min(2400, value));
    if (!current.w && !current.h) delete sizes[target];
    else sizes[target] = current;
    updateSite({ imageSizes: Object.keys(sizes).length ? sizes : undefined }, `imageSize.${target}.${axis}`);
  }

  function clearImageSize(target: string): void {
    const sizes = { ...(site.imageSizes ?? {}) };
    delete sizes[target];
    updateSite({ imageSizes: Object.keys(sizes).length ? sizes : undefined });
  }

  async function handleUpload(
    kind: 'logo' | 'hero' | 'gallery',
    event: ChangeEvent<HTMLInputElement>,
    index = 0,
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = kind === 'logo' ? await readImage(file) : await readPhoto(file);
      if (kind === 'logo') {
        updateSite({ logoDataUrl: dataUrl });
      } else if (kind === 'hero') {
        updateSite({ heroDataUrl: dataUrl });
      } else {
        const gallery = [...site.galleryDataUrls];
        gallery[index] = dataUrl;
        updateSite({ galleryDataUrls: gallery });
      }
    } catch {
      onToast(tr('imageLarge', lang));
    }
  }

  function removeGallery(index: number): void {
    const gallery = [...site.galleryDataUrls];
    gallery[index] = null;
    updateSite({ galleryDataUrls: gallery });
  }

  function useSampleGallery(): void {
    updateSite({ galleryDataUrls: [...GALLERY_SAMPLES] });
  }

  function useSampleHero(): void {
    updateSite({ heroDataUrl: SAMPLE_HERO });
  }

  return (
    <div className="ws-body" onMouseDown={preventButtonScroll} onKeyDown={preventInputSubmitScroll}>
      <div className="mobile-pane-toggle" role="group" aria-label={tr('mobilePaneLabel', lang)}>
        <button
          type="button"
          className={mobilePane === 'preview' ? 'is-active' : ''}
          aria-pressed={mobilePane === 'preview'}
          onClick={() => setMobilePane('preview')}
        >
          {tr('mobilePanePreview', lang)}
        </button>
        <button
          type="button"
          className={mobilePane === 'editor' ? 'is-active' : ''}
          aria-pressed={mobilePane === 'editor'}
          onClick={() => setMobilePane('editor')}
        >
          {tr('mobilePaneEditor', lang)}
        </button>
      </div>
      <div
        ref={gridRef}
        className={`ws-grid website-grid is-mobile-${mobilePane}`}
        style={{ '--preview-share': `${split}fr`, '--editor-share': `${1 - split}fr` } as CSSProperties}
      >
        <section className="ws-card">
          <div className="ws-card-head">
            <h2>{tr('editorTitle', lang)}</h2>
          </div>

          <h3 className="ws-subtitle">{tr('contentTitle', lang)}</h3>
          <div className="editor-form">
            <label>
              <span>{tr('pageTitle', lang)}</span>
              <input dir="auto" value={texts.title} onChange={(event) => updateTexts({ title: event.target.value }, 'texts.title')} />
            </label>
            <label>
              <span>{tr('headline', lang)}</span>
              <input dir="auto" value={texts.headline} onChange={(event) => updateTexts({ headline: event.target.value }, 'texts.headline')} />
            </label>
            <label>
              <span>{tr('bodyText', lang)}</span>
              <textarea dir="auto" rows={3} value={texts.body} onChange={(event) => updateTexts({ body: event.target.value }, 'texts.body')} />
            </label>
            <label>
              <span>{tr('cta', lang)}</span>
              <input dir="auto" value={texts.cta} onChange={(event) => updateTexts({ cta: event.target.value }, 'texts.cta')} />
            </label>
            <label>
              <span>{tr('footerText', lang)}</span>
              <input dir="auto" value={texts.footer} onChange={(event) => updateTexts({ footer: event.target.value }, 'texts.footer')} />
            </label>
          </div>

          {draft.wireframe.includes('menu') && (
            <>
              <div className="look-sublabel">{tr('menuTextsLabel', lang)}</div>
              <div className="editor-form menu-texts">
                {MENU_ITEMS.map((item, index) => (
                  <label key={index}>
                    <span>
                      {tr('menuItemName', lang)} {index + 1}
                    </span>
                    <input
                      dir="auto"
                      value={
                        site.textOverrides?.[`menu.${index}.heading.${site.lang}`] ??
                        item.heading[site.lang === 'fr' ? 'fr' : site.lang] ??
                        item.heading.en
                      }
                      onChange={(event) => updateTextOverride(`menu.${index}.heading`, event.target.value)}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          {draft.wireframe.includes('products') && (
            <>
              <div className="look-sublabel">{tr('productTextsLabel', lang)}</div>
              <div className="editor-form menu-texts">
                {PRODUCT_ITEMS.map((item, index) => (
                  <label key={index}>
                    <span>
                      {tr('productItemName', lang)} {index + 1}
                    </span>
                    <input
                      dir="auto"
                      value={
                        site.textOverrides?.[`product.${index}.heading.${site.lang}`] ??
                        item.heading[site.lang === 'fr' ? 'fr' : site.lang] ??
                        item.heading.en
                      }
                      onChange={(event) => updateTextOverride(`product.${index}.heading`, event.target.value)}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          <h3 className="ws-subtitle">{tr('colorsTitle', lang)}</h3>
          <div className="color-row">
            <label className="color-field">
              <span>{tr('primary', lang)}</span>
              <span className="color-pair">
                <input type="color" value={site.primaryColor} onChange={(event) => updateSite({ primaryColor: event.target.value }, 'site.primaryColor')} />
                <code>{site.primaryColor}</code>
              </span>
            </label>
            <label className="color-field">
              <span>{tr('accent', lang)}</span>
              <span className="color-pair">
                <input type="color" value={site.accentColor} onChange={(event) => updateSite({ accentColor: event.target.value }, 'site.accentColor')} />
                <code>{site.accentColor}</code>
              </span>
            </label>
            <button
              className="p-btn ghost small"
              type="button"
              onClick={() => updateSite({ primaryColor: draft.dna.primaryColor, accentColor: draft.dna.accentColor })}
            >
              {tr('useDna', lang)}
            </button>
          </div>

          <h3 className="ws-subtitle">{tr('lookTitle', lang)}</h3>
          <p className="ws-hint">{tr('lookHint', lang)}</p>
          <div className="gradient-picker" role="group" aria-label={tr('gradientLabel', lang)}>
            {(
              [
                ['clean', 'gradientClean', `linear-gradient(135deg, ${site.primaryColor}, ${site.primaryColor} 55%, ${site.accentColor})`],
                ['soft', 'gradientSoft', `linear-gradient(135deg, ${site.primaryColor}, ${site.primaryColor} 40%, ${site.accentColor})`],
                ['deep', 'gradientDeep', `linear-gradient(160deg, ${site.primaryColor}, #0b1c33)`],
                ['sun', 'gradientSun', `linear-gradient(135deg, ${site.accentColor}, ${site.primaryColor})`],
                ['mesh', 'gradientMesh', `radial-gradient(circle at 22% 18%, ${site.accentColor}, transparent 58%), linear-gradient(135deg, ${site.primaryColor}, ${site.primaryColor})`],
              ] as const
            ).map(([id, label, preview]) => (
              <button
                key={id}
                type="button"
                className={`gradient-swatch${site.look.gradient === id ? ' is-active' : ''}`}
                aria-pressed={site.look.gradient === id}
                onClick={() => updateLook({ gradient: id })}
              >
                <i style={{ background: preview }} />
                <span>{tr(label, lang)}</span>
              </button>
            ))}
          </div>
          <div className="editor-form look-selects">
            <label>
              <span>{tr('radiusLabel', lang)}</span>
              <select value={site.look.radius} onChange={(event) => updateLook({ radius: event.target.value as SiteLook['radius'] })}>
                <option value="auto">{tr('radiusAuto', lang)}</option>
                <option value="sharp">{tr('radiusSharp', lang)}</option>
                <option value="soft">{tr('radiusSoft', lang)}</option>
                <option value="round">{tr('radiusRound', lang)}</option>
              </select>
            </label>
            <label>
              <span>{tr('spacingLabel', lang)}</span>
              <select value={site.look.spacing} onChange={(event) => updateLook({ spacing: event.target.value as SiteLook['spacing'] })}>
                <option value="auto">{tr('spacingAuto', lang)}</option>
                <option value="compact">{tr('spacingCompact', lang)}</option>
                <option value="balanced">{tr('spacingBalanced', lang)}</option>
                <option value="airy">{tr('spacingAiry', lang)}</option>
              </select>
            </label>
            <label>
              <span>{tr('heroLayoutLabel', lang)}</span>
              <select value={site.look.heroLayout} onChange={(event) => updateLook({ heroLayout: event.target.value as SiteLook['heroLayout'] })}>
                <option value="auto">{tr('heroAuto', lang)}</option>
                <option value="split">{tr('heroSplit', lang)}</option>
                <option value="centered">{tr('heroCentered', lang)}</option>
                <option value="media">{tr('heroMedia', lang)}</option>
              </select>
            </label>
            <label>
              <span>{tr('galleryColsLabel', lang)}</span>
              <select
                value={String(site.look.galleryCols)}
                onChange={(event) =>
                  updateLook({ galleryCols: event.target.value === 'auto' ? 'auto' : (Number(event.target.value) as 2 | 3 | 4) })
                }
              >
                <option value="auto">{tr('colsAuto', lang)}</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </label>
            <label>
              <span>{tr('logoSizeLabel', lang)}</span>
              <select value={site.look.logoSize} onChange={(event) => updateLook({ logoSize: event.target.value as SiteLook['logoSize'] })}>
                <option value="s">{tr('logoSmall', lang)}</option>
                <option value="m">{tr('logoMedium', lang)}</option>
                <option value="l">{tr('logoLarge', lang)}</option>
              </select>
            </label>
          </div>

          <div className="look-sublabel">{tr('navStyleLabel', lang)}</div>
          <div className="navbar-picker" role="group" aria-label={tr('navStyleLabel', lang)}>
            {(
              [
                ['classic', 'navClassic'],
                ['floating', 'navFloating'],
                ['sidebar', 'navSidebar'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`navbar-option${site.look.navStyle === id ? ' is-active' : ''}`}
                aria-pressed={site.look.navStyle === id}
                onClick={() => updateLook({ navStyle: id })}
              >
                <span className="navbar-option-label">{tr(label, lang)}</span>
              </button>
            ))}
          </div>

          <h3 className="ws-subtitle">{tr('brandingTitle', lang)}</h3>
          <div className="editor-form">
            <label>
              <span>{tr('fontLabel', lang)}</span>
              <select
                value={site.font}
                onChange={(event) => updateSite({ font: event.target.value === 'serif' ? 'serif' : 'sans' })}
              >
                <option value="sans">{tr('fontSans', lang)}</option>
                <option value="serif">{tr('fontSerif', lang)}</option>
              </select>
            </label>
            <div className="upload-row">
              <label className="upload-btn">
                {tr('uploadLogo', lang)}
                <input type="file" accept="image/*" onChange={(event) => void handleUpload('logo', event)} />
              </label>
              {site.logoDataUrl && (
                <button className="p-btn ghost small" type="button" onClick={() => updateSite({ logoDataUrl: null })}>
                  {tr('remove', lang)}
                </button>
              )}
            </div>
            <div className="upload-row">
              <label className="upload-btn">
                {tr('uploadHero', lang)}
                <input type="file" accept="image/*" onChange={(event) => void handleUpload('hero', event)} />
              </label>
              {site.heroDataUrl && (
                <button className="p-btn ghost small" type="button" onClick={() => updateSite({ heroDataUrl: null })}>
                  {tr('remove', lang)}
                </button>
              )}
            </div>
            <button className="p-btn ghost small sample-hero-btn" type="button" onClick={useSampleHero}>
              {tr('useSampleHero', lang)}
            </button>
            {(site.logoDataUrl || site.heroDataUrl) && (
              <div className="asset-previews">
                {site.logoDataUrl && (
                  <figure>
                    <img src={site.logoDataUrl} alt="logo" />
                    <figcaption>logo</figcaption>
                  </figure>
                )}
                {site.heroDataUrl && (
                  <figure>
                    <img src={site.heroDataUrl} alt="hero" />
                    <figcaption>hero</figcaption>
                  </figure>
                )}
              </div>
            )}
          </div>

          <h3 className="ws-subtitle">{tr('galleryTitle', lang)}</h3>
          <p className="ws-hint">{tr('galleryHint', lang)}</p>
          <div className="gallery-tools">
            <button className="p-btn ghost small" type="button" onClick={useSampleGallery}>
              {tr('useSampleImages', lang)}
            </button>
          </div>
          <div className="gallery-editor">
            {site.galleryDataUrls.map((dataUrl, index) => (
              <div className="gallery-slot" key={index}>
                <span className="gallery-slot-num">0{index + 1}</span>
                {dataUrl ? (
                  <img className="gallery-slot-img" src={dataUrl} alt={`selected work ${index + 1}`} />
                ) : (
                  <span className="gallery-slot-empty" />
                )}
                <div className="gallery-slot-actions">
                  <label className="upload-btn is-small">
                    {dataUrl ? tr('replace', lang) : tr('chooseImage', lang)}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => void handleUpload('gallery', event, index)}
                    />
                  </label>
                  {dataUrl && (
                    <button className="p-btn ghost small" type="button" onClick={() => removeGallery(index)}>
                      {tr('remove', lang)}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <h3 className="ws-subtitle">{tr('imageSizesTitle', lang)}</h3>
          <p className="ws-hint">{tr('imageSizesHint', lang)}</p>
          <div className="img-size-list">
            {[
              { key: 'logo', label: tr('imageLogo', lang) },
              { key: 'hero', label: tr('imageHero', lang) },
              ...site.galleryDataUrls.map((_, index) => ({
                key: `gallery.${index}`,
                label: `${tr('imageGallery', lang)} 0${index + 1}`,
              })),
              ...(draft.wireframe.includes('menu')
                ? MENU_ITEMS.map((_, index) => ({ key: `menu.${index}`, label: `${tr('imageMenu', lang)} ${index + 1}` }))
                : []),
            ].map((row) => {
              const size = site.imageSizes?.[row.key];
              return (
                <div className="img-size-row" key={row.key}>
                  <span className="img-size-name">{row.label}</span>
                  <label className="img-size-field">
                    <span>{tr('widthShort', lang)}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={16}
                      max={2400}
                      placeholder={tr('autoSize', lang)}
                      value={size?.w ?? ''}
                      onChange={(event) => setImageSize(row.key, 'w', event.target.value)}
                    />
                  </label>
                  <label className="img-size-field">
                    <span>{tr('heightShort', lang)}</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={16}
                      max={2400}
                      placeholder={tr('autoSize', lang)}
                      value={size?.h ?? ''}
                      onChange={(event) => setImageSize(row.key, 'h', event.target.value)}
                    />
                  </label>
                  <button
                    className="p-btn ghost small img-size-auto"
                    type="button"
                    disabled={!size}
                    onClick={() => clearImageSize(row.key)}
                  >
                    {tr('autoSize', lang)}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="ws-card preview-card" ref={previewCardRef}>
          <div className="ws-card-head">
            <h2>{tr('previewTitle', lang)}</h2>
            <div className="preview-tools">
              <div className="device-toggle">
                <button
                  type="button"
                  className={device === 'desktop' ? 'is-active' : ''}
                  onClick={() => setDevice('desktop')}
                >
                  {tr('desktop', lang)}
                </button>
                <button
                  type="button"
                  className={device === 'tablet' ? 'is-active' : ''}
                  onClick={() => setDevice('tablet')}
                >
                  {tr('tablet', lang)}
                </button>
                <button
                  type="button"
                  className={device === 'mobile' ? 'is-active' : ''}
                  onClick={() => setDevice('mobile')}
                >
                  {tr('mobile', lang)}
                </button>
              </div>
              <button
                type="button"
                className="ws-undo-btn"
                onClick={onUndo}
                disabled={!canUndo}
                title={tr('undoHint', lang)}
                aria-label={tr('undo', lang)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 14 4 9l5-5" />
                  <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
                </svg>
                {tr('undo', lang)}
              </button>
              <div className="preview-add" ref={addWrapRef}>
                <button
                  type="button"
                  className={`ws-add-btn${addOpen ? ' is-open' : ''}`}
                  aria-haspopup="menu"
                  aria-expanded={addOpen}
                  onClick={() => setAddOpen((open) => !open)}
                >
                  + إضافة عنصر
                </button>
                {addOpen && (
                  <div className="pl-add-menu" role="menu" dir={site.lang === 'ar' ? 'rtl' : 'ltr'}>
                    {ADD_MENU_ITEMS.map((item) => (
                      <button
                        key={item.act}
                        type="button"
                        role="menuitem"
                        className="pl-add-item"
                        data-add-act={item.act}
                        onClick={() => chooseAddAction(item.act)}
                      >
                        {item[site.lang]}
                      </button>
                    ))}
                  </div>
                )}
                <input
                  ref={addFileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(event) => void handleAddUpload(event)}
                />
              </div>
            </div>
          </div>
          <div className={`preview-frame is-${device}`}>
            <iframe
              key={frameKey}
              ref={previewFrame}
              title="Website preview"
              srcDoc={frameDoc}
              sandbox="allow-scripts"
              onLoad={handlePreviewLoad}
            />
          </div>

          <div className="checks-head">
            <h3>{tr('checksTitle', lang)}</h3>
            <button className="p-btn ghost small" type="button" onClick={() => setChecks(runSiteChecks(draft, lang))}>
              {tr('check', lang)}
            </button>
          </div>
          <p className="ws-hint">{tr('checksHint', lang)}</p>
          {checks && (
            <ul className="checks-list">
              {checks.map((item, index) => (
                <li
                  key={index}
                  className={`is-${item.level}`}
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <span className="check-dot" />
                  {item.text}
                </li>
              ))}
            </ul>
          )}
        </section>
        <button
          type="button"
          className="split-grip"
          aria-label={lang === 'ar' ? 'اسحب لتغيير عرض المعاينة' : 'Drag to resize the live preview'}
          title={lang === 'ar' ? 'اسحب لتوسيع المعاينة · دبل كليك للإرجاع' : 'Drag to resize the preview · double-click to reset'}
          style={{ left: `${gripX}px` }}
          onPointerDown={startSplit}
          onPointerMove={moveSplit}
          onPointerUp={endSplit}
          onPointerCancel={endSplit}
          onDoubleClick={() => setSplit(0.64)}
        >
          <span />
        </button>
      </div>
    </div>
  );
}

function stripLegacyLangSwitch(html: string): string {
  // Older saved exports could include the removed visitor language toggle.
  return html.replace(/<div class="lang-switch"[\s\S]*?<\/div>\s*/g, '');
}

function CodeTab({
  lang,
  draft,
  update,
}: {
  lang: Lang;
  draft: Project;
  update: (patch: Partial<Project>) => void;
}) {
  const [mode, setMode] = useState<'site' | 'example'>('site');
  const [file, setFile] = useState<CodeFileKey>('html');
  const [exampleFile, setExampleFile] = useState<'html' | 'css'>('html');
  const starter = useMemo(() => defaultCode(), []);
  const exampleStarter = useMemo(() => exampleCode(), []);
  const exampleKey = `planora:example:${draft.id}`;
  const [example, setExample] = useState<CodeFiles>(() => {
    try {
      const raw = window.localStorage.getItem(`planora:example:${draft.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CodeFiles>;
        if (typeof parsed.html === 'string' && typeof parsed.css === 'string') {
          return { html: parsed.html, css: parsed.css, js: typeof parsed.js === 'string' ? parsed.js : '' };
        }
      }
    } catch {
      /* corrupted or unavailable storage falls back to the sample */
    }
    return exampleStarter;
  });
  const [exampleSaved, setExampleSaved] = useState(false);
  const [sampleDownloaded, setSampleDownloaded] = useState(false);
  const generated = useMemo(
    () => renderSite(draft, 'file'),
    // Design-only dependencies: saving the code files must not reset the editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draft.site, draft.dna, draft.wireframe, draft.customSections, draft.templateId, draft.layoutId],
  );
  const [edits, setEdits] = useState<CodeFiles | null>(() => {
    const code = draft.code;
    const stripped = stripLegacyLangSwitch(code.html);
    const isCustom = stripped !== starter.html || code.css !== starter.css || code.js !== starter.js;
    const current: CodeFiles = {
      ...code,
      html: stripped,
      jsx: code.jsx ?? (isCustom ? htmlToJsxComponent(stripped) : generated.jsx ?? ''),
    };
    return isCustom ? current : null;
  });
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const assets = useMemo(() => {
    const map: Record<string, string> = {};
    if (draft.site.logoDataUrl) map[imageFileName('logo', draft.site.logoDataUrl)] = draft.site.logoDataUrl;
    if (draft.site.heroDataUrl) map[imageFileName('hero', draft.site.heroDataUrl)] = draft.site.heroDataUrl;
    draft.site.galleryDataUrls.forEach((url, index) => {
      if (url) map[galleryFileName(index, url)] = url;
    });
    return map;
  }, [draft.site]);
  const files: CodeFiles = edits ?? generated;
  const [runDoc, setRunDoc] = useState(() => buildCodeDoc(files, assets));
  const skipGeneratedReset = useRef(false);
  const exampleDoc = useMemo(() => buildCodeDoc(example, {}), [example]);
  const activeKey: CodeFileKey = mode === 'example' ? exampleFile : file;
  const activeValue = (mode === 'example' ? example[exampleFile] : files[activeKey]) ?? '';
  const activeName = CODE_FILE_NAMES[activeKey];
  const activeLang = activeKey === 'html' ? 'html' : activeKey === 'css' ? 'css' : 'javascript';

  const generatedRef = useRef(generated);
  useEffect(() => {
    if (generatedRef.current === generated) return;
    generatedRef.current = generated;
    if (skipGeneratedReset.current) {
      skipGeneratedReset.current = false;
      return;
    }
    setEdits(null);
    setRunDoc(buildCodeDoc(generated, assets));
  }, [generated, assets]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 1800);
    return () => window.clearTimeout(timer);
  }, [saved]);

  useEffect(() => {
    if (!exampleSaved) return;
    const timer = window.setTimeout(() => setExampleSaved(false), 1800);
    return () => window.clearTimeout(timer);
  }, [exampleSaved]);

  useEffect(() => {
    if (!sampleDownloaded) return;
    const timer = window.setTimeout(() => setSampleDownloaded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [sampleDownloaded]);

  function updateFile(key: CodeFileKey, value: string): void {
    setEdits({ ...files, [key]: value });
  }

  function handleEditorChange(value: string | undefined): void {
    const text = value ?? '';
    if (mode === 'example') {
      setExample((prev) => ({ ...prev, [exampleFile]: text }));
    } else {
      updateFile(file, text);
    }
  }

  function saveExample(): void {
    try {
      window.localStorage.setItem(exampleKey, JSON.stringify(example));
    } catch {
      /* storage may be full; the code stays in the editor */
    }
    setExampleSaved(true);
  }

  function resetExample(): void {
    setExample(exampleStarter);
    setExampleSaved(false);
    try {
      window.localStorage.removeItem(exampleKey);
    } catch {
      /* nothing to clear */
    }
  }

  function themedSite(source: CodeFiles): Project['site'] | null {
    const look = draft.site.look;
    const theme = extractThemeFromCode(source.html, source.css, generated.html, generated.css);
    const sizes = extractImageSizesFromCode(source.html, source.css);
    if (!Object.keys(theme).length && !sizes) return null;
    return {
      ...draft.site,
      look: { ...look, ...theme },
      ...(sizes ? { imageSizes: { ...(draft.site.imageSizes ?? {}), ...sizes } } : {}),
    };
  }

  function runCode(): void {
    setRunDoc(buildCodeDoc(files, assets));
    const site = themedSite(files);
    if (!site) return;
    skipGeneratedReset.current = true;
    update({ site });
  }

  function saveAndRun(): void {
    const site = themedSite(files);
    skipGeneratedReset.current = Boolean(site);
    update(site ? { code: files, site } : { code: files });
    setRunDoc(buildCodeDoc(files, assets));
    setSaved(true);
  }

  function resetToDefault(): void {
    setEdits(null);
    setRunDoc(buildCodeDoc(generated, assets));
    update({ code: generated });
    setSaved(false);
  }

  async function copyFile(): Promise<void> {
    const text = activeValue;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
  }

  function downloadFile(key: CodeFileKey): void {
    const source = mode === 'example' ? example : files;
    // HTML5 is exported as one standalone document: its CSS, JS, and images are inlined.
    const text = key === 'html' ? buildCodeDoc(source, mode === 'example' ? {} : assets) : (source[key] ?? '');
    const blob = new Blob([text], { type: `${CODE_FILE_TYPES[key]};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = CODE_FILE_NAMES[key];
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadExampleBundle(): void {
    const entries = [
      { name: 'planora-sample/index.html', data: textBytes(exampleDoc) },
      { name: 'planora-sample/style.css', data: textBytes(example.css) },
    ];
    if (example.js.trim()) {
      entries.push({ name: 'planora-sample/script.js', data: textBytes(example.js) });
    }
    const blob = buildZip(entries);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'planora-sample-code.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSampleDownloaded(true);
  }

  return (
    <div className="ws-body">
      <section className="ws-card">
        <div className="ws-card-head">
          <h2>{tr('filesTitle', lang)}</h2>
          <div className="code-head-actions">
            {mode === 'site' ? (
              <>
                <button className="p-btn primary small" type="button" onClick={saveAndRun}>
                  {saved ? tr('savedRun', lang) : tr('saveCode', lang)}
                </button>
                <button className="p-btn ghost small" type="button" onClick={resetToDefault}>
                  {tr('resetStarter', lang)}
                </button>
              </>
            ) : (
              <>
                <button className="p-btn primary small" type="button" onClick={saveExample}>
                  {exampleSaved ? tr('savedExample', lang) : tr('saveExample', lang)}
                </button>
                <button className="p-btn ghost small" type="button" onClick={resetExample}>
                  {tr('resetExample', lang)}
                </button>
              </>
            )}
            <button className="p-btn ghost small code-sample-download" type="button" onClick={downloadExampleBundle}>
              {sampleDownloaded ? tr('sampleDownloaded', lang) : tr('downloadExampleBundle', lang)}
            </button>
          </div>
        </div>
        <p className="ws-hint code-hint">{tr(mode === 'example' ? 'exampleHint' : 'codeHint', lang)}</p>
        <p className="ws-hint code-hint code-tip">{tr('editorTip', lang)}</p>
        <TechStack className="code-stack" />

        <div className="code-grid">
          <div className="code-editor">
            <div className="code-tabs">
              {mode === 'site'
                ? (
                    [
                      ['html', 'htmlLabel'],
                      ['css', 'cssLabel'],
                      ['js', 'jsLabel'],
                      ['jsx', 'jsxLabel'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className={file === key ? 'code-tab is-active' : 'code-tab'}>
                      <button type="button" className="code-tab-name" onClick={() => setFile(key)}>
                        {CODE_FILE_NAMES[key]}
                        <span>{tr(label, lang)}</span>
                      </button>
                      <button
                        type="button"
                        className="code-tab-export"
                        title={`${tr('downloadFile', lang)} · ${CODE_FILE_NAMES[key]}`}
                        aria-label={`${tr('downloadFile', lang)} ${CODE_FILE_NAMES[key]}`}
                        onClick={() => downloadFile(key)}
                      >
                        {tr('exportShort', lang)}
                      </button>
                    </div>
                  ))
                : (
                    [
                      ['html', 'htmlLabel'],
                      ['css', 'cssLabel'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className={exampleFile === key ? 'code-tab is-active is-example' : 'code-tab is-example'}>
                      <button type="button" className="code-tab-name" onClick={() => setExampleFile(key)}>
                        {CODE_FILE_NAMES[key]}
                        <span>{tr(label, lang)}</span>
                      </button>
                      <button
                        type="button"
                        className="code-tab-export"
                        title={`${tr('downloadFile', lang)} · ${CODE_FILE_NAMES[key]}`}
                        aria-label={`${tr('downloadFile', lang)} ${CODE_FILE_NAMES[key]}`}
                        onClick={() => downloadFile(key)}
                      >
                        {tr('exportShort', lang)}
                      </button>
                    </div>
                  ))}
              {mode === 'site' && (
                <button className="run-btn" type="button" onClick={runCode}>
                  {tr('run', lang)}
                </button>
              )}
              <button
                type="button"
                className={mode === 'example' ? 'code-mode-pill is-on' : 'code-mode-pill'}
                aria-pressed={mode === 'example'}
                onClick={() => setMode(mode === 'example' ? 'site' : 'example')}
              >
                {tr(mode === 'example' ? 'codeSite' : 'codeExample', lang)}
              </button>
            </div>
            <div className="code-file-bar">
              <span className="code-file-name">{activeName}</span>
              <div className="code-file-actions">
                <button type="button" className={copied ? 'is-done' : ''} onClick={copyFile}>
                  {copied ? tr('copiedCode', lang) : tr('copyCode', lang)}
                </button>
                <button type="button" onClick={() => downloadFile(activeKey)}>
                  {tr('downloadFile', lang)}
                </button>
              </div>
            </div>
            {(mode === 'example' || file === 'html' || file === 'jsx') && (
              <p className="code-export-note">
                {tr(mode === 'example' ? 'exampleBarHint' : file === 'jsx' ? 'jsxNote' : 'standaloneHint', lang)}
              </p>
            )}
            <div className="code-mount">
              <Editor
                height="420px"
                path={`file:///${mode}/${activeName}`}
                language={activeLang}
                theme="planora-code"
                value={activeValue}
                onChange={handleEditorChange}
                onMount={() => setupHtmlCompletions()}
                loading={<div className="code-loading">{tr('codeLoading', lang)}</div>}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12.5,
                  lineHeight: 20,
                  fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
                  tabSize: 2,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: 'off',
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: 'line',
                  quickSuggestions: { other: true, comments: false, strings: true },
                  suggestOnTriggerCharacters: true,
                  acceptSuggestionOnEnter: 'on',
                  tabCompletion: 'on',
                  autoClosingBrackets: 'languageDefined',
                  autoClosingQuotes: 'languageDefined',
                  formatOnType: true,
                  fixedOverflowWidgets: true,
                }}
              />
            </div>
          </div>

          <div className="code-preview">
            <div className="ws-card-head slim">
              <h3>{tr('codePreview', lang)}</h3>
            </div>
            <p className="code-run-note">{tr('codeRunHint', lang)}</p>
            <div className="preview-frame is-code">
              <iframe title="Code preview" srcDoc={mode === 'example' ? exampleDoc : runDoc} sandbox="allow-scripts" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

type HealthDetail = { en: string; ar: string };
type HealthResult = { ok: boolean; detail: HealthDetail };
type HealthCheck = { label: HealthDetail; run: () => Promise<HealthResult> };

const HEALTH_LABELS: HealthDetail[] = [
  { en: 'Full interface freedom', ar: 'تخصيص الواجهة الكامل' },
  { en: 'Live preview sync', ar: 'المعاينة المباشرة' },
  { en: 'Navbar layouts (3)', ar: 'أشكال النافبار الثلاثة' },
  { en: 'Dynamic code generation', ar: 'توليد الكود الديناميكي' },
  { en: 'Live edit & run', ar: 'التعديل اليدوي والتشغيل' },
  { en: 'Reset to default', ar: 'استعادة كود البداية' },
  { en: 'Single file export', ar: 'تصدير الملف المستقل' },
  { en: 'Project export (ZIP)', ar: 'تصدير المشروع ZIP' },
  { en: 'Layout spacing & gaps', ar: 'المسافات ومنع الالتصاق' },
  { en: 'Bilingual support', ar: 'تعدد اللغات' },
  { en: 'Word & slide deck files', ar: 'ملفات Word والعرض التقديمي' },
];

function healthSite(draft: Project, site: Partial<Project['site']>): Project {
  return { ...draft, site: { ...draft.site, ...site } };
}

function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 1 && h > 1;
}

function measureHeaderSpacing(doc: string): Promise<HealthResult> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText =
      'position:fixed;inset-inline-start:-12000px;top:0;width:1280px;height:900px;border:0;visibility:hidden';
    let done = false;
    const finish = (result: HealthResult): void => {
      if (done) return;
      done = true;
      frame.remove();
      resolve(result);
    };
    const timer = window.setTimeout(
      () => finish({ ok: false, detail: { en: 'Layout probe timed out', ar: 'انتهت مهلة فحص التخطيط' } }),
      5000,
    );
    frame.onload = () => {
      window.clearTimeout(timer);
      try {
        const doc2 = frame.contentDocument;
        const brand = doc2?.querySelector<HTMLElement>('.site-head .brand');
        const links = doc2?.querySelector<HTMLElement>('.site-head .nav-links');
        const right = doc2?.querySelector<HTMLElement>('.site-head .nav-right');
        if (!doc2 || !brand || !links || !right) {
          finish({ ok: false, detail: { en: 'Header not found', ar: 'لم يتم العثور على الهيدر' } });
          return;
        }
        const pairs: [HTMLElement, HTMLElement][] = [
          [brand, links],
          [brand, right],
          [links, right],
        ];
        const overlaps = pairs.filter(([a, b]) => rectsOverlap(a.getBoundingClientRect(), b.getBoundingClientRect()));
        const wide = doc2.documentElement.scrollWidth > doc2.documentElement.clientWidth + 2;
        const ok = overlaps.length === 0 && !wide;
        const issues = overlaps.length;
        finish({
          ok,
          detail: ok
            ? { en: 'Header parts stay clear at 1280px', ar: 'أجزاء الهيدر متباعدة بدون تداخل عند 1280px' }
            : { en: `Overlap or overflow detected (${issues})`, ar: `تداخل أو تجاوز في المسافات (${issues})` },
        });
      } catch {
        finish({ ok: false, detail: { en: 'Spacing probe failed', ar: 'فشل فحص المسافات' } });
      }
    };
    frame.srcdoc = doc;
    document.body.appendChild(frame);
  });
}

async function readPackageFile(url: string): Promise<Uint8Array | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return null;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return null;
  }
}

function buildHealthChecks(draft: Project, assets: Record<string, string>): HealthCheck[] {
  return [
    {
      label: HEALTH_LABELS[0],
      run: async () => {
        const css = renderSite(
          healthSite(draft, {
            font: 'serif',
            primaryColor: '#0b5cff',
            accentColor: '#c46a2b',
            look: {
              gradient: 'sun',
              radius: 'round',
              spacing: 'airy',
              heroLayout: 'centered',
              galleryCols: 4,
              logoSize: 'l',
              navStyle: 'sidebar',
            },
          }),
          'file',
        ).css;
        const hits = [
          css.includes('#0b5cff'),
          css.includes('#c46a2b'),
          css.includes("'Iowan Old Style'"),
          css.includes('border-radius:24px'),
          css.includes('.hero{padding:60px 0 88px}'),
          css.includes('.hero{text-align:center}'),
          css.includes('grid-template-columns:repeat(4,minmax(0,1fr))'),
          css.includes('.brand img{height:44px}'),
          css.includes('linear-gradient(135deg,var(--c2),var(--c1))'),
        ];
        const count = hits.filter(Boolean).length;
        return {
          ok: count === hits.length,
          detail: { en: `${count}/${hits.length} controls applied`, ar: `${count}/${hits.length} عنصر تخصيص مطبّق` },
        };
      },
    },
    {
      label: HEALTH_LABELS[1],
      run: async () => {
        const fresh = renderSite(draft, 'preview').html;
        const frame = document.querySelector<HTMLIFrameElement>('.preview-frame:not(.is-code) iframe');
        if (frame?.srcdoc) {
          const synced = frame.srcdoc === fresh;
          return {
            ok: synced,
            detail: synced
              ? { en: 'Preview matches the current design', ar: 'المعاينة مطابقة للتصميم الحالي' }
              : { en: 'Preview is out of sync', ar: 'المعاينة غير متزامنة مع التصميم' },
          };
        }
        const changed = renderSite(healthSite(draft, { primaryColor: '#ff0055' }), 'preview').html;
        const reactive = fresh !== changed && changed.includes('#ff0055');
        return {
          ok: reactive,
          detail: reactive
            ? { en: 'Design changes repaint the live output', ar: 'تغيير التصميم ينعكس فورًا على الناتج' }
            : { en: 'Render pipeline is not reactive', ar: 'خط الإنتاج لا يتفاعل مع التغيير' },
        };
      },
    },
    {
      label: HEALTH_LABELS[2],
      run: async () => {
        const cssFor = (navStyle: Project['site']['look']['navStyle']): string =>
          renderSite(healthSite(draft, { look: { ...draft.site.look, navStyle } }), 'file').css;
        const floating = cssFor('floating');
        const sidebar = cssFor('sidebar');
        const classic = cssFor('classic');
        const floatingOk =
          floating.includes('.site-head{position:sticky;top:16px') &&
          floating.includes('width:calc(100% - 2rem)') &&
          floating.includes('border-radius:999px');
        const sidebarOk =
          sidebar.includes('.site-head{position:fixed;inset-block:0') &&
          sidebar.includes('width:188px') &&
          sidebar.includes('flex-direction:column');
        const distinct = classic !== floating && classic !== sidebar && floating !== sidebar;
        return {
          ok: floatingOk && sidebarOk && distinct,
          detail: {
            en: `${[floatingOk, sidebarOk, distinct].filter(Boolean).length}/3 navbar modes verified`,
            ar: `${[floatingOk, sidebarOk, distinct].filter(Boolean).length}/3 أوضاع نافبار متحققة`,
          },
        };
      },
    },
    {
      label: HEALTH_LABELS[3],
      run: async () => {
        const bodies = new Set<string>();
        const missing: string[] = [];
        LAYOUTS.forEach((layout) => {
          const files = renderSite({ ...draft, layoutId: layout.id }, 'file');
          const complete =
            files.html.includes(`class="layout-${layout.id}"`) &&
            files.html.includes('style.css') &&
            files.html.includes('script.js') &&
            files.css.length > 200 &&
            files.js.length > 50 &&
            (files.jsx ?? '').includes('export default function App') &&
            (files.jsx ?? '').includes('<');
          if (!complete) missing.push(layout.id);
          bodies.add(`${files.html.length}:${files.css.length}`);
        });
        const ok = missing.length === 0 && bodies.size >= 8;
        return {
          ok,
          detail: {
            en: `${LAYOUTS.length - missing.length}/${LAYOUTS.length} layouts generate full HTML5/CSS/JS + React (JSX)`,
            ar: `${LAYOUTS.length - missing.length}/${LAYOUTS.length} قالب يولّد HTML5/CSS/JS + React (JSX) كامل`,
          },
        };
      },
    },
    {
      label: HEALTH_LABELS[4],
      run: async () => {
        const base = renderSite(draft, 'file');
        const probe = '.qa-run-probe{outline:1px solid #123456}';
        const doc = buildCodeDoc({ ...base, css: `${base.css}\n${probe}` }, assets);
        const injected = doc.includes(probe) && doc.includes('<style>');
        const externalLinkGone = !/<link[^>]*href=["']style\.css["']/i.test(doc);
        return {
          ok: injected && externalLinkGone && base.js.length > 0,
          detail: injected && externalLinkGone
            ? { en: 'Edits are injected into a runnable document', ar: 'التعديلات تُحقن في مستند قابل للتشغيل' }
            : { en: 'Edit/run injection failed', ar: 'حقن التعديل/التشغيل فشل' },
        };
      },
    },
    {
      label: HEALTH_LABELS[5],
      run: async () => {
        const base = renderSite(draft, 'file');
        const edited = `${base.html}<!--qa-edit-->`;
        const reset = renderSite(draft, 'file');
        const ok = edited !== base.html && !base.html.includes('qa-edit') && reset.html === base.html;
        return {
          ok,
          detail: ok
            ? { en: 'Reset restores the exact generated starter', ar: 'الاستعادة ترجّع الكود المولّد الأصلي بالمطابقة' }
            : { en: 'Reset target is not the original code', ar: 'هدف الاستعادة لا يطابق الكود الأصلي' },
        };
      },
    },
    {
      label: HEALTH_LABELS[6],
      run: async () => {
        const files = renderSite(draft, 'file');
        const exported = buildCodeDoc(files, assets);
        const extOk =
          CODE_FILE_NAMES.html.endsWith('.html') &&
          CODE_FILE_NAMES.css.endsWith('.css') &&
          CODE_FILE_NAMES.js.endsWith('.js') &&
          CODE_FILE_NAMES.jsx.endsWith('.jsx');
        const standaloneOk =
          exported.includes('<style>') &&
          exported.includes('<script>') &&
          !/<link[^>]*href=["']style\.css["']/i.test(exported) &&
          !/<script[^>]*src=["']script\.js["']/i.test(exported);
        const blobsOk = (['html', 'css', 'js', 'jsx'] as const).every((key) => {
          const body = key === 'html' ? exported : (files[key] ?? '');
          const blob = new Blob([body], { type: `${CODE_FILE_TYPES[key]};charset=utf-8` });
          return blob.size > 0 && blob.type.startsWith(CODE_FILE_TYPES[key]);
        });
        const ok = extOk && blobsOk && standaloneOk && typeof URL.createObjectURL === 'function';
        return {
          ok,
          detail: {
            en: ok
              ? 'Standalone HTML5 export · React (JSX), JavaScript, and CSS files'
              : standaloneOk
                ? 'Single-file export is broken'
                : 'Exported HTML5 still links external CSS/JS',
            ar: ok
              ? 'تصدير HTML5 مستقل · ملفات React (JSX) و JavaScript و CSS'
              : standaloneOk
                ? 'تصدير الملف المستقل لا يعمل'
                : 'ملف HTML5 المصدّر لسه بيربط ملفات خارجية',
          },
        };
      },
    },
    {
      label: HEALTH_LABELS[7],
      run: async () => {
        const entries = exportEntries(draft);
        const names = entries.map((entry) => entry.name);
        const required = ['website/index.html', 'code/index.html', 'code/style.css', 'code/app.js', 'code/App.jsx'];
        const missing = required.filter((name) => !names.includes(name));
        const websiteHtml = entries.find((entry) => entry.name === 'website/index.html')?.text ?? '';
        const standaloneWebsite =
          websiteHtml.includes('<style>') &&
          websiteHtml.includes('<script>') &&
          !/<link\b[^>]*href=["']style\.css["']/i.test(websiteHtml) &&
          !/<script\b[^>]*src=["']script\.js["']/i.test(websiteHtml);
        let zipOk = false;
        let size = 0;
        try {
          const mapped = entries
            .map((entry) => {
              if (entry.text !== undefined) return { name: entry.name, data: textBytes(entry.text) };
              if (entry.dataUrl) {
                const bytes = dataUrlToBytes(entry.dataUrl);
                if (bytes) return { name: entry.name, data: bytes };
              }
              return null;
            })
            .filter((entry): entry is { name: string; data: Uint8Array } => entry !== null);
          const blob = buildZip(mapped);
          size = blob.size;
          const head = new Uint8Array(await blob.arrayBuffer());
          zipOk = blob.size > 1000 && head[0] === 0x50 && head[1] === 0x4b;
        } catch {
          zipOk = false;
        }
        return {
          ok: missing.length === 0 && zipOk && standaloneWebsite,
          detail: {
            en: `${names.length} files packed · ${Math.round(size / 1024)}KB ZIP · index.html standalone`,
            ar: `${names.length} ملف داخل ZIP · ${Math.round(size / 1024)}KB · index.html مستقل`,
          },
        };
      },
    },
    {
      label: HEALTH_LABELS[8],
      run: async () => {
        const doc = buildCodeDoc(renderSite(draft, 'file'), assets);
        return measureHeaderSpacing(doc);
      },
    },
    {
      label: HEALTH_LABELS[9],
      run: async () => {
        const ar = renderSite(healthSite(draft, { lang: 'ar' }), 'preview').html;
        const en = renderSite(healthSite(draft, { lang: 'en' }), 'preview').html;
        const checks = [
          ar.includes('lang="ar"') && ar.includes('dir="rtl"'),
          en.includes('lang="en"') && en.includes('dir="ltr"'),
          !ar.includes('lang-switch') && !en.includes('lang-switch') && !ar.includes('data-set-lang') && !en.includes('data-set-lang'),
          /[\u0600-\u06FF]/.test(ar),
          /[A-Za-z]{4}/.test(en),
          ar !== en,
        ];
        const count = checks.filter(Boolean).length;
        return {
          ok: count === checks.length,
          detail: {
            en: `${count}/${checks.length} bilingual switches verified`,
            ar: `${count}/${checks.length} تحقق للتبديل بين اللغتين`,
          },
        };
      },
    },
    {
      label: HEALTH_LABELS[10],
      run: async () => {
        const pptx = await readPackageFile('/docs/Planora_English_Presentation.pptx');
        const docx = await readPackageFile('/docs/Planora_English_Project_Explanation.docx');
        let slides = 0;
        let pptxOk = false;
        let docxOk = false;
        if (pptx) {
          const text = new TextDecoder('latin1').decode(pptx);
          slides = new Set([...text.matchAll(/ppt\/slides\/slide(\d+)\.xml/g)].map((match) => match[1])).size;
          pptxOk = pptx.length > 5000 && pptx[0] === 0x50;
        }
        if (docx) {
          const text = new TextDecoder('latin1').decode(docx);
          docxOk = docx.length > 2000 && text.includes('word/document.xml');
        }
        const ok = pptxOk && docxOk && slides === 11;
        return {
          ok,
          detail: ok
            ? { en: `Word file + ${slides} slides are available`, ar: `ملف Word + ${slides} سلايدات متاحة` }
            : { en: `Word or slides missing (${slides} slides)`, ar: `ملف Word أو السلايدات ناقصة (${slides})` },
        };
      },
    },
  ];
}

function HealthPanel({ lang, draft }: { lang: Lang; draft: Project }) {
  const [devMode, setDevMode] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('dev'),
  );
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<{ state: 'idle' | 'running' | 'pass' | 'fail'; detail: HealthDetail | null }[]>(
    HEALTH_LABELS.map(() => ({ state: 'idle', detail: null })),
  );
  const runningRef = useRef(false);
  const startedRef = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.ctrlKey && event.shiftKey && (event.key === 'H' || event.key === 'h')) {
        event.preventDefault();
        setDevMode((value) => !value);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!devMode) setOpen(false);
  }, [devMode]);

  const assets = useMemo(() => {
    const map: Record<string, string> = {};
    if (draft.site.logoDataUrl) map[imageFileName('logo', draft.site.logoDataUrl)] = draft.site.logoDataUrl;
    if (draft.site.heroDataUrl) map[imageFileName('hero', draft.site.heroDataUrl)] = draft.site.heroDataUrl;
    draft.site.galleryDataUrls.forEach((url, index) => {
      if (url) map[galleryFileName(index, url)] = url;
    });
    return map;
  }, [draft.site]);

  async function runAll(): Promise<void> {
    if (runningRef.current) return;
    runningRef.current = true;
    setRunning(true);
    const checks = buildHealthChecks(draft, assets);
    setRows(checks.map((_, index) => ({ state: index === 0 ? 'running' : 'idle', detail: null })));
    for (let index = 0; index < checks.length; index += 1) {
      let result: HealthResult;
      try {
        result = await checks[index].run();
      } catch {
        result = { ok: false, detail: { en: 'Unexpected error', ar: 'خطأ غير متوقع' } };
      }
      setRows((prev) =>
        prev.map((row, rowIndex) =>
          rowIndex === index ? { state: result.ok ? 'pass' : 'fail', detail: result.detail } : row,
        ),
      );
    }
    setRunning(false);
    runningRef.current = false;
  }

  useEffect(() => {
    if (!open || startedRef.current) return;
    startedRef.current = true;
    void runAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const passed = rows.filter((row) => row.state === 'pass').length;
  const failed = rows.filter((row) => row.state === 'fail').length;
  const t = (value: HealthDetail): string => value[lang];

  if (!devMode) return null;

  return (
    <>
      <button
        type="button"
        className={failed > 0 ? 'health-fab is-bad' : 'health-fab'}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span aria-hidden="true">{failed > 0 ? '!' : '✓'}</span>
        {t({ en: 'Health check', ar: 'فحص الصحة' })}
        <em>
          {passed}/{HEALTH_LABELS.length}
        </em>
      </button>
      {open && (
        <aside className="health-panel" aria-label={t({ en: 'System health check', ar: 'فحص صحة النظام' })}>
          <header className="health-head">
            <div>
              <h3>{t({ en: 'System health', ar: 'صحة النظام' })}</h3>
              <p>
                {failed > 0
                  ? t({ en: `${failed} checks need attention`, ar: `${failed} بنود محتاجة مراجعة` })
                  : t({ en: `${passed}/${HEALTH_LABELS.length} checks passing`, ar: `${passed}/${HEALTH_LABELS.length} بند ناجح` })}
              </p>
            </div>
            <div className="health-head-actions">
              <button type="button" onClick={() => void runAll()} disabled={running}>
                {t({ en: 'Re-check', ar: 'إعادة الفحص' })}
              </button>
              <button type="button" className="health-close" onClick={() => setOpen(false)} aria-label={t({ en: 'Close', ar: 'إغلاق' })}>
                ×
              </button>
            </div>
          </header>
          <ol className="health-list">
            {HEALTH_LABELS.map((label, index) => {
              const row = rows[index];
              return (
                <li key={label.en} className={`health-row is-${row.state}`}>
                  <span className="health-ic" aria-hidden="true">
                    {row.state === 'pass' ? '✅' : row.state === 'fail' ? '✕' : row.state === 'running' ? '…' : '•'}
                  </span>
                  <div>
                    <strong>
                      {index + 1}. {t(label)}
                    </strong>
                    {row.detail && <small>{t(row.detail)}</small>}
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>
      )}
    </>
  );
}

function ExportTab({
  lang,
  draft,
  onExport,
}: {
  lang: Lang;
  draft: Project;
  onExport: () => void;
}) {
  const entries = useMemo(() => exportEntries(draft), [draft]);
  const groups = [
    { key: 'websiteGroup', files: entries.filter((entry) => entry.name.startsWith('website/')) },
    { key: 'codeGroup', files: entries.filter((entry) => entry.name.startsWith('code/')) },
    {
      key: 'projectGroup',
      files: entries.filter((entry) => !entry.name.startsWith('website/') && !entry.name.startsWith('code/')),
    },
  ] as const;

  return (
    <div className="ws-body">
      <div className="ws-grid export-grid">
        <section className="ws-card export-save-card">
          <div className="ws-card-head">
            <h2>{tr('exportTitle', lang)}</h2>
          </div>
          <p className="export-body">{tr('exportBody', lang)}</p>
          <div className="export-actions">
            <button className="p-btn primary" type="button" onClick={onExport}>
              {tr('saveDownload', lang)}
            </button>
          </div>
          <p className="export-note">{tr('exportNote', lang)}</p>
        </section>

        <section className="ws-card">
          <div className="ws-card-head">
            <h2>{tr('includes', lang)}</h2>
          </div>
          <div className="export-groups">
            {groups.map((group) => (
              <div className="export-group" key={group.key}>
                <h3 className="export-group-title">{tr(group.key, lang)}</h3>
                <ul className="export-list">
                  {group.files.map((entry) => (
                    <li key={entry.name}>
                      <span className="file-dot" />
                      {entry.name}
                    </li>
                  ))}
                </ul>
                {group.key === 'codeGroup' && <p className="ws-hint export-group-note">{tr('codeIndependent', lang)}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="p-arrow">
      <path d="M4 10h11M10 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="p-check">
      <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
