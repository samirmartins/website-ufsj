(() => {
  'use strict';
  let lang = 'en';
  try { if (localStorage.getItem('samir-site-language') === 'pt') lang = 'pt'; } catch (_) {}
  const t = (en, pt) => lang === 'pt' ? pt : en;
  function setLang(value) {
    lang = value === 'pt' ? 'pt' : 'en';
    try { localStorage.setItem('samir-site-language', lang); } catch (_) {}
  }
  const fmt = (n, digits = 2) => Number.isFinite(n) ? (Math.abs(n) < 0.5 * 10 ** -digits ? 0 : n)
    .toLocaleString(t('en-US', 'pt-BR'), { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';

  const paths = {
    wave: '<path d="M2 13h4l2-6 4 12 3-15 3 10 2-3h2"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    github: '<path d="M9 19c-4.6 1.4-4.6-2.1-6.4-2.6m12.9 5v-3.6c0-1-.3-1.8-.9-2.3 3.1-.4 6.4-1.5 6.4-7a5.6 5.6 0 0 0-1.5-3.8 5.2 5.2 0 0 0-.2-3.6s-1.2-.4-4 1.4a13.2 13.2 0 0 0-7.4 0C5.2.7 4 1.1 4 1.1a5.2 5.2 0 0 0-.2 3.6 5.6 5.6 0 0 0-1.5 3.8c0 5.5 3.3 6.6 6.4 7-.5.5-.8 1.2-.8 2.3v3.6"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7m4-7v7m0-4a3 3 0 0 1 6 0v4"/><circle cx="7.5" cy="7.3" r=".8" fill="currentColor" stroke="none"/>',
    book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14"/>',
    code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 20"/>',
    network: '<circle cx="5" cy="6" r="2.3"/><circle cx="5" cy="18" r="2.3"/><circle cx="18" cy="12" r="2.7"/><path d="m7.1 7 8.3 4m-8.3 6 8.3-4"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5m4-2v7"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2.2"/>',
    shuffle: '<path d="M3 6h3c4 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c1.8 0 3.4-2.5 4.8-5M14 8c1.1-1.4 2.2-2 4-2h3m-4-4 4 4-4 4"/>',
    file: '<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/>',
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M8.6 10.5v6m3.4 0v-6h1.6a3 3 0 0 1 0 6z"/><circle cx="8.6" cy="7.7" r=".8" fill="currentColor" stroke="none"/>',
    sliders: '<path d="M3 6h7m4 0h7M3 17h13m4 0h1"/><circle cx="12" cy="6" r="2.4"/><circle cx="18" cy="17" r="2.4"/>'
  };
  function icon(name, size = 18) {
    return '<svg class="icon" width="' + size + '" height="' + size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      paths[name] + '</svg>';
  }
  const urls = {
    ufsj: 'https://sig.ufsj.edu.br/sigaa/public/docente/portal.jsf?siape=1894874',
    github: 'https://github.com/samirmartins', linkedin: 'https://www.linkedin.com/in/samir-martins',
    lattes: 'https://lattes.cnpq.br/8082773515029049', scholar: 'https://scholar.google.com.br/citations?user=AVxT6lUAAAAJ',
    orcid: 'https://orcid.org/0000-0003-1702-8504',
    mail: 'mailto:martins@ufsj.edu.br', pydaq: 'https://github.com/samirmartins/pydaq', pydaqDocs: 'https://pydaq.org/',
    sysident: 'https://github.com/wilsonrljr/sysidentpy', sysidentDocs: 'https://sysidentpy.org/',
    ml: 'https://github.com/samirmartins/machine_learning_eng', hardware: 'https://samirmartins.github.io/guia_arduino_nidaq/',
    gcom: 'https://www.ufsj.edu.br/gcom/',
    report: 'https://ufsj.edu.br/portal2-repositorio/File/martins/modelo_relatorio.pdf',
    reportZip: 'https://ufsj.edu.br/portal2-repositorio/File/martins/modelo_relatorio.zip',
    writing: 'https://ufsj.edu.br/portal2-repositorio/File/martins/erros_comuns.pdf',
    labRules: 'https://ufsj.edu.br/portal2-repositorio/File/depel/NORMA%20LAB_UFSJ.pdf',
    patent: 'https://monitorpatentes.com/patentes/BR1020170082385',
    pydaqPaper: 'https://doi.org/10.21105/joss.05662',
    sysidentPaper: 'https://doi.org/10.21105/joss.02384', syncPaper: 'https://doi.org/10.1142/S0218127426501531',
    metaPaper: 'https://arxiv.org/abs/2109.09917', hystPaper: 'https://doi.org/10.1109/ACCESS.2019.2926057',
    lyapunovPaper: 'https://doi.org/10.1016/j.chaos.2018.04.032', unreliablePaper: 'https://doi.org/10.1016/j.amc.2018.02.020',
    lowerBoundPaper: 'https://doi.org/10.1080/21642583.2016.1163296', sufficientPaper: 'https://doi.org/10.1016/j.ymssp.2015.12.031',
    merrPaper: 'https://doi.org/10.1007/s40313-013-0071-9'
  };
  const link = (href, label, cls = '') => '<a href="' + href + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + label + '</a>';
  function profileLinks(items) {
    return '<div class="profile-links">' + items.map(([url, name, symbol]) => link(url, icon(symbol, 21) + name)).join('') + '</div>';
  }
  function socials() {
    return '<div class="socials">' + link(urls.github, icon('github', 17) + 'GitHub') + link(urls.linkedin, icon('linkedin', 17) + 'LinkedIn') +
      link(urls.mail, icon('mail', 17) + 'martins@ufsj.edu.br') + '</div>';
  }
  function navItems() {
    return [['home', t('Home','Início')], ['research', t('Applied Research','Pesquisa Aplicada')], ['teaching', t('Teaching','Ensino')],
      ['software','Software'], ['playgrounds','Playgrounds'], ['about',t('About','Trajetória')], ['contact',t('Contact','Contato')]];
  }
  function pageHead(section, heading, intro) {
    return '<div class="page-head"><div class="wrap"><div class="crumb">' + link('#home',t('Home','Início')) + '<span>/</span>' + section +
      '</div><h1>' + heading + '</h1><p>' + intro + '</p></div></div>';
  }
  const sectionTitle = (title, side = '') => '<div class="section-heading"><h2>' + title + '</h2>' + (side ? '<div>' + side + '</div>' : '') + '</div>';
  globalThis.MartinsUI = { t, fmt, setLang, lang: () => lang, icon, urls, link, socials, profileLinks, navItems, pageHead, sectionTitle };
})();
