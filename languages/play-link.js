// One quiet return to the card game, only in web tools with room in their own toolbar.
(() => {
  const source = document.currentScript;
  const destination = new URL('../play.html',source.src);
  function attach() {
    if (document.querySelector('.swc-return')) return;
    const anchor = document.createElement('a');
    anchor.className = 'swc-return';
    anchor.dir = 'ltr';
    anchor.textContent = 'SWC';
    const style = document.createElement('style');
    style.textContent = `
      a.swc-return {display:inline-grid;place-items:center;box-sizing:border-box;inline-size:36px;block-size:36px;min-inline-size:36px;min-block-size:36px;flex:0 0 36px;
        border-radius:50%;border:1px solid currentColor;color:inherit;background:transparent;
        font:700 10px/1 system-ui,sans-serif;letter-spacing:.025em;text-decoration:none;align-self:center;vertical-align:middle}
      a.swc-return:hover, a.swc-return:focus-visible{outline:2px solid currentColor;outline-offset:2px}
      .swc-heading {display:flex;align-items:center;gap:10px;min-width:0}
      .swc-heading>.brand {margin:0}
      .swc-heading :is(.brand-mark,.brand-emblem){display:none}
      .mast .brand > .swc-return + img {display:none}
      #games-sidebar .swc-heading {margin-bottom:18px;padding-inline-start:14px}
      @media(max-width:600px){#hdr h1 em{display:none} #hdr h1{letter-spacing:.025em;font-size:.93rem}}
      #hdr .swc-return {margin-inline-end:8px}
      @media(max-width:600px){.swc-heading>.brand>svg{display:none}.swc-heading{gap:7px}}
      @media print {a.swc-return{display:none!important}}
      :fullscreen .swc-return {display:none!important}
    `;
    const heading = document.querySelector('#hdr h1');
    const brand = document.querySelector('header .brand,#games-sidebar .brand');
    const library = document.querySelector('header #home');
    if (heading) {
      document.querySelector('#hdr a[href="index.html"]')?.remove();
      heading.prepend(anchor);
    } else if (brand?.closest('.mast')) {
      brand.prepend(anchor);
    } else if (brand || library) {
      const target = brand || library;
      const group = document.createElement('div');
      group.className='swc-heading';
      target.before(group);
      group.append(anchor,target);
    } else return;
    document.head.append(style);

    function sync() {
      const match = document.querySelector('footer a[href*="play.html"]');
      const url = new URL(destination);
      const choice = window.SiteLanguage?.choose();
      if (source.dataset.edition) url.searchParams.set('edition',source.dataset.edition);
      else if (match?.search) url.search = match.search;
      else if (choice) url.searchParams.set('lang',SiteLanguage.urlLanguage(choice));
      else {
        const lang = new URLSearchParams(location.search).get('lang');
        if (lang) url.searchParams.set('lang',lang);
      }
      anchor.href = url.href;
      const back = (typeof PRAYER_LABELS !== 'undefined' && PRAYER_LABELS[choice?.lang]?.back)
        || (choice && window.ResourceLabels?.(choice.lang).play);
      anchor.title = back || 'Play the card game';
      anchor.setAttribute('aria-label','SWC · ' + anchor.title);
    }
    sync();
    const footer = document.querySelector('footer');
    if (footer) new MutationObserver(sync).observe(footer,{subtree:true,attributes:true,attributeFilter:['href']});
    document.addEventListener('change',sync);
    window.addEventListener('hashchange',sync);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',attach);
  else attach();
})();
