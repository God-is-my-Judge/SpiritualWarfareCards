// Shared by the site, its offline tools and the prayer desk service worker.
// Only a language/edition identifier is remembered. Never save a reader's input here.
window.SiteLanguage = (() => {
  'use strict';
  const editions = {
    en:'English|easy modern kjv', 'zh-Hant':'繁體中文|zh', es:'Español|es', pt:'Português|PT-NBV PT-BPM',
    fr:'Français|fr', de:'Deutsch|DE-LUT1912 DE-ELB1905', ru:'Русский|ru', ar:'العربية|ar', fa:'فارسی|FA-OPV',
    sw:'Kiswahili|SW-NENO', tl:'Tagalog|TL-ULB', ilo:'Ilokano|ILO-ULB', ceb:'Cebuano|CEB-APSD', hil:'Hiligaynon|HIL-APSGD',
    hi:'हिन्दी|HI-IRV', 'ur-Deva':'उर्दू (देवनागरी)|UR-IRV', mr:'मराठी|MR-IRV', pa:'ਪੰਜਾਬੀ|PA-IRV',
    gu:'ગુજરાતી|GU-IRV', bn:'বাংলা|BN-IRV', as:'অসমীয়া|AS-IRV', or:'ଓଡ଼ିଆ|OR-IRV',
    ta:'தமிழ்|TA-IRV', ml:'മലയാളം|ML-IRV ML-SVP1910', te:'తెలుగు|TE-IRV', kn:'ಕನ್ನಡ|KN-IRV',
    vi:'Tiếng Việt|VI-OV', ha:'Hausa|HA-OSRK', mg:'Malagasy|MG-1865', km:'ខ្មែរ|KM-ULB',
    id:'Bahasa Indonesia|ID-TSI-TL', 'zh-Hans':'简体中文|ZH-CUV', 'ur-Arab':'اردو|UR-OUCV',
    ja:'日本語|JA-FB', ko:'한국어|KO-OTB', am:'አማርኛ|AM-ULB', yo:'Yorùbá|YO-OYCB'
  };
  // The games and library have separate translated question and story sets.
  // Keep their pickers limited to the languages for which those sets exist.
  if (/\/(?:games\.html|Two-Lanterns[^/]*\.html|Twelve-Lights\.html|Delve-Library\/|Two-Lanterns-Source\/)/i.test(location.pathname)) {
    delete editions.mg;
    delete editions.km;
    // Local previews also list a couples translation that is still waiting.
    // Remove its tag from pendingCouples to list it publicly.
    const couples = /(?:Two-Lanterns|games\.html$)/i.test(location.pathname);
    const preview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    const pendingCouples = [];
    const missingOtherGames = ['id','zh-Hans','ur-Arab','ja','ko','am','yo'];
    if (!couples || !preview) {
      for (const tag of couples ? pendingCouples : missingOtherGames) delete editions[tag];
    }
  }
  const codes = new Map();
  const languages = new Map();
  for (const [lang,entry] of Object.entries(editions)) {
    const [name,keys] = entry.split('|');
    for (const key of keys.split(' ')) {
      const choice = {key,lang,name,dir:['ar','fa','ur-Arab'].includes(lang)?'rtl':'ltr'};
      codes.set(key.toLowerCase(),choice);
      if (!languages.has(lang)) {
        languages.set(lang,choice);
        codes.set(lang.toLowerCase(),choice);
        const base = lang.split('-')[0];
        if (!codes.has(base) || lang === 'ur-Arab') codes.set(base,choice);
      }
    }
  }
  for (const [alias,key] of Object.entries({csb:'modern',lsb:'modern',cuv:'zh',rvr09:'es',svd:'ar',ls:'fr',rst:'ru',opv:'fa',fil:'tl'}))
    codes.set(alias,codes.get(key));
  function resolve(value) {
    if (!value || typeof value !== 'string') return;
    try { value = decodeURIComponent(value).trim().toLowerCase().replaceAll('_','-'); } catch { return; }
    // Preserve the original zh deck, zh-TW and ur-Deva links. Honor explicit script subtags.
    const script = value.match(/^(zh-(?:hans|hant)|ur-(?:arab|deva))(?:-|$)/);
    if (script && codes.has(script[1])) return codes.get(script[1]);
    // Never silently switch Arabic-script Urdu to Devanagari on another game.
    if (!codes.has('ur-arab') && /^ur(?:$|-(?!deva(?:-|$)|irv(?:-|$)))/.test(value)) return;
    if (/^zh-(cn|sg)(-|$)/.test(value) && codes.has('zh-hans')) return codes.get('zh-hans');
    return codes.get(value) || (/^[a-z]{2,3}-(?:[a-z]{4}-)?(?:[a-z]{2}|[0-9]{3}|[a-z]{4})$/.test(value) && codes.get(value.split('-')[0])) || undefined;
  }
  function saved() {
    try {
      const current = localStorage.getItem('swcg_language');
      const choice = resolve(current);
      if (choice || /^ur(?:[-_]|$)/i.test(current)) return choice;
      return resolve(localStorage.getItem('swcg_play_edition'));
    } catch {}
  }
  function remember(value) {
    const choice = resolve(value);
    if (choice) try { localStorage.setItem('swcg_language',choice.key); } catch {}
    return choice;
  }
  // Downloaded HTML carries a default edition in its filename, so the page can
  // travel by itself. Explicit links and choices in the app take priority.
  const file = location.protocol === 'file:' && location.pathname.match(/--([a-z0-9-]+)(?:~([a-z0-9-]+)~([a-z0-9-]+))?\.html$/i);
  const offline = file ? {choice:resolve(file[1]),ui:resolve(file[2]),bible:file[3]} : {};
  function linked() {
    const query = new URLSearchParams(location.search);
    return resolve(location.hash.slice(1)) || resolve(query.get('deck')) || resolve(query.get('edition')) || resolve(query.get('lang')) || offline.choice;
  }
  function choose() {
    return linked() || saved() || (navigator.languages || [navigator.language]).map(resolve).find(Boolean) || resolve('en');
  }
  // Prefer a readable language tag, while preserving a specific choice among editions.
  function urlLanguage(choice) {
    return choice.key === languages.get(choice.lang).key ? choice.lang : choice.key;
  }
  // Keep older share links such as #SVD. A scene or game fragment is independent of the language.
  function change(lang) {
    const selected = remember(lang);
    if (!selected) return;
    const url = new URL(location.href);
    url.searchParams.delete('edition');
    url.searchParams.delete('deck');
    if (resolve(url.hash.slice(1))) url.hash = '';
    url.searchParams.set('lang',selected.lang);
    location.assign(url);
  }
  function picker(select,choice=choose(),selectLanguage=change) {
    for (const {lang,name,dir} of languages.values()) {
      const option = new Option(name,lang);
      option.lang = lang;
      option.dir = dir;
      select.add(option);
    }
    select.value = choice.lang;
    select.addEventListener('change',()=>selectLanguage(select.value));
  }
  const direct = linked();
  if (direct) remember(direct.key);
  // Carry the choice in real links too, including when storage is unavailable.
  // Explicit deck/edition targets and file downloads already know their destination.
  function navigation(value=choose()) {
    if (!document.querySelector('.site-header')) return;
    for (const link of document.querySelectorAll('a[href]:not([download])')) {
      const page=link.getAttribute('href').split(/[?#]/)[0];
      if (!['spiritual-armor.html','games.html','Two-Lanterns.html','Twelve-Lights.html','Delve-Library/','play.html','index.html','translations.html','creative-commons.html','instructions.html'].includes(page)) continue;
      const url=new URL(link.href);
      if (url.searchParams.has('deck')||url.searchParams.has('edition')||resolve(url.hash.slice(1))) continue;
      const choice=resolve(value.key);
      if (!choice || (choice.key==='easy'&&!linked()&&!saved())) continue;
      url.searchParams.set('lang',urlLanguage(choice));
      link.setAttribute('href',page+url.search+url.hash);
    }
  }
  if (document.querySelector('.site-header')) {
    document.addEventListener('DOMContentLoaded',()=>navigation());
    window.addEventListener('hashchange',()=>navigation());
    document.getElementById('edition-select')?.addEventListener('change',ev=>navigation(resolve(ev.target.value)));
  }
  return {resolve,offline,linked,saved,remember,choose,picker,change,urlLanguage,languages};
})();

// Standalone downloads inline this file and already have their own offline navigation.
if (document.currentScript?.src && !document.querySelector('.site-header')) {
  const playLink = document.createElement('script');
  playLink.src = new URL('../languages/play-link.js',document.currentScript.src);
  document.head.append(playLink);
}
