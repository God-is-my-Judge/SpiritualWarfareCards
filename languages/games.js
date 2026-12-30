// Translate visible game copy only. Rules, answer keys, topic filters, typed text,
// artwork and saved positions keep their original identifiers.
(() => {
  'use strict';
  const siteBase = new URL('../',document.currentScript.src);
  const choice = SiteLanguage.choose();
  const {lang,dir} = choice;
  const words = ResourceLabels(lang);
  const buttons = GameWords(lang);
  const couples = !!document.getElementById('encounter');
  const root = document.documentElement;
  const el = (name,text) => {
    const node = document.createElement(name);
    if (text) node.textContent = text;
    return node;
  };
  const holder = el('div');
  holder.className = 'game-locale';
  holder.dir = dir;
  holder.lang = lang;
  const label = el('label','◎ ');
  label.title = words.language;
  const select = el('select');
  select.setAttribute('aria-label',words.language);
  label.append(select);
  SiteLanguage.picker(select,choice,locale=>{
    // Reloading clears private in-memory answers. Only a stable game ID goes in the link.
    if (!couples) {
      const game = document.querySelector('[data-game][aria-current]')?.dataset.game;
      const mode = document.querySelector('[data-mode][aria-pressed=true]')?.dataset.mode;
      if (game) history.replaceState(null,'','#'+(game==='rings'?mode||'lights':game));
    }
    SiteLanguage.change(locale);
  });
  const games = el('a',words.games);
  const query = '?lang='+encodeURIComponent(SiteLanguage.urlLanguage(choice));
  games.href = new URL('games.html'+query,siteBase);
  holder.append(label,games);
  if (!couples) {
    const armor = el('a',words.armor);
    armor.href = new URL('spiritual-armor.html'+query,siteBase);
    holder.append(armor);
  }
  (couples ? document.querySelector('.masthead') : document.querySelector('.main-shell')).prepend(holder);
  if (lang==='en') return;
  const draft = el('small',words.draft);
  holder.append(draft);
  const known = {
    '↔ & ↔ · traveling together':'↔  ·  ↔',
    '↔ draws first.':'↔  ·  '+buttons.roll,'↔ draws next.':'↔  ·  '+buttons.roll,
    'PUZZLE ↔':'✦  ↔','↔ / ↔ doors opened':'↔ / ↔ · '+buttons.door,'↔ / 12 stones':'↔ / 12 · '+buttons.stones,
    'Ask the delvers for a hint (↔ left)':buttons.hint+' (↔)',
    '↔ of ↔ lamps are lit.':'✦ ↔ / ↔',
    'Two Lanterns':words.lanterns,'The Delving':words.delve,'THE DELVING':words.delve,
    'Begin the descent':buttons.start,'Begin here':buttons.start,'Try the door':buttons.check,
    'Offer your answer':buttons.check,'Light the circle':buttons.check,'Check':buttons.check,
    'Enter':buttons.start,'Begin again':buttons.again,'Descend':buttons.next,
    'Ledger':buttons.ledger,'Ledger & satchel':buttons.ledger,'Open the ledger':buttons.ledger,
    'Door':buttons.door,'Full view':buttons.full,'Leave full view':buttons.back,
    'Continue at door':buttons.continue,'Close':buttons.back,
    'Hint':buttons.hint,'Hints':buttons.hint,'A little guidance':buttons.hint,
    'Undo':buttons.undo,'Erase':buttons.clear,'Clear':buttons.clear,'Next puzzle':buttons.next,
    'Next':buttons.next,'Check progress':buttons.check,'Clear all':buttons.clear,
    'Door opens':buttons.continue,'Roll the woodland die':buttons.roll,'Roll & explore':buttons.roll,
    'Pass freely':words.pass,'Pass':words.pass,'Pass this turn':words.pass,
    'Tonight’s pace':buttons.settings,'End beneath the stars':buttons.finish,
    'Hide & pass the device':buttons.hide,'Reveal together':buttons.reveal,'Reveal our invitations':buttons.reveal,
    'Welcome':buttons.yes,'Not for me':buttons.no,'Another time':buttons.later,
    'Continue together':buttons.continue,'I’m ready to answer':buttons.continue,
    'Romantic questions and mutual invitations join the trail only when both spouses welcome them. You may still pass any card.':words.consent,
    'Games':words.games,'Play':words.play,'Day':buttons.day,'Read':words.read
  };
  for (let i=1;i<=7;i++) known['Day '+i]=lang.startsWith('zh-')?'第'+i+'天':
    lang==='ja'?i+'日目':lang==='ko'?i+'일차':buttons.day+' '+i;

  // Blanks belong to specific answers. Use fixed placeholders and translated units,
  // including when multiple measurements share a line. Never let a translation drop an input.
  const formats = {
    'In the fish': '🐟 {0} '+buttons.days+' · 🏙 {1} '+buttons.days,
    'Israel wandered': '{0} '+buttons.years+' · {1} '+buttons.days,
    '{0} baskets':'{0} '+buttons.baskets,
    'Jacob had':'{0}',
    '{0} stones':'{0} '+buttons.stones,
    '{0} cubits':'{0} '+buttons.cubits,
    'Every {0}':'{0} '+buttons.years,
    '{0} large fish':'{0} '+buttons.fish,
    'about {0} feet':'≈ {0} '+buttons.feet,
    '7 × 7':'7 × 7 = {0} '+buttons.days+' · + 1 → {1}',
    'David chose':'① {0} '+buttons.stones+' → ② {1}',
    '{0} days':'{0} '+buttons.days,
    '12 ÷ 4':'12 ÷ 4 = {0}',
    'Its wall':'↔ {0} '+buttons.palms+' · ◯ {1} '+buttons.cubits+' · ⌀ {2} '+buttons.cubits,
    'about {0} hand':'≈ {0} '+buttons.palms
  };
  window.gameBlankLine = line => {
    const prefix = Object.keys(formats).find(item=>line.startsWith(item));
    return prefix ? formats[prefix] : line;
  };
  // Load the same licensed editions as Play. Preserve the reference-only
  // fallback if a reading file is unavailable. Ordered scripts let the
  // translated interface install once, after its readings.
  if (couples && ['id','zh-Hans','ur-Arab','ja','ko','am','yo'].includes(lang)) {
    const readings = el('script');
    readings.async = false;
    readings.src = new URL('languages/lantern-readings/'+lang+'.js',siteBase);
    document.head.append(readings);
  }
  const pack = el('script');
  pack.async = false;
  pack.src = new URL('languages/'+(couples?'lanterns':'math')+'/'+lang+'.js',siteBase);
  pack.onload = () => install(window.GameTranslation);
  pack.onerror = () => { draft.textContent = 'English'; select.value = 'en'; };
  document.head.append(pack);

  function install(translations) {
    if (couples) Object.assign(translations,LanternConsent.translations(lang,translations['Bridge of Mercy']));
    const text = Object.assign(Object.create(null),translations,known);
    if (couples) {
      // Use the compact settings label on the welcome card, and the explicit
      // application button inside the settings form.
      const save = document.querySelector('#settings-form button[type=submit]');
      if (save) save.textContent=text['Set our evening'];
      text['Set our evening']=buttons.settings;
      // Board spaces are read aloud with a colon; the visible label uses a dot.
      text['Space ↔: ↔']=text['Space ↔ · ↔'];
      text['Space ↔: ↔, your current space']=text['Space ↔ · ↔']+' · '+text[', your current space'];
      document.querySelector('.tender-settings > p')?.remove();
    }
    const normalize = s=>s.trim().replace(/\s+/g,' ');
    const patterns = [];
    // Match counters and names only within fixed sentence templates. Insert values as text.
    for (const [key,value] of Object.entries(text)) {
      if (!key.includes('↔') || key.split('↔').length!==value.split('↔').length) continue;
      const quote = s => s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
      patterns.push([new RegExp('^'+key.split('↔').map(quote).join('(.{1,130}?)')+'$','u'),value,key]);
    }
    // Prefer the whole sentence over generic counters and two-slot templates.
    patterns.sort((a,b)=>b[2].replaceAll('↔','').length-a[2].replaceAll('↔','').length);
    function tr(s) {
      const key = normalize(s);
      if (key.includes('Lantern One') || key.includes('Lantern Two')) {
        const personal = key.replaceAll('Lantern One','①').replaceAll('Lantern Two','②');
        return tr(personal);
      }
      if (!key || !/[A-Za-z]/.test(key)) return s;
      // A player called Joy or Grace keeps that name, even where it is also a card word.
      if (couples && typeof state === 'object' && state.names.includes(key)) return s;
      if (key.startsWith('“') && key.endsWith('”') && text[key.slice(1,-1)]) {
        return s.replace(key,'“'+text[key.slice(1,-1)]+'”');
      }
      // Resolve references before prose. A numbered epistle has its own book title.
      const ref=key.match(/^(❧ )?([1-3]? ?[a-zA-Z ]+?) (\d[0-9:., ;–—-]*)( · CSB.*)?$/);
      if (ref && Object.hasOwn(BookTitles[lang],ref[2])) {
        return s.replace(s.trim(),(ref[1]||'')+BookTitles[lang][ref[2]]+' '+ref[3]+(ref[4]?' · CSB (EN)':''));
      }
      let result = text[key];
      const spot = couples && key.match(/^(\d+) · (.+)$/);
      if (!result && spot && text[spot[2]]) result = spot[1]+' · '+text[spot[2]];
      if (!result && key.length<440) {
        const door = key.match(/^([IVX]+) · (.+) · Door (\d+) of (\d+)$/);
        if(door) {
          const act=Object.keys(translations).find(k=>k.toUpperCase()===door[2]);
          return door[1]+' · '+(translations[act] || door[2])+' · '+buttons.door+' '+door[3]+' / '+door[4];
        }
        for (const [pattern,translation,template] of patterns) {
          const params = pattern.exec(key);
          if (params) {
            // Translate the destination deck or pace, never a participant's name.
            if (template.startsWith('Space ↔') || template==='LISTENING LEAF · ↔' || template==='You rolled ↔. ↔ awaits.' ||
                template==='A Meadow card for this turn. Your next card returns to ↔.') {
              const last=params.length-1;
              params[last]=text[params[last]]||params[last];
            }
            let i = 1;
            result = translation.replace(/↔/g,()=>params[i++]);
            break;
          }
        }
      }
      if (!result && /[0-9]/.test(key)) {
        if (/^Door \d+ of \d+$/.test(key)) result=buttons.door+' '+key.match(/\d+/g).join(' / ');
      }
      if (!result || key===result) return s;
      return s.slice(0,s.indexOf(s.trim()))+result+s.slice(s.indexOf(s.trim())+s.trim().length);
    }
    window.gameDisplayText = tr;
    // Explicitly exclude free-form responses, keepsakes and publisher quotations.
    const skip = 'script,style,textarea,input,select#site-languages,.game-locale,option[lang],[data-quoted],.verse,blockquote,.reveal-box strong,.custom-invitation p,.tale-sentence,.keepsake,.journal-entry,[translate=no],[data-scripture-copyright]';
    function visit(node) {
      if (node.nodeType===3) {
        if (!node.parentElement || node.parentElement.closest(skip)) return;
        const next = tr(node.data);
        if (node.data!==next) node.data = next;
      } else if (node.nodeType===1 && !node.matches(skip)) {
        for (const attr of ['aria-label','placeholder','title','alt']) {
          if (!node.hasAttribute(attr)) continue;
          const old = node.getAttribute(attr), next = tr(old);
          if (old!==next) node.setAttribute(attr,next);
        }
        for (const child of node.childNodes) visit(child);
      } else if (node.nodeType===1 && node.matches('textarea,input') && node.placeholder) {
        node.placeholder = tr(node.placeholder);
      }
    }
    root.lang=lang;
    root.dataset.localGame = couples?'couples':'math';
    document.title = couples ? words.lanterns : tr('The Twelve Lights');
    if (couples) {
      root.dir=dir;
      // The first sentence is the welcome: either person may pass. The Garden Gate
      // sentences belong to cards these editions do not show yet.
      const intro = el('p',words.consent.match(/^.*?[.。।۔።]/u)[0]);
      intro.className='lantern-consent';
      document.querySelector('.journey-bar').before(intro);
      if (typeof render === 'function') render();
    } else {
      // Keep mathematical expressions, grid geometry and the two rings left to right.
      document.querySelectorAll('.title-row,.sidebar,.dv-panel,#feedback,dialog').forEach(n=>n.dir=dir);
    }
    function localizeNewNodes(entries) {
      observer.disconnect();
      for (const entry of entries) {
        if (entry.type==='attributes') {
          const node = entry.target;
          const attr = entry.attributeName;
          if (node.hasAttribute(attr) && !node.closest(skip)) node.setAttribute(attr,tr(node.getAttribute(attr)));
        } else if (entry.type==='characterData') visit(entry.target);
        else for (const node of entry.addedNodes) visit(node);
      }
      observe();
    }
    const observer = new MutationObserver(localizeNewNodes);
    const observe = () => observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});
    visit(document.body);
    observe();
  }
})();
