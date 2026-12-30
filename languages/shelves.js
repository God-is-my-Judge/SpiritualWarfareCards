// The same selector is used on the two shelves. Old links to a moved card still work.
(() => {
  const $ = s => document.querySelector(s);
  const armor = $('.armor');
  if (!armor && ['#prayer-cards','#scripture-journey','#selah-painter'].includes(location.hash)) {
    location.replace('spiritual-armor.html'+location.search+location.hash);
    return;
  }
  const choice = SiteLanguage.choose();
  const {lang,key,dir} = choice;
  const words = ResourceLabels(lang);
  const selector = $('#site-languages');
  selector.setAttribute('aria-label',words.language);
  SiteLanguage.picker(selector,choice);
  const label = (el,text) => {
    el.textContent = text;
    el.lang = lang;
    el.dir = dir;
  };
  for (const link of document.querySelectorAll('a[href^="Delve-Library/"]')) {
    if (!link.classList.contains('reading-shelf')) label(link,words.library);
  }
  if (!armor) {
    label($('#shelf-armor'),words.armor);
    if (lang !== 'en') {
      const link = $('a[href^="Two-Lanterns.html"]');
      label(link,words.lanterns);
      const couples = {
        id:['Untuk pasangan yang sudah menikah atau sedang berpacaran','Ikuti jalan setapak di hutan berdua. Bergantianlah bercerita, mencoba tantangan yang menyenangkan dan saling menguatkan dengan firman Tuhan. Kalian bebas melewati kartu mana pun.'],
        'zh-Hans':['适合夫妻和恋人','两个人沿着林间小路前进。一路上，轮流分享故事，试试有趣的挑战，用神的话语彼此鼓励。任何一方都可以跳过任何一张卡。'],
        'ur-Arab':['میاں بیوی اور شادی سے پہلے ایک دوسرے کو جاننے والوں کے لیے','جنگل کی پگڈنڈی پر ساتھ چلیں۔ باری باری اپنے قصّے سنائیں، دلچسپ کام آزمائیں اور کلامِ مُقدّس سے ایک دوسرے کا حوصلہ بڑھائیں۔ آپ دونوں میں سے کوئی بھی کسی بھی کارڈ کو چھوڑ سکتا ہے۔'],
        ja:['ご夫婦や交際中のお二人に','森の小道を二人で進むボードゲームです。交代で思い出を話したり、楽しいお題に挑戦したり、聖書の言葉で励まし合ったりしましょう。どのカードも、それぞれの判断でパスできます。'],
        ko:['부부와 연인을 위한 게임','둘이서 숲길을 따라가는 보드게임입니다. 번갈아 이야기를 나누고 재미있는 과제에 도전하며 성경 말씀으로 서로 격려해 보세요. 어느 쪽이든 원하는 카드는 건너뛸 수 있습니다.'],
        am:['ለባለትዳሮችና በፍቅር ለሚተዋወቁ ጥንዶች','በጫካው መንገድ ላይ አብራችሁ ስትጓዙ በየተራ ታሪካችሁን ተካፈሉ፣ አዝናኝ ሙከራዎችን አድርጉ፣ በእግዚአብሔርም ቃል እርስ በርሳችሁ ተበረታቱ። እያንዳንዳችሁ የፈለጋችሁትን ካርድ ማለፍ ትችላላችሁ።'],
        yo:['Fún tọkọtaya àti àwọn tó ń fẹ́ra','Ẹ jọ rìn ní ọ̀nà inú igbó. Ẹ máa sọ ìtàn fún ara yín ní ṣísẹ̀-n-tẹ̀lé, ẹ ṣe àwọn eré alárinrin, kí ẹ sì fi Ọ̀rọ̀ Ọlọ́run fún ara yín níṣìírí. Ẹnì kọ̀ọ̀kan yín lè fo káàdì èyíkéyìí.']
      }[lang];
      if (couples) {
        const body = link.closest('.post-body');
        label(body.querySelector('.post-meta'),couples[0]);
        label(body.querySelector('p:last-child'),couples[1]);
      } else {
        label($('a[href="Twelve-Lights.html#delving"]'),words.delve);
      }
    }
    return;
  }
  // Counts follow the language list and the Bible editions behind this page. Easy and
  // Modern share the CSB excerpts printed in the page, so they add one more edition.
  const counts = {languages:SiteLanguage.languages.size, editions:Object.keys(ArmorReadings).length + 1};
  for (const el of document.querySelectorAll('[data-count]')) el.textContent = counts[el.dataset.count];
  const t = ArmorText[lang];
  armor.lang = lang;
  armor.dir = dir;
  document.title = words.armor;
  label($('.page-title-bar'),words.armor);
  label($('h1'),words.armor);
  label($('#armor-intro'),words.intro);
  label($('#offline-help'),words.offlineHelp);
  const game = $('#card-game');
  const play = game.querySelector('.post-link');
  play.setAttribute('href','play.html?edition=' + encodeURIComponent(key));
  label(play,t.cardTitle);
  label(game.querySelector('.post-meta'),t.cardMeta);
  label(game.querySelector('.post-body > p:not(.post-meta)'),t.play);

  // Easy and Modern share the CSB excerpts already in the English page.
  // The other editions, including KJV, keep the exact wording of their own Bible.
  const bible = ArmorReadings[key];
  if (bible) {
    const [eph,heb,php] = bible.books;
    const refs = {play:eph+' 6:17',prayer:eph+' 6:18',journey:heb+' 4:12',color:php+' 4:8'};
    const [left,right] = ({'zh-Hant':'「」','zh-Hans':'「」',ja:'「」','ur-Arab':'”“',am:'«»',de:'„“',ru:'«»',es:'«»',fa:'«»',km:'«»',ar:'«»',fr:['« ',' »']})[lang] || '“”';
    for (const paragraph of document.querySelectorAll('[data-armor]')) {
      const activity = paragraph.dataset.armor;
      const lead = document.createElement('strong');
      lead.textContent = t.why[activity];
      const citation = document.createElement('span');
      citation.className = 'armor-citation';
      const source = document.createElement('bdi');
      source.textContent = refs[activity].replace(/[0-9]/g,d => ({fa:'۰۱۲۳۴۵۶۷۸۹',km:'០១២៣៤៥៦៧៨៩'})[lang]?.[d] ?? d);
      const edition = document.createElement('bdi');
      edition.dir = 'ltr';
      edition.textContent = bible.short;
      citation.append(source,' · ',edition);
      paragraph.replaceChildren(lead,' ',left+bible.quotes[activity]+right,' ',citation);
    }
    const credits = $('.footer-bottom .edition-more > div');
    const notice = document.createElement('p');
    notice.dir = 'auto';
    notice.textContent = bible.credit + ' ';
    const source = document.createElement('a');
    source.href = bible.url;
    source.textContent = bible.short;
    notice.append(source);
    if (bible.license !== bible.url) {
      const license = document.createElement('a');
      license.href = bible.license;
      license.textContent = bible.license;
      notice.append(' · ',license);
    }
    if (bible.notice) notice.append(' · '+bible.notice);
    credits.replaceChildren(notice);
  }
  // The standalone studio reads the same edition suffix as the ZIP's HTML file.
  $('#selah-painter a[href$=".html"][download]').download =
    'Selah-Worldwide--' + key + '.html';
  if ($('.reading-shelf')) {
    label($('.reading-shelf strong'),words.library);
    label($('.reading-shelf small'),words.hope);
  }
  const titles = PRAYER_LABELS[lang];
  for (const [id,title] of [['prayer-cards','title'],['selah-painter','coloring'],['scripture-journey','memory']]) {
    const card = $('#'+id);
    const link = card.querySelector('.post-link');
    const url = new URL(link.href);
    url.searchParams.set('deck',key);
    link.href = url;
    for (const zip of card.querySelectorAll('a[data-offline]')) {
      zip.dataset.offline = key;
      zip.setAttribute('aria-describedby','offline-help');
      const name = title === 'coloring'
        ? (zip.pathname.endsWith('Selah-Rain.zip') ? words.rain : words.allScenes)
        : words.download;
      const size = document.createElement('bdi');
      size.dir = 'ltr';
      size.textContent = zip.textContent.slice(zip.textContent.indexOf('ZIP'));
      zip.replaceChildren('↓ ' + name + ' · ',size);
    }
    if (lang === 'en') continue;
    const keyName = title === 'title' ? 'prayer' : title === 'memory' ? 'journey' : 'color';
    const action = title === 'title' ? words.pray : title === 'memory' ? words.practice : words.color;
    label(link, titles[title]);
    label(card.querySelector('.post-meta'), action);
    label(card.querySelector('.post-body > p:not(.post-meta)'), t[keyName]);
  }
  if (lang === 'en') return;

  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
  $('meta[name=description]').content = words.intro;
  label($('.skip-link'), t.skip);
  label($('.game-note'), t.note);
  label($('.nav-brand-sub'), t.brand);
  $('.nav-brand-title').lang = 'en';
  const menu = $('#nav-menu-btn');
  menu.dataset.open = t.open;
  menu.dataset.close = t.close;
  menu.setAttribute('aria-label',t.open);
  $('.navbar').setAttribute('aria-label',t.open);
  const more = $('.nav-more summary');
  more.title = t.more;
  more.setAttribute('aria-label',t.more);
  const theme = $('#theme-toggle');
  theme.dataset.day = t.day;
  theme.dataset.night = t.night;
  const destinations = {
    'index.html': t.home, 'translations.html': t.translations, 'games.html': words.games,
    'spiritual-armor.html': words.armor, 'play.html': words.play, 'instructions.html': t.instructions,
    'creative-commons.html': t.community
  };
  for (const a of document.querySelectorAll('.nav-links a, .footer-links a')) {
    const pageName = new URL(a.href).pathname.split('/').pop();
    label(a, a.closest('footer') && pageName === 'play.html' && titles.back ? titles.back : destinations[pageName]);
  }
  label($('.footer-brand'), 'Spiritual Warfare · ' + t.brand);
  label($('.footer-about p'), words.pray + ' · ' + words.color + ' · ' + words.practice);
  const headings = document.querySelectorAll('footer h3');
  label(headings[0],words.play);
  label(headings[1],words.read);
  $('.footer-social').setAttribute('aria-label', t.follow);
  for (const a of document.querySelectorAll('.footer-social a')) a.setAttribute('aria-label', t.follow + ' · ' + a.title);
  label($('.footer-bottom summary'), t.credits);
  label($('#selah-painter summary'), words.download + ' · HTML / PDF');
  const files = $('#selah-painter .download-list');
  const captions = [
    words.download + ' · ' + titles.coloring + ' · HTML',
    t.selection + ' · ' + words.allScenes,
    'NASB 1995 · ' + t.paired + ' (14)',
    'WEB · ' + t.complete + ' · ' + words.allScenes
  ];
  files.querySelectorAll('a').forEach((a,i)=>{
    label(a, captions[i] + (i ? ' · ' + t.english + ' · PDF' : ''));
  });
})();
