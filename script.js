/* ==========================================================================
   Software Nation (SWN) - script.js
   Vanilla JavaScript, no build step, no dependencies.

   Features
   - Light / Dark theme toggle (localStorage + prefers-color-scheme on first load)
   - English / Arabic toggle with RTL mirroring (localStorage, first load = English)
   - Projects rendered from data/projects.json with an inline fallback (file:// safe)
   - Sticky header state, mobile navigation, scroll-spy, scroll reveal
   - Project inquiry form: validation + mailto draft builder, optional static form endpoint
   - Copy-email button
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Configuration
     ------------------------------------------------------------------------ */
  const CONTACT_EMAIL = 'contact@softwarenation.tech';

  /*
   * Optional: plug in a static form service later (for example Web3Forms or
   * Formspree) without touching the markup or the validation logic.
   *   Web3Forms  -> FORM_ENDPOINT = 'https://api.web3forms.com/submit';
   *                 FORM_ACCESS_KEY = 'your-access-key';
   *   Formspree  -> FORM_ENDPOINT = 'https://formspree.io/f/your-form-id';
   * When FORM_ENDPOINT is empty, the form opens a pre-filled mailto: draft.
   */
  const FORM_ENDPOINT = '';
  const FORM_ACCESS_KEY = '';

  const STORAGE_THEME = 'swn-theme';
  const STORAGE_LANG = 'swn-lang';
  const PROJECTS_URL = 'data/projects.json';

  /* ------------------------------------------------------------------------
     Inline fallback catalogue (used when fetch fails, e.g. opened via file://)
     Keep in sync with data/projects.json.
     ------------------------------------------------------------------------ */
  const FALLBACK_PROJECTS = [
    {
      id: 'the-charity',
      title: { en: 'The Charity', ar: 'The Charity' },
      summary: {
        en: 'Multi-tenant full-stack fundraising and donation platform connecting organizations, solo and shared campaigns, and donors with transparent progress tracking.',
        ar: 'منصة متكاملة متعددة المستأجرين لجمع التبرعات، تربط المؤسسات والحملات الفردية والمشتركة والمتبرعين مع تتبع شفاف للتقدم.'
      },
      highlights: {
        en: [
          'Role-based access (Super Admin, Organization Admin, Sub-Admin, Regular User) with custom policy and resource-based handlers',
          'JWT and external OAuth authentication',
          'Paymob payment gateway integration',
          'Hangfire scheduled jobs for deadline reminders, auto-expiry, invite cleanup, and weekly digests',
          'Event-driven milestone emails (25%, 50%, 75%, 100%)',
          'Soft-delete audit trails',
          'Angular 20 + CoreUI dashboard with charts and dark mode'
        ],
        ar: [
          'تحكم بالوصول حسب الأدوار (مدير عام، مدير مؤسسة، مدير مساعد، مستخدم عادي) مع معالجات مخصصة للسياسات والموارد',
          'مصادقة عبر JWT وتسجيل دخول بحسابات خارجية (OAuth)',
          'تكامل مع بوابة الدفع Paymob',
          'مهام مجدولة عبر Hangfire لتذكيرات المواعيد النهائية والانتهاء التلقائي وتنظيف الدعوات والملخصات الأسبوعية',
          'رسائل بريدية مدفوعة بالأحداث عند بلوغ نسب 25% و50% و75% و100%',
          'سجلات تدقيق للحذف الناعم (Soft Delete)',
          'لوحة تحكم Angular 20 مع CoreUI ورسوم بيانية ووضع داكن'
        ]
      },
      stack: [
        'ASP.NET Core 8.0', 'Entity Framework Core 8.0', 'SQL Server / Azure SQL', 'Hangfire',
        'Mapperly', 'Paymob', 'Angular 20', 'TypeScript', 'CoreUI', 'Chart.js',
        'Cloudflare Pages', 'Azure App Service', 'GitHub Actions'
      ],
      image: 'assets/images/projects/the-charity-organizations.png',
      images: [
        {
          src: 'assets/images/projects/the-charity-organizations.png',
          alt: {
            en: 'Organizations management screen in The Charity dashboard, with organization cards, logos, active status badges, and search',
            ar: 'شاشة إدارة المؤسسات في لوحة تحكم The Charity، تعرض بطاقات المؤسسات وشعاراتها وشارات التفعيل وشريط البحث'
          }
        },
        {
          src: 'assets/images/projects/the-charity-login.png',
          alt: {
            en: 'The Charity sign-in screen with email and Google login options beside a sign-up panel',
            ar: 'شاشة تسجيل الدخول في The Charity مع خيارات البريد وتسجيل الدخول عبر Google إلى جانب لوحة إنشاء حساب'
          }
        },
        {
          src: 'assets/images/projects/the-charity-register.png',
          alt: {
            en: 'Account registration form in The Charity',
            ar: 'نموذج إنشاء حساب جديد في The Charity'
          }
        },
        {
          src: 'assets/images/projects/the-charity-forgot-password.png',
          alt: {
            en: 'Password reset screen in The Charity',
            ar: 'شاشة استعادة كلمة المرور في The Charity'
          }
        }
      ],
      links: {
        demo: 'https://core-ui-charity-angular.pages.dev/',
        backendRepo: 'https://github.com/CSGoat0/TheCharity',
        frontendRepo: 'https://github.com/CSGoat0/Core-UI-Charity-Angular',
        video: 'https://www.youtube.com/watch?v=uBxT8-jn5i4'
      }
    }
  ];

  /* ------------------------------------------------------------------------
     Translations (English + Arabic)
     ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      'meta.title': 'Software Nation (SWN) | Full-Stack Web & Software Development',
      'meta.description': 'Software Nation (SWN) builds custom web applications and end-to-end full-stack software for modern businesses. Remote-first, from responsive interfaces to scalable APIs.',
      'meta.ogTitle': 'Software Nation (SWN) | Full-Stack Web & Software Solutions',
      'meta.ogDescription': 'Custom web applications, REST APIs, background automation, and cloud delivery engineered for modern businesses. Remote-first. Source code included.',

      'a11y.skip': 'Skip to main content',
      'a11y.brandHome': 'Software Nation: back to top',
      'a11y.primaryNav': 'Primary navigation',
      'a11y.footerNav': 'Footer navigation',
      'a11y.langToggle': 'Switch language to Arabic',
      'a11y.themeToDark': 'Switch to dark theme',
      'a11y.themeToLight': 'Switch to light theme',
      'a11y.menuOpen': 'Open navigation menu',
      'a11y.menuClose': 'Close navigation menu',
      'a11y.newTab': 'opens in a new tab',
      'a11y.heroVisual': 'Architecture overview: presentation, business logic, and data access layers connected to an automated delivery pipeline',

      'langToggle.text': 'العربية',

      'nav.services': 'Services',
      'nav.stack': 'Stack',
      'nav.projects': 'Projects',
      'nav.process': 'Process',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',

      'hero.eyebrow': 'Remote-first software studio',
      'hero.title': 'Full-stack web and software solutions <span class="hl"><span class="hl__text">engineered for modern businesses</span></span>.',
      'hero.lead': 'Software Nation (SWN) builds custom web applications and end-to-end full-stack software for modern businesses. From responsive front-end interfaces to scalable APIs and reliable databases, we turn product ideas and manual workflows into fast, maintainable web software.',
      'hero.ctaPrimary': 'Start a Project',
      'hero.ctaSecondary': 'View Projects',
      'hero.trust1': 'Remote-first team',
      'hero.trust2': 'Privately held, 2-10 specialists',
      'hero.trust3': 'Source code & deployment handover',
      'hero.visual.caption': '3-tier architecture',
      'hero.visual.presentation': 'Presentation',
      'hero.visual.ui': 'UI',
      'hero.visual.business': 'Business logic',
      'hero.visual.data': 'Data access',
      'hero.float1': 'Role-based access',
      'hero.float2': 'Event-driven jobs',
      'hero.float3': 'Automated CI/CD',

      'services.eyebrow': 'Services',
      'services.title': 'Engineering that moves your business forward',
      'services.lead': 'From the first screen to the production pipeline, we design and build the software your operations depend on.',
      'services.s1.title': 'Custom Web Applications & Client Portals',
      'services.s1.desc': 'Tailored web apps, dashboards, and secure client portals built around how your business actually works, not squeezed into a template.',
      'services.s1.tag1': 'Dashboards',
      'services.s1.tag2': 'Client portals',
      'services.s1.tag3': 'Role-based access',
      'services.s2.title': 'Full-Stack Product Engineering',
      'services.s2.desc': 'End-to-end delivery: responsive front ends, REST APIs, data modeling, authentication, and deployment pipelines built as one coherent product.',
      'services.s2.tag1': 'Front end',
      'services.s2.tag3': 'Databases',
      'services.s3.title': 'API Design & Third-Party Integrations',
      'services.s3.desc': 'Well-documented REST APIs and integrations with payment gateways, OAuth providers, email services, and the tools your team already relies on.',
      'services.s3.tag3': 'Payments',
      'services.s4.title': 'Background Automation & Payment Workflows',
      'services.s4.desc': 'Scheduled jobs, event-driven notifications, and payment flows that remove manual work and keep records consistent across systems.',
      'services.s4.tag1': 'Hangfire jobs',
      'services.s4.tag2': 'Email notifications',
      'services.s5.title': 'Performance Upgrades & Refactoring',
      'services.s5.desc': 'Modernize legacy code, speed up slow pages and queries, and restructure data access so your software is easier to maintain and extend.',
      'services.s5.tag1': 'Code audits',
      'services.s5.tag2': 'Refactoring',
      'services.s5.tag3': 'Query tuning',
      'services.s6.title': 'Ongoing Technical Support',
      'services.s6.desc': 'Maintenance, bug triage, dependency updates, and incremental improvements after launch, so your product keeps getting better.',
      'services.s6.tag1': 'Bug triage',
      'services.s6.tag2': 'CMS maintenance',
      'services.s6.tag3': 'CI/CD upkeep',

      'stack.eyebrow': 'Tech Stack',
      'stack.title': 'A modern stack, disciplined engineering standards',
      'stack.lead': 'We favor reliable, well-supported tools and apply the same architecture discipline to every project: clear layers, documented APIs, secure defaults, and automated delivery.',
      'stack.g1.label': 'Back-End & APIs',
      'stack.g1.desc': 'Layered services, clean data access, documented endpoints, and event-driven handlers.',
      'stack.g2.label': 'Front-End & UI',
      'stack.g2.desc': 'Responsive single-page applications and dashboards built for real operational workflows.',
      'stack.g3.label': 'Databases',
      'stack.g3.desc': 'Relational, document, geospatial, and vector stores modeled for integrity, auditability, and reporting.',
      'stack.g4.label': 'Auth, Security & Automation',
      'stack.g4.desc': 'Identity, authorization, payment, and background processing hardened for production.',
      'stack.g5.label': 'Cloud & Delivery',
      'stack.g5.desc': 'Automated pipelines and managed hosting that keep releases predictable and safe.',

      'projects.eyebrow': 'Projects',
      'projects.title': 'Selected work, built end to end',
      'projects.lead': 'A closer look at products we have engineered, with live demos, source code, and walkthroughs where available.',
      'projects.badge': 'Featured project',
      'projects.highlights': 'Highlights',
      'projects.stackLabel': 'Stack',
      'projects.demo': 'Live demo',
      'projects.backend': 'Backend repo',
      'projects.frontend': 'Frontend repo',
      'projects.video': 'Video walkthrough',
      'projects.empty': 'New projects are being prepared. Check back soon.',
      'projects.imageAlt': 'application screenshot',
      'projects.gallery': 'Project screenshots',
      'projects.prevImage': 'Previous image',
      'projects.nextImage': 'Next image',
      'projects.openImage': 'Open image in full-screen viewer',
      'projects.closeImage': 'Close image viewer',
      'projects.showImage': 'Show image',

      'process.eyebrow': 'Process',
      'process.title': 'From idea to launch in three clear steps',
      'process.lead': 'A transparent, milestone-driven process designed for remote collaboration.',
      'process.s1.title': 'Scope & Architecture',
      'process.s1.desc': 'We map your workflow, define the data model, and agree on architecture, milestones, and a fixed scope before any code is written.',
      'process.s1.d1': 'Requirements & scope',
      'process.s1.d2': 'Architecture blueprint',
      'process.s1.d3': 'Milestone plan',
      'process.s2.title': 'Iterative Full-Stack Build',
      'process.s2.desc': 'Short development cycles with review builds you can click through. Features ship in vertical slices: interface, API, and database together.',
      'process.s2.d1': 'Clickable review builds',
      'process.s2.d2': 'Regular progress demos',
      'process.s2.d3': 'Code reviews & tests',
      'process.s3.title': 'Launch & Support',
      'process.s3.desc': 'We deploy to your cloud, hand over source code and documentation, and keep improving the product after launch.',
      'process.s3.d1': 'Deployment pipeline',
      'process.s3.d2': 'Source code & docs',
      'process.s3.d3': 'Post-launch support',

      'faq.eyebrow': 'FAQ',
      'faq.title': 'Questions, answered',
      'faq.lead': 'What to expect before starting a project with us.',
      'faq.q1': 'How is pricing determined?',
      'faq.a1': 'Every project is quoted after a short discovery conversation. Pricing is scoped to the features, integrations, and timeline your product needs, with milestones agreed up front, not off-the-shelf packages.',
      'faq.q2': 'How do you collaborate remotely?',
      'faq.a2': 'We work fully remote and async-first: short written updates, shared task boards, a Git repository you can access, and regular review calls. You always know what is being built and what comes next.',
      'faq.q3': 'Will I own the source code after launch?',
      'faq.a3': 'Yes. Source code, database migrations, configuration templates, and deployment documentation are handed over at launch. We can deploy to your own Azure or Cloudflare account so everything stays under your ownership.',
      'faq.q4': 'Can you work on an existing codebase?',
      'faq.a4': 'Yes. We begin with a focused audit of architecture, security, and performance, then propose a prioritized plan covering fixes, refactoring, and new features, all without disrupting your live product.',

      'contact.eyebrow': 'Contact',
      'contact.title': "Tell us what you're building",
      'contact.lead': 'Share a few details about your project. The form opens a pre-filled email draft addressed to contact@softwarenation.tech. Nothing leaves your browser until you press send.',
      'contact.emailLabel': 'Email',
      'contact.copy': 'Copy email',
      'contact.copied': 'Copied!',
      'contact.copyAria': 'Copy email address contact@softwarenation.tech',
      'contact.copiedAria': 'Email address copied to clipboard',
      'contact.copyFail': "Copying isn't available in this browser. Select the address to copy it manually.",
      'contact.emailCta': 'Email us directly',
      'contact.linkedin': 'Connect on LinkedIn',
      'contact.point1': 'Remote-first collaboration with async updates and scheduled review calls.',
      'contact.point2': 'A clear scope, milestones, and estimate before any commitment.',
      'contact.point3': 'Source code, deployment docs, and full ownership handed over at launch.',

      'form.name': 'Name',
      'form.namePh': 'Your full name',
      'form.email': 'Email',
      'form.emailPh': 'you@company.com',
      'form.scope': 'Project Scope',
      'form.scopePh': 'Choose a project scope',
      'form.scope1': 'New web application',
      'form.scope2': 'Client portal or dashboard',
      'form.scope3': 'API or third-party integration',
      'form.scope4': 'Automation or payment workflow',
      'form.scope5': 'Performance upgrade or refactoring',
      'form.scope6': 'Ongoing technical support',
      'form.scopeOther': 'Something else',
      'form.message': 'Message',
      'form.messagePh': 'Briefly describe your project, goals, and timeline.',
      'form.submit': 'Open Email Draft',
      'form.sending': 'Preparing...',
      'form.note': 'This form runs entirely in your browser. No account or server is involved.',
      'form.errName': 'Please enter your name.',
      'form.errEmailReq': 'Please enter your email address.',
      'form.errEmailInvalid': 'Please enter a valid email address.',
      'form.errScope': 'Please choose a project scope.',
      'form.errMessage': 'Please describe your project in at least 10 characters.',
      'form.statusMailto': 'Your email app should now open with a pre-filled draft. If nothing happens, email us directly at contact@softwarenation.tech.',
      'form.statusSent': "Thank you. Your inquiry has been sent and we'll be in touch soon.",
      'form.statusError': 'Something went wrong while sending. Please email us directly at contact@softwarenation.tech.',
      'form.mailSubject': 'Project inquiry',
      'form.mailGreeting': 'Hello Software Nation team,',
      'form.mailIntro': 'Here are the details of my project:',
      'form.mailClosing': 'Thanks,',

      'footer.tagline': 'Full-stack web and software solutions engineered for modern businesses.',
      'footer.rights': '© 2026 Software Nation (SWN). All rights reserved.',
      'footer.backTop': 'Back to top'
    },

    ar: {
      'meta.title': 'سوفتوير نيشن (SWN) | تطوير تطبيقات الويب والبرمجيات المتكاملة',
      'meta.description': 'تبني سوفتوير نيشن (SWN) تطبيقات ويب مخصصة وبرمجيات متكاملة من الطرفين للشركات الحديثة. نعمل عن بُعد بالكامل، من الواجهات سريعة الاستجابة إلى واجهات REST البرمجية القابلة للتوسع.',
      'meta.ogTitle': 'سوفتوير نيشن (SWN) | حلول ويب وبرمجيات متكاملة',
      'meta.ogDescription': 'تطبيقات ويب مخصصة وواجهات برمجية وأتمتة خلفية وتسليم سحابي، مصممة للشركات الحديثة. تعمل عن بُعد، مع تسليم الشيفرة المصدرية.',

      'a11y.skip': 'تخطَّ إلى المحتوى الرئيسي',
      'a11y.brandHome': 'سوفتوير نيشن: العودة إلى الأعلى',
      'a11y.primaryNav': 'التنقل الرئيسي',
      'a11y.footerNav': 'روابط التذييل',
      'a11y.langToggle': 'التبديل إلى اللغة الإنجليزية',
      'a11y.themeToDark': 'التبديل إلى الوضع الداكن',
      'a11y.themeToLight': 'التبديل إلى الوضع الفاتح',
      'a11y.menuOpen': 'فتح قائمة التنقل',
      'a11y.menuClose': 'إغلاق قائمة التنقل',
      'a11y.newTab': 'يفتح في علامة تبويب جديدة',
      'a11y.heroVisual': 'نظرة عامة على المعمارية: طبقة العرض ومنطق الأعمال والوصول إلى البيانات مرتبطة بخط تسليم آلي',

      'langToggle.text': 'EN',

      'nav.services': 'الخدمات',
      'nav.stack': 'التقنيات',
      'nav.projects': 'المشاريع',
      'nav.process': 'آلية العمل',
      'nav.faq': 'الأسئلة الشائعة',
      'nav.contact': 'تواصل معنا',

      'hero.eyebrow': 'استوديو برمجيات يعمل عن بُعد',
      'hero.title': 'حلول ويب وبرمجيات متكاملة <span class="hl"><span class="hl__text">مصممة للشركات الحديثة</span></span>.',
      'hero.lead': 'تبني سوفتوير نيشن (SWN) تطبيقات ويب مخصصة وبرمجيات متكاملة من الطرفين للشركات الحديثة. من واجهات أمامية سريعة الاستجابة إلى واجهات برمجية قابلة للتوسع وقواعد بيانات موثوقة، نحوّل أفكار المنتجات وسير العمل اليدوي إلى برمجيات ويب سريعة وسهلة الصيانة.',
      'hero.ctaPrimary': 'ابدأ مشروعك',
      'hero.ctaSecondary': 'استعرض المشاريع',
      'hero.trust1': 'فريق يعمل عن بُعد',
      'hero.trust2': 'شركة خاصة، من 2 إلى 10 متخصصين',
      'hero.trust3': 'تسليم الشيفرة المصدرية والنشر',
      'hero.visual.caption': 'معمارية من ثلاث طبقات',
      'hero.visual.presentation': 'طبقة العرض',
      'hero.visual.ui': 'الواجهة',
      'hero.visual.business': 'منطق الأعمال',
      'hero.visual.data': 'الوصول إلى البيانات',
      'hero.float1': 'صلاحيات حسب الدور',
      'hero.float2': 'مهام مدفوعة بالأحداث',
      'hero.float3': 'تسليم آلي CI/CD',

      'services.eyebrow': 'الخدمات',
      'services.title': 'هندسة برمجية تدفع أعمالك إلى الأمام',
      'services.lead': 'من أول شاشة وحتى النشر للإنتاج، نصمم ونبني البرمجيات التي تعتمد عليها عملياتك.',
      'services.s1.title': 'تطبيقات ويب وبوابات عملاء مخصصة',
      'services.s1.desc': 'تطبيقات ويب ولوحات تحكم وبوابات عملاء آمنة مبنية حول طريقة عمل شركتك الفعلية، لا مفروضة عبر قالب جاهز.',
      'services.s1.tag1': 'لوحات تحكم',
      'services.s1.tag2': 'بوابات العملاء',
      'services.s1.tag3': 'صلاحيات حسب الدور',
      'services.s2.title': 'هندسة منتجات متكاملة',
      'services.s2.desc': 'تسليم متكامل من الطرفين: واجهات أمامية سريعة الاستجابة، وواجهات REST برمجية، ونمذجة بيانات، ومصادقة، وخطوط نشر، لتشكل معًا منتجًا واحدًا متماسكًا.',
      'services.s2.tag1': 'الواجهة الأمامية',
      'services.s2.tag3': 'قواعد البيانات',
      'services.s3.title': 'تصميم الواجهات البرمجية والتكاملات الخارجية',
      'services.s3.desc': 'واجهات REST برمجية موثقة جيدًا وتكاملات مع بوابات الدفع ومزودي OAuth وخدمات البريد والأدوات التي يعتمد عليها فريقك بالفعل.',
      'services.s3.tag3': 'المدفوعات',
      'services.s4.title': 'الأتمتة الخلفية وتدفقات الدفع',
      'services.s4.desc': 'مهام مجدولة وإشعارات مدفوعة بالأحداث وتدفقات دفع تُزيل العمل اليدوي وتحافظ على اتساق البيانات بين الأنظمة.',
      'services.s4.tag1': 'مهام Hangfire',
      'services.s4.tag2': 'إشعارات بريدية',
      'services.s5.title': 'تحسين الأداء وإعادة الهيكلة',
      'services.s5.desc': 'تحديث الشيفرة القديمة، وتسريع الصفحات والاستعلامات البطيئة، وإعادة هيكلة الوصول إلى البيانات ليصبح برنامجك أسهل في الصيانة والتطوير.',
      'services.s5.tag1': 'مراجعة الشيفرة',
      'services.s5.tag2': 'إعادة الهيكلة',
      'services.s5.tag3': 'تحسين الاستعلامات',
      'services.s6.title': 'دعم فني مستمر',
      'services.s6.desc': 'صيانة وفرز للأخطاء وتحديثات للمكتبات وتحسينات تدريجية بعد الإطلاق، ليبقى منتجك يتحسن باستمرار.',
      'services.s6.tag1': 'فرز الأخطاء',
      'services.s6.tag2': 'صيانة أنظمة CMS',
      'services.s6.tag3': 'متابعة CI/CD',

      'stack.eyebrow': 'التقنيات',
      'stack.title': 'تقنيات حديثة ومعايير هندسية منضبطة',
      'stack.lead': 'نفضّل أدوات موثوقة ومدعومة جيدًا ونطبّق الانضباط المعماري نفسه على كل مشروع: طبقات واضحة، وواجهات برمجية موثقة، وإعدادات آمنة افتراضيًا، وتسليم آلي.',
      'stack.g1.label': 'الواجهة الخلفية والواجهات البرمجية',
      'stack.g1.desc': 'خدمات متعددة الطبقات، ووصول نظيف إلى البيانات، ونقاط نهاية موثقة، ومعالجات مدفوعة بالأحداث.',
      'stack.g2.label': 'الواجهة الأمامية وتجربة المستخدم',
      'stack.g2.desc': 'تطبيقات صفحة واحدة سريعة الاستجابة ولوحات تحكم مبنية لسير العمل التشغيلي الفعلي.',
      'stack.g3.label': 'قواعد البيانات',
      'stack.g3.desc': 'قواعد بيانات علائقية ووثائقية ومكانية ومتجهية مصممة لضمان التكامل وقابلية التدقيق وإعداد التقارير.',
      'stack.g4.label': 'المصادقة والأمان والأتمتة',
      'stack.g4.desc': 'إدارة الهويات والتفويض والدفع والمعالجة الخلفية بإجراءات أمنية جاهزة للإنتاج.',
      'stack.g5.label': 'السحابة والتسليم',
      'stack.g5.desc': 'خطوط آلية واستضافة مُدارة تجعل الإصدارات متوقعة وآمنة.',

      'projects.eyebrow': 'المشاريع',
      'projects.title': 'أعمال مختارة، مبنية من الفكرة إلى الإطلاق',
      'projects.lead': 'نظرة أقرب على منتجات هندسناها، مع عروض مباشرة وشيفرة مصدرية وشروحات حيثما توفرت.',
      'projects.badge': 'مشروع مميز',
      'projects.highlights': 'أبرز المزايا',
      'projects.stackLabel': 'التقنيات المستخدمة',
      'projects.demo': 'العرض المباشر',
      'projects.backend': 'شيفرة الخادم',
      'projects.frontend': 'شيفرة الواجهة',
      'projects.video': 'شرح بالفيديو',
      'projects.empty': 'نُجهّز مشاريع جديدة. عُد قريبًا.',
      'projects.imageAlt': 'لقطة شاشة من التطبيق',
      'projects.gallery': 'صور من المشروع',
      'projects.prevImage': 'الصورة السابقة',
      'projects.nextImage': 'الصورة التالية',
      'projects.openImage': 'فتح الصورة في العارض بملء الشاشة',
      'projects.closeImage': 'إغلاق عارض الصور',
      'projects.showImage': 'عرض الصورة',

      'process.eyebrow': 'آلية العمل',
      'process.title': 'من الفكرة إلى الإطلاق في ثلاث خطوات واضحة',
      'process.lead': 'عملية شفافة قائمة على المراحل، مصممة للتعاون عن بُعد.',
      'process.s1.title': 'تحديد النطاق والمعمارية',
      'process.s1.desc': 'نرسم خريطة سير عملك، ونحدد نموذج البيانات، ونتفق على المعمارية والمراحل ونطاق ثابت قبل كتابة أي شيفرة.',
      'process.s1.d1': 'المتطلبات والنطاق',
      'process.s1.d2': 'مخطط المعمارية',
      'process.s1.d3': 'خطة المراحل',
      'process.s2.title': 'بناء متكامل وتكراري',
      'process.s2.desc': 'دورات تطوير قصيرة مع نسخ مراجعة قابلة للتجربة. تُسلَّم المزايا على شكل شرائح رأسية: الواجهة والـ API وقاعدة البيانات معًا.',
      'process.s2.d1': 'نسخ مراجعة قابلة للتجربة',
      'process.s2.d2': 'عروض تقدم دورية',
      'process.s2.d3': 'مراجعات شيفرة واختبارات',
      'process.s3.title': 'الإطلاق والدعم',
      'process.s3.desc': 'ننشر المشروع على السحابة الخاصة بك، ونسلّم الشيفرة المصدرية والوثائق، ونواصل تحسين المنتج بعد الإطلاق.',
      'process.s3.d1': 'خط النشر',
      'process.s3.d2': 'الشيفرة المصدرية والوثائق',
      'process.s3.d3': 'دعم ما بعد الإطلاق',

      'faq.eyebrow': 'الأسئلة الشائعة',
      'faq.title': 'إجابات على أهم الأسئلة',
      'faq.lead': 'ما الذي تتوقعه قبل بدء مشروعك معنا.',
      'faq.q1': 'كيف يتم تحديد السعر؟',
      'faq.a1': 'نحدد سعر كل مشروع بعد محادثة استكشاف قصيرة. يُبنى التسعير على المزايا والتكاملات والجدول الزمني الذي يحتاجه منتجك، مع الاتفاق على المراحل مسبقًا، وليس عبر باقات جاهزة.',
      'faq.q2': 'كيف تتعاونون عن بُعد؟',
      'faq.a2': 'نعمل بالكامل عن بُعد وبأسلوب غير متزامن أولًا: تحديثات مكتوبة قصيرة، ولوحات مهام مشتركة، ومستودع Git يمكنك الوصول إليه، ومكالمات مراجعة منتظمة. تعرف دائمًا ما يجري بناؤه وما هي الخطوة التالية.',
      'faq.q3': 'هل أملك الشيفرة المصدرية بعد الإطلاق؟',
      'faq.a3': 'نعم. تُسلَّم الشيفرة المصدرية وترحيلات قواعد البيانات وقوالب الإعدادات ووثائق النشر عند الإطلاق. ويمكننا النشر على حسابك الخاص في Azure أو Cloudflare ليبقى كل شيء تحت ملكيتك.',
      'faq.q4': 'هل يمكنكم العمل على مشروع قائم؟',
      'faq.a4': 'نعم. نبدأ بمراجعة مركزة للمعمارية والأمان والأداء، ثم نقترح خطة مرتبة حسب الأولوية تشمل الإصلاحات وإعادة الهيكلة والمزايا الجديدة، دون تعطيل منتجك الحي.',

      'contact.eyebrow': 'تواصل معنا',
      'contact.title': 'أخبرنا بما تريد بناءه',
      'contact.lead': 'شاركنا بعض التفاصيل عن مشروعك. يفتح النموذج مسودة بريد مُعبّأة مسبقًا إلى contact@softwarenation.tech. ولا يغادر أي شيء متصفحك حتى تضغط إرسال.',
      'contact.emailLabel': 'البريد الإلكتروني',
      'contact.copy': 'نسخ البريد',
      'contact.copied': 'تم النسخ!',
      'contact.copyAria': 'نسخ عنوان البريد contact@softwarenation.tech',
      'contact.copiedAria': 'تم نسخ عنوان البريد إلى الحافظة',
      'contact.copyFail': 'النسخ غير متاح في هذا المتصفح. حدد العنوان لنسخه يدويًا.',
      'contact.emailCta': 'راسلنا مباشرة',
      'contact.linkedin': 'تواصل عبر لينكدإن',
      'contact.point1': 'تعاون عن بُعد بالكامل مع تحديثات غير متزامنة ومكالمات مراجعة مجدولة.',
      'contact.point2': 'نطاق واضح ومراحل وتقدير مبدئي قبل أي التزام.',
      'contact.point3': 'الشيفرة المصدرية ووثائق النشر والملكية الكاملة تُسلَّم عند الإطلاق.',

      'form.name': 'الاسم',
      'form.namePh': 'اسمك الكامل',
      'form.email': 'البريد الإلكتروني',
      'form.emailPh': 'you@company.com',
      'form.scope': 'نطاق المشروع',
      'form.scopePh': 'اختر نطاق المشروع',
      'form.scope1': 'تطبيق ويب جديد',
      'form.scope2': 'بوابة عملاء أو لوحة تحكم',
      'form.scope3': 'واجهة برمجية أو تكامل خارجي',
      'form.scope4': 'أتمتة أو تدفق دفع',
      'form.scope5': 'تحسين أداء أو إعادة هيكلة',
      'form.scope6': 'دعم فني مستمر',
      'form.scopeOther': 'شيء آخر',
      'form.message': 'الرسالة',
      'form.messagePh': 'صف بإيجاز مشروعك وأهدافك والجدول الزمني.',
      'form.submit': 'فتح مسودة البريد',
      'form.sending': 'جارٍ التحضير...',
      'form.note': 'يعمل هذا النموذج داخل متصفحك بالكامل. لا يوجد حساب أو خادم وسيط.',
      'form.errName': 'يرجى إدخال اسمك.',
      'form.errEmailReq': 'يرجى إدخال بريدك الإلكتروني.',
      'form.errEmailInvalid': 'يرجى إدخال بريد إلكتروني صحيح.',
      'form.errScope': 'يرجى اختيار نطاق المشروع.',
      'form.errMessage': 'يرجى وصف مشروعك في 10 أحرف على الأقل.',
      'form.statusMailto': 'يفترض أن يفتح تطبيق البريد لديك مسودة مُعبّأة مسبقًا. إذا لم يحدث شيء، راسلنا مباشرة على contact@softwarenation.tech.',
      'form.statusSent': 'شكرًا لك، تم إرسال استفسارك وسنتواصل معك قريبًا.',
      'form.statusError': 'حدث خطأ أثناء الإرسال. يرجى مراسلتنا مباشرة على contact@softwarenation.tech.',
      'form.mailSubject': 'استفسار مشروع',
      'form.mailGreeting': 'مرحبًا فريق سوفتوير نيشن،',
      'form.mailIntro': 'إليك تفاصيل مشروعي:',
      'form.mailClosing': 'مع الشكر،',

      'footer.tagline': 'حلول ويب وبرمجيات متكاملة مصممة للشركات الحديثة.',
      'footer.rights': '© 2026 سوفتوير نيشن (SWN). جميع الحقوق محفوظة.',
      'footer.backTop': 'العودة إلى الأعلى'
    }
  };

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  const html = document.documentElement;
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  const state = {
    lang: html.getAttribute('lang') === 'ar' ? 'ar' : 'en',
    theme: html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    projects: [],
    projectsLoaded: false,
    galleryIndex: {},
    menuOpen: false,
    sending: false,
    copied: false,
    status: null
  };

  function t(key) {
    const dict = I18N[state.lang] || I18N.en;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (Object.prototype.hasOwnProperty.call(I18N.en, key)) return I18N.en[key];
    return key;
  }

  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }

  function storeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* storage unavailable */ }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeUrl(value) {
    if (typeof value !== 'string') return '';
    const url = value.trim();
    return /^https?:\/\//i.test(url) ? url : '';
  }

  /* Localised value picker for JSON fields shaped as { en, ar } or plain strings/arrays */
  function pick(value) {
    if (value == null) return '';
    if (typeof value === 'string' || Array.isArray(value)) return value;
    if (typeof value === 'object') {
      if (value[state.lang] != null) return value[state.lang];
      if (value.en != null) return value.en;
    }
    return '';
  }

  /* ------------------------------------------------------------------------
     DOM references
     ------------------------------------------------------------------------ */
  const header = $('#top');
  const menuToggle = $('#menu-toggle');
  const themeToggle = $('#theme-toggle');
  const langToggle = $('#lang-toggle');
  const projectsListEl = $('#projects-list');
  const copyBtn = $('#copy-email');
  const copyTextEl = $('#copy-email-text');
  const copyStatusEl = $('#copy-status');
  const form = $('#inquiry-form');
  const formStatusEl = $('#form-status');
  const submitBtn = $('#submit-btn');
  const submitTextEl = $('#submit-text');

  const fields = {
    name: $('#name'),
    email: $('#email'),
    scope: $('#scope'),
    message: $('#message')
  };

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  function updateThemeToggleLabel() {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-label', t(state.theme === 'dark' ? 'a11y.themeToLight' : 'a11y.themeToDark'));
  }

  function applyTheme(theme, persist) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    html.setAttribute('data-theme', state.theme);
    updateThemeToggleLabel();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0E1712' : '#FAF8E8');
    if (persist) storeSet(STORAGE_THEME, state.theme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  const darkScheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (darkScheme && typeof darkScheme.addEventListener === 'function') {
    darkScheme.addEventListener('change', (event) => {
      const saved = storeGet(STORAGE_THEME);
      if (saved !== 'light' && saved !== 'dark') {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */
  function updateMenuToggleLabel() {
    if (!menuToggle) return;
    menuToggle.setAttribute('aria-label', t(state.menuOpen ? 'a11y.menuClose' : 'a11y.menuOpen'));
  }

  function setMenu(open) {
    state.menuOpen = !!open;
    if (header) header.classList.toggle('nav-open', state.menuOpen);
    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(state.menuOpen));
    updateMenuToggleLabel();
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      setMenu(!state.menuOpen);
    });
  }

  if (header) {
    const nav = $('#primary-nav');
    if (nav) {
      nav.addEventListener('click', (event) => {
        if (event.target.closest('a') && state.menuOpen) setMenu(false);
      });
    }
    document.addEventListener('click', (event) => {
      if (state.menuOpen && !header.contains(event.target)) setMenu(false);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.menuOpen) {
      setMenu(false);
      if (menuToggle) menuToggle.focus();
    }
  });

  const desktopQuery = window.matchMedia ? window.matchMedia('(min-width: 1080px)') : null;
  if (desktopQuery && typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', (event) => {
      if (event.matches && state.menuOpen) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     Language & direction
     ------------------------------------------------------------------------ */
  function renderStatus() {
    if (!formStatusEl) return;
    if (!state.status) {
      formStatusEl.hidden = true;
      formStatusEl.textContent = '';
      formStatusEl.removeAttribute('data-type');
      return;
    }
    formStatusEl.textContent = t(state.status.key);
    formStatusEl.dataset.type = state.status.type || 'info';
    formStatusEl.hidden = false;
  }

  function applyLanguage(lang, options) {
    const persist = !options || options.persist !== false;
    state.lang = lang === 'ar' ? 'ar' : 'en';
    html.setAttribute('lang', state.lang);
    html.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');

    $$('[data-i18n]').forEach((el) => {
      if (el === copyTextEl && state.copied) return;
      if (el === submitTextEl && state.sending) return;
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $$('[data-i18n-content]').forEach((el) => { el.setAttribute('content', t(el.getAttribute('data-i18n-content'))); });

    document.title = t('meta.title');

    updateThemeToggleLabel();
    updateMenuToggleLabel();

    if (copyBtn) {
      copyBtn.setAttribute('aria-label', t(state.copied ? 'contact.copiedAria' : 'contact.copyAria'));
    }

    renderStatus();

    if (state.projectsLoaded) renderProjects();
    if (lightbox && lightbox.open && lightboxKey) lightboxShow(lightboxKey, lightboxIndex);

    if (persist) storeSet(STORAGE_LANG, state.lang);
  }

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLanguage(state.lang === 'ar' ? 'en' : 'ar', { persist: true });
    });
  }

  /* ------------------------------------------------------------------------
     Header state + scroll-spy for active navigation link
     ------------------------------------------------------------------------ */
  const navLinks = $$('.primary-nav__list a');
  const spySections = navLinks
    .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
    .filter(Boolean);

  function updateActiveNav() {
    if (!navLinks.length) return;
    const probe = window.innerHeight * 0.4;
    let currentId = '';
    spySections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probe && rect.bottom > probe) currentId = section.id;
    });
    navLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      if (id === currentId && currentId) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      updateActiveNav();
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let revealObserver = null;

  function setupReveal() {
    const targets = $$('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Projects (data-driven)
     ------------------------------------------------------------------------ */
  const LINK_DEFS = [
    { key: 'demo', labelKey: 'projects.demo', primary: true, icon: '<path d="M7 17 17 7M9 7h8v8"/>' },
    { key: 'backendRepo', labelKey: 'projects.backend', icon: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>' },
    { key: 'frontendRepo', labelKey: 'projects.frontend', icon: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>' },
    { key: 'video', labelKey: 'projects.video', icon: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.2 3.5-5.2 3.5v-7Z"/>' }
  ];

  const CHECK_ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const STAR_ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/></svg>';

  const EXPAND_ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
  const ARROW_LEFT_ICON = '<svg class="icon icon--directional" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m14 6-6 6 6 6"/></svg>';
  const ARROW_RIGHT_ICON = '<svg class="icon icon--directional" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m10 6 6 6-6 6"/></svg>';

  /* Gallery registry: gallery key -> { title, images: [{ src, alt }] } for the current language */
  const galleryRegistry = new Map();

  function projectGalleryKey(project, id, index) {
    return 'gallery-' + (id || ('project-' + index));
  }

  function projectImages(project) {
    const title = String(pick(project.title) || '');
    const list = [];
    if (Array.isArray(project.images)) {
      project.images.forEach((item) => {
        if (typeof item === 'string' && item.trim()) {
          list.push({ src: item.trim(), alt: title ? (title + ': ' + t('projects.imageAlt')) : t('projects.imageAlt') });
        } else if (item && typeof item.src === 'string' && item.src.trim()) {
          const alt = String(pick(item.alt) || '');
          list.push({ src: item.src.trim(), alt: alt || (title ? (title + ': ' + t('projects.imageAlt')) : t('projects.imageAlt')) });
        }
      });
    }
    if (!list.length && typeof project.image === 'string' && project.image.trim()) {
      list.push({ src: project.image.trim(), alt: title ? (title + ': ' + t('projects.imageAlt')) : t('projects.imageAlt') });
    }
    return list;
  }

  function renderGallery(key, images, title) {
    const total = images.length;
    if (!total) return '';
    const active = Math.min(Math.max(state.galleryIndex[key] || 0, 0), total - 1);
    state.galleryIndex[key] = active;
    const current = images[active];
    const multi = total > 1;

    const thumbs = images.map((item, i) => {
      const on = i === active;
      return '<li><button type="button" class="project-gallery__thumb' + (on ? ' is-active' : '') + '"' +
        ' data-gallery-index="' + i + '"' + (on ? ' aria-current="true"' : '') +
        ' aria-label="' + escapeHtml(t('projects.showImage') + ' ' + (i + 1) + ': ' + item.alt) + '">' +
        '<img src="' + escapeHtml(item.src) + '" alt="" width="1440" height="900" loading="lazy" decoding="async">' +
        '</button></li>';
    }).join('');

    return '<div class="project-gallery" data-gallery="' + key + '" data-count="' + total + '" role="group" aria-label="' + escapeHtml(title + ': ' + t('projects.gallery')) + '">' +
      '<div class="project-gallery__stage">' +
        '<button type="button" class="project-gallery__zoom" data-gallery-open aria-label="' + escapeHtml(t('projects.openImage') + ': ' + current.alt) + '">' +
          '<img class="project-gallery__img" src="' + escapeHtml(current.src) + '" alt="' + escapeHtml(current.alt) + '" width="1440" height="900" loading="lazy" decoding="async">' +
          '<span class="project-gallery__expand" aria-hidden="true">' + EXPAND_ICON + '</span>' +
        '</button>' +
        (multi
          ? '<span class="project-gallery__counter" aria-hidden="true">' + (active + 1) + ' / ' + total + '</span>' +
            '<button type="button" class="project-gallery__arrow project-gallery__arrow--prev" data-gallery-step="-1" aria-label="' + escapeHtml(t('projects.prevImage')) + '">' + ARROW_LEFT_ICON + '</button>' +
            '<button type="button" class="project-gallery__arrow project-gallery__arrow--next" data-gallery-step="1" aria-label="' + escapeHtml(t('projects.nextImage')) + '">' + ARROW_RIGHT_ICON + '</button>'
          : '') +
      '</div>' +
      (multi
        ? '<ul class="project-gallery__thumbs" role="list" aria-label="' + escapeHtml(t('projects.gallery')) + '">' + thumbs + '</ul>'
        : '') +
    '</div>';
  }

  function updateGallery(galleryEl, index) {
    if (!galleryEl) return;
    const key = galleryEl.getAttribute('data-gallery');
    const entry = galleryRegistry.get(key);
    if (!entry || !entry.images.length) return;
    const total = entry.images.length;
    const next = ((index % total) + total) % total;
    state.galleryIndex[key] = next;
    const item = entry.images[next];

    const img = $('.project-gallery__img', galleryEl);
    if (img) {
      img.src = item.src;
      img.alt = item.alt;
    }
    const zoom = $('[data-gallery-open]', galleryEl);
    if (zoom) zoom.setAttribute('aria-label', t('projects.openImage') + ': ' + item.alt);
    const counter = $('.project-gallery__counter', galleryEl);
    if (counter) counter.textContent = (next + 1) + ' / ' + total;
    $$('.project-gallery__thumb', galleryEl).forEach((thumb, i) => {
      const on = i === next;
      thumb.classList.toggle('is-active', on);
      if (on) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  }

  function renderProjectCard(project, index) {
    const rawTitle = String(pick(project.title) || '');
    const title = escapeHtml(rawTitle);
    const summary = escapeHtml(pick(project.summary) || '');
    const id = String(project.id || ('project-' + index)).replace(/[^a-zA-Z0-9_-]/g, '') || ('project-' + index);

    const highlightItems = Array.isArray(pick(project.highlights)) ? pick(project.highlights) : [];
    const highlights = highlightItems
      .map((item) => '<li>' + CHECK_ICON + '<span>' + escapeHtml(item) + '</span></li>')
      .join('');

    const stackItems = Array.isArray(project.stack) ? project.stack : [];
    const stack = stackItems.map((item) => '<li class="chip">' + escapeHtml(item) + '</li>').join('');

    const key = projectGalleryKey(project, id, index);
    const images = projectImages(project);
    galleryRegistry.set(key, { title: rawTitle, images: images });
    const gallery = renderGallery(key, images, rawTitle);

    const links = (project.links || {});
    const linkHtml = LINK_DEFS.map((def) => {
      const url = safeUrl(links[def.key]);
      if (!url) return '';
      const cls = def.primary ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm';
      return '<a class="' + cls + '" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + def.icon + '</svg>' +
        '<span>' + escapeHtml(t(def.labelKey)) + '</span>' +
        '<span class="visually-hidden">' + escapeHtml(t('a11y.newTab')) + '</span>' +
        '</a>';
    }).join('');

    const badge = index === 0
      ? '<p class="project-card__badge">' + STAR_ICON + '<span>' + escapeHtml(t('projects.badge')) + '</span></p>'
      : '';

    return '<article class="project-card" aria-labelledby="project-' + id + '-title">' +
      '<div class="project-card__media">' +
        gallery +
        (stack ? '<div class="project-card__stack"><h4>' + escapeHtml(t('projects.stackLabel')) + '</h4><ul class="chip-list" role="list" dir="ltr">' + stack + '</ul></div>' : '') +
      '</div>' +
      '<div class="project-card__body">' +
        badge +
        '<h3 class="project-card__title" id="project-' + id + '-title">' + title + '</h3>' +
        '<p class="project-card__summary">' + summary + '</p>' +
        (highlights ? '<div class="project-card__section"><h4>' + escapeHtml(t('projects.highlights')) + '</h4><ul class="project-card__highlights" role="list">' + highlights + '</ul></div>' : '') +
        (linkHtml ? '<div class="project-card__links">' + linkHtml + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function renderProjects() {
    if (!projectsListEl) return;
    galleryRegistry.clear();
    const items = state.projects || [];
    if (!items.length) {
      projectsListEl.innerHTML = '<p class="projects__empty">' + escapeHtml(t('projects.empty')) + '</p>';
    } else {
      projectsListEl.innerHTML = items.map(renderProjectCard).join('');
    }
    projectsListEl.setAttribute('aria-busy', 'false');
  }

  /* Card gallery interactions (delegated so re-rendered cards keep working) */
  if (projectsListEl) {
    projectsListEl.addEventListener('click', (event) => {
      const galleryEl = event.target.closest('.project-gallery');
      if (!galleryEl) return;
      const key = galleryEl.getAttribute('data-gallery');
      const current = state.galleryIndex[key] || 0;

      const thumb = event.target.closest('[data-gallery-index]');
      if (thumb) {
        updateGallery(galleryEl, parseInt(thumb.getAttribute('data-gallery-index'), 10) || 0);
        return;
      }
      const step = event.target.closest('[data-gallery-step]');
      if (step) {
        updateGallery(galleryEl, current + (parseInt(step.getAttribute('data-gallery-step'), 10) || 0));
        return;
      }
      const open = event.target.closest('[data-gallery-open]');
      if (open) openLightbox(key, current, open);
    });
  }

  /* ------------------------------------------------------------------------
     Full-screen screenshot viewer (native <dialog>)
     ------------------------------------------------------------------------ */
  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxTitle = $('#lightbox-title');
  const lightboxCount = $('#lightbox-count');
  const lightboxPrev = $('#lightbox-prev');
  const lightboxNext = $('#lightbox-next');
  const lightboxClose = $('#lightbox-close');
  let lightboxKey = null;
  let lightboxIndex = 0;
  let lightboxOpener = null;

  function lightboxShow(key, index) {
    const entry = galleryRegistry.get(key);
    if (!entry || !entry.images.length) return;
    const total = entry.images.length;
    lightboxKey = key;
    lightboxIndex = ((index % total) + total) % total;
    const item = entry.images[lightboxIndex];

    if (lightboxImage) {
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
    }
    if (lightboxTitle) lightboxTitle.textContent = entry.title || '';
    if (lightboxCount) lightboxCount.textContent = (lightboxIndex + 1) + ' / ' + total;
    if (lightboxPrev) lightboxPrev.hidden = total < 2;
    if (lightboxNext) lightboxNext.hidden = total < 2;

    /* keep the card gallery in sync with the viewer */
    const cardGallery = projectsListEl ? projectsListEl.querySelector('.project-gallery[data-gallery="' + key + '"]') : null;
    if (cardGallery) updateGallery(cardGallery, lightboxIndex);
  }

  function openLightbox(key, index, opener) {
    if (!lightbox || typeof lightbox.showModal !== 'function') return;
    lightboxOpener = opener || null;
    lightboxShow(key, index);
    if (!lightbox.open) lightbox.showModal();
    html.classList.add('lightbox-open');
  }

  function closeLightbox() {
    if (lightbox && lightbox.open) lightbox.close();
  }

  if (lightbox) {
    lightbox.addEventListener('close', () => {
      html.classList.remove('lightbox-open');
      const closedKey = lightboxKey;
      lightboxKey = null;
      let opener = lightboxOpener;
      lightboxOpener = null;
      if ((!opener || !document.contains(opener)) && closedKey && projectsListEl) {
        /* The card was re-rendered (for example after a language switch), so use the current button */
        opener = projectsListEl.querySelector('.project-gallery[data-gallery="' + closedKey + '"] [data-gallery-open]');
      }
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus();
    });

    /* Clicking the backdrop (the dialog element itself) closes the viewer */
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => { if (lightboxKey) lightboxShow(lightboxKey, lightboxIndex - 1); });
    if (lightboxNext) lightboxNext.addEventListener('click', () => { if (lightboxKey) lightboxShow(lightboxKey, lightboxIndex + 1); });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.open || !lightboxKey) return;
      const rtl = state.lang === 'ar';
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        lightboxShow(lightboxKey, lightboxIndex + (rtl ? -1 : 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        lightboxShow(lightboxKey, lightboxIndex + (rtl ? 1 : -1));
      }
    });
  }

  async function loadProjects() {
    let list = null;
    try {
      const response = await fetch(PROJECTS_URL, { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) list = data;
      }
    } catch (err) {
      /* file:// or offline: use the inline fallback catalogue below */
    }
    state.projects = Array.isArray(list) ? list : FALLBACK_PROJECTS;
    state.projectsLoaded = true;
    renderProjects();
  }

  /* ------------------------------------------------------------------------
     Copy email
     ------------------------------------------------------------------------ */
  let copyTimer = null;

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.insetInlineStart = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  async function copyEmail() {
    if (!copyBtn) return;
    const email = copyBtn.dataset.email || CONTACT_EMAIL;
    let ok = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch (err) {
        ok = false;
      }
    }
    if (!ok) ok = legacyCopy(email);

    window.clearTimeout(copyTimer);

    if (ok) {
      state.copied = true;
      copyBtn.classList.add('is-copied');
      if (copyTextEl) copyTextEl.textContent = t('contact.copied');
      copyBtn.setAttribute('aria-label', t('contact.copiedAria'));
      if (copyStatusEl) {
        copyStatusEl.textContent = '';
        window.setTimeout(() => { copyStatusEl.textContent = t('contact.copied'); }, 40);
      }
      copyTimer = window.setTimeout(() => {
        state.copied = false;
        copyBtn.classList.remove('is-copied');
        if (copyTextEl) copyTextEl.textContent = t('contact.copy');
        copyBtn.setAttribute('aria-label', t('contact.copyAria'));
        if (copyStatusEl) copyStatusEl.textContent = '';
      }, 2600);
    } else if (copyStatusEl) {
      copyStatusEl.textContent = t('contact.copyFail');
    }
  }

  if (copyBtn) copyBtn.addEventListener('click', copyEmail);

  /* ------------------------------------------------------------------------
     Inquiry form: validation + mailto draft (or optional endpoint)
     ------------------------------------------------------------------------ */
  const validators = {
    name: (value) => (value.trim().length > 0 ? '' : 'form.errName'),
    email: (value) => {
      const email = value.trim();
      if (!email) return 'form.errEmailReq';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'form.errEmailInvalid';
    },
    scope: (value) => (value ? '' : 'form.errScope'),
    message: (value) => (value.trim().length >= 10 ? '' : 'form.errMessage')
  };

  function setFieldError(name, key) {
    const field = fields[name];
    if (!field) return;
    const wrap = field.closest('.field');
    const errorEl = document.getElementById(name + '-error');
    if (key) {
      field.setAttribute('aria-invalid', 'true');
      if (wrap) wrap.classList.add('has-error');
      if (errorEl) {
        errorEl.textContent = t(key);
        errorEl.hidden = false;
      }
    } else {
      field.removeAttribute('aria-invalid');
      if (wrap) wrap.classList.remove('has-error');
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
    }
  }

  function validateField(name) {
    const field = fields[name];
    if (!field) return true;
    const key = validators[name](field.value);
    setFieldError(name, key);
    return !key;
  }

  function setStatus(key, type) {
    state.status = key ? { key: key, type: type || 'info' } : null;
    renderStatus();
  }

  function setSending(sending) {
    state.sending = !!sending;
    if (submitBtn) submitBtn.disabled = state.sending;
    if (submitTextEl) submitTextEl.textContent = t(state.sending ? 'form.sending' : 'form.submit');
    if (form) form.setAttribute('aria-busy', String(state.sending));
  }

  function buildMailto(data) {
    const subject = t('form.mailSubject') + ' - ' + data.scopeLabel + ' - ' + data.name;
    const body = [
      t('form.mailGreeting'),
      '',
      t('form.mailIntro'),
      '',
      t('form.name') + ': ' + data.name,
      t('form.email') + ': ' + data.email,
      t('form.scope') + ': ' + data.scopeLabel,
      '',
      data.message,
      '',
      t('form.mailClosing')
    ].join('\r\n');
    return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  async function submitToEndpoint(data) {
    setSending(true);
    setStatus('', '');
    const subject = t('form.mailSubject') + ' - ' + data.scopeLabel + ' - ' + data.name;
    const payload = {
      subject: subject,
      from_name: data.name,
      name: data.name,
      email: data.email,
      replyto: data.email,
      scope: data.scopeLabel,
      message: data.message
    };
    if (FORM_ACCESS_KEY) payload.access_key = FORM_ACCESS_KEY;

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Request failed with status ' + response.status);
      setStatus('form.statusSent', 'success');
      form.reset();
      Object.keys(fields).forEach((name) => setFieldError(name, ''));
    } catch (err) {
      setStatus('form.statusError', 'error');
    } finally {
      setSending(false);
    }
  }

  if (form) {
    Object.keys(fields).forEach((name) => {
      const field = fields[name];
      if (!field) return;
      const isSelect = field.tagName === 'SELECT';
      field.addEventListener('blur', () => {
        const wrap = field.closest('.field');
        const hasError = wrap && wrap.classList.contains('has-error');
        if (field.value.trim() !== '' || hasError) validateField(name);
      });
      field.addEventListener(isSelect ? 'change' : 'input', () => {
        const wrap = field.closest('.field');
        if (wrap && wrap.classList.contains('has-error')) validateField(name);
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (state.sending) return;

      let firstInvalid = null;
      Object.keys(fields).forEach((name) => {
        const valid = validateField(name);
        if (!valid && !firstInvalid) firstInvalid = fields[name];
      });

      if (firstInvalid) {
        setStatus('', '');
        firstInvalid.focus();
        return;
      }

      const scopeSelect = fields.scope;
      const selectedOption = scopeSelect.options[scopeSelect.selectedIndex];
      const data = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        scopeLabel: selectedOption ? selectedOption.textContent.trim() : scopeSelect.value,
        message: fields.message.value.trim()
      };

      if (FORM_ENDPOINT) {
        await submitToEndpoint(data);
        return;
      }

      /* Zero-backend mode: open a pre-filled draft in the visitor's mail app */
      window.location.href = buildMailto(data);
      setStatus('form.statusMailto', 'info');
    });

    /* Dropping the optional endpoint into the page enables the async path */
    form.dataset.mode = FORM_ENDPOINT ? 'endpoint' : 'mailto';
  }

  /* ------------------------------------------------------------------------
     Initialise
     ------------------------------------------------------------------------ */
  applyTheme(state.theme, false);
  applyLanguage(state.lang, { persist: false });
  setupReveal();
  onScroll();
  loadProjects();
})();
