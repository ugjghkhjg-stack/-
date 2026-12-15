import { useEffect, useState, type MouseEvent } from 'react';

type Language = 'en' | 'ar';
type StudioKey = 'website' | 'code' | 'presentation';

type StudioCopy = {
  name: string;
  nameAr: string;
  description: string;
  action: string;
  preview: string[];
};

type SiteCopy = {
  nav: { product: string; dna: string; roadmap: string };
  presentation: string;
  eyebrow: string;
  heroTitle: string;
  heroBody: string;
  primaryCta: string;
  secondaryCta: string;
  trusted: string;
  workspace: string;
  projectName: string;
  projectMeta: string;
  active: string;
  ready: string;
  studioLabel: string;
  studiosTitle: string;
  studiosBody: string;
  dnaEyebrow: string;
  dnaTitle: string;
  dnaBody: string;
  dnaItems: string[];
  controlTitle: string;
  controlBody: string;
  roadmapEyebrow: string;
  roadmapTitle: string;
  roadmapBody: string;
  roadmapItems: { number: string; title: string; body: string }[];
  finalEyebrow: string;
  finalTitle: string;
  finalBody: string;
  finalCta: string;
  footer: string;
  studios: Record<StudioKey, StudioCopy>;
};

const copy: Record<Language, SiteCopy> = {
  en: {
    nav: { product: 'Product', dna: 'Project DNA', roadmap: 'Roadmap' },
    presentation: 'View presentation',
    eyebrow: 'A calmer way to create digital work',
    heroTitle: 'One idea.\nA clearer path to make it real.',
    heroBody:
      'Planora brings focused creative studios into one organized workspace, so your project keeps its context from the first thought to the final output.',
    primaryCta: 'Start with a project',
    secondaryCta: 'See how it works',
    trusted: 'Built for students, creators, and digital product teams.',
    workspace: 'Your workspace',
    projectName: 'Northstar project',
    projectMeta: '3 studios connected · Updated just now',
    active: 'Active',
    ready: 'Ready to explore',
    studioLabel: 'Studio',
    studiosTitle: 'Choose the studio you need now.',
    studiosBody:
      'Use one studio on its own, or connect a few around the same project. The choice stays with you.',
    dnaEyebrow: 'The shared layer',
    dnaTitle: 'Project DNA keeps the story consistent.',
    dnaBody:
      'Name, audience, goals, and visual direction live in one clear place. Studios can use that context without replacing the work you already made.',
    dnaItems: ['Project name', 'Audience', 'Goals', 'Visual direction'],
    controlTitle: 'You stay in control.',
    controlBody:
      'A change to the shared context never overwrites a website, code file, or presentation by surprise. Review it, then choose where it belongs.',
    roadmapEyebrow: 'Start focused. Grow in phases.',
    roadmapTitle: 'A prototype today, a platform over time.',
    roadmapBody:
      'Planora starts with the workflow that matters most: make a project, work in a studio, and keep your outputs organized.',
    roadmapItems: [
      {
        number: '01',
        title: 'Build the core',
        body: 'Website Studio, Code Studio, local project saving, and clear previews.',
      },
      {
        number: '02',
        title: 'Connect the work',
        body: 'Project DNA, independent studio files, and deliberate updates between them.',
      },
      {
        number: '03',
        title: 'Expand the platform',
        body: 'Presentation, document, design, prototype, and portfolio workflows over time.',
      },
    ],
    finalEyebrow: 'Your idea deserves a workspace',
    finalTitle: 'Plan it once.\nCreate with confidence.',
    finalBody:
      'This is the first step toward a more connected way to build digital projects.',
    finalCta: 'Open the workspace',
    footer: 'Planora · Prototype workspace · Name: Planora · Chapter: Product Overview',
    studios: {
      website: {
        name: 'Website Studio',
        nameAr: 'استوديو المواقع',
        description: 'Shape pages, content, and a responsive visual direction.',
        action: 'Open Website Studio',
        preview: ['Homepage', 'About page', 'Contact flow'],
      },
      code: {
        name: 'Code Studio',
        nameAr: 'استوديو الكود',
        description: 'Write, organize, and preview the web code behind your idea.',
        action: 'Open Code Studio',
        preview: ['index.html', 'styles.css', 'app.js'],
      },
      presentation: {
        name: 'Presentation Studio',
        nameAr: 'استوديو العروض',
        description: 'Turn your project context into a focused story for an audience.',
        action: 'Open Presentation Studio',
        preview: ['Story outline', '10-slide deck', 'Speaker notes'],
      },
    },
  },
  ar: {
    nav: { product: 'المنتج', dna: 'هوية المشروع', roadmap: 'خريطة الطريق' },
    presentation: 'افتح العرض التقديمي',
    eyebrow: 'طريقة أهدأ لصناعة العمل الرقمي',
    heroTitle: 'فكرة واحدة.\nطريق أوضح لتحويلها إلى واقع.',
    heroBody:
      'تجمع Planora استوديوهات إبداعية متخصصة داخل مساحة عمل منظمة، حتى يظل سياق مشروعك حاضرًا من أول فكرة إلى آخر مخرج.',
    primaryCta: 'ابدأ بمشروع',
    secondaryCta: 'شاهد كيف تعمل',
    trusted: 'مصممة للطلاب، والمبدعين، وفرق المنتجات الرقمية.',
    workspace: 'مساحة عملك',
    projectName: 'مشروع Northstar',
    projectMeta: '3 استوديوهات مرتبطة · تم التحديث الآن',
    active: 'نشط',
    ready: 'جاهز للاستكشاف',
    studioLabel: 'الاستوديو',
    studiosTitle: 'اختر الاستوديو الذي تحتاجه الآن.',
    studiosBody:
      'استخدم استوديو واحدًا بمفرده، أو اربط عدة استوديوهات حول المشروع نفسه. القرار يظل لك.',
    dnaEyebrow: 'الطبقة المشتركة',
    dnaTitle: 'هوية المشروع تحافظ على اتساق القصة.',
    dnaBody:
      'الاسم والجمهور والأهداف والاتجاه البصري في مكان واضح واحد. تستطيع الاستوديوهات استخدام هذا السياق دون استبدال العمل الذي أنجزته.',
    dnaItems: ['اسم المشروع', 'الجمهور', 'الأهداف', 'الاتجاه البصري'],
    controlTitle: 'أنت صاحب القرار.',
    controlBody:
      'تغيير البيانات المشتركة لا يستبدل الموقع أو ملفات الكود أو العرض التقديمي بشكل مفاجئ. راجع التغيير ثم اختر أين يطبّق.',
    roadmapEyebrow: 'ابدأ بتركيز. تطوّر على مراحل.',
    roadmapTitle: 'نموذج أولي اليوم، ومنصة متكاملة مع الوقت.',
    roadmapBody:
      'تبدأ Planora من طريقة العمل الأهم: أنشئ مشروعًا، اعمل داخل استوديو، ونظّم مخرجاتك في مكان واحد.',
    roadmapItems: [
      {
        number: '01',
        title: 'ابنِ الأساس',
        body: 'Website Studio وCode Studio والحفظ المحلي والمعاينات الواضحة.',
      },
      {
        number: '02',
        title: 'اربط العمل',
        body: 'هوية المشروع وملفات مستقلة وتحديثات مقصودة بين الاستوديوهات.',
      },
      {
        number: '03',
        title: 'وسّع المنصة',
        body: 'استوديوهات العروض والمستندات والتصميم والنماذج ومعرض الأعمال تدريجيًا.',
      },
    ],
    finalEyebrow: 'فكرتك تستحق مساحة عمل',
    finalTitle: 'خطط لها مرة.\nأنشئ بثقة.',
    finalBody: 'هذه هي الخطوة الأولى نحو طريقة أكثر ترابطًا لبناء المشروعات الرقمية.',
    finalCta: 'افتح مساحة العمل',
    footer: 'Planora · نموذج أولي لمساحة العمل · الاسم: Planora · الفصل: نظرة عامة على المنتج',
    studios: {
      website: {
        name: 'Website Studio',
        nameAr: 'استوديو المواقع',
        description: 'صمّم الصفحات والمحتوى واتجاهًا بصريًا متجاوبًا.',
        action: 'افتح استوديو المواقع',
        preview: ['الصفحة الرئيسية', 'صفحة من نحن', 'مسار التواصل'],
      },
      code: {
        name: 'Code Studio',
        nameAr: 'استوديو الكود',
        description: 'اكتب ونظّم وشغّل معاينة الكود خلف فكرتك.',
        action: 'افتح استوديو الكود',
        preview: ['index.html', 'styles.css', 'app.js'],
      },
      presentation: {
        name: 'Presentation Studio',
        nameAr: 'استوديو العروض',
        description: 'حوّل سياق مشروعك إلى قصة مركزة أمام الجمهور.',
        action: 'افتح استوديو العروض',
        preview: ['مخطط القصة', 'عرض من 10 شرائح', 'ملاحظات المتحدث'],
      },
    },
  },
};

const studioKeys: StudioKey[] = ['website', 'code', 'presentation'];

const logoSrc = '/files_12760925-2026-12-04T19-47-30-072Z-download.webp';

type PlanoraLogoProps = {
  alt: string;
  compact?: boolean;
};

function PlanoraLogo({ alt, compact = false }: PlanoraLogoProps) {
  return <img className={`planora-logo-image${compact ? ' compact' : ''}`} src={logoSrc} alt={alt} />;
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11M10 5l5 5-5 5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m4 10 4 4 8-8" />
    </svg>
  );
}

function scrollToId(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function storedSiteLang(): Language {
  try {
    return localStorage.getItem('planora.lang.v1') === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

export default function WebsiteApp() {
  const [language] = useState<Language>(storedSiteLang);
  const [activeStudio, setActiveStudio] = useState<StudioKey>('website');
  const [menuOpen, setMenuOpen] = useState(false);
  const t = copy[language];
  const isArabic = language === 'ar';
  const activeCopy = t.studios[activeStudio];

  useEffect(() => {
    document.title = 'Planora — Your idea, planned.';
    document.documentElement.lang = language;
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.body.classList.add('website-body');

    return () => {
      document.body.classList.remove('website-body');
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    };
  }, [isArabic, language]);

  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, id: string): void {
    event.preventDefault();
    setMenuOpen(false);
    scrollToId(id);
  }

  function handlePrimaryClick(): void {
    window.location.assign('/?prototype=1');
  }

  return (
    <main className={`planora-site${isArabic ? ' is-arabic' : ''}`}>
      <header className="planora-header">
        <a className="planora-brand" href="#top" onClick={(event) => handleNavClick(event, 'top')}>
          <PlanoraLogo alt="Planora" compact />
        </a>

        <button
          className="planora-menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav className={`planora-nav${menuOpen ? ' is-open' : ''}`} aria-label="Primary navigation">
          <a href="#product" onClick={(event) => handleNavClick(event, 'product')}>
            {t.nav.product}
          </a>
          <a href="#dna" onClick={(event) => handleNavClick(event, 'dna')}>
            {t.nav.dna}
          </a>
          <a href="#roadmap" onClick={(event) => handleNavClick(event, 'roadmap')}>
            {t.nav.roadmap}
          </a>
          <div className="planora-nav-actions">
            <a className="planora-text-link" href="/?slides=1">
              {t.presentation}
              <ArrowIcon />
            </a>
          </div>
        </nav>
      </header>

      <section className="planora-hero" id="top">
        <div className="planora-hero-copy">
          <div className="planora-eyebrow"><span className="eyebrow-line" />{t.eyebrow}</div>
          <h1>{t.heroTitle.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
          <p>{t.heroBody}</p>
          <div className="planora-hero-actions">
            <button className="planora-button primary" type="button" onClick={handlePrimaryClick}>
              {t.primaryCta}
              <ArrowIcon />
            </button>
            <button className="planora-button secondary" type="button" onClick={() => scrollToId('product')}>
              {t.secondaryCta}
            </button>
          </div>
          <p className="planora-trusted"><span className="trusted-dot" />{t.trusted}</p>
        </div>

        <div className="planora-hero-visual" aria-label={t.workspace}>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="workspace-card" id="workspace">
            <div className="workspace-card-head">
              <div>
                <span className="workspace-overline">{t.workspace}</span>
                <h2>{t.projectName}</h2>
                <p>{t.projectMeta}</p>
              </div>
              <span className="workspace-status"><span />{t.active}</span>
            </div>
            <div className="workspace-progress"><span /></div>
            <div className="workspace-card-body">
              <div className="workspace-summary">
                <span>{t.studioLabel}</span>
                <strong>03</strong>
                <small>{t.ready}</small>
              </div>
              <div className="workspace-studios">
                {studioKeys.map((key, index) => (
                  <button
                    className={`workspace-studio${activeStudio === key ? ' selected' : ''}`}
                    type="button"
                    key={key}
                    onClick={() => setActiveStudio(key)}
                  >
                    <span className={`studio-icon studio-icon-${index + 1}`} />
                    <span>
                      <strong>{t.studios[key].name}</strong>
                      <small>{t.studios[key].nameAr}</small>
                    </span>
                    <span className="studio-arrow"><ArrowIcon /></span>
                  </button>
                ))}
              </div>
            </div>
            <div className="workspace-card-foot">
              <span className="avatar-stack"><i /><i /><i /></span>
              <span>{isArabic ? 'مساحة جاهزة للبناء' : 'A focused space to build'}</span>
              <span className="workspace-foot-mark">P</span>
            </div>
          </div>
        </div>
      </section>

      <div className="planora-proof-row">
        <span>{isArabic ? 'مصممة لتبقى بسيطة' : 'Designed to stay simple'}</span>
        <span>{isArabic ? 'سياق مشترك' : 'Shared context'}</span>
        <span>{isArabic ? 'مخرجات مستقلة' : 'Independent outputs'}</span>
        <span>{isArabic ? 'تطوير مرحلي' : 'Phased growth'}</span>
      </div>

      <section className="planora-section studios-section" id="product">
        <div className="planora-section-intro">
          <div className="planora-eyebrow"><span className="eyebrow-line" />{t.studioLabel}</div>
          <h2>{t.studiosTitle}</h2>
          <p>{t.studiosBody}</p>
        </div>
        <div className="studio-explorer">
          <div className="studio-tabs" role="tablist" aria-label={t.studioLabel}>
            {studioKeys.map((key, index) => (
              <button
                className={`studio-tab${activeStudio === key ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={activeStudio === key}
                key={key}
                onClick={() => setActiveStudio(key)}
              >
                <span>0{index + 1}</span>
                {t.studios[key].name}
              </button>
            ))}
          </div>
          <div className="studio-detail">
            <div className="studio-detail-copy">
              <span className="detail-label">{t.studioLabel} 0{studioKeys.indexOf(activeStudio) + 1}</span>
              <h3>{isArabic ? activeCopy.nameAr : activeCopy.name}</h3>
              <p>{activeCopy.description}</p>
              <button className="planora-button compact" type="button" onClick={handlePrimaryClick}>
                {activeCopy.action}
                <ArrowIcon />
              </button>
            </div>
            <div className="studio-detail-preview">
              <div className="preview-toolbar"><span /><span /><span /><strong>{activeCopy.name}</strong></div>
              <div className="preview-content">
                <div className="preview-sidebar"><i /><i /><i /><i /></div>
                <div className="preview-main">
                  <div className="preview-heading"><span /><span /></div>
                  <div className="preview-grid">
                    {activeCopy.preview.map((item, index) => (
                      <div className={`preview-tile tile-${index + 1}`} key={item}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <strong>{item}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="planora-section dna-section" id="dna">
        <div className="dna-visual">
          <div className="dna-glow" />
          <div className="dna-card">
            <div className="dna-card-head"><span>PROJECT DNA</span><span>01</span></div>
            <div className="dna-card-name">{isArabic ? 'مشروع Northstar' : 'Northstar project'}</div>
            <div className="dna-pills">
              {t.dnaItems.map((item, index) => <span key={item}><i className={`pill-dot pill-dot-${index + 1}`} />{item}</span>)}
            </div>
            <div className="dna-card-line"><span /><span /></div>
            <div className="dna-card-foot"><span>{isArabic ? 'متاح للاستوديوهات المرتبطة' : 'Available to linked studios'}</span><span className="dna-check"><CheckIcon /></span></div>
          </div>
          <div className="dna-connector connector-one" />
          <div className="dna-connector connector-two" />
        </div>
        <div className="dna-copy">
          <div className="planora-eyebrow"><span className="eyebrow-line" />{t.dnaEyebrow}</div>
          <h2>{t.dnaTitle}</h2>
          <p>{t.dnaBody}</p>
          <div className="control-note">
            <span className="control-icon"><CheckIcon /></span>
            <div><strong>{t.controlTitle}</strong><p>{t.controlBody}</p></div>
          </div>
        </div>
      </section>

      <section className="planora-section roadmap-section" id="roadmap">
        <div className="planora-section-intro roadmap-intro">
          <div className="planora-eyebrow"><span className="eyebrow-line" />{t.roadmapEyebrow}</div>
          <h2>{t.roadmapTitle}</h2>
          <p>{t.roadmapBody}</p>
        </div>
        <div className="roadmap-list">
          {t.roadmapItems.map((item) => (
            <div className="roadmap-item" key={item.number}>
              <span className="roadmap-number">{item.number}</span>
              <div><h3>{item.title}</h3><p>{item.body}</p></div>
              <ArrowIcon />
            </div>
          ))}
        </div>
      </section>

      <section className="planora-final" id="start">
        <div className="final-mark"><PlanoraLogo alt="" /></div>
        <div className="planora-eyebrow"><span className="eyebrow-line" />{t.finalEyebrow}</div>
        <h2>{t.finalTitle.split('\n').map((line) => <span key={line}>{line}</span>)}</h2>
        <p>{t.finalBody}</p>
        <button className="planora-button primary" type="button" onClick={handlePrimaryClick}>
          {t.finalCta}
          <ArrowIcon />
        </button>
      </section>

      <footer className="planora-footer"><span>{t.footer}</span><a href="/?slides=1">{t.presentation}<ArrowIcon /></a></footer>
    </main>
  );
}
