'use strict';
(() => {
  const $ = id => document.getElementById(id);
  // Heading, all, nature, people, still life, saved work, verses, link, confirmation.
  const labels = {
    en: 'Choose a painting|All|Nature|People|Still life|My paintings|Verses|Copy link|Link copied',
    mg: 'Misafidiana sary|Rehetra|Zavaboary|Olona|Zavatra|Ny sariko|Andininy|Adikao ny rohy|Voadika ny rohy',
    km: 'ជ្រើសរើសគំនូរ|ទាំងអស់|ធម្មជាតិ|មនុស្ស|វត្ថុ|គំនូរខ្ញុំ|ខគម្ពីរ|ចម្លងតំណ|បានចម្លងតំណ',
    vi: 'Chọn tranh để tô|Tất cả|Thiên nhiên|Con người|Tĩnh vật|Tranh của tôi|Câu Kinh Thánh|Sao chép liên kết|Đã sao chép',
    ha: 'Zaɓi hoton da za ka yi wa launi|Duka|Halitta|Mutane|Abubuwa|Zanena|Ayoyi|Kwafi mahaɗi|An kwafi mahaɗin',
    "id": "Pilih gambar untuk diwarnai|Semua|Alam|Orang|Benda|Lukisanku|Ayat|Salin tautan|Tautan disalin",
    "zh-Hans": "选一幅画来涂色|全部|自然|人物|静物|我的画作|经文|复制链接|链接已复制",
    "ur-Arab": "رنگ بھرنے کے لیے تصویر چنیں|سب|قدرت|لوگ|اشیا|میری تصویریں|آیات|لنک نقل کریں|لنک نقل ہو گیا",
    "ja": "塗りたい絵を選びましょう|すべて|自然|人物|静物|私の作品|聖句|リンクをコピー|リンクをコピーしました",
    "ko": "색칠할 그림을 고르세요|전체|자연|인물|정물|내 그림|성경 구절|링크 복사|링크를 복사했어요",
    "am": "የሚቀቡትን ሥዕል ይምረጡ|ሁሉም|ተፈጥሮ|ሰዎች|ቁሳቁሶች|የእኔ ሥዕሎች|ጥቅሶች|አገናኙን ይቅዱ|አገናኙ ተቀድቷል",
    "yo": "Yan àwòrán tí o fẹ́ kùn|Gbogbo rẹ̀|Ìṣẹ̀dá|Ènìyàn|Àwọn ohun èlò|Àwòrán mi|Àwọn ẹsẹ Bíbélì|Ṣe àdàkọ ìjápọ̀|A ti ṣe àdàkọ ìjápọ̀",
    es: 'Elige una pintura|Todas|Naturaleza|Personas|Bodegones|Mis pinturas|Versículos|Copiar enlace|Enlace copiado',
    pt: 'Escolha uma pintura|Todas|Natureza|Pessoas|Natureza-morta|Minhas pinturas|Versículos|Copiar link|Link copiado',
    fr: 'Choisissez une scène|Tout|Nature|Personnages|Natures mortes|Mes peintures|Versets|Copier le lien|Lien copié',
    de: 'Wähle ein Bild|Alle|Natur|Menschen|Stillleben|Meine Bilder|Bibelverse|Link kopieren|Link kopiert',
    ru: 'Выберите картину|Все|Природа|Люди|Натюрморты|Мои картины|Стихи|Скопировать ссылку|Ссылка скопирована',
    'zh-Hant': '選一幅畫來著色|全部|大自然|人物|靜物|我的畫作|經文|複製連結|已複製連結',
    ar: 'اختر لوحة لتلوينها|الكل|الطبيعة|شخصيات|طبيعة صامتة|لوحاتي|الآيات|نسخ الرابط|تم نسخ الرابط',
    fa: 'یک تصویر برای رنگ‌آمیزی انتخاب کنید|همه|طبیعت|آدم‌ها|طبیعت بی‌جان|نقاشی‌های من|آیات|کپی پیوند|پیوند کپی شد',
    sw: 'Chagua picha ya kupaka rangi|Zote|Uumbaji|Watu|Vitu|Picha zangu|Mistari|Nakili kiungo|Kiungo kimenakiliwa',
    tl: 'Pumili ng kukulayan|Lahat|Kalikasan|Mga tao|Mga bagay|Mga gawa ko|Mga talata|Kopyahin ang link|Nakopya na ang link',
    ceb: 'Pili og hulagway nga koloran|Tanan|Kinaiyahan|Mga tawo|Mga butang|Akong mga hulagway|Mga bersikulo|Kopyaha ang link|Nakopya na ang link',
    hil: 'Magpili sang laragway nga koloran|Tanan|Kinaiyahan|Mga tawo|Mga butang|Akon nga mga laragway|Mga bersikulo|Kopyaha ang link|Nakopya na ang link',
    ilo: 'Agpili iti ladawan a koloram|Amin|Nakaparparsuaan|Tattao|Bambanag|Dagiti ladawanko|Dagiti bersikulo|Kopiaem ti link|Nakopia ti link',
    hi: 'रंग भरने के लिए चित्र चुनें|सभी|प्रकृति|लोग|वस्तुएँ|मेरे चित्र|वचन|लिंक कॉपी करें|लिंक कॉपी हो गया',
    'ur-Deva': 'रंग भरने के लिए तस्वीर चुनें|सभी|क़ुदरत|लोग|चीज़ें|मेरी तस्वीरें|आयतें|लिंक कॉपी करें|लिंक कॉपी हो गया',
    mr: 'रंगवण्यासाठी चित्र निवडा|सर्व|निसर्ग|व्यक्ती|वस्तुचित्रे|माझी चित्रे|वचने|लिंक कॉपी करा|लिंक कॉपी झाली',
    pa: 'ਰੰਗ ਭਰਨ ਲਈ ਤਸਵੀਰ ਚੁਣੋ|ਸਾਰੀਆਂ|ਕੁਦਰਤ|ਲੋਕ|ਚੀਜ਼ਾਂ|ਮੇਰੀਆਂ ਤਸਵੀਰਾਂ|ਆਇਤਾਂ|ਲਿੰਕ ਕਾਪੀ ਕਰੋ|ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ',
    gu: 'રંગ પૂરવા માટે ચિત્ર પસંદ કરો|બધાં|પ્રકૃતિ|લોકો|વસ્તુઓ|મારાં ચિત્રો|વચનો|લિંક કૉપિ કરો|લિંક કૉપિ થઈ',
    bn: 'রং করার জন্য ছবি বেছে নিন|সব|প্রকৃতি|মানুষ|জিনিসপত্র|আমার ছবি|পদ|লিংক কপি করুন|লিংক কপি হয়েছে',
    as: 'ৰং বোলাবলৈ ছবি বাছক|সকলো|প্ৰকৃতি|মানুহ|বস্তু|মোৰ ছবি|পদ|লিংক কপি কৰক|লিংক কপি হ’ল',
    or: 'ରଙ୍ଗ ଦେବାକୁ ଚିତ୍ର ବାଛନ୍ତୁ|ସବୁ|ପ୍ରକୃତି|ଲୋକେ|ବସ୍ତୁ|ମୋ ଚିତ୍ର|ପଦ|ଲିଙ୍କ୍ କପି କରନ୍ତୁ|ଲିଙ୍କ୍ କପି ହେଲା',
    ta: 'வண்ணம் தீட்ட ஒரு படத்தைத் தேர்ந்தெடுங்கள்|அனைத்தும்|இயற்கை|மனிதர்கள்|பொருட்கள்|என் படங்கள்|வசனங்கள்|இணைப்பை நகலெடு|இணைப்பு நகலெடுக்கப்பட்டது',
    ml: 'നിറം കൊടുക്കാൻ ഒരു ചിത്രം തിരഞ്ഞെടുക്കൂ|എല്ലാം|പ്രകൃതി|ആളുകൾ|വസ്തുക്കൾ|എന്റെ ചിത്രങ്ങൾ|വാക്യങ്ങൾ|ലിങ്ക് പകർത്തുക|ലിങ്ക് പകർത്തി',
    te: 'రంగులు వేయడానికి చిత్రాన్ని ఎంచుకోండి|అన్నీ|ప్రకృతి|వ్యక్తులు|వస్తువులు|నా చిత్రాలు|వచనాలు|లింక్ కాపీ చేయండి|లింక్ కాపీ అయింది',
    kn: 'ಬಣ್ಣ ಹಚ್ಚಲು ಒಂದು ಚಿತ್ರ ಆರಿಸಿ|ಎಲ್ಲವೂ|ಪ್ರಕೃತಿ|ಜನರು|ವಸ್ತುಗಳು|ನನ್ನ ಚಿತ್ರಗಳು|ವಚನಗಳು|ಲಿಂಕ್ ನಕಲಿಸಿ|ಲಿಂಕ್ ನಕಲಿಸಲಾಗಿದೆ'
  };
  const [heading, all, nature, people, still, mine, verses, copy, copied] = labels[locale].split('|');
  const filters = {all, nature, people, still, mine};
  const icons = {all:'grid', nature:'leaf', people:'people', still:'vessel', mine:'brush'};
  const groups = {
    people: new Set(['called-by-name','count-the-stars','glory-in-the-highest','peace-be-still',
      'an-olive-leaf-at-evening','my-cup-runs-over','seek-your-servant','wrapped-in-cloth',
      'exceedingly-great-joy','treasures-for-the-child','five-loaves-and-two-fish','breakfast-on-the-shore']),
    still: new Set(['oil','lamp','honey','grove','the-basin-and-the-towel','in-memory-of-me','the-vine-and-the-branches'])
  };
  // Keep adjacent paintings varied, and include future additions automatically.
  const opening = ['lilies','count-the-stars','peace-be-still','waters','called-by-name','lamp',
    'the-bow-in-the-cloud','great-and-wide','risen','rain-on-carmel','breakfast-on-the-shore','a-river-in-eden'];
  const order = inBookOrder() ? SELAH_READINGS.order : [...new Set([...opening,...PAGES.map(p => p.key)])];
  const pictures = $('pictures');
  const editionsUsed = new Set();
  const svg = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  document.documentElement.lang = locale;
  document.documentElement.dir = dirFor(locale);
  document.title = heading+' · Selah';
  $('heading').textContent = heading;
  $('tag').textContent = t('tag');
  $('language').setAttribute('aria-label',t('language'));
  for (const [id,language] of Object.entries(ui)) {
    const option = new Option(language.name,id);
    option.lang = id;
    option.dir = dirFor(id);
    $('language').add(option);
  }
  $('language').value = locale;
  $('language').onchange = () => {
    const next = $('language').value;
    const url = new URL('gallery.html',location.href);
    url.searchParams.set('lang',next);
    // Keep an intentionally bilingual Bible when changing the interface.
    if (!followFeatured && preferredEdition.lang !== locale) {
      url.searchParams.set('deck',deckForBible(preferredEdition.id));
      url.searchParams.set('bible',preferredEdition.id);
    } else if (next === 'en') url.searchParams.set('bible','featured');
    location.assign(url);
  };
  const playKey = followFeatured ? 'easy' : deckForBible(preferredEdition.id);
  $('play').href = '../play.html?edition='+encodeURIComponent(playKey);
  $('play').textContent = PRAYER_LABELS[locale].back;

  function sceneLink(scene,index) {
    const edition = readingEdition(scene);
    const reading = currentReading(scene);
    const title = titleOf(PAGES.indexOf(scene));
    editionsUsed.add(edition);
    const item = element('div','tile');
    item.setAttribute('role','listitem');
    item.dataset.group = groups.people.has(scene.key) ? 'people' : groups.still.has(scene.key) ? 'still' : 'nature';
    const picture = element('div','picture');
    picture.id = scene.key;
    const open = element('a','open-picture');
    open.href = selahLink('./',scene);
    open.setAttribute('aria-label',title);
    const image = new Image(720,480);
    image.alt = '';
    image.decoding = 'async';
    image.loading = index < 3 ? 'eager' : 'lazy';
    if (!index) image.fetchPriority = 'high';
    image.src = 'art/previews/'+scene.key+'.webp';
    image.addEventListener('error',() => { image.src = scene.thumb; },{once:true});
    const caption = element('div','caption');
    const titleNode = element('h2','',title);
    caption.append(titleNode);
    for (const voice of voicesOf(reading)) {
      const quote = element('p','quote',voice.quote);
      const ref = element('div','ref');
      const passage = element('bdi','',voice.passage);
      const source = element('a','version',voice.passage+' · '+edition.short+' ↗');
      source.href = voice.source;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      ref.append(passage,source);
      for (const node of [quote,ref]) {
        node.lang = edition.lang;
        node.dir = dirFor(edition.lang);
      }
      caption.append(quote,ref);
    }
    const brush = element('span','paint');
    brush.innerHTML = svg('brush');
    open.append(image);
    picture.append(open,caption,brush);
    item.append(picture);
    return item;
  }

  const scenes = order.map(key => PAGES.find(p => p.key === key)).filter(Boolean);
  const tiles = scenes.map(sceneLink);
  pictures.append(...tiles);
  const format = new Intl.NumberFormat(locale);
  for (const [key,text] of Object.entries(filters)) {
    const button = element('button');
    button.dataset.filter = key;
    button.innerHTML = svg(icons[key]);
    button.append(element('span','',text));
    if (key === 'all') button.append(element('small','',format.format(scenes.length)));
    button.setAttribute('aria-controls','pictures');
    button.onclick = () => showGroup(key);
    $('filters').append(button);
  }
  // Keep the visitor's view when navigating Back, without putting it in the shared link.
  function remember(changes) {
    history.replaceState({...history.state,...changes},'');
  }
  function showGroup(key) {
    for (const el of $('filters').children) el.setAttribute('aria-pressed',String(key === el.dataset.filter));
    for (const tile of tiles) tile.hidden = key !== 'all' && (key === 'mine' ? !tile.hasAttribute('data-started') : tile.dataset.group !== key);
    remember({group:key});
  }
  function updateProgress() {
    tiles.forEach((tile,index) => {
      const work = savedDrawing(scenes[index]);
      const started = Boolean(work?.fills && Object.keys(work.fills).length);
      tile.toggleAttribute('data-started',started);
    });
    const mine = document.querySelector('[data-filter="mine"]');
    mine.hidden = !tiles.some(tile => tile.hasAttribute('data-started'));
    if (mine.getAttribute('aria-pressed') === 'true') showGroup(mine.hidden ? 'all' : 'mine');
  }
  showGroup(Object.hasOwn(filters,history.state?.group) ? history.state.group : 'all');
  updateProgress();
  window.addEventListener('pageshow',updateProgress);
  window.addEventListener('storage',updateProgress);

  const credits = $('credits');
  credits.querySelector('summary').textContent = '© '+t('edition');
  for (const edition of editionsUsed) {
    const notice = element('div');
    notice.dir = 'auto';
    notice.innerHTML = linkedCredit(edition);
    credits.querySelector('div').append(notice);
  }
  function labelButton(node,text) {
    node.title = text;
    node.setAttribute('aria-label',text);
    const label = node.querySelector('span');
    if (label) label.textContent = text;
  }
  labelButton($('verses'),verses);
  labelButton($('compact'),t('pages')+' · 2 × 2');
  function display(view) {
    for (const [id,mode] of [['verses','reading'],['compact','compact']]) {
      pictures.classList.toggle(mode,view === mode);
      $(id).setAttribute('aria-pressed',String(view === mode));
    }
    credits.hidden = view !== 'reading';
    remember({view});
  }
  display(history.state?.view || 'art');
  $('verses').onclick = () => display(pictures.classList.contains('reading') ? 'art' : 'reading');
  $('compact').onclick = () => display(pictures.classList.contains('compact') ? 'art' : 'compact');
  labelButton($('copy'),copy);
  $('share-title').textContent = copy;
  labelButton($('share').querySelector('button'),t('cancel'));
  let timer;
  $('copy').onclick = async () => {
    const url = selahLink('gallery.html').href;
    try {
      await navigator.clipboard.writeText(url);
      $('notice').textContent = copied;
      clearTimeout(timer);
      timer = setTimeout(()=>{ $('notice').textContent = ''; },2300);
    } catch {
      $('address').value = url;
      $('share').showModal();
      $('address').select();
    }
  };
  const expand = $('expand');
  expand.hidden = !document.fullscreenEnabled;
  function updateFullscreen() {
    labelButton(expand,t(document.fullscreenElement ? 'exit' : 'focus'));
    expand.setAttribute('aria-pressed',String(Boolean(document.fullscreenElement)));
  }
  updateFullscreen();
  document.addEventListener('fullscreenchange',updateFullscreen);
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { expand.hidden = true; }
  };

  // Return from the easel to the same picture even when it was below the fold.
  const current = document.getElementById(linkedPicture()?.key);
  if (current?.classList.contains('picture')) {
    current.setAttribute('aria-current','true');
    current.scrollIntoView({block:'center'});
    current.querySelector('.open-picture').focus({preventScroll:true});
  }
})();
