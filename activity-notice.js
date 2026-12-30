// This is a page announcement. The three interactive apps keep their own navigation.
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  if (!header) return;
  const dismissal = lang => 'swcg_activities_dismissed.'+lang;
  const closed = new Set(); // Also honor the close button if storage is unavailable.
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  // Prayer | coloring | memorization | invitation | short version | dismiss
  const copy = {
    id:'Doa|Mewarnai|Hafalan|Kini semua kartu bisa dimainkan gratis|Gratis|Tutup pengumuman',
    'zh-Hans':'祷告卡|圣经涂色|背经练习|现在都能免费体验！|免费体验|关闭公告',
    'ur-Arab':'دعا|رنگ بھریں|کلام یاد کریں|اب یہ سب کارڈ مفت کھیلیں|مفت|اعلان بند کریں',
    ja:'祈り|ぬり絵|聖句の暗唱|どのカードも無料で遊べます|無料|お知らせを閉じる',
    ko:'기도|색칠하기|말씀 암송|이제 모든 카드를 무료로 즐기세요|무료|알림 닫기',
    am:'ጸሎት|ቀለም መቀባት|በቃል ማጥናት|አሁን በካርዶቹ በነፃ መጫወት ይችላሉ|በነፃ|ማስታወቂያውን ዝጋ',
    yo:'Àdúrà|Àwọ̀ kíkùn|Àkósórí|Ẹ lè fi àwọn káàdì yìí ṣeré lọ́fẹ̀ẹ́ báyìí|Ọ̀fẹ́|Pa ìkéde dé',
    en:'Prayer|coloring|memorization|cards now freely playable|Free|Dismiss announcement',
    'zh-Hant':'禱告卡|聖經著色|背經練習|現在都能免費體驗！|免費體驗|關閉公告',
    es:'Oración|Colorear|Memorizar|Ya puedes jugar gratis con las tarjetas|Gratis|Cerrar aviso',
    pt:'Oração|Colorir|Memorizar|Agora você pode jogar com os cartões de graça|Grátis|Fechar aviso',
    fr:'Prière|Coloriage|Mémorisation|Les cartes sont maintenant en accès libre|Gratuit|Fermer l’annonce',
    de:'Gebet|Ausmalen|Bibelverse lernen|Jetzt kostenlos mit den Karten spielen|Gratis|Hinweis schließen',
    ru:'Молитва|Раскраски|Стихи наизусть|Теперь все карточки доступны бесплатно|Бесплатно|Закрыть объявление',
    ar:'الصلاة|التلوين|حفظ الآيات|جرّب البطاقات الآن مجانًا|مجانًا|إغلاق الإعلان',
    fa:'دعا|رنگ‌آمیزی|حفظ آیات|اکنون می‌توانید رایگان با کارت‌ها بازی کنید|رایگان|بستن پیام',
    sw:'Sala|Kupaka rangi|Kukariri|Sasa unaweza kucheza na kadi bila malipo|Bure|Funga tangazo',
    tl:'Panalangin|Pagkulay|Pagsasaulo|Libre na ang paglalaro gamit ang mga kard|Libre|Isara ang anunsyo',
    ilo:'Kararag|Panagkolor|Panagkabisado|Mabalinyo itan nga ay-ayamen dagiti kard nga awan bayadna|Libre|Irikep ti pakaammo',
    ceb:'Pag-ampo|Pagkolor|Pagsag-ulo|Libre na ang pagdula sa mga kard|Libre|Isira ang pahibalo',
    hil:'Pangamuyo|Pagkolor|Pagsaulo|Libre na ang paghampang sang mga kard|Libre|Sirad-i ang pahibalo',
    hi:'प्रार्थना|रंग भरें|वचन याद करें|अब इन कार्डों से मुफ़्त खेलें|मुफ़्त|सूचना बंद करें',
    'ur-Deva':'दुआ|रंग भरें|कलाम याद करें|अब इन कार्डों से मुफ़्त खेलें|मुफ़्त|इत्तिला बंद करें',
    mr:'प्रार्थना|रंग भरा|वचन पाठ करा|आता ही कार्डे मोफत खेळा|मोफत|सूचना बंद करा',
    pa:'ਪ੍ਰਾਰਥਨਾ|ਰੰਗ ਭਰੋ|ਬਚਨ ਯਾਦ ਕਰੋ|ਹੁਣ ਇਨ੍ਹਾਂ ਕਾਰਡਾਂ ਨਾਲ ਮੁਫ਼ਤ ਖੇਡੋ|ਮੁਫ਼ਤ|ਸੂਚਨਾ ਬੰਦ ਕਰੋ',
    gu:'પ્રાર્થના|રંગ પૂરો|વચન યાદ કરો|હવે આ કાર્ડથી મફત રમો|મફત|સૂચના બંધ કરો',
    bn:'প্রার্থনা|রং করুন|মুখস্থ করুন|এখন কার্ড নিয়ে বিনামূল্যে খেলুন|বিনামূল্যে|বিজ্ঞপ্তি বন্ধ করুন',
    as:'প্ৰাৰ্থনা|ৰং কৰক|মুখস্থ কৰক|কাৰ্ডেৰে এতিয়া বিনামূলীয়াকৈ খেলক|বিনামূলীয়া|জাননী বন্ধ কৰক',
    or:'ପ୍ରାର୍ଥନା|ରଙ୍ଗ ଦିଅନ୍ତୁ|ମନେ ରଖନ୍ତୁ|ଏବେ କାର୍ଡରେ ମାଗଣା ଖେଳନ୍ତୁ|ମାଗଣା|ସୂଚନା ବନ୍ଦ କରନ୍ତୁ',
    ta:'ஜெபம்|வண்ணம்|மனப்பாடம்|இப்போது அட்டைகளுடன் இலவசமாக விளையாடலாம்|இலவசம்|அறிவிப்பை மூடு',
    ml:'പ്രാർഥന|നിറം നൽകാം|മനഃപാഠം|ഇനി കാർഡുകൾ ഉപയോഗിച്ച് സൗജന്യമായി കളിക്കാം|സൗജന്യം|അറിയിപ്പ് അടയ്ക്കുക',
    te:'ప్రార్థన|రంగులు|కంఠస్థం|ఇప్పుడు కార్డులతో ఉచితంగా ఆడండి|ఉచితం|ప్రకటన మూసివేయండి',
    kn:'ಪ್ರಾರ್ಥನೆ|ಬಣ್ಣ ಹಚ್ಚಿ|ಕಂಠಪಾಠ|ಈಗ ಕಾರ್ಡ್‌ಗಳೊಂದಿಗೆ ಉಚಿತವಾಗಿ ಆಡಿ|ಉಚಿತ|ಸೂಚನೆ ಮುಚ್ಚಿ',
    vi:'Cầu nguyện|Tô màu|Học thuộc|Bây giờ bạn có thể dùng thẻ miễn phí|Miễn phí|Đóng thông báo',
    ha:'Addu’a|Launi|Haddacewa|Yanzu ana iya wasa da katuna kyauta|Kyauta|Rufe sanarwa',
    mg:'Mivavaha|Lokoy|Ianaro tsianjery|Afaka mampiasa ny karatra maimaimpoana ianao|Maimaimpoana|Hidio ny filazana',
    km:'អធិស្ឋាន|ផាត់ពណ៌|ទន្ទេញចាំ|ឥឡូវនេះ អ្នកអាចប្រើកាតដោយឥតគិតថ្លៃ|ឥតគិតថ្លៃ|បិទសេចក្ដីជូនដំណឹង'
  };
  // Abbreviated calls to action for very small handsets. Link names remain
  // fully spoken and the complete invitation stays available to screen readers.
  const brief = {
    id:['Doa','Warnai','Hafalan'],
    'zh-Hans':['祷告','涂色','背经'],
    'ur-Arab':['دعا','رنگ بھریں','یاد کریں'],
    ja:['祈り','ぬり絵','暗唱'],
    ko:['기도','색칠','암송'],
    am:['ጸሎት','ቀለም','አጥና'],
    yo:['Àdúrà','Àwọ̀','Àkósórí'],
    en:['Pray','Color','Memorize'],
    ru:['Молись','Раскрась','Запомни'],
    de:['Beten','Malen','Bibelverse'],
    tl:['Manalangin','Kulayan','Isaulo'],
    ilo:['Agkararag','Agkolor','Ikabisado'],
    ceb:['Pag-ampo','Kolori','Sag-uloha'],
    hil:['Pangamuyo','Kolori','Sauluha'],
    ta:['ஜெபம்','நிறம்','மனப்பாடம்'],
    ml:['പ്രാർഥന','നിറം','മനഃപാഠം'],
    vi:['Cầu thay','Tô màu','Học thuộc'],
    ha:['Addu’a','Launi','Hadda'],
    mg:['Vavaka','Loko','Tsianjery'],
    km:['អធិស្ឋាន','ផាត់ពណ៌','ទន្ទេញ']
  };
  const {resolve,choose} = SiteLanguage;
  const bar = document.createElement('aside');
  bar.className = 'activity-notice';
  const line = document.createElement('div');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  bar.append(line,close);
  let announcement;
  function render({lang,key,dir}) {
    if (closed.has(lang) || read(dismissal(lang)) === '1') {
      bar.remove();
      return;
    }
    if (!bar.isConnected) header.after(bar);
    const [prayer,color,memory,long,short,dismiss] = copy[lang].split('|');
    bar.lang = lang;
    bar.dir = dir;
    const link = (title,href) => {
      const a = document.createElement('a');
      a.textContent = title;
      a.href = href;
      return a;
    };
    const a = link(prayer,'A-Praying-Story/?deck='+key);
    const b = link(color,'Scripture-Coloring/?deck='+key+'#grove');
    const c = link(memory,'Scripture-Journey/?deck='+key);
    const links = [a,b,c];
    const names = links.map(l => l.textContent);
    bar.setAttribute('aria-label',lang === 'en' ? prayer+', '+color+', and '+memory+' '+long : long);
    announcement = (compact,small=false) => {
      links.forEach((l,i)=>{
        l.setAttribute('aria-label',names[i]);
        l.textContent = small && brief[lang] ? brief[lang][i] : names[i];
      });
      const text = compact ? short : long;
      if (small) line.replaceChildren(a,' · ',b,' · ',c,' · '+text);
      else if (lang === 'en' && !compact) line.replaceChildren(a,', ',b,', and ',c,' '+text);
      else line.replaceChildren(a,' · ',b,' · ',c,' — '+text);
    };
    close.setAttribute('aria-label',dismiss);
    close.title = dismiss;
    size();
  }
  function size() {
    if (!bar.isConnected) return;
    bar.style.top = header.offsetHeight+'px';
    bar.classList.remove('tight');
    announcement(false);
    if (line.scrollWidth > line.clientWidth) announcement(true);
    if (line.scrollWidth > line.clientWidth) {
      bar.classList.add('tight');
      announcement(true,true);
    }
  }
  function remove() {
    bar.remove();
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null;
  render(choose());
  observer?.observe(header);
  window.addEventListener('resize',size);
  document.fonts?.ready.then(size);
  close.addEventListener('click', () => {
    closed.add(bar.lang);
    try { localStorage.setItem(dismissal(bar.lang),'1'); } catch {}
    remove();
  });
  document.getElementById('edition-select')?.addEventListener('change', event => {
    const chosen = resolve(event.target.value);
    if (chosen) render(chosen);
  });
  window.addEventListener('hashchange', () => render(choose()));
  window.addEventListener('pageshow', () => { if (read(dismissal(bar.lang)) === '1') remove(); });
  window.addEventListener('storage',event => {
    if (event.key === dismissal(bar.lang) && event.newValue === '1') remove();
  });
})();
