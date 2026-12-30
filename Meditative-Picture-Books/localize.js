'use strict';

// Use the same language choices as Spiritual Armor without requiring a
// connection to the rest of the site, including when opened from a ZIP.
const languages = Object.keys(pictureLanguages);
const aliases = new Map();
for (const [lang, spec] of Object.entries(pictureLanguages)) {
  for (const key of [lang, lang.split('-')[0], ...spec.keys]) aliases.set(key.toLowerCase(), lang);
}
for (const [alias, lang] of Object.entries({
  fil:'tl', csb:'en', lsb:'en', cuv:'zh-Hant', rvr09:'es', svd:'ar', ls:'fr', rst:'ru', opv:'fa',
  zh:'zh-Hant','zh-cn':'zh-Hans','zh-sg':'zh-Hans',ur:'ur-Arab'
})) {
  aliases.set(alias,lang);
}
function bookLanguage(value) {
  const code = (value || '').toLowerCase().replaceAll('_','-');
  const parts = code.split('-');
  return aliases.get(code) || aliases.get(parts.slice(0,2).join('-')) || aliases.get(parts[0]);
}

function selectedLanguage() {
  const query = new URLSearchParams(location.search);
  for (const key of ['lang','edition','deck']) {
    const language = bookLanguage(query.get(key));
    if (language) return language;
  }
  try {
    const language = bookLanguage(localStorage.getItem('swcg_language')) ||
      bookLanguage(localStorage.getItem('swcg_play_edition'));
    if (language) return language;
  } catch {}
  return (navigator.languages || [navigator.language]).map(bookLanguage).find(Boolean) || 'en';
}

const lang = selectedLanguage();
const unspaced = lang.startsWith('zh-') || lang === 'ja';
const language = pictureLanguages[lang];
const edition = pictureEditions[lang];
const rtl = language.dir === 'rtl';
const ui = edition?.ui;
const figures = new Intl.NumberFormat(lang);
const pageNumber = n => figures.format(n);
const readingList = !edition ? readings : edition.pages.map((passage, i) => {
  const {art, night} = readings[i];
  const item = {...passage, art, night, edition:edition.meta.short};
  if (item.second) item.second = {...item.second, edition:item.edition};
  return item;
});

function languagePicker() {
  const picker = get('language');
  for (const code of languages) {
    const choice = pictureLanguages[code];
    const option = new Option(choice.name,code);
    option.lang = code;
    option.dir = choice.dir;
    picker.add(option);
  }
  picker.value = lang;
  picker.setAttribute('aria-label',ui?.language || 'Language');
  get('language-name').textContent = language.name;
  const label = picker.closest('label');
  label.hidden = false;
  label.title = picker.getAttribute('aria-label') + ' · ' + language.name;
  picker.addEventListener('change', () => {
    const nextLang = picker.value;
    const url = new URL(location.href);
    url.searchParams.delete('deck');
    url.searchParams.delete('edition');
    url.searchParams.set('lang',nextLang);
    try { localStorage.setItem('swcg_language',pictureLanguages[nextLang].keys[0]); } catch {}
    // Retain #page/first, the reading length and any other link parameters.
    location.replace(url.href);
  });
}

function labelControl(node, label, visible) {
  node.title = label;
  node.setAttribute('aria-label',label);
  if (visible) node.querySelector('span').textContent = visible;
}

function localizedCredits() {
  const meta = edition.meta;
  const credits = get('credits');
  const inspiration = credits.children[1];
  const bookLink = inspiration.querySelector('a');
  bookLink.lang = 'en';
  bookLink.dir = 'ltr';
  const [before, after] = ui.acknowledgement.split('{book}');
  inspiration.replaceChildren(before,bookLink,after);
  const detail = credits.closest('details');
  detail.querySelector('summary').textContent = ui.credits;
  const credit = element('p','',meta.credit);
  credit.dir = 'auto';
  const creditLink = element('a','',meta.short);
  creditLink.href = meta.url;
  creditLink.target = '_blank';
  creditLink.rel = 'noopener';
  const links = element('p');
  links.append(creditLink);
  if (meta.license !== meta.url) {
    const license = creditLink.cloneNode();
    const cc = meta.license.includes('creativecommons.org');
    license.href = meta.license;
    license.textContent = cc ? 'CC BY-SA 4.0' : 'eBible.org';
    links.append(' · ',license);
  }
  credits.replaceChildren(element('p','',ui.marks),inspiration,credit,links);
  // The book gives its own fuller statement of the changes below.
  const publisher = (meta.notice || '').replace(/Spiritual Warfare Cards selected excerpts,.*?No endorsement implied\./,'').trim();
  if (publisher) {
    const notice = element('p','',publisher);
    notice.dir = 'auto';
    credits.append(notice);
  }
  if (meta.license.includes('creativecommons.org')) {
    const edits = element('p','', 'Scripture selections, headings, emphasis and changes to spacing and punctuation by Spiritual Warfare Cards. The Scripture excerpts and these changes are shared under CC BY-SA 4.0. No endorsement is implied.');
    edits.lang = 'en';
    edits.dir = 'ltr';
    credits.append(edits);
  }
}

function localizeReader() {
  document.documentElement.lang = lang;
  document.documentElement.dir = language.dir;
  languagePicker();
  const site = family.querySelector('.site');
  const returnURL = new URL(site.href);
  returnURL.searchParams.set('lang',lang);
  site.href = returnURL.href;
  if (!edition) return;
  document.documentElement.classList.add('translated');
  const cover = get('cover');
  const title = language.title.join(unspaced ? '' : ' ');
  document.title = title;
  document.querySelector('meta[name=description]').content = language.shelf;
  cover.querySelector('h1').setAttribute('aria-label',title);
  const lines = cover.querySelectorAll('h1 > :not(.sparkles)');
  language.title.forEach((line,i) => lines[i].textContent=line);
  cover.querySelector('img').alt = edition.coverAlt;
  document.querySelector('.brand span').textContent = language.series;
  document.querySelector('.brand').setAttribute('aria-label',ui.cover);
  document.querySelector('.top nav').setAttribute('aria-label',language.series);
  labelControl(get('adults'),ui.guide,ui.guide);
  labelControl(get('browse'),ui.pages,ui.pages);
  labelControl(get('screen'),ui.screen);
  const download = document.querySelector('.save');
  const print = element('button','save');
  print.append(download.querySelector('svg'),element('span','','PDF'));
  labelControl(print,language.print);
  print.onclick = printBook;
  download.replaceWith(print);
  download.textContent = ui.download+' · PDF · '+language.english;
  download.removeAttribute('aria-label');
  download.removeAttribute('title');
  family.querySelector('.site').before(download,document.createElement('br'));
  get('start').firstChild.textContent = ui.read + ' ';
  get('first').textContent = ui.first;
  get('whole').textContent = ui.whole;
  get('mode').setAttribute('aria-label',ui.read);
  get('page-heading').textContent = ui.pages;
  get('family-heading').textContent = ui.guide;
  for (const modal of [family,contents]) labelControl(modal.querySelector('.bar button'),ui.close);
  site.firstChild.textContent = language.library+' · SpiritualWarfareCards.com ';
  family.querySelector('.screen-note').textContent = ui.instructions;
  const intro = get('letter');
  const extra = edition.extra;
  const verse = element('blockquote','',extra.quote);
  verse.append(element('cite','',extra.ref + ' ('+edition.meta.short+')'));
  intro.replaceChildren(...ui.letter.map((text,n)=>element(n===0 || n===4 ? 'h3' : 'p','',text)),verse);
  localizedCredits();
}


// Scale only the active page, after its language's fonts have loaded. If a
// reading is unusually long, give it more paper instead of clipping the verse.
function fitPage() {
  if (!edition || matchMedia('print').matches) return;
  const page = pages[current];
  if (!page || !page.clientWidth) return;
  book.style.removeProperty('max-width');
  const fitLine = node => {
    node.style.removeProperty('font-size');
    const width = node.clientWidth;
    if (node.scrollWidth > width) {
      const font = parseFloat(getComputedStyle(node).fontSize);
      node.style.fontSize = (font * width / node.scrollWidth * 98 / page.clientWidth) + 'cqw';
    }
  };
  if (!current) {
    page.querySelectorAll('h1 > :not(.sparkles)').forEach(fitLine);
    return;
  }
  const mode = short ? '.little' : '.full';
  fitLine(page.querySelector('h2'+mode));
  const caption = page.querySelector('.caption');
  const blocks = [...caption.querySelectorAll('blockquote'+mode)];
  const height = () => blocks.reduce((h,b)=>h+b.offsetHeight+parseFloat(getComputedStyle(b).marginTop),0);
  const unit = page.clientWidth/100;
  caption.style.removeProperty('--text-size');
  caption.style.removeProperty('min-height');
  const room = caption.clientHeight - 4*unit;
  const minimum = Math.min(unit*4.15,16);
  let size = parseFloat(getComputedStyle(blocks[0].firstChild).fontSize);
  while (height() > room && size > minimum) {
    size = Math.max(minimum,size - unit*.18);
    caption.style.setProperty('--text-size', (size / unit)+'cqw');
  }
  if (height()>room) {
    const needed = Math.ceil(height()/unit + 5);
    caption.style.minHeight = needed + 'cqw';
    // On a short landscape screen, scale the entire page, including the
    // painting and citations. Long words still have their full line height.
    const ratio = (67 + needed) / 100;
    book.style.maxWidth = 'calc((100dvh - var(--head) - var(--foot)) / ' + ratio + ')';
  }
}
