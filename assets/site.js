(() => {
  'use strict';
  const ui = globalThis.MartinsUI, pages = globalThis.MartinsPages, labs = globalThis.MartinsLabs;
  const { t, link, urls, icon, profileLinks } = ui;
  const routes = new Set([...Object.keys(pages), 'system-id', 'machine-learning']);
  const view = document.getElementById('view'), main = document.getElementById('main');
  const nav = document.getElementById('primary-nav'), toggle = document.getElementById('menu-toggle');
  let redraw = () => {}, observer, timelineObserver, frame;

  function route() {
    const hash = location.hash.slice(1);
    return routes.has(hash) ? hash : 'home';
  }

  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }

  function chrome(current) {
    document.documentElement.lang = ui.lang() === 'pt' ? 'pt-BR' : 'en';
    nav.setAttribute('aria-label', t('Main navigation','Navegação principal'));
    document.getElementById('skip-link').textContent = t('Skip to content','Pular para o conteúdo');
    document.querySelector('.language').setAttribute('aria-label',t('Language','Idioma'));
    const inLab = current === 'system-id' || current === 'machine-learning';
    const items = ui.navItems();
    nav.innerHTML = items.map(([id, title]) => '<a href="#' + id + '"' +
      (current === id ? ' aria-current="page"' : inLab && id === 'playgrounds' ? ' aria-current="location"' : '') + '>' + title + '</a>').join('');
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.lang === ui.lang())));
    const title = current === 'system-id' ? t('System identification',
      'Identificação de sistemas') : current === 'machine-learning' ? 'Machine learning' : (items.find(([id]) => id === current) || items[0])[1];
    document.title = current === 'home' ? 'Samir Martins · ' + t('System identification and machine learning',
      'Identificação de sistemas e machine learning') : title + ' · Samir Martins';
    document.getElementById('footer').innerHTML = '<div class="wrap footer-inner"><div class="footer-id"><strong>Samir Angelo Milani Martins</strong><p>' +
      t('Department of Electrical Engineering · UFSJ','Departamento de Engenharia Elétrica · UFSJ') + '</p>' +
      link(urls.mail, icon('mail', 18) + 'martins@ufsj.edu.br', 'footer-mail') + '</div>' +
      '<nav class="profile-nav" aria-labelledby="profile-title"><h2 id="profile-title">' +
      t('Academic and professional profiles', 'Perfis acadêmicos e profissionais') + '</h2>' +
      profileLinks([[urls.github, 'GitHub', 'github'], [urls.linkedin, 'LinkedIn', 'linkedin'], [urls.ufsj, t('UFSJ profile','Perfil na UFSJ'), 'cap'],
        [urls.scholar, 'Google Scholar', 'cap'], [urls.lattes, 'Lattes', 'file'], [urls.orcid, 'ORCID', 'orcid']]) +
      '</nav></div>';
  }

  function scheduleDraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => redraw());
  }

  function render() {
    const current = route();
    if (observer) observer.disconnect();
    if (timelineObserver) timelineObserver.disconnect();
    cancelAnimationFrame(frame);
    redraw = () => {};
    chrome(current);
    const inLab = current === 'system-id' || current === 'machine-learning';
    view.innerHTML = inLab ? labs.layout(current === 'system-id') : pages[current]();
    if (inLab) redraw = labs.mount(current === 'system-id', render);
    else {
      const charts = [...view.querySelectorAll('[data-plot]')];
      const plots = globalThis.MartinsPlots;
      const drawers = { field: plots.field, 'mini-signal': plots.miniSignal, 'mini-class': plots.miniClass };
      redraw = () => charts.forEach(c => drawers[c.dataset.plot](c));
      redraw();
    }
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(scheduleDraw);
      view.querySelectorAll('canvas').forEach(c => observer.observe(c));
    }
    if (current === 'about' && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timeline = view.querySelector('.tl-alt');
      timeline.classList.add('animated');
      timelineObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('entered');
          timelineObserver.unobserve(entry.target);
        }
      }), { threshold: 0.06 });
      timeline.querySelectorAll('li').forEach(li => timelineObserver.observe(li));
    }
  }

  toggle.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { menu(false); toggle.focus(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.site-header')) menu(false);
    // Inside an iframe, sites that refuse framing would leave a blank frame, so external links open in a new tab.
    const external = window.self !== window.top && e.target.closest('a[href]');
    if (external && !external.target) {
      if (external.protocol === 'mailto:') external.target = '_top';
      else if (/^https?:$/.test(external.protocol) && external.origin !== location.origin) { external.target = '_blank'; external.rel = 'noopener'; }
    }
    const language = e.target.closest('[data-lang]');
    if (language) { ui.setLang(language.dataset.lang); menu(false); render(); return; }
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor && anchor.hash === location.hash && anchor.hash !== '#main') {
      menu(false); window.scrollTo(0,0); main.focus({ preventScroll: true });
    }
  });
  document.getElementById('skip-link').addEventListener('click', e => { e.preventDefault(); main.focus(); });
  window.addEventListener('hashchange', () => {
    menu(false); render(); window.scrollTo(0,0); main.focus({ preventScroll: true });
  });
  window.addEventListener('resize', scheduleDraw);
  render();
  if (document.fonts) document.fonts.ready.then(scheduleDraw);
})();
