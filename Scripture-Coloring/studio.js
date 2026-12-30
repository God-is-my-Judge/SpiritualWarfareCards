'use strict';
const $=id=>{ return (document.getElementById(id));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
const paths={
 grip:'M5 8h.1M12 8h.1M19 8h.1M5 16h.1M12 16h.1M19 16h.1',
 sliders:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z',
 pan:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 gradient:'M3 5h18v14H3zM6 7v10M8 7v10M11 7v10M15 7v10',
 texture:'M5 6h.1M12 6h.1M19 6h.1M8 12h.1M15 12h.1M5 18h.1M12 18h.1M19 18h.1',
 brush:'M8 14 18 3q3-2 3 2L11 16M9 14Q4 13 3 21q8 0 8-5z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.7 2.48Q12 12.5 12 14M12 17h.01',
 print:'M6 8V3h12v5M6 17H4q-2 0-2-2v-5q0-2 2-2h16q2 0 2 2v5q0 2-2 2h-2M6 14h12v7H6zM18 11h.3',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 open:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
 redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
 erase:'m3 13 10-10q1-1 2 0l6 6q1 1 0 2L11 21H9l-6-6q-1-1 0-2M8 8l8 8M11 21h10',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
 down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',
 check:'m5 12 4.5 4.5L19 7',
 dropper:'m14 6 3-3a2.8 2.8 0 0 1 4 4l-3 3M12 5l7 7m-5-5L4 17l-1 4 4-1 10-10',
 picture:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 5-6 4 4M11 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 paint:'m4 11 8-8 9 9-8 8zM4 11h17M5 2l7 7M20 16q-4 5 0 5t0-5',
 spark:'M11 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9M19 2v5m-2.5-2.5h5'
};
const icon=name=>{ return ('<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>');  /* Code by Daniel using ChatGPT December 12, 2026 */ };
for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
const canvas=$('painting'), port=$('viewport'), ctx=canvas.getContext('2d',{alpha:false}), dlg=$('dialog');
let page, pageNo=0,engine, frame, undo=[],redo=[], fills={}, ink='#e36c68', mode='paint', palette=0, hover=0, nav=0, version=0;
let zoom=1, left=0, topY=0, task, toastTimer, warned=false;
function toast(message){
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>{$('toast').hidden=true  /* Code by Daniel using ChatGPT December 12, 2026 */ },2800);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function save(key,value) {
  memory.set(key,value);
  try{localStorage.setItem(storageKey+key,JSON.stringify(value))}catch{
    if(!warned) {warned=true;toast(msg(8))}
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function modal(title,html,wide=false) {
  $('dialogtitle').textContent=title;
  $('content').innerHTML=html;
  dlg.classList.toggle('wide',wide);
  if(!dlg.open) dlg.showModal();
  dlg.scrollTop=0;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
const closeModal=()=>{if(dlg.open)dlg.close() /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('close').onclick=closeModal;
dlg.onclick=e=>{
  if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
function options(title,rows,note=''){
  modal(title,note+rows.map(([label,caption,name],i)=>{ return ('<button id="opt'+i+'" class="option">'+icon(name)+'<span><b>'+label+'</b><small>'+caption+'</small></span></button>');  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join(''));
  rows.forEach((row,i)=>{$('opt'+i).onclick=()=>{closeModal();row[3]()  /* Code by Daniel using ChatGPT December 12, 2026 */ }  /* Code by Daniel using ChatGPT December 12, 2026 */ });
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function getPixels(src,w,h) {
  // Region maps are lossless WebP: decode the file directly, so no browser
  // privacy setting can block or alter a pixel. The canvas is the fallback.
  if(!w&&!h&&window.decodeLosslessWebP){
    return fetch(src).then(r=>{ if(!r.ok)throw Error('HTTP '+r.status); return r.arrayBuffer(); })
      .then(decodeLosslessWebP).catch(()=>canvasPixels(src));
  }
  if(!canvasReadable())return Promise.reject(Error('Canvas readback is blocked'));
  return canvasPixels(src,w,h);
}
function canvasPixels(src,w,h) {
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>{
      try {
        let off=document.createElement('canvas');off.width=w||image.naturalWidth;off.height=h||image.naturalHeight;
        const c=off.getContext('2d',{willReadFrequently:true});
        c.drawImage(image,0,0,off.width,off.height);
        resolve(c.getImageData(0,0,off.width,off.height));
      }catch(err){reject(err)}
      /* Code by Daniel using ChatGPT December 12, 2026 */
    };
    image.onerror=reject;image.src=src;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  });
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function pageButtons(all = false) {
  // One picture with people at most, counting the open page; the rest are restful scenes.
  const featured = ['called-by-name', 'a-clear-way', 'the-bow-in-the-cloud', 'fullness-of-joy', 'rain-on-carmel'];
  const withPeople = new Set(['an-olive-leaf-at-evening', 'count-the-stars', 'my-cup-runs-over', 'seek-your-servant',
    'glory-in-the-highest', 'wrapped-in-cloth', 'exceedingly-great-joy', 'treasures-for-the-child',
    'five-loaves-and-two-fish', 'peace-be-still', 'called-by-name', 'breakfast-on-the-shore']);
  let first = featured.map(key => PAGES.find(scene => scene.key === key)).filter(Boolean);
  if (!all && withPeople.has(page.key) && !first.includes(page)) first = first.map(scene => scene.key === 'called-by-name' ? PAGES.find(s => s.key === 'a-river-in-eden') : scene);
  const choices = all ? (inBookOrder() ? bookOrder() : [...new Set([...first, ...PAGES])]) : [...new Set([page, ...first])];
  return choices.map(item => {
    const i = PAGES.indexOf(item);
    const heading = titleOf(i);
    const selected = readingEdition(item);
    const reference = voicesOf(currentReading(item)).map(v => v.passage + ' · ' + selected.short).join('\n');
    const label = htmlSafe(heading + ' · ' + reference);
    return '<button class="page" title="' + label + '" aria-label="' + label + '" data-page="' + i +
      '" aria-current="' + (i === pageNo) + '"><img loading="lazy" src="' + item.thumb +
      '" alt=""><span>' + htmlSafe(heading) + '<small lang="' + selected.lang + '" dir="' +
      dirFor(selected.lang) + '">' + htmlSafe(reference) + '</small></span>' +
      (i === pageNo ? icon('check') : '') + '</button>';
  }).join('');
}
let start=null,stroke=null,endpoint=0,pair=['#e36c68','#ffe6b4'],protectedCells=new Set(),sampleFrom='paint';
const materialLabels = {
  mg:['Safidy fanampiny','Pensilihazo miloko','Pastely malefaka','Goasy','Ampidiro amin’ny pirinty'],
  km:['ការកំណត់បន្ថែម','ខ្មៅដៃពណ៌','ដីសពណ៌ទន់','ពណ៌ទឹកក្រាស់','ដាក់បញ្ចូលពេលបោះពុម្ព'],
  vi:['Cài đặt thêm','Chì màu','Phấn tiên mềm','Màu bột','Kèm khi in'],
  ha:['Ƙarin saituna','Fensirin launi','Alli mai laushi','Fenti mai kauri','Haɗa a bugawa'],
  "id":["Pengaturan lain","Pensil warna","Pastel lembut","Cat gouache","Sertakan saat mencetak"],
  "zh-Hans":["更多设置","彩色铅笔","软粉彩","水粉","打印时包含这段经文"],
  "ur-Arab":["مزید ترتیبات","رنگین پنسل","نرم پیسٹل","گاڑھا آبی رنگ","پرنٹ میں شامل کریں"],
  "ja":["その他の設定","色鉛筆","ソフトパステル","不透明水彩","印刷に含める"],
  "ko":["추가 설정","색연필","소프트 파스텔","과슈","인쇄물에 포함"],
  "am":["ተጨማሪ ቅንብሮች","ባለቀለም እርሳስ","ለስላሳ ፓስቴል","ወፍራም የውኃ ቀለም","ሲታተም ይካተት"],
  "yo":["Àwọn ètò mìíràn","Pẹ́ńsù aláwọ̀","Pásítẹ́lì rírọ̀","Àwọ̀ omi tó nípọn","Fi kún un nígbà títẹ̀ sí ìwé"],
  en:['More settings','Colored pencil','Soft pastel','Gouache','Include in printout'],
  es:['Más ajustes','Lápiz de color','Pastel suave','Gouache','Incluir al imprimir'],
  fr:['Plus de réglages','Crayon de couleur','Pastel tendre','Gouache','Inclure à l’impression'],
  de:['Weitere Einstellungen','Buntstift','Weichpastell','Gouache','Beim Drucken einfügen'],
  ru:['Другие настройки','Цветной карандаш','Мягкая пастель','Гуашь','Включить в печать'],
  fa:['تنظیمات بیشتر','مداد رنگی','پاستل نرم','گواش','در نسخهٔ چاپی بیاید'],
  ar:['إعدادات إضافية','قلم تلوين','باستيل ناعم','غواش','تضمين في الطباعة'],
  'zh-Hant':['更多設定','色鉛筆','軟粉彩','不透明水彩','列印時包含這段經文'],
  pt:['Mais configurações','Lápis de cor','Pastel seco','Guache','Incluir na impressão'],
  tl:['Iba pang setting','Lapis na pangkulay','Malambot na pastel','Guwas','Isama sa pag-print'],
  ilo:['Dadduma pay a setting','Koloran a lapis','Nalumek a pastel','Gouache','Iraman iti pannakaimprenta'],
  ceb:['Dugang nga mga setting','Lapis nga dekolor','Humok nga pastel','Gouache','Iapil sa pag-imprinta'],
  hil:['Dugang nga mga setting','Lapis nga de kolor','Mahumok nga pastel','Gouache','Ilakip sa pag-imprenta'],
  sw:['Mipangilio zaidi','Penseli ya rangi','Pasteli laini','Gouache','Jumuisha katika uchapishaji'],
  hi:['अधिक सेटिंग','रंगीन पेंसिल','नरम पेस्टल','गुआश','प्रिंट में शामिल करें'],
  'ur-Deva':['मज़ीद सेटिंग्स','रंगीन पेंसिल','नर्म पेस्टल','गुआश','प्रिंट में शामिल करें'],
  mr:['आणखी सेटिंग्ज','रंगीत पेन्सिल','मऊ पेस्टल','ग्वाश','छपाईत समाविष्ट करा'],
  pa:['ਹੋਰ ਸੈਟਿੰਗਾਂ','ਰੰਗਦਾਰ ਪੈਨਸਿਲ','ਨਰਮ ਪੇਸਟਲ','ਗੁਆਸ਼','ਪ੍ਰਿੰਟ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰੋ'],
  gu:['વધુ સેટિંગ્સ','રંગીન પેન્સિલ','નરમ પેસ્ટલ','ગ્વાશ','પ્રિન્ટમાં સામેલ કરો'],
  bn:['আরও সেটিংস','রঙিন পেনসিল','নরম প্যাস্টেল','গোয়াশ','প্রিন্টে অন্তর্ভুক্ত করুন'],
  ml:['കൂടുതൽ ക്രമീകരണങ്ങൾ','നിറപ്പെൻസിൽ','സോഫ്റ്റ് പാസ്റ്റൽ','ഗ്വാഷ്','പ്രിന്റിൽ ഉൾപ്പെടുത്തുക'],
  ta:['மேலும் அமைப்புகள்','வண்ணப் பென்சில்','மென்மையான பாஸ்டல்','குவாஷ்','அச்சில் சேர்க்கவும்'],
  te:['మరిన్ని సెట్టింగ్‌లు','రంగు పెన్సిల్','మృదువైన పాస్టెల్','గ్వాష్','ముద్రణలో చేర్చండి'],
  kn:['ಇನ್ನಷ್ಟು ಸೆಟ್ಟಿಂಗ್‌ಗಳು','ಬಣ್ಣದ ಪೆನ್ಸಿಲ್','ಮೃದು ಪಾಸ್ಟೆಲ್','ಗ್ವಾಶ್','ಮುದ್ರಣದಲ್ಲಿ ಸೇರಿಸಿ'],
  or:['ଅଧିକ ସେଟିଂସ୍','ରଙ୍ଗିନ ପେନସିଲ୍','ନରମ ପାଷ୍ଟେଲ୍','ଗୁଆଶ୍','ମୁଦ୍ରଣରେ ସାମିଲ କରନ୍ତୁ'],
  as:['অধিক ছেটিংছ','ৰঙীন পেঞ্চিল','কোমল পেষ্টেল','গোৱাশ্ব','প্ৰিণ্টত অন্তৰ্ভুক্ত কৰক']
};
for(const [lang, labels] of Object.entries(materialLabels)){
  ['moreSettings','pencil','pastel','gouache','printReading'].forEach((key,i)=>{ui[lang][key]=labels[i]});
}
// The two CSB/LSB decks share the painter's default English edition.
const bible = () => $('translation').value === 'featured' ? featuredEdition(page) : editionById($('translation').value);
const edition=()=>{ return (bible().short); /* Code by Daniel using ChatGPT December 12, 2026 */ };
const credit=()=>{ return (bible().credit); /* Code by Daniel using ChatGPT December 12, 2026 */ };
function promptsFor(scene) {
  const study = WORLD_STUDIES.languages[locale];
  const prompts = study?.prompts?.[scene.key];
  if (prompts) return {labels:study.labels, paint:prompts[0], prayer:prompts[1]};
  const reading = currentReading(scene);
  if (reading.paint) return {labels:['Try a color','With Jesus'], paint:reading.paint, prayer:reading.prayer};
  // Deliberate bilingual visits keep the selected Bible, including its own script.
  if (reading.voices) {
    const feature = SELAH_READINGS.features[scene.key];
    return {labels:['Try a color','With Jesus'], paint:feature.paint, prayer:feature.prayer};
  }
  return null;
}

function voiceMarkup(voice, b) {
  const lang = ' lang="'+b.lang+'" dir="'+dirFor(b.lang)+'"';
  return '<blockquote'+lang+'>'+htmlSafe(voice.quote)+'</blockquote><div class="citation"'+lang+'><i></i>'+
    link(voice.source, voice.passage + ' · ' + b.short)+'<i></i></div>';
}

function promptMarkup(prompts, index) {
  return '<p class="invitation"><strong>'+htmlSafe(prompts.labels[index])+'</strong>'+
    htmlSafe(index ? prompts.prayer : prompts.paint)+'</p>';
}

function setReadingOpen(open) {
  $('readingToggle').setAttribute('aria-expanded',String(open));
  if (open) $('readingPanel').scrollTop = 0;
}
$('readingToggle').onclick = () => setReadingOpen($('readingToggle').getAttribute('aria-expanded') !== 'true');

function lessonFor(p){
  const d=lessons[locale]?.[p.key];
  if(p.guideNumber && WORLD_STUDIES.languages[locale]){
    return {title:titleOf(PAGES.indexOf(p)), look:WORLD_STUDIES.languages[locale].light,
      steps:[t('tap'), t('blend'), t('stroke')], colors:p.lesson.colors};
  }
  if(!d)return p.lesson;
  return {title:titleOf(PAGES.indexOf(p)),look:d[0],steps:d.slice(1,4),colors:p.lesson.colors};
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function refText(p){
  const prompts = promptsFor(p);
  if (prompts) return prompts.prayer;
  if(lessons[locale]?.[p.key])return lessons[locale][p.key][4];
  if(bible().id!=='web'&&p.key==='risen')return 'What does the empty tomb remind you about Jesus’ promises?';
  if(bible().id!=='web'&&p.key==='honey')return 'Which of God’s words would you like to linger over today?';
  return p.reflection;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function showText(){
  const selector = $('translation');
  for (const option of selector.options) {
    if (option.value === 'featured') continue;
    option.disabled = !scriptureFor(page, editionById(option.value));
  }
  selector.value = followFeatured ? 'featured' : readingEdition(page).id;
  const b=bible();
  const pair = needsCompanion() && reviewedPair();
  if (pair) preparePrintCompanion(pair.next);
  const gallery = $('gallery-link');
  if (gallery) {
    gallery.href = selahLink(gallery.pathname,page);
    gallery.title = t('pages') + ' · ' + t('all') + ' (' + PAGES.length + ')';
    gallery.setAttribute('aria-label', gallery.title);
  }
  const back = $('card-game-link');
  const destination = followFeatured ? b : preferredEdition;
  back.search = '?edition=' + encodeURIComponent(deckForBible(destination.id));
  back.lang = destination.lang;
  for (const link of document.querySelectorAll('.offline-links a')) {
    link.dataset.offline = deckForBible(destination.id);
    link.dataset.ui = locale;
    link.dataset.bible = followFeatured ? 'featured' : destination.id;
    const single = link.pathname.endsWith('Selah-Rain.zip');
    link.textContent = t('download') + ' · ZIP · ' + (single ? titleOf(PAGES.findIndex(p=>p.key==='rain-on-carmel')) + ' · 2.3 MB' : t('all') + ' (37) · 46.3 MB');
  }
  const labels = PRAYER_LABELS[destination.lang] || PRAYER_LABELS.en;
  const prayerDesk = $('prayer-desk-link');
  prayerDesk.search = '?deck=' + encodeURIComponent(deckForBible(destination.id));
  prayerDesk.lang = destination.lang;
  $('prayer-desk-text').textContent = labels.title;
  $('journey-link').search = prayerDesk.search;
  $('journey-link').lang = destination.lang;
  $('journey-label').textContent = labels.memory;
  $('card-game-text').textContent = labels.back + ' · ' +
    (destination.lang === 'en' && destination.id !== 'kjv' ? 'English' : destination.short);
  const reading = currentReading(page);
  const [first,...more] = voicesOf(reading);
  $('verse').textContent = first.quote;
  $('verseRef').textContent = first.passage + ' · ' + b.short;
  $('verseRef').href = first.source;
  for (const id of ['verse','verseRef']) { $(id).lang=b.lang; $(id).dir=dirFor(b.lang); }
  $('moreVoices').innerHTML = more.map(v => voiceMarkup(v,b)).join('');
  const prompts = promptsFor(page);
  $('quietPrompts').innerHTML = prompts ? promptMarkup(prompts,1)+promptMarkup(prompts,0) :
    '<p class="invitation">'+htmlSafe(refText(page))+'</p>';
  const context = reading.context;
  $('readingContext').hidden = !context;
  if(context){
    $('contextRef').textContent=t('read')+' · '+context.passage;
    $('contextVerse').textContent=context.quote;
    $('contextVerse').lang=b.lang;$('contextVerse').dir=dirFor(b.lang);
    $('contextLink').href=context.source;$('contextLink').textContent=context.passage+' · '+b.short+' ↗';
  }
  $('credit').dir='auto';$('credit').lang=b.lang;$('credit').innerHTML=linkedCredit(b);
  $('translation').title=b.name;
  $('translation').lang=b.lang;
  $('translation').dir=dirFor(b.lang);
  $('pages').innerHTML=pageButtons();bindPages($('pages'));
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function allLabels(){
  updateMaterials();
  document.documentElement.lang=locale;document.documentElement.dir=dirFor(locale);
  document.title='Selah · '+t('tag');
  for(const el of document.querySelectorAll('[data-word]'))el.textContent=t(el.dataset.word);
  const featuredOption = $('translation').querySelector('[value="featured"]');
  if(featuredOption) {
    featuredOption.lang = locale;
    featuredOption.textContent = locale === 'en' ? 'Artist’s selection' : WORLD_STUDIES.languages[locale].featured + ' · EN';
  }
  $('browse').querySelector('span').textContent = t('all') + ' (' + PAGES.length + ')';
  const controls={readingToggle:'read',paletteCard:'colors',language:'language',translation:'edition',help:'help',download:'download',print:'print',choose:'pages',reset:'reset',undo:'undo',redo:'redo',erase:'erase',focus:'focus',close:'cancel',out:'out',in:'in',scale:'resetZoom',fclose:'exit',fundo:'undo',fredo:'redo',ferase:'erase',compact:'min',fminus:'out',fplus:'in',ffit:'resetZoom',fcolor:'colors',grip:'drag',moretools:'advanced',pan:'stroke',sample:'sample',focusbar:'colors',palettes:'colors',outline:'fine',colors:'colors',swap:'gradient'};
  for(const [id,k] of Object.entries(controls)){
    $(id).setAttribute('aria-label',t(k));$(id).title=t(k);
  }
  $('pan').title=msg(10);$('pan').setAttribute('aria-label',msg(10));$('swap').title=msg(12);$('swap').setAttribute('aria-label',msg(12));
  $('tips').textContent=t('tap')+' '+t('stroke');
  $('palettes').innerHTML=t('palettes').split(' / ').map((label,i)=>{ return ('<option value="'+i+'">'+htmlSafe(label)+'</option>'); /* Code by Daniel using ChatGPT December 12, 2026 */ }).join('');
  $('palettes').value=palette;
  $('classic').textContent=locale==='en'?'Open the original watercolor edition ↗':'Selah · '+t('wash')+' (EN) ↗';
  if(page){
    $('title').textContent=titleOf(pageNo);canvas.setAttribute('aria-label',locale==='en'?page.description:titleOf(pageNo));
    showText();panel();drawSwatches();report();
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function initLanguages(){
  const locales=Object.keys(ui);
  $('language').innerHTML=locales.map(code=>'<option lang="'+code+'" dir="'+dirFor(code)+'" value="'+code+'">'+htmlSafe(ui[code].name)+'</option>').join('');
  $('translation').innerHTML='<option value="featured" lang="en">Artist’s selection</option>'+locales.map(code=>{
    const items=editions.filter(e=>{ return (e.lang===code); /* Code by Daniel using ChatGPT December 12, 2026 */ });
    if(!items.length)return '';
    return '<optgroup lang="'+code+'" dir="'+dirFor(code)+'" label="'+htmlSafe(ui[code].name)+'">'+items.map(e=>'<option value="'+e.id+'">'+htmlSafe(e.name)+'</option>').join('')+'</optgroup>';
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }).join('');
  $('language').value=locale;
  $('translation').value=(linkedEdition || savedEdition).id;
  $('language').onchange=()=>{
    const prior=locale;locale=$('language').value;
    // Follow a matched language pair. An explicitly bilingual setup stays mixed.
    if(preferredEdition.lang===prior || followFeatured){
      const candidate=editions.find(e=>{ return (e.lang===locale); /* Code by Daniel using ChatGPT December 12, 2026 */ });
      if(candidate) { preferredEdition=candidate; followFeatured=locale==='en'; }
    }
    rememberLanguageChoices();
    allLabels();
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
  $('translation').onchange=()=>{
    followFeatured = $('translation').value === 'featured';
    if(!followFeatured) preferredEdition = bible();
    rememberLanguageChoices();showText();
  };
  allLabels();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function rememberLanguageChoices() {
  save('language', locale);
  save('edition', followFeatured ? 'featured' : preferredEdition.id);
  // A manual choice should still win when this linked visit is reloaded.
  const url = new URL(location.href);
  for (const name of ['deck','edition','lang','bible']) url.searchParams.delete(name);
  if(SiteLanguage.resolve(url.hash.slice(1)))url.hash='';
  url.searchParams.set('lang',locale);
  if (!followFeatured) {
    const key = deckForBible(preferredEdition.id);
    url.searchParams.set('deck',key);
    url.searchParams.set('bible',preferredEdition.id);
    SiteLanguage.remember(key);
  } else {
    url.searchParams.set('bible','featured');
    SiteLanguage.remember(locale);
  }
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
}
const msg=k=>{ return (SELAH_LANGUAGES.messages[locale][k]); /* Code by Daniel using ChatGPT December 12, 2026 */ };

$('outline').value=['fine','full','off'].includes(load('lines'))?load('lines'):'fine';
$('outline').onchange=()=>{save('lines',$('outline').value);redraw()  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('advanced').checked=false;
$('printContext').checked=load('printContext')===true;
$('printContext').onchange=()=>save('printContext',$('printContext').checked);
const materials = ['wash','pencil','pastel','gouache','grain','stipples','weave'];
const storedMaterials = load('materials');
const enabledMaterials = new Set(Array.isArray(storedMaterials)
  ? materials.filter(kind=>storedMaterials.includes(kind)) : ['wash']);
let selectedMaterial = load('material') || 'wash';

function updateMaterials(){
  const available=materials.filter(kind=>enabledMaterials.has(kind));
  if(!enabledMaterials.has(selectedMaterial)) selectedMaterial=available[0];
  const select=$('pattern');
  select.replaceChildren(...available.map(kind=>new Option(t(kind),kind)));
  if(selectedMaterial) select.value=selectedMaterial;
  $('texture').hidden=!available.length;
  $('materialOptions').replaceChildren(...materials.map(kind=>{
    const label=document.createElement('label'), input=document.createElement('input');
    input.type='checkbox';input.value=kind;input.checked=enabledMaterials.has(kind);
    const chip=document.createElement('canvas');
    chip.width=92;chip.height=26;chip.setAttribute('aria-hidden','true');
    const ctx=chip.getContext('2d'), image=ctx.createImageData(chip.width,chip.height);
    for(let y=0;y<chip.height;y++)for(let x=0;x<chip.width;x++){
      const m=textureCoverage(kind,x+47,y+31), i=4*(y*chip.width+x);
      image.data[i]=251-170*m;image.data[i+1]=249-141*m;image.data[i+2]=239-136*m;image.data[i+3]=255;
    }
    ctx.putImageData(image,0,0);
    label.append(input,chip,document.createTextNode(t(kind)));
    return label;
  }));
}
$('pattern').onchange=()=>{selectedMaterial=$('pattern').value;save('material',selectedMaterial)};
$('materialOptions').onchange=e=>{
  const kind=e.target.value;
  if(e.target.checked)enabledMaterials.add(kind);else enabledMaterials.delete(kind);
  save('materials',[...enabledMaterials]);
  updateMaterials();
  $('materialOptions').querySelector('input[value="'+kind+'"]').focus();
  save('material',selectedMaterial || '');
  if(!enabledMaterials.size && mode==='texture')setMode('paint');
};
const idTools=['paint','gradient','texture','brush','protect','study'];
const hints={
  paint:'Tap one shape to fill it. Filling it again replaces its color and any marks.',
  gradient:'Choose Start and End colors below. Tap two points in one shape or drag between them.',
  brush:'Draw inside a shape. Each stroke stays within the boundary where it starts. Use two fingers to pan.',
  texture:'Pick a tint and tap a shape. Each tap adds another translucent layer.',
  protect:'Tap shapes to lock or unlock them. Stripes stay off your finished picture.',
  study:'Tap a shape to copy that part of the AI watercolor example.',
  sample:'Tap a painted area to sample the exact color under your pointer.',
  erase:'Tap one shape to clear its color and marks.'
};
function settings(){
  const whole=+$('width').value===100;
  $('band').textContent=whole?t('whole'):radius()+' px';
  $('edge').textContent=whole?'—':$('fade').value+'%';$('fade').disabled=whole;
  $('strength').textContent=$('opacity').value+'%';$('px').textContent=$('size').value+' px';
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function radius(){const r=+$('width').value;return r===100?0:Math.round(3+r*r*.06)  /* Code by Daniel using ChatGPT December 12, 2026 */ }
for(const id of ['width','fade','size','opacity'])$(id).oninput=settings;
function panel(){
  const active=$('advanced').checked;
  $('advancedTools').hidden=!active;
  for(const id of idTools)$(id).setAttribute('aria-pressed',mode===id);
  for(const key of ['erase','ferase','sample'])$(key).setAttribute('aria-pressed',mode===(key==='sample'?'sample':'erase'));
  $('gradbox').hidden=mode!=='gradient';$('cancelPoint').hidden=!start;
  $('brushbox').hidden=mode!=='brush';$('texturebox').hidden=mode!=='texture';
  $('tintbox').hidden=mode!=='texture'&&mode!=='brush';
  $('unlock').hidden=!protectedCells.size;
  $('unlock').textContent=t('clear')+' '+protectedCells.size;
  const helpText={paint:t('tap'),gradient:t('blend'),brush:t('stroke'),texture:t('tint'),protect:t('mask'),study:msg(11),sample:t('sample'),erase:t('erase')};
  $('hint').textContent=start?msg(5):(locale==='en'?hints[mode]:helpText[mode]);
  $('erasing').hidden=mode==='paint';
  $('erasing').textContent=mode==='gradient'?msg(start?5:4):mode==='brush'?t('brush')+' · '+$('size').value+' px':t(mode);
  canvas.style.cursor=panOnly?'grab':mode==='erase'?'cell':'crosshair';
  $('fcolor').firstElementChild.style.background=ink;
  $('fcolor').setAttribute('aria-label',(mini?t('colors'):t('min'))+' · '+ink);
  ['first','second'].forEach((id,i)=>{
    $(id).setAttribute('aria-pressed',endpoint===i);$(id).firstElementChild.style.background=pair[i];
    $(id).title=pair[i];
    /* Code by Daniel using ChatGPT December 12, 2026 */
  });
  settings();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function setMode(m){
  if(m==='texture' && !enabledMaterials.size)m='paint';
  if(m!==mode||m==='gradient'){start=null;stroke=null}
  if(m==='gradient'&&mode!=='gradient'){endpoint=0;pair[0]=ink;if(pair[1]===ink)pair[1]=colors().find(c=>{ return (c!==ink);  /* Code by Daniel using ChatGPT December 12, 2026 */ })}
  mode=m;panOnly=false;$('pan').setAttribute('aria-pressed',false);panel();drawSwatches();queueDraw();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
for(const id of idTools)$(id).onclick=()=>{ return (setMode(mode===id?'paint':id));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('advanced').onchange=()=>{if(!$('advanced').checked)protectedCells.clear();setMode('paint')  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('erase').onclick=$('ferase').onclick=()=>{ return (setMode(mode==='erase'?'paint':'erase'));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('sample').onclick=()=>{
  if(mode==='sample')return setMode(sampleFrom);
  sampleFrom=['gradient','texture','brush'].includes(mode)?mode:'paint';
  setMode('sample');
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
$('unlock').onclick=()=>{protectedCells.clear();panel();redraw()  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('cancelPoint').onclick=()=>{start=null;panel();redraw()  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('size').onchange=panel;
function selectEnd(i){endpoint=i;ink=pair[i];panel();drawSwatches()  /* Code by Daniel using ChatGPT December 12, 2026 */ }
$('first').onclick=()=>{ return (selectEnd(0));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('second').onclick=()=>{ return (selectEnd(1));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('swap').onclick=()=>{pair.reverse();selectEnd(endpoint)  /* Code by Daniel using ChatGPT December 12, 2026 */ };
function overlay(id,op){
  const old=fills[id];
  return {base:old?.base??old??'#ffffff',ops:[...(old?.ops||[]),op]};
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function act(id,remove=false,pt){
  if(!engine||!id)return;
  const [x,y]=pt||page.targets[id-1];
  if(mode==='protect'&&!remove){
    if(protectedCells.has(id))protectedCells.delete(id);else protectedCells.add(id);
    panel();redraw();return;
  }
  if(mode==='sample'&&!remove){
    if(!fills[id])return toast(msg(1));
    const chosen=toHex(engine.color(x,y));
    const pick=endpoint,prior=pair.slice();
    setMode(sampleFrom);if(sampleFrom==='gradient'){pair=prior;selectEnd(pick)}
    chooseColor(chosen);return;
  }
  if(protectedCells.has(id))return toast(msg(2));
  const next={...fills};
  if(remove||mode==='erase')delete next[id];
  else if(mode==='gradient'){
    if(!start){start={id,x,y};panel();redraw();return}
    if(id!==start.id)return toast(msg(3));
    if(Math.hypot(x-start.x,y-start.y)<2)return toast(msg(3));
    const op={type:mode,a:pair[0],b:pair[1],line:[start.x,start.y,x,y],width:radius(),fade:+$('fade').value/100};
    next[id]=op.width?overlay(id,op):{base:'#ffffff',ops:[op]};
    start=null;panel();
  }else if(mode==='texture')next[id]=overlay(id,{type:mode,kind:$('pattern').value,ink,opacity:+$('opacity').value/100});
  else if(mode==='brush')next[id]=overlay(id,penOp([x,y]));
  else next[id]=mode==='study'?'@':ink;
  if(next[id]!==fills[id])commit(next);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function penOp(pts){return {type:'brush',pts,size:+$('size').value,opacity:+$('opacity').value/100,ink}  /* Code by Daniel using ChatGPT December 12, 2026 */ }

function bindPages(el) {
  el.querySelectorAll('[data-page],#randomScene').forEach(b=>{ return (b.onclick=()=>{
    closeModal();
    const n = b.id === 'randomScene' ? Math.floor(Math.random()*PAGES.length) : Number(b.dataset.page);
    history.replaceState(null, '', '#' + PAGES[n].key);
    openPage(n);
    if(innerWidth<941) window.scrollTo({top:0,behavior:'instant'});
    /* Code by Daniel using ChatGPT December 12, 2026 */
  });  /* Code by Daniel using ChatGPT December 12, 2026 */ });
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('choose').onclick=()=>{
  const random = PAGES.length > 1 ? '<button class="page" id="randomScene">'+
    '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M3 6h2c5 0 7 12 12 12h4m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-8 2-1h4m-3-3 3 3-3 3"/></svg></i>'+
    '<span>'+htmlSafe(t('random'))+'</span></button>' : '';
  modal(t('pages') + ' · ' + PAGES.length, '<div class="scene-picker">' + random + pageButtons(true) + '</div>', true);
  bindPages($('content'));
};
$('browse').onclick=()=>($('gallery-link') || $('choose')).click();
const validColor=s=>{ return (/^#[0-9a-f]{6}$/i.test(s));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
async function openPage(n) {
  const request=++version;
  setReadingOpen(false);
  $('readingContext').open=false;
  page=PAGES[n];pageNo=n;engine=null;nav=0;hover=0;undo=[];redo=[];fills={};fit();
  $('loading').hidden=false;$('loading').textContent=msg(0);
  $('title').textContent=titleOf(pageNo);
  showText();
  canvas.setAttribute('aria-label',locale==='en'?page.description:titleOf(pageNo));
  palette=page.palette;
  start=stroke=null;protectedCells.clear();pointers.clear();
  const state=savedDrawing(page);
  if(Number.isInteger(state.palette)&&PALETTES[state.palette])palette=state.palette;
  $('palettes').value=palette;
  ink=validColor(state.ink)?state.ink:colors()[2];
  pair=[ink,colors()[0]];endpoint=0;setMode('paint');report();
  try{
    const [map,art]=await Promise.all([getPixels(page.map),getPixels(page.art,1536,1024).catch(()=>{ return (null);  /* Code by Daniel using ChatGPT December 12, 2026 */ })]);
    if(request!==version)return;
    $('study').disabled=!art;
    engine=new Painter(map,art||{data:new Uint8ClampedArray(1536*1024*4).fill(255)},page.targets.length,Boolean(page.mapVersion),page.weatherMarks);
    frame=ctx.createImageData(engine.w,engine.h);
    for(const [id,hex] of Object.entries(state.fills||{}))if(+id>0&&+id<=engine.count&&(validColor(hex)||hex==='@'||(Array.isArray(hex?.ops)&&(validColor(hex.base)||hex.base==='@'))))fills[id]=hex;
    save('last',page.key);
    $('loading').hidden=true;refresh();
  }catch(error){
    if(request!==version)return;
    console.error(error);engine=null;$('loading').textContent=msg(15);
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function redraw(){
  if(!engine)return;
  ctx.putImageData(engine.render(frame,fills,$('outline').value,hover,protectedCells,false,stroke),0,0);
  if(start){
    const radius=Math.max(4,17/zoom);
    ctx.beginPath();ctx.arc(start.x,start.y,radius,0,2*Math.PI);
    ctx.fillStyle=pair[0];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=7/zoom;ctx.stroke();
    ctx.lineWidth=3/zoom;ctx.strokeStyle='#18352d';ctx.stroke();
  }
  if(nav){
    const [x,y]=page.targets[nav-1];
    ctx.beginPath();ctx.arc(x,y,18,0,2*Math.PI);ctx.strokeStyle='white';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#214f40';ctx.lineWidth=4;ctx.stroke();
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function queueDraw(){if(!task)task=requestAnimationFrame(()=>{task=null;redraw()  /* Code by Daniel using ChatGPT December 12, 2026 */ })  /* Code by Daniel using ChatGPT December 12, 2026 */ }
function report(){
  const count=Object.keys(fills).length;
  $('undo').disabled=$('fundo').disabled=!undo.length;
  $('redo').disabled=$('fredo').disabled=!redo.length;
  $('reset').disabled=!count;
  for(const key of ['print','download','inspire','sample','erase','focus']) $(key).disabled=!engine;
  $('progress').textContent=engine?count+' / '+engine.count:'';
  $('status').textContent=$('progress').textContent;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function storePage(){if(engine)save(drawingKey(page),{fills,ink,palette})  /* Code by Daniel using ChatGPT December 12, 2026 */ }
function refresh(){
  report();redraw();storePage();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function commit(next) {
  const done=Object.keys(fills).length===engine.count;
  undo.push(fills);if(undo.length>200)undo.shift();redo=[];fills=next;hover=0;refresh();
  if(!done&&Object.keys(fills).length===engine.count)toast(msg(9));
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function rewind(from,to){
  if(!from.length)return;
  start=stroke=null;panel();to.push(fills);fills=from.pop();hover=0;refresh();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('undo').onclick=$('fundo').onclick=()=>{ return (rewind(undo,redo));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('redo').onclick=$('fredo').onclick=()=>{ return (rewind(redo,undo));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('reset').onclick=()=>{ return (options(msg(6),[
 [t('clear'),msg(7),'reset',()=>{ start=stroke=null;protectedCells.clear();panel();return (commit({}));  /* Code by Daniel using ChatGPT December 12, 2026 */ }],
 [t('cancel'),'','paint',()=>{  /* Code by Daniel using ChatGPT December 12, 2026 */ }]
]));  /* Code by Daniel using ChatGPT December 12, 2026 */ };

const colors=()=>{ return (PALETTES[palette][1].split(' ').map(h=>{ return ('#'+h);  /* Code by Daniel using ChatGPT December 12, 2026 */ }));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
const toHex=rgb=>{ return ('#'+rgb.map(c=>{ return (Math.round(c).toString(16).padStart(2,'0'));  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join(''));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
const asRgb=h=>{ return (h.substring(1).match(/../g).map(s=>{ return (parseInt(s,16));  /* Code by Daniel using ChatGPT December 12, 2026 */ }));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
function chooseColor(value){
  ink=value.toLowerCase();
  if(mode==='gradient')pair[endpoint]=ink;
  if(!['gradient','brush','texture'].includes(mode))setMode('paint');
  panel();storePage();drawSwatches();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function colorName(color){
  if(locale!=='en')return t('colors');
  const [h,s,l]=hueValues(color);
  if(l>=97)return 'White';
  if(l<=6)return 'Black';
  if(s<10)return (l>50?'Light ':'Dark ')+'gray';
  let family=h<12||h>348?'red':h<40?(l<46?'brown':'orange'):h<66?'yellow':h<97?'yellow green':h<158?'green':h<190?'teal':h<245?'blue':h<280?'violet':h<315?'purple':'rose';
  if(l>70&&family==='red')family='pink';
  return (l>=76?'Light ':l<38?'Deep ':'')+family;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function swatchGrid(){
  return colors().map(color=>{
    const [r,g,b]=asRgb(color), check=(r*.3+g*.59+b*.11)>160?'#153c30':'white';
    return '<button class="swatch" style="--swatch:'+color+';color:'+check+'" data-color="'+color+'" aria-label="'+colorName(color)+' '+color+'" aria-pressed="'+(color===ink)+'" title="'+colorName(color)+' · '+color+'">'+icon('check')+'</button>';
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }).join('');
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function bindSwatches(el,inModal=false){
  el.querySelectorAll('[data-color]').forEach(button=>{ return (button.onclick=()=>{
    const active=button.matches(':focus-visible');
    chooseColor(button.dataset.color);
    if(inModal)closeModal();
    else if(active)$('colors').querySelector('[aria-pressed=true]').focus();
    /* Code by Daniel using ChatGPT December 12, 2026 */
  });  /* Code by Daniel using ChatGPT December 12, 2026 */ });
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function drawSwatches(){
  $('colors').innerHTML=swatchGrid();bindSwatches($('colors'));
  const custom=!colors().includes(ink);
  $('mix').firstElementChild.style.background=custom?ink:'';
  $('mix').setAttribute('aria-pressed',custom);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('palettes').innerHTML=PALETTES.map(([name],i)=>{ return ('<option value="'+i+'">'+name+'</option>');  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join('');
$('palettes').onchange=()=>{palette=Number($('palettes').value);chooseColor(colors()[2])  /* Code by Daniel using ChatGPT December 12, 2026 */ };
function hsl(h,s,l){
  s/=100;l/=100;const a=s*Math.min(l,1-l);
  return toHex([0,8,4].map(n=>{let k=(n+h/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))  /* Code by Daniel using ChatGPT December 12, 2026 */ }));
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function hueValues(hex) {
  let [r,g,b]=asRgb(hex).map(c=>{ return (c/255);  /* Code by Daniel using ChatGPT December 12, 2026 */ }),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn, l=(mx+mn)/2;
  let h=!d?0:mx===r?(g-b)/d:mx===g?(b-r)/d+2:(r-g)/d+4;
  return [Math.round((h*60+360)%360),Math.round(d?100*d/(1-Math.abs(2*l-1)):0),Math.round(100*l)];
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function mix(){
  modal(t('custom'),'<div id="chip"></div>'+[t('hue'),t('sat'),t('light')].map((label,i)=>{ return ('<label class="slider">'+label+'<span id="v'+i+'"></span><input type="range" id="s'+i+'" min="0" max="'+(i?100:360)+'"></label>');  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join('')+'<div class="group"><label for="hex">HEX</label><input spellcheck="false" id="hex" maxlength="7"></div><button id="apply" class="primary">'+htmlSafe(t('apply'))+'</button>');
  const sliders=[$('s0'),$('s1'),$('s2')];let picked=ink;
  function update(hex){
    if(hex)hueValues(hex).forEach((v,i)=>{ return (sliders[i].value=v);  /* Code by Daniel using ChatGPT December 12, 2026 */ });
    const [h,s,l]=sliders.map(a=>{ return (Number(a.value));  /* Code by Daniel using ChatGPT December 12, 2026 */ });
    picked=hex||hsl(h,s,l);
    if(document.activeElement!==$('hex'))$('hex').value=picked.toUpperCase();
    $('chip').style.background=picked;
    $('v0').textContent=h+'°';$('v1').textContent=s+'%';$('v2').textContent=l+'%';
    sliders[0].style.background='linear-gradient(90deg,#f33,#ff3,#3f3,#3ff,#33f,#f3f,#f33)';
    sliders[1].style.background='linear-gradient(90deg,'+hsl(h,0,l)+','+hsl(h,100,l)+')';
    sliders[2].style.background='linear-gradient(90deg,#000,'+hsl(h,s,50)+',#fff)';
    for(const slider of sliders)slider.style.setProperty('--mix',picked);
    $('apply').disabled=false;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  sliders.forEach(slider=>{ return (slider.oninput=()=>{ return (update());  /* Code by Daniel using ChatGPT December 12, 2026 */ });  /* Code by Daniel using ChatGPT December 12, 2026 */ });
  $('hex').oninput=()=>{
    const hex='#'+$('hex').value.replace(/^#/,'');
    if(validColor(hex))update(hex);else $('apply').disabled=true;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
  $('apply').onclick=()=>{chooseColor(picked);closeModal()  /* Code by Daniel using ChatGPT December 12, 2026 */ };
  update(ink);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('mix').onclick=mix;

// Pointer coordinates are tracked in the unscaled viewport. Suppress taps
// after any pinch, cancellation or drag, even when the last finger lifts.
const pointers=new Map();let gesture=null, moved=false;
const clamp=(x,lo,hi)=>{ return (Math.max(lo,Math.min(hi,x)));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
let expanded=false, panOnly=false, box=null, floating=null, mini=false, dragPalette=null, advancedOpen=false;
const dock=$('focusbar');
function transform(){
  if(!box)return;
  [left,topY]=Viewport.pan(box,zoom,left,topY);
  canvas.style.transform='translate3d('+left+'px,'+topY+'px,0) scale('+zoom+')';
  $('ffit').textContent=$('scale').textContent=Math.round(zoom*100)+'%';
  $('fminus').disabled=$('out').disabled=zoom<=1;
  $('fplus').disabled=$('in').disabled=zoom>=6;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function measure(keep){
  const rect=port.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const cx=box&&keep?(box.vw/2-left)/(zoom*box.w):.5;
  const cy=box&&keep?(box.vh/2-topY)/(zoom*box.h):.5;
  box=Viewport.box(rect.width,rect.height,expanded);
  canvas.style.width=expanded?box.w+'px':'100%';
  canvas.style.height=expanded?box.h+'px':'100%';
  left=box.vw/2-zoom*box.w*cx;topY=box.vh/2-zoom*box.h*cy;transform();
  if(expanded)placePalette();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function fit(){zoom=1;measure(false) /* Code by Daniel using ChatGPT December 12, 2026 */ }
function zoomTo(scale,x=box.vw/2,y=box.vh/2){
  const z=clamp(scale,1,6);
  left=x-(x-left)*z/zoom;topY=y-(y-topY)*z/zoom;zoom=z;transform();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('fplus').onclick=$('in').onclick=()=>{ return (zoomTo(zoom*1.4)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('fminus').onclick=$('out').onclick=()=>{ return (zoomTo(zoom/1.4)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('scale').onclick=$('ffit').onclick=fit;
window.addEventListener('resize',()=>{ return (measure(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ });
window.visualViewport?.addEventListener('resize',()=>{ return (measure(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ });
if(typeof ResizeObserver!=='undefined'){
  new ResizeObserver(()=>{ return (measure(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ }).observe(port);
  new ResizeObserver(()=>{if(expanded)placePalette() /* Code by Daniel using ChatGPT December 12, 2026 */ }).observe(dock);
}
function point(e){let r=port.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top} /* Code by Daniel using ChatGPT December 12, 2026 */ }
function coords(pt){return Viewport.image(box,zoom,left,topY,pt.x,pt.y) /* Code by Daniel using ChatGPT December 12, 2026 */ }

function locate(pt){return engine?engine.at(...coords(pt)):0  /* Code by Daniel using ChatGPT December 12, 2026 */ }
function segment(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,d:0};
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function begin(){gesture={...segment(),z:zoom,left,topY}  /* Code by Daniel using ChatGPT December 12, 2026 */ }
function highlight(id){if(hover!==id){hover=id;queueDraw()}  /* Code by Daniel using ChatGPT December 12, 2026 */ }
function addPoint(e){
  const [x,y]=coords(point(e)),pts=stroke.op.pts;
  if(Math.hypot(x-pts.at(-2),y-pts.at(-1))>=1.5)pts.push(x,y);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
canvas.onpointerdown=e=>{
  if(e.button!==0||!engine)return;
  if(nav){nav=0;queueDraw()}
  canvas.setPointerCapture(e.pointerId);
  const pt=point(e),id=locate(pt);
  pointers.set(e.pointerId,pt);moved=pointers.size!==1;begin();highlight(0);
  if(moved){stroke=null;queueDraw();return}
  if(!panOnly&&mode==='brush'&&id){
    if(protectedCells.has(id)){moved=true;toast(msg(2));return}
    stroke={id,op:penOp(coords(pt))};queueDraw();
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){
    if(!panOnly&&!pointers.size&&e.pointerType==='mouse'&&mode!=='brush')highlight(locate(point(e)));
    return;
  }
  pointers.set(e.pointerId,point(e));
  if(stroke){
    const events=e.getCoalescedEvents?.()||[];
    for(const pt of events)addPoint(pt);
    addPoint(e);queueDraw();return;
  }
  const g=segment(),dx=g.x-gesture.x,dy=g.y-gesture.y;
  if(!moved&&Math.hypot(dx,dy)<6)return;
  if(!panOnly&&mode==='gradient'&&!g.d&&!moved){gesture.drag=true;return}
  moved=true;
  zoom=g.d&&gesture.d?clamp(gesture.z*g.d/gesture.d,1,6):gesture.z;
  left=g.x-(gesture.x-gesture.left)*zoom/gesture.z;topY=g.y-(gesture.y-gesture.topY)*zoom/gesture.z;transform();
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
canvas.onpointerleave=()=>{ return (highlight(0));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size){moved=true;begin();return}
  const p=point(e),valid=e.type==='pointerup'&&!moved&&!panOnly;
  if(stroke){
    if(valid)addPoint(e);
    const {id,op}=stroke;stroke=null;
    if(valid)commit({...fills,[id]:overlay(id,op)});else queueDraw();
  }else if(valid){
    if(mode==='gradient'&&gesture.drag&&!start){act(locate(gesture),false,coords(gesture));if(!start){gesture=null;return}}
    if(gesture.drag||Math.hypot(p.x-gesture.x,p.y-gesture.y)<8)act(locate(p),false,coords(p));
  }
  gesture=null;
  /* Code by Daniel using ChatGPT December 12, 2026 */
};

canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey){e.preventDefault();const pt=point(e);zoomTo(zoom*Math.exp(-e.deltaY*.011),pt.x,pt.y)}
  else if(expanded||zoom>1){e.preventDefault();left-=e.deltaX;topY-=e.deltaY;transform()}
  /* Code by Daniel using ChatGPT December 12, 2026 */
},{passive:false});
function placePalette(x,y){
  if(!expanded)return;
  const s=$('safe').getBoundingClientRect();
  dock.style.maxHeight=Math.max(112,s.height-16)+'px';
  dock.style.maxWidth=Math.max(54,s.width-16)+'px';
  const w=dock.offsetWidth,h=dock.offsetHeight;
  const targetX=x??floating?.x??s.right-w-18,targetY=y??floating?.y??s.top+Math.max(12,(s.height-h)*.5);
  const [tx,ty]=Viewport.place(s,w,h,targetX,targetY);
  // In short landscape windows the palette can reach the bottom edge.
  // Keep the disclosure in the larger free space as the visitor drags the palette.
  const center = (s.left + s.right) / 2;
  const coversToggle = ty+h > s.bottom-54 && tx < center+32 && tx+w > center-32;
  const free = tx-s.left > s.right-tx-w ? s.left+36 : s.right-36;
  $('readingToggle').style.left = (coversToggle ? free : center)+'px';
  floating={x:tx,y:ty};
  dock.style.left=tx+'px';dock.style.top=ty+'px';
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function collapse(on){
  const before=dock.getBoundingClientRect();
  mini=on;
  dock.classList.toggle('mini',on);$('fcolor').setAttribute('aria-expanded',!on);
  $('fcolor').setAttribute('aria-label',(on?t('colors'):t('min'))+' · '+ink);
  if(expanded)placePalette(before.right-dock.offsetWidth,before.top);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function floatingOptions(on){
  advancedOpen=on;
  dock.classList.toggle('settings',on);
  $('moretools').setAttribute('aria-pressed',on);
  if(on)$('floatslot').scrollTop=0;
  placePalette();
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function togglePan(on){
  panOnly=on;
  $('pan').setAttribute('aria-pressed',on);
  canvas.style.cursor=on?'grab':mode==='erase'?'cell':'crosshair';
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('pan').onclick=()=>{ return (togglePan(!panOnly)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('moretools').onclick=()=>{ return (floatingOptions(!advancedOpen)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('compact').onclick=()=>{ return (collapse(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
for(const handle of [$('grip'),$('fcolor')]){
  let dragged = false;
  handle.onpointerdown=e=>{
    if(e.button!==0||dragPalette)return;
    dragged = false;
    handle.setPointerCapture(e.pointerId);
    dragPalette={id:e.pointerId,u:e.clientX,v:e.clientY,x:floating.x,y:floating.y};
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
  handle.onpointermove=e=>{
    const a=dragPalette;if(!a||e.pointerId!==a.id)return;
    const dx=e.clientX-a.u,dy=e.clientY-a.v;
    if(!dragged&&Math.hypot(dx,dy)<4)return;
    dragged=true;placePalette(a.x+dx,a.y+dy);
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
  handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{
    const a=dragPalette;if(!a||e.pointerId!==a.id)return;
    dragPalette=null;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
  // Resize after the click so a touch cannot also activate the newly exposed Exit button.
  handle.onclick=e=>{
    if(handle===$('fcolor') && (!dragged || e.detail===0))collapse(!mini);
  };
  handle.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')||!floating)return;
    e.preventDefault();
    const d=e.shiftKey?54:16;
    placePalette(floating.x+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),floating.y+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
    /* Code by Daniel using ChatGPT December 12, 2026 */
  };
}
function expandCanvas(on,native=true){
  if(expanded===on)return;
  pointers.clear();stroke=null;hover=0;gesture=null;
  setReadingOpen(false);
  expanded=on;dragPalette=null;
  document.body.classList.toggle('focus',on);document.documentElement.classList.toggle('immersive',on);
  dock.hidden=!on;
  if(on){
    $('floatslot').appendChild($('paletteCard'));
    if(native&&document.fullscreenEnabled&&document.documentElement.requestFullscreen&&!document.fullscreenElement){
      try{document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{ return (measure(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ })}catch{}
    }
  }else{
    $('paletteHome').prepend($('paletteCard'));
    if(native&&document.fullscreenElement===document.documentElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{ /* Code by Daniel using ChatGPT December 12, 2026 */ });
  }
  $('focus').setAttribute('aria-pressed',on);
  for(const el of document.querySelectorAll('header,#paletteHome,.footline,footer,.deskhead'))el.inert=on;
  togglePan(false);fit();redraw();
  if(on){
    if(mini)collapse(false);
    floatingOptions($('advanced').checked&&mode!=='paint');
    canvas.focus({preventScroll:true});
  }else $('focus').focus({preventScroll:true});
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('focus').onclick=()=>{ return (expandCanvas(true)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
$('fclose').onclick=()=>{ return (expandCanvas(false)); /* Code by Daniel using ChatGPT December 12, 2026 */ };
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&expanded)expandCanvas(false,false);
  else if(expanded)measure(true);
  /* Code by Daniel using ChatGPT December 12, 2026 */
});

document.addEventListener('keydown',e=>{
  if(dlg.open||!engine||e.target.matches('input,select,textarea'))return;
  const key=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&(key==='z'||key==='y')){
    e.preventDefault();if(key==='y'||e.shiftKey)$('redo').click();else $('undo').click();return;
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(key==='escape'){
    if ($('readingToggle').getAttribute('aria-expanded')==='true') {
      setReadingOpen(false); $('readingToggle').focus(); return;
    }
    if(expanded&&panOnly){togglePan(false);return}
    if(mode!=='paint')setMode('paint');else if(!$('focusbar').hidden)expandCanvas(false);else fit();
  }
  if(key==='e')$('erase').click();
  if(e.target!==canvas)return;
  if(key.startsWith('arrow')){
    e.preventDefault();let dir=['arrowleft','arrowup'].includes(key)?-1:1;
    nav=nav?1+(nav-1+dir+engine.count)%engine.count:dir>0?1:engine.count;
    const [x,y]=page.targets[nav-1];
    if(expanded||zoom>1){
      left=box.vw/2-box.w*zoom*x/engine.w;topY=box.vh/2-box.h*zoom*y/engine.h;transform();
    }
    $('status').textContent=msg(19)+' '+nav+' / '+engine.count+(fills[nav]?' ✓':'');hover=nav;queueDraw();
  }else if(['enter',' ','delete','backspace'].includes(key)){
    e.preventDefault();act(nav||1,key==='delete'||key==='backspace');
  }else if(key==='+'||key==='=')zoomTo(zoom*1.4);else if(key==='-')zoomTo(zoom/1.4);
  /* Code by Daniel using ChatGPT December 12, 2026 */
});
$('help').onclick=()=>{
  if(locale!=='en')return modal(t('help'),[ [t('paint'),t('tap')],[t('focus'),msg(13)],[t('gradient'),t('blend')],[t('brush'),t('stroke')],[t('texture'),t('tint')],[t('protect'),t('mask')],[t('study'),msg(11)] ].map(([a,b])=>{ return ('<p><b>'+htmlSafe(a)+'</b><br>'+htmlSafe(b)+'</p>'); /* Code by Daniel using ChatGPT December 12, 2026 */ }).join(''));
  modal('How to color','<p><b>Choose a color and tap a shape.</b> Each enclosed area takes its own color. Change the outline menu to keep fine or full lines, or fade the painted edges.</p><p>Tap the eraser to clear a shape. The dropper picks up paint. Undo and redo last until you change pages. Progress saves in this browser when storage is available.</p><p><b>Full screen.</b> Drag the dotted grip to move the palette. Tap its color circle to minimize or restore it. Drag the circle to reposition it. The four arrows let you pan, even while using the brush. The sliders button shows the tool settings. Pan to see the edges on narrow screens.</p><p>Pinch or use + and − to zoom. Drag with the fill tool to move. With the brush or gradient, use two fingers. Tap the percentage to fit.</p><p><b>Painting lesson</b> offers three ways to practice. Choose a lesson step to prepare the tools, then make the marks yourself.</p><details><summary>Advanced tools</summary><p><b>Gradient.</b> Select Start, choose its color, then do the same for End. Tap twice inside a single shape. Whole covers that shape. Lower Width to paint a band around the segment. Feather softens its edges.</p><p><b>Brush.</b> At a low opacity, build shadows in layers. A stroke stays inside its starting shape even if you cross a line.</p><p><b>Texture.</b> Watercolor, grain, stipple and linen add the chosen tint over your work. Turn down opacity for a lighter touch.</p><p><b>Protect.</b> Tap as many areas as you like, then switch tools. Stripes show which shapes are locked. Tap a locked shape with Protect to release it. Locks clear on page changes and when Advanced is turned off.</p><p><b>Use example</b> copies only the selected part of the AI watercolor. Open More settings to choose the textures available in Advanced or visit the original watercolor edition.</p></details><details><summary>Keyboard shortcuts</summary><p>Focus the picture. Arrow keys select a shape. Enter colors it and Delete clears it. E toggles the eraser. Ctrl or ⌘ Z undoes a change. Add Shift to redo. Escape returns to Fill.</p></details>');
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
$('meditate').onclick=()=>{
  const b=bible();
  const prompts = promptsFor(page);
  const scripture = voicesOf(currentReading(page)).map(v => voiceMarkup(v,b)).join('');
  const prayer = prompts ? promptMarkup(prompts,1) : '<p>'+htmlSafe(refText(page))+'</p>';
  modal(t('read'), scripture+prayer+'<div class="credit" dir="auto">'+linkedCredit(b)+'</div>');
};
$('inspire').onclick=()=>{
  if(page.key!=='risen')return watercolorStudy();
  const info=locale==='en'?'Look at the dark doorway beside the sunlit stone. The contrast makes the linen look almost luminous. Each ray changes from warm gold toward rose or violet. A light watercolor texture softens the gradients.':lessonFor(page).look;
  modal(t('example')+' · '+titleOf(pageNo),'<img class="study" src="art/first-light.webp" alt="'+htmlSafe(titleOf(pageNo))+'"><p>'+htmlSafe(info)+'</p><button class="primary" id="try">'+htmlSafe(t('lesson'))+'</button><button class="option" id="seeStudy">'+htmlSafe(msg(18))+'</button>',true);
  $('try').onclick=()=>{ return ($('lesson').click()); /* Code by Daniel using ChatGPT December 12, 2026 */ };
  $('seeStudy').onclick=watercolorStudy;
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
function watercolorStudy(){
  modal(msg(18),'<img class="study" alt="'+htmlSafe(titleOf(pageNo))+'" src="'+page.art+'"><p>'+htmlSafe(lessonFor(page).look)+'</p><button id="try" class="primary">'+htmlSafe(t('lesson'))+'</button>',true);
  $('try').onclick=()=>{ return ($('lesson').click()); /* Code by Daniel using ChatGPT December 12, 2026 */ };
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('lesson').onclick=()=>{
  const lesson=lessonFor(page),colors=lesson.colors.map(c=>{ return (c.toLowerCase()); /* Code by Daniel using ChatGPT December 12, 2026 */ });
  const steps=[['paint',[colors[0]]],['gradient',[colors[1],colors[2]]],['brush',[colors[3]]]];
  const exercises=steps.map(([label,inks],i)=>{ return ('<button class="option exercise" id="practice'+i+'"><span class="pigments">'+inks.map(c=>{ return ('<i style="background:'+c+'"></i>');  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join('')+'</span><span><b>'+(i+1)+' · '+htmlSafe(t(label))+'</b><small>'+htmlSafe(lesson.steps[i])+'</small></span></button>');  /* Code by Daniel using ChatGPT December 12, 2026 */ }).join('');
  const prompts = promptsFor(page);
  const opening = prompts ? promptMarkup(prompts,0) : '<p class="lessonquestion">'+htmlSafe(lesson.look)+'</p>';
  modal(lesson.title,opening+exercises+'<p class="subtle">'+htmlSafe(msg(17))+'</p>');
  steps.forEach(([name,inks],i)=>{
    $('practice'+i).onclick=()=>{
      closeModal();if(i)$('advanced').checked=true;
      ink=inks[0];if(i===1){pair=inks.slice();endpoint=0;$('width').value=100}
      if(i===2){$('opacity').value=65;$('size').value=5}
      setMode(name);
      storePage();toast(lesson.steps[i]);
      /* Code by Daniel using ChatGPT December 12, 2026 */
    };
    /* Code by Daniel using ChatGPT December 12, 2026 */
  });
  /* Code by Daniel using ChatGPT December 12, 2026 */
};

// Print and save from a clean full-resolution canvas, independent of the
// current zoom, pointer hover, keyboard marker and screen dimensions.
const scriptFonts = {'zh-Hans':'SelahHans', ja:'SelahJapanese', ko:'SelahKorean',
  'ur-Arab':'SelahUrdu', am:'SelahEthiopic', yo:'SelahWorld'};
function captionFonts(language) {
  return (scriptFonts[language] ? scriptFonts[language]+',' : '') +
    'SelahSans,SelahWorld,Arial,"Noto Sans",system-ui,sans-serif';
}
function sheet(blank=false,print=false){
  const c=document.createElement('canvas'),b=bible(),lesson=lessonFor(page);
  c.width=1632;c.height=1306;
  const pen=c.getContext('2d');
  const fonts=captionFonts(b.lang), promptFont='25px '+captionFonts(locale);
  const verseFont=scriptFonts[b.lang] ? '42px '+fonts :
    ['km','ar','fa','gu','mr','hi','ur-Deva','as','te','pa','ml','kn','ta','bn','or','zh-Hant'].includes(b.lang)?
    '42px SelahWorld, system-ui, sans-serif':'italic 43px SelahText,SelahWorld, Georgia, serif';
  function wrap(text,width){
    const tokens=text.trim().split(/\s+/u),lines=[];let row='';
    for(const token of tokens){
      const candidate=row?row+' '+token:token;
      if(row&&pen.measureText(candidate).width>width){lines.push(row);row=token}
      else row=candidate;
      if(pen.measureText(row).width > width){
        const segments = typeof Intl.Segmenter === 'function'
          ? Array.from(new Intl.Segmenter(b.lang, {granularity:'grapheme'}).segment(row), item => item.segment)
          : Array.from(row);
        row='';
        for(const segment of segments){
          if(row && pen.measureText(row + segment).width > width){lines.push(row);row='';}
          row+=segment;
        }
      }
    }
    if(row)lines.push(row);
    return lines;
    /* Code by Daniel using ChatGPT December 12, 2026 */
  }
  pen.font=verseFont;
  const reading = currentReading(page);
  const voices = voicesOf(reading).map(v => ({
    lines:v.quote.split('\n').flatMap(line => wrap(line,1460)),
    reference:v.passage + ' · ' + b.short
  }));
  const context=$('printContext').checked && reading.context;
  const contextFont='27px '+fonts;
  pen.font=contextFont;
  const contextLines=context?wrap(context.passage+' · '+context.quote,1450):[];
  const prompts = promptsFor(page);
  pen.font=promptFont;
  const notes = prompts ? [titleOf(pageNo), prompts.labels[0]+' · '+prompts.paint, prompts.labels[1]+' · '+prompts.prayer]
    : [titleOf(pageNo)+' · '+lesson.look, lesson.steps[2]];
  const promptLines = notes.flatMap(line => wrap(line,1460));
  const cc=b.license.includes('creativecommons.org');
  const notice=b.notice?.startsWith('Biblica®') ? b.notice+' · open.bible · CC BY-SA 4.0 · '+b.license :
    [credit(), b.notice, cc && b.license].filter(Boolean).join(' · ');
  const noticeSize=19;
  pen.font=noticeSize+'px '+fonts;
  const rows=wrap(notice,1490);
  // Expand the caption when a script or a publisher needs more room.
  c.height=Math.max(1306,1066+voices.reduce((h,v)=>h+v.lines.length*60+44,0)+contextLines.length*37+promptLines.length*39+rows.length*26+24);
  pen.fillStyle='#fff';pen.fillRect(0,0,c.width,c.height);
  const result=pen.createImageData(engine.w,engine.h);
  engine.render(result,blank?{}:fills,$('outline').value,0,null,print||blank);
  pen.putImageData(result,48,22);
  pen.strokeStyle=blank?'#9b9b9b':'#bcbdba';pen.lineWidth=2;pen.strokeRect(48,22,1536,1024);
  pen.textAlign='center';pen.fillStyle=blank?'#383838':'#214f40';pen.font=verseFont;
  let y=1066;
  pen.direction=dirFor(b.lang);
  for (const voice of voices) {
    pen.font=verseFont;pen.fillStyle=blank?'#383838':'#214f40';
    for(const line of voice.lines){pen.fillText(line,816,y+42,1490);y+=60}
    pen.font='bold 26px '+fonts;pen.fillStyle=blank?'#555':'#8d682d';
    pen.fillText(voice.reference,816,y+24,1510);y+=44;
  }
  pen.font=contextFont;pen.fillStyle=blank?'#444':'#49594f';
  for(const line of contextLines){pen.fillText(line,816,y+22,1490);y+=37}
  pen.direction=dirFor(locale);
  pen.fillStyle=blank?'#555':'#4e5e58';pen.font=promptFont;
  for(const line of promptLines){pen.fillText(line,816,y+21,1510);y+=39}
  // Keep the English publisher name, license and URL in their reading order.
  pen.font=noticeSize+'px '+fonts;pen.direction=/^[a-z]/i.test(notice)?'ltr':dirFor(b.lang);
  for(const row of rows){pen.fillText(row,816,y+12,1520);y+=26}
  return c;
  /* Code by Daniel using ChatGPT December 12, 2026 */
}

function clearPrintSheets() {
  $('printsheet')?.remove();
  $('paired-print')?.remove();
}
function preparePrint(blank) {
  if (needsCompanion()) {
    preparePairedPrint(blank);
  } else if (engine && currentReading(page).voices) {
    prepareReadingPrint(blank);
  } else if (engine) {
    const c = sheet(blank, true);
    c.id = 'printsheet';
    c.hidden = true;
    document.body.append(c);
  }
}
async function printPage(blank) {
  if (!engine) return;
  if (needsCompanion()) {
    const pair = reviewedPair();
    if (!pair) return;
    const started = version;
    const selected = bible();
    const companion = preparePrintCompanion(pair.next);
    await companion.ready;
    if (started !== version || selected !== bible()) return;
    if (!companion.art) return toast(msg(15));
  }
  clearPrintSheets();
  preparePrint(blank);
  window.print();
}
function paperOptions(printing) {
  if (needsCompanion() && !reviewedPair()) {
    return modal(t(printing ? 'print' : 'download'), '<p lang="en">A companion coloring page is not available for this selection.</p>');
  }
  const paired = needsCompanion();
  const label = paired ? '1. ' + edition() + ' · 2. ' + reviewedPair().second.short : edition();
  const action = printing ? printPage : downloadPair;
  options(t(printing ? 'print' : 'download'), [
    [t('blank') + (printing ? '' : ' · PDF'), label, 'print', () => action(true)],
    [t('mine') + (printing ? '' : ' · PDF'), label, 'picture', () => action(false)],
    ...(printing ? [] : [...bookRows(), ...workRows()])
  ], paired ? '<p lang="en">Your painting or outline comes first. The second page is a different drawing with its own English Scripture reading.</p>' : '');
}
$('print').onclick = () => paperOptions(true);
window.onbeforeprint = () => {
  if (page && !$('printsheet') && !$('paired-print')) preparePrint(false);
};
window.onafterprint = clearPrintSheets;
function download(blob,filename){
  if(!blob)return toast(msg(14));
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>{ return (URL.revokeObjectURL(url));  /* Code by Daniel using ChatGPT December 12, 2026 */ },60000);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
function bookRows() {
  if (PAGES.length === 1) return [];
  const translation = bible();
  if (followFeatured || needsCompanion()) {
    const nasb = translation.id === 'nasb';
    const title = nasb ? 'NASB 1995' : $('translation').querySelector('[value="featured"]').textContent;
    return [[t('pages') + (nasb ? ' (14)' : ' (37)') + ' · PDF', title, 'book', () => downloadBook(nasb)]];
  }
  if (translation.id === 'web' || WORLD_READINGS[translation.id]) {
    return [[t('pages')+' (37) · PDF', edition(), 'book', () => downloadWorldBook(translation)]];
  }
  return [];
}

// Your work in a small file: every started picture, and which one was open.
// It is plain text, so it saves even where a browser blocks reading canvases.
function workRows(){
  return [
    [t('workSave'),'JSON · '+t('pages'),'save',saveWork],
    [t('workOpen'),'JSON','open',openWork]
  ];
}
function saveWork(){
  storePage();
  const drawings={};
  for(const scene of PAGES){
    const key=drawingKey(scene),saved=savedDrawing(scene);
    if(saved?.fills&&Object.keys(saved.fills).length)drawings[key]=saved;
  }
  const saved=new Date().toISOString();
  const data={selah:1,saved,current:page.key,drawings};
  download(new Blob([JSON.stringify(data)],{type:'application/json'}),'Selah-my-work-'+saved.slice(0,10)+'.json');
}
function openWork(){
  const input=document.createElement('input');
  input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{
    const file=input.files?.[0];
    if(!file)return;
    try{
      if(file.size>8e6)throw Error('too large');
      const data=JSON.parse(await file.text());
      if(data?.selah!==1||!data.drawings||typeof data.drawings!=='object')throw Error('not a Selah file');
      let restored=0;
      for(const scene of PAGES){
        const d=savedDrawing(scene,data.drawings);
        if(!d.fills||typeof d.fills!=='object'||Array.isArray(d.fills)||!Object.keys(d.fills).length)continue;
        save(drawingKey(scene),{fills:d.fills,ink:d.ink,palette:d.palette});
        restored++;
      }
      if(!restored)throw Error('nothing to restore');
      const at=PAGES.findIndex(scene=>scene.key===data.current);
      const n=at>=0?at:pageNo;
      if(location.protocol!=='file:')history.replaceState(null,'','#'+PAGES[n].key);
      await openPage(n);
      toast(t('workBack'));
    }catch(error){
      console.error(error);toast(t('workBad'));
    }
  };
  input.click();
}
async function exportPage(blank=false,png=false){
  if(!canvasReadable())return toast(msg(14));
  // The reading is collapsed on phones, so its web font may still be unused.
  const languages = [...new Set([locale,bible().lang])];
  await Promise.all(languages.filter(lang=>scriptFonts[lang]).map(lang =>
    document.fonts.load('25px '+scriptFonts[lang],ui[lang].name)));
  let name='Selah-'+page.key+'-'+edition().replace(' ','')+(blank?'-outline':'');
  sheet(blank).toBlob(blob=>{ return (download(blob,name+(blob?.type==='image/webp'?'.webp':'.png')));  /* Code by Daniel using ChatGPT December 12, 2026 */ },png?'image/png':'image/webp',.95);
  /* Code by Daniel using ChatGPT December 12, 2026 */
}
$('download').onclick=()=>{ if (needsCompanion()) return paperOptions(false); return (options(t('download'),[
  [t('mine')+' · WebP',edition(),'save',()=>{ return (exportPage());  /* Code by Daniel using ChatGPT December 12, 2026 */ }],
  [t('mine')+' · PNG',edition(),'picture',()=>{ return (exportPage(false,true));  /* Code by Daniel using ChatGPT December 12, 2026 */ }],
  [t('blank'),'WebP · '+edition(),'print',()=>{ return (exportPage(true));  /* Code by Daniel using ChatGPT December 12, 2026 */ }],
  ...bookRows(),
  ...workRows()
]));  /* Code by Daniel using ChatGPT December 12, 2026 */ };
// Inline editions keep the original six pages as a separate document.
$('classic').onclick=()=>{
  const classic=$('classic');
  if(classic.dataset.archive&&!classic.href.startsWith('blob:')){
    const data=Uint8Array.from(atob(classic.dataset.archive),c=>{ return (c.charCodeAt(0));  /* Code by Daniel using ChatGPT December 12, 2026 */ });
    classic.href=URL.createObjectURL(new Blob([data],{type:'text/html'}));
  }
  /* Code by Daniel using ChatGPT December 12, 2026 */
};
initLanguages();
const linkedScene = linkedPicture();
const lastScene = PAGES.find(p => p.key === load('last'));
const initialScene = linkedScene || (lastScene && (!linkedEdition || scriptureFor(lastScene, linkedEdition)) ? lastScene :
  PAGES.find(p => p.key === (inBookOrder() ? SELAH_READINGS.order[0] : 'grove')));
openPage(Math.max(0,PAGES.indexOf(initialScene)));
if (!linkedScene && !lastScene && PAGES.length > 1) $('choose').click();
window.addEventListener('hashchange', () => {
  const target = PAGES.indexOf(linkedPicture());
  if (target >= 0) { closeModal(); if (target !== pageNo) openPage(target); }
});
