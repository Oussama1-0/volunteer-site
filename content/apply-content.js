(function () {
  const SITE_URL = '/content/site.json';
  const OPP_URL = '/content/opportunities.json';

  async function loadJSON(url) {
    try {
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) { return null; }
  }

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function textNodes(root) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let n;
    while ((n = walker.nextNode())) out.push(n);
    return out;
  }

  function setText(oldVal, newVal) {
    if (!newVal || oldVal === newVal) return;
    const o = norm(oldVal);
    const nv = String(newVal);
    if (!o) return;
    for (const node of textNodes(document.body)) {
      const t = norm(node.nodeValue);
      if (!t) continue;
      if (t === o) { node.nodeValue = nv; continue; }
      if (t.includes(o)) { node.nodeValue = node.nodeValue.replace(oldVal, nv); }
    }
  }

  function setHref(oldHref, newHref) {
    if (!newHref || oldHref === newHref) return;
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href') || '';
      if (h === oldHref) a.setAttribute('href', newHref);
    });
  }

  function setImg(oldSrc, newSrc, newAlt) {
    if (!newSrc) return;
    document.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src') || '';
      if (src === oldSrc) {
        if (newSrc && src !== newSrc) img.setAttribute('src', newSrc);
        if (typeof newAlt === 'string' && newAlt !== '') img.setAttribute('alt', newAlt);
      }
    });
  }

  function applySite(site) {
    if (!site) return;
    const b = site.brand || {};
    const c = site.contact || {};
    const h = site.hero || {};
    const why = site.whySection || {};
    const how = site.howSection || {};
    const cta = site.ctaSection || {};
    const catSec = site.categoriesSection || {};

    // Brand / top bar
    setText('مبادرة شبابية تشجعك على اكتشاف فرص دولية وبناء مستقبل أوسع', b.tagline);
    setText('خطوة KHOTWA', (b.name || 'خطوة') + ' ' + (b.nameLatin || 'KHOTWA'));
    setText('خطوة', b.name);
    // Keep KHOTWA span if same
    setText('KHOTWA', b.nameLatin);
    setText('© 2026 خطوة | KHOTWA. جميع الحقوق محفوظة.', b.copyright);
    setText('خطوة صغيرة اليوم… قد تصنع فرقاً غداً.', b.footerNote);
    setText('مبادرة شبابية تساعدك على اكتشاف فرص دولية والاقتراب منها بخطوة بسيطة. نؤمن أن تجربة جديدة قد تفتح لك باباً للتعلم والثقة ومستقبل أوسع.', b.footerDescription);
    setText('المغرب — نشارك الأمل مع الشباب أينما كانوا', c.location);

    // Contact / WhatsApp
    const waDisplayDefault = '0630878623';
    const waLabelDefault = 'واتساب: 0630878623';
    const waNewDisplay = c.whatsappDisplay || waDisplayDefault;
    const waNewLabel = 'واتساب: ' + waNewDisplay;
    setText(waLabelDefault, waNewLabel);
    // floating link text
    setText(waDisplayDefault, waNewDisplay);
    setHref('https://wa.me/212630878623', c.whatsappLink || ('https://wa.me/' + (c.whatsappNumber||'')));
    // also replace any wa.me link containing the number
    document.querySelectorAll('a[href*="wa.me/212630878623"]').forEach(a => {
      a.setAttribute('href', c.whatsappLink || ('https://wa.me/' + (c.whatsappNumber||'')));
    });

    // Hero
    setText('مبادرة شبابية تفتح لك آفاقاً جديدة', h.eyebrow);
    setText('خطوة صغيرة اليوم…', h.title);
    setText('قد تغيّر مستقبلك', h.titleHighlight);
    setText('خطوة صغيرة اليوم… قد تغيّر مستقبلك', (h.title ? h.title + ' ' : '') + (h.titleHighlight || ''));
    setText('خطوة مساحة تساعدك على اكتشاف فرص التطوع والتبادل حول العالم، والتواصل بسهولة عبر واتساب. نؤمن أن تجربة واحدة قد تصنع فرقاً في مهاراتك، ثقتك، ونظرتك للمستقبل.', h.description);
    setText('ابدأ خطوتك', h.primaryCtaText);
    setText('استكشف الفرص', h.secondaryCtaText);
    setHref('/register', h.primaryCtaLink);
    // only hero secondary CTA (exact text match handled above) - keep link mapping specific
    document.querySelectorAll('a').forEach(a => {
      if (norm(a.textContent) === norm(h.secondaryCtaText || 'استكشف الفرص') && a.getAttribute('href') === '/opportunities') {
        a.setAttribute('href', h.secondaryCtaLink || '/opportunities');
      }
    });
    setImg('/images/hero-volunteers.jpg', h.image, h.imageAlt);
    setText('المستقبل يُبنى بتجارب شجاعة', h.imageTitle);
    setText('اكتشف، تواصل، وامنح نفسك فرصة لتجربة جديدة.', h.imageSubtitle);
    setText('تحتاج توجيهاً بسيطاً؟', h.floatingTitle);
    setText('راسلنا عبر واتساب وسنحاول مساعدتك بخطوة واضحة.', h.floatingText);
    if (h.floatingLink) setHref(c.whatsappLink || 'https://wa.me/212630878623', h.floatingLink);

    // Stats
    const stats = (h.stats || []).map(s => typeof s === 'string' ? s : (s.stat || s.value || Object.values(s||{})[0] || ''));
    const defaultStats = ['18+ فرصة للاكتشاف','تواصل بسيط عبر واتساب','معلوماتك تبقى بيدك'];
    stats.forEach((s, i) => { if (defaultStats[i] && s) setText(defaultStats[i], s); });

    // Quick links
    const ql = site.quickLinks || [];
    const defaultQuick = [
      {label:'كل الفرص', link:'/opportunities'},
      {label:'التطوع في أوروبا', link:'/volunteering/europe'},
      {label:'تطوع قصير المدى', link:'/short-term'}
    ];
    ql.forEach((q, i) => {
      const d = defaultQuick[i]; if (!d) return;
      setText(d.label, q.label);
      setHref(d.link, q.link);
    });

    // Categories section
    setText('اختر مسارك', catSec.eyebrow);
    setText('ابدأ من ما يلهمك', catSec.title);
    setText('ما يلهمك', catSec.titleHighlight);
    setText('كل فئة قد تكون بداية لقصة جديدة ومهارات مختلفة.', catSec.subtitle);
    setText('عرض كل الفئات', catSec.viewAllText);
    setHref('/opportunities', catSec.viewAllLink || '/opportunities');

    // Categories
    const cats = site.categories || [];
    const defaultCats = [
      {title:'البيئة والاستدامة', description:'فرص تطوعية مرتبطة بالبيئة والطبيعة والحياة المستدامة.', image:'/images/opp-usa.jpg', link:'/opportunities?category=environment'},
      {title:'العمل المجتمعي والإدماج', description:'أنشطة مجتمعية تدعم الإدماج والتواصل والعمل الجماعي.', image:'/images/story-map.jpg', link:'/opportunities?category=community-inclusion'},
      {title:'الشباب والثقافة', description:'فرص ثقافية وشبابية تبني جسور التواصل وتبادل الخبرات.', image:'/images/story-team.jpg', link:'/opportunities?category=youth-culture'},
      {title:'التعليم والأنشطة', description:'أنشطة تعليمية وتوعوية ودعم للأطفال والشباب.', image:'/images/about-team.jpg', link:'/opportunities?category=education-activities'},
      {title:'الرياضة والتضامن', description:'فرص تجمع بين الرياضة والعمل الجماعي وروح التضامن.', image:'/images/cat-america.jpg', link:'/opportunities?category=sport-solidarity'}
    ];
    cats.forEach((cat, i) => {
      const d = defaultCats[i]; if (!d) return;
      setText(d.title, cat.title);
      setText(d.description, cat.description);
      setImg(d.image, cat.image, cat.title || '');
      setHref(d.link, cat.link);
      // card CTA text (shared)
      if (cat.ctaText) setText('استكشف الفرص', cat.ctaText);
    });

    // Why section
    setText('لماذا خطوة؟', why.eyebrow);
    setText('مساحة بسيطة تشجعك على البدء', why.title ? (why.title + ' ' + (why.titleHighlight||'')) : undefined);
    setText('مساحة بسيطة', why.title);
    setText('تشجعك على البدء', why.titleHighlight);
    setText('كثير من الفرص الجميلة تضيع لأن البداية تبدو معقدة. خطوة تحاول أن تجعل البداية أوضح: معلومات بسيطة، تواصل مباشر، وروابط رسمية تساعدك على اتخاذ خطوتك التالية بثقة.', why.description);
    setText('نحن لا نضمن القبول أو التأشيرة، ولا نطلب رسوماً مقابل ضمان القبول. كل فرصة تتبع شروط الجهة المنظمة، لكن المحاولة بحد ذاتها خطوة إيجابية.', why.note);
    const whyItems = why.items || [];
    const defWhy = [
      {title:'مرافقة بسيطة', description:'نساعدك على ترتيب معلوماتك الشخصية وإرسال رسالة واتساب واضحة للبدء في الخطوة التالية.'},
      {title:'آفاق دولية', description:'تطوع، معسكرات عمل، تبادل شبابي، ومشاريع تضامنية تفتح لك تجربة جديدة وتوسّع نظرتك.'},
      {title:'وضوح ومصدر رسمي', description:'نعرض روابط الجهات الرسمية كما هي، مع تذكير مهم: القبول يعتمد على الجهة نفسها ولا يمكن ضمانه.'},
      {title:'خصوصية واحترام', description:'معلوماتك تُستخدم فقط للتواصل عبر واتساب، ولا يتم حفظ طلبات التسجيل في الموقع.'}
    ];
    whyItems.forEach((it, i) => { const d = defWhy[i]; if(!d) return; setText(d.title, it.title); setText(d.description, it.description); });

    // How section
    setText('كيف تبدأ؟', how.eyebrow);
    setText('ثلاث خطوات نحو تجربة جديدة', how.title);
    const steps = how.steps || [];
    const defSteps = [
      {number:'01', title:'اكتشف الفرصة', description:'تصفح حسب الدولة أو الفئة أو نوع التمويل لتجد ما يناسب طموحك.'},
      {number:'02', title:'جهّز معلوماتك', description:'اكتب معلوماتك الشخصية الأساسية بشكل بسيط وواضح.'},
      {number:'03', title:'ابدأ التواصل', description:'أرسل رسالة واتساب جاهزة، وواصل رحلتك نحو التجربة التي تناسبك.'}
    ];
    steps.forEach((s, i) => { const d = defSteps[i]; if(!d) return; setText(d.number, s.number); setText(d.title, s.title); setText(d.description, s.description); });
    if (how.ctaLink) setHref('/register', how.ctaLink);

    // CTA section
    setText('ابدأ بخطوة بسيطة', cta.eyebrow);
    setText('مستقبلك يستحق أن تجرّب', cta.title);
    setText('اترك معلوماتك الأساسية وسنفتح لك رسالة واتساب جاهزة للتواصل. خطوة صغيرة اليوم قد تفتح لك باباً لتجربة، مهارة، أو لقاء يغيّر الكثير.', cta.description);
    setText('ابدأ الآن', cta.buttonText);
    if (cta.buttonLink) {
      document.querySelectorAll('a').forEach(a => {
        if (norm(a.textContent) === norm(cta.buttonText || 'ابدأ الآن')) a.setAttribute('href', cta.buttonLink);
      });
    }

    // Targeted fixes for split React text nodes
    const h1 = document.querySelector('h1');
    if (h1 && h) {
      const span = h1.querySelector('span');
      if (span && h.titleHighlight) span.textContent = h.titleHighlight;
      for (const n of h1.childNodes) {
        if (n.nodeType === 3 && norm(n.nodeValue).includes('خطوة صغيرة')) {
          n.nodeValue = (h.title || 'خطوة صغيرة اليوم…') + ' ';
          break;
        }
      }
    }
    // hero description (p after h1)
    if (h.description) {
      const desc = Array.from(document.querySelectorAll('p')).find(p => norm(p.textContent).startsWith('خطوة مساحة تساعدك') || (h.description && norm(p.textContent) === norm('خطوة مساحة تساعدك على اكتشاف فرص التطوع والتبادل حول العالم، والتواصل بسهولة عبر واتساب. نؤمن أن تجربة واحدة قد تصنع فرقاً في مهاراتك، ثقتك، ونظرتك للمستقبل.')));
      if (desc) desc.textContent = h.description;
    }
    // image title/subtitle overlays
    if (h.imageTitle) {
      const t = Array.from(document.querySelectorAll('p')).find(p => norm(p.textContent) === 'المستقبل يُبنى بتجارب شجاعة');
      if (t) t.textContent = h.imageTitle;
    }
    if (h.imageSubtitle) {
      const t = Array.from(document.querySelectorAll('p')).find(p => norm(p.textContent) === 'اكتشف، تواصل، وامنح نفسك فرصة لتجربة جديدة.');
      if (t) t.textContent = h.imageSubtitle;
    }
  }

  function applyOpps(data) {
    if (!data) return;
    const sec = data.section || {};
    const latest = data.latestSection || {};
    setText('مختارة لك', sec.eyebrow);
    setText('فرص مميزة', sec.title);
    // titleHighlight handled as part of title in DOM sometimes
    setText('عرض كل الفرص المميزة', sec.viewAllText);
    setHref('/opportunities?featured=1', sec.viewAllLink);
    setText('أضيفت حديثاً', latest.eyebrow);
    setText('أحدث الفرص', latest.title);
    setText('عرض التفاصيل', data.cardCtaText);
    setText('تحميل المزيد', data.loadMoreText);

    const items = data.items || [];
    const defaults = [
      {title:'SCI Germany', category:'العمل المجتمعي والإدماج', country:'ألمانيا', description:'تنظيم مخيمات التطوع والتواصل. فرصة تطوعية في ألمانيا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-funded.jpg', link:'/opportunity/sci-germany-germany'},
      {title:'Meeting Europe', category:'الشباب والثقافة', country:'ألمانيا', description:'الأنشطة الثقافية والشبابية. فرصة تطوعية في ألمانيا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-exchange.jpg', link:'/opportunity/meeting-europe-germany'},
      {title:'Sustainable Lifestyle', category:'البيئة والاستدامة', country:'التشيك', description:'البيئة والحياة المستدامة. فرصة تطوعية في التشيك، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-europe.jpg', link:'/opportunity/sustainable-lifestyle-czechia'},
      {title:'Ecoconstruction Teams', category:'البيئة والاستدامة', country:'السويد', description:'البناء البيئي والعمل اليدوي. فرصة تطوعية في السويد، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-esc.jpg', link:'/opportunity/ecoconstruction-teams-sweden'},
      {title:'Seeds of Hope', category:'العمل المجتمعي والإدماج', country:'فرنسا', description:'الإدماج الاجتماعي والأنشطة المجتمعية. فرصة تطوعية في فرنسا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-funded.jpg', link:'/opportunity/seeds-of-hope-france'},
      {title:'Spring Teams', category:'البيئة والاستدامة', country:'السويد', description:'الزراعة والبيئة والعمل الجماعي. فرصة تطوعية في السويد، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/cat-esc.jpg', link:'/opportunity/spring-teams-sweden'},
      {title:'Educational, Digital and Cultural Activities', category:'التعليم والأنشطة', country:'المغرب', description:'التعليم والأنشطة الرقمية والثقافية. فرصة تطوعية في المغرب، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-prague.jpg', link:'/opportunity/educational-digital-and-cultural-activities-morocco'},
      {title:'Education and Awareness', category:'التعليم والأنشطة', country:'المغرب', description:'التعليم والتوعية والتنشيط. فرصة تطوعية في المغرب، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-poland.jpg', link:'/opportunity/education-and-awareness-morocco'},
      {title:'Volunteering in Oumifiss', category:'العمل المجتمعي والإدماج', country:'المغرب', description:'أنشطة مجتمعية. فرصة تطوعية في المغرب، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-netherlands.jpg', link:'/opportunity/volunteering-in-oumifiss-morocco'},
      {title:'ESC Breña Alta', category:'العمل المجتمعي والإدماج', country:'إسبانيا', description:'الأنشطة البلدية والثقافية. فرصة تطوعية في إسبانيا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-lisbon.jpg', link:'/opportunity/esc-brea-alta-spain'},
      {title:'Green and Inclusive', category:'البيئة والاستدامة', country:'رومانيا', description:'البيئة والإدماج الاجتماعي. فرصة تطوعية في رومانيا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-italy.jpg', link:'/opportunity/green-and-inclusive-romania'},
      {title:'Live for Sport', category:'الرياضة والتضامن', country:'رومانيا', description:'الرياضة والتضامن. فرصة تطوعية في رومانيا، راجع تفاصيل المشاركة والشروط عبر الرابط الرسمي.', image:'/images/opp-ireland.jpg', link:'/opportunity/live-for-sport-romania'}
    ];

    items.forEach((item, i) => {
      const d = defaults[i];
      if (!d) return;
      setText(d.title, item.title);
      setText(d.description, item.description);
      setText(d.category, item.category);
      setText(d.country, item.country);
      // images: some images reused (cat-funded/cat-esc) so only replace when unique match by context is hard; do best-effort
      if (d.image && item.image && d.image !== item.image) {
        // replace image near title link: find anchor with default link then find closest img in card
        const anchors = [...document.querySelectorAll('a[href="' + d.link + '"]')];
        anchors.forEach(a => {
          const card = a.closest('article') || a.closest('div[class*="group"]') || a.parentElement?.parentElement?.parentElement;
          if (card) {
            const img = card.querySelector('img');
            if (img) img.setAttribute('src', item.image);
          }
        });
      }
      setHref(d.link, item.link);
    });
  }

  function replaceCategoriesWithReviews() {
    const heading = Array.from(document.querySelectorAll('h2.section-title')).find((el) =>
      el.textContent.replace(/\s+/g, ' ').trim() === '\u0627\u0628\u062f\u0623 \u0645\u0646 \u0645\u0627 \u064a\u0644\u0647\u0645\u0643'
    );
    const oldSection = heading?.closest('section');
    if (!oldSection) return;

    const section = document.createElement('section');
    section.className = 'container-khotwa section-block';
    section.setAttribute('aria-labelledby', 'participant-reviews-title');

    const wrapper = document.createElement('div');
    wrapper.className = 'rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8';

    const eyebrow = document.createElement('span');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = '\u062a\u062c\u0627\u0631\u0628 \u0645\u0646 \u062e\u0637\u0648\u0629';

    const title = document.createElement('h2');
    title.id = 'participant-reviews-title';
    title.className = 'section-title mt-2';
    title.textContent = '\u0622\u0631\u0627\u0621 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u064a\u0646';

    const message = document.createElement('p');
    message.className = 'mt-3 max-w-2xl text-sm leading-7 text-slate-600';
    message.textContent = '\u0646\u0646\u0634\u0631 \u0647\u0646\u0627 \u062a\u062c\u0627\u0631\u0628 \u062d\u0642\u064a\u0642\u064a\u0629 \u0628\u0639\u062f \u0627\u0644\u062a\u062d\u0642\u0642 \u0645\u0646\u0647\u0627 \u0648\u0627\u0644\u062d\u0635\u0648\u0644 \u0639\u0644\u0649 \u0645\u0648\u0627\u0641\u0642\u0629 \u0623\u0635\u062d\u0627\u0628\u0647\u0627. \u0644\u0627 \u062a\u0648\u062c\u062f \u0645\u0631\u0627\u062c\u0639\u0627\u062a \u0645\u0646\u0634\u0648\u0631\u0629 \u062d\u0627\u0644\u064a\u064b\u0627.';

    const link = document.createElement('a');
    link.className = 'btn-primary mt-5 inline-flex';
    link.href = 'https://wa.me/212630878623?text=' + encodeURIComponent('\u0623\u0631\u063a\u0628 \u0641\u064a \u0645\u0634\u0627\u0631\u0643\u0629 \u062a\u062c\u0631\u0628\u062a\u064a \u0645\u0639 \u062e\u0637\u0648\u0629');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = '\u0634\u0627\u0631\u0643\u0646\u0627 \u062a\u062c\u0631\u0628\u062a\u0643';

    wrapper.append(eyebrow, title, message, link);
    section.appendChild(wrapper);
    oldSection.replaceWith(section);
  }

  let applying = false;
  async function run() {
    if (applying) return;
    applying = true;
    try {
      const [site, opps] = await Promise.all([loadJSON(SITE_URL), loadJSON(OPP_URL)]);
      applySite(site);
      applyOpps(opps);
      replaceCategoriesWithReviews();
    } finally {
      applying = false;
    }
  }

  function schedule() {
    // run multiple times to catch React hydration/render
    run();
    setTimeout(run, 300);
    setTimeout(run, 1000);
    setTimeout(run, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();

  // Observe DOM changes (React SPA)
  const obs = new MutationObserver(() => {
    clearTimeout(window.__kh_content_timer);
    window.__kh_content_timer = setTimeout(run, 120);
  });
  obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
