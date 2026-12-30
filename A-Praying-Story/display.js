// Device preference shared by the prayer desk and Scripture Journey. Never
// include it in a prayer file, a personal passage or a link sent to a friend.
const ReadingDisplay = (() => {
  const labels = {
    en:'Appearance|Original|Night|Pure black',
    'zh-Hant':'顯示模式|原始風格|夜間|純黑',
    'zh-Hans':'显示模式|原始风格|夜间|纯黑',
    id:'Tampilan|Asli|Malam|Hitam pekat',
    'ur-Arab':'ظاہری شکل|اصل|رات|بالکل سیاہ',
    ja:'表示モード|標準|夜間|純黒',
    ko:'화면 모드|기본|야간|완전한 검정',
    am:'ገጽታ|የመጀመሪያው|የሌሊት|ሙሉ ጥቁር',
    yo:'Ìrísí|Ìpilẹ̀ṣẹ̀|Alẹ́|Dúdú pátápátá',
    es:'Apariencia|Original|Nocturno|Negro puro',
    pt:'Aparência|Original|Noturno|Preto puro',
    fr:'Affichage|Original|Nuit|Noir pur',
    de:'Ansicht|Original|Nacht|Tiefschwarz',
    ru:'Оформление|Обычное|Ночное|Чисто чёрное',
    ar:'المظهر|الأصلي|ليلي|أسود خالص',
    fa:'نمایش|اصلی|شب|مشکی خالص',
    ha:'Yanayin allo|Na asali|Na dare|Baƙi zalla',
    vi:'Hiển thị|Gốc|Ban đêm|Đen tuyền',
    mg:'Endrika|Tany am-boalohany|Alina|Mainty tanteraka',
    km:'រូបរាង|ដើម|ពេលយប់|ខ្មៅសុទ្ធ',
    sw:'Mwonekano|Wa awali|Usiku|Nyeusi kabisa',
    tl:'Hitsura|Orihinal|Panggabi|Purong itim',
    ceb:'Panagway|Orihinal|Panggabii|Itom kaayo',
    hil:'Hitsura|Orihinal|Panggab-i|Puro nga itom',
    ilo:'Langana|Orihinal|Para iti rabii|Napuskol a nangisit',
    hi:'दिखावट|मूल|रात|एकदम काला',
    'ur-Deva':'अंदाज़|असली|रात|बिल्कुल सियाह',
    mr:'दृश्य|मूळ|रात्र|पूर्ण काळा',
    pa:'ਦਿੱਖ|ਅਸਲੀ|ਰਾਤ|ਬਿਲਕੁਲ ਕਾਲਾ',
    gu:'દેખાવ|મૂળ|રાત|સાવ કાળું',
    bn:'প্রদর্শন|মূল|রাত|পুরো কালো',
    as:'প্ৰদৰ্শন|মূল|ৰাতি|সম্পূৰ্ণ ক’লা',
    or:'ଦୃଶ୍ୟ|ମୂଳ|ରାତି|ସମ୍ପୂର୍ଣ୍ଣ କଳା',
    ta:'தோற்றம்|இயல்பு|இரவு|முழுக் கருப்பு',
    ml:'കാഴ്ച|യഥാർഥ രൂപം|രാത്രി|പൂർണ കറുപ്പ്',
    te:'రూపం|అసలు|రాత్రి|పూర్తి నలుపు',
    kn:'ನೋಟ|ಮೂಲ|ರಾತ್ರಿ|ಪೂರ್ಣ ಕಪ್ಪು'
  };
  const key = 'swcg.reading-display';
  const modes = ['original','night','black'];
  const root = document.documentElement;
  const color = document.querySelector('meta[name="theme-color"]');
  const original = color?.content;
  function apply(mode) {
    root.dataset.display = modes.includes(mode) ? mode : modes[0];
    if (color) color.content = mode === 'black' ? '#000000' : mode === 'night' ? '#0c151d' : original;
    const select = document.getElementById('reading-display');
    if (select) select.value = root.dataset.display;
  }
  try { apply(localStorage.getItem(key)); } catch { apply(null); }
  window.addEventListener('storage',event => { if (event.key === key) apply(event.newValue); });
  function control(lang) {
    const label = document.createElement('label');
    label.className = 'reading-display';
    const [title,...options] = labels[lang].split('|');
    label.append(title);
    const select = document.createElement('select');
    select.id = 'reading-display';
    select.setAttribute('aria-label',title);
    modes.forEach((mode,i) => select.add(new Option(options[i]+(i===2?' (OLED)':''),mode)));
    select.value = root.dataset.display;
    select.onchange = () => {
      apply(select.value);
      try { localStorage.setItem(key,select.value); } catch {}
    };
    label.append(select);
    return label;
  }
  return {control, title: lang=>labels[lang].split('|')[0]};
})();
