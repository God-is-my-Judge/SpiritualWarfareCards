'use strict';

const get = id => document.getElementById(id);
const book = get('book');
const contents = get('contents');
const family = get('family');
const pages = [get('cover')];
const thumbs = [];
const count = readingList.length;
let current = 0;
let short = false;

function element(tag, style, text) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  if (text) node.textContent = text;
  return node;
}

function passageURL({ref, edition}) {
  const [name, numbers] = ref.split(' ');
  const chapter = numbers.split(':')[0];
  const slug = name === 'Psalm' ? 'psalms' : name.toLowerCase();
  if (edition === 'LSB') return 'https://read.lsbible.org/' + slug + '/' + chapter;
  if (edition === 'BSB') return 'https://biblehub.com/bsb/' + slug + '/' + chapter + '.htm';
  return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(name + ' ' + chapter) + '&version=CSB';
}

// The short and long texts always come from the same quotation.
function reading(entry, little = false) {
  const block = element('blockquote', little ? 'little' : 'full');
  const words = element('p');
  const parts = entry.quote.replaceAll('|', '\n').split(/\[([^\]]+)\]/);
  if (little) {
    const space = unspaced ? '' : '\u00a0';
    const start = /[\p{L}…]/u.test(parts[0]) ? '…' + space : '';
    const after = parts.at(-1);
    const end = /[\p{L}…]/u.test(after) ? space + '…' : after.match(/^[.!?។।。！？؟۔።፧]/)?.[0] || '';
    const selections = parts.filter((_, i) => i % 2).map(text => text.replaceAll('\n', ' '));
    words.textContent = start + selections.join(space + '…\n') + end;
  } else {
    parts.forEach((text, i) => words.append(i % 2 ? element('strong', '', text) : text));
  }
  const ref = (little && entry.shortRef) || entry.ref;
  const cite = element('cite');
  const label = element('span','',ref+' ');
  label.append(element('bdi','','('+entry.edition+')'));
  cite.append(label);
  block.append(words,cite);
  return block;
}

function buildPages() {
  for (const [i, entry] of readingList.entries()) {
    const page = element('article', 'leaf page' + (entry.night ? ' night' : ''));
    page.id = entry.art.slice(3);
    page.setAttribute('aria-label', ui ? ui.pages+' · '+pageNumber(i+1)+' / '+pageNumber(count) : 'Page ' + (i + 1) + ' of ' + count);
    const picture = element('div', 'picture');
    const art = element('img', 'painting');
    art.loading = 'lazy';
    art.alt = entry.alt;
    art.src = 'Universe/art/' + entry.art + '.webp';
    picture.append(art, element('h2', 'full', entry.word), element('h2', 'little', entry.firstWord || entry.word));
    const caption = element('div', 'caption' + (entry.second ? ' paired' : ''));
    caption.append(reading(entry, true), reading(entry));
    if (entry.second) caption.append(reading(entry.second));
    page.append(picture, caption, element('span', 'folio', pageNumber(i+1)));
    pages.push(page);
    book.append(page);
  }
}

function buildContents() {
  for (const [i, page] of pages.entries()) {
    const button = element('button');
    const image = page.querySelector('img').cloneNode();
    image.loading = 'lazy';
    image.alt = '';
    button.append(image, element('span'));
    button.addEventListener('click', () => {
      contents.close();
      showPage(i);
    });
    thumbs.push(button);
    get('thumbnails').append(button);
  }
}

function showPage(index, firstWords = short, updateURL = true) {
  const i = Math.max(0, Math.min(index, count));
  const page = pages[i];
  const fromCover = current === 0 && i !== 0;
  const toCover = current !== 0 && i === 0;
  const focused = document.activeElement;
  const turn = current !== i;
  pages[current].classList.remove('active');
  page.classList.add('active');
  if (turn && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    page.animate([{opacity: .7, transform: 'translateX(' + ((i > current) !== rtl ? 7 : -7) + 'px)'}, {opacity: 1, transform: 'none'}], {duration: 220, easing: 'ease-out'});
  }
  current = i;
  short = firstWords;
  book.classList.toggle('brief', short);
  get('first').setAttribute('aria-pressed', String(short));
  get('whole').setAttribute('aria-pressed', String(!short));
  get('start').hidden = i !== 0;
  for (const id of ['mode', 'back', 'forward']) get(id).hidden = i === 0;
  const forward = get('forward');
  forward.title = i === count ? (ui?.read || 'Read again') : (ui?.next || 'Next page');
  forward.setAttribute('aria-label', forward.title);
  forward.querySelector('use').setAttribute('href', i === count ? '#again' : '#next');
  get('back').title = i === 1 ? (ui?.cover || 'Back to cover') : (ui?.previous || 'Previous page');
  get('back').setAttribute('aria-label', get('back').title);
  if (fromCover && focused === get('start')) forward.focus({preventScroll: true});
  if (toCover && get('reader').contains(focused)) get('start').focus({preventScroll: true});

  fitPage();
  get('announce').textContent = i ? page.getAttribute('aria-label') + '. ' + page.innerText : (ui?.cover || 'Cover') + '. ' + document.title;
  const hash = '#' + page.id + (short ? '/first' : '');
  if (updateURL && location.hash !== hash) {
    try { history.replaceState(null, '', hash); } catch { location.hash = hash; }
  }
  // Preload only the adjacent paintings. Touching a picture should never advance it.
  for (const adjacent of pages.slice(Math.max(0, i - 1), i + 2)) {
    adjacent.querySelector('img').loading = 'eager';
  }
}

function openHash() {
  const [name, mode] = location.hash.slice(1).split('/');
  showPage(pages.findIndex(page => page.id === name), mode === 'first', false);
}

function pageLabel(index) {
  if (!index) return ui?.cover || 'Cover';
  const entry = readingList[index - 1];
  return pageNumber(index) + ' · ' + (short && entry.firstWord || entry.word);
}

function openGuide() {
  const entry = readingList[current - 1];
  const prompt = get('prompt');
  prompt.hidden = !entry;
  if (entry) {
    prompt.querySelector('h3').textContent = pageLabel(current);
    prompt.querySelector('p').textContent = entry.pause;
    const links = get('passages');
    links.replaceChildren();
    for (const passage of [entry, entry.second].filter(Boolean)) {
      const a = element('a', '', ui ? ui.read+' · '+passage.ref+' ↗' : 'Read ' + passage.ref + ' in context ↗');
      a.href = passage.source || passageURL(passage);
      a.target = '_blank';
      a.rel = 'noopener';
      links.append(a);
    }
  }
  family.showModal();
  family.scrollTop = 0;
}

function browse() {
  if (!thumbs.length) buildContents();
  thumbs.forEach((thumb, i) => {
    thumb.querySelector('span').textContent = pageLabel(i);
    thumb.setAttribute('aria-current', i === current ? 'page' : 'false');
  });
  contents.showModal();
  thumbs[current].scrollIntoView({block: 'center'});
}

function next() {
  showPage(current === count ? 1 : current + 1);
}

get('start').onclick = next;
get('cover').onclick = next;
get('back').onclick = () => showPage(current - 1);
get('forward').onclick = next;
get('first').onclick = () => showPage(current, true);
get('whole').onclick = () => showPage(current, false);
get('browse').onclick = browse;
get('adults').onclick = openGuide;
document.querySelector('.brand').onclick = event => {
  event.preventDefault();
  showPage(0);
};

for (const dialog of [family, contents]) {
  dialog.querySelector('.bar button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

if (document.fullscreenEnabled) {
  const screenButton = get('screen');
  screenButton.hidden = false;
  screenButton.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { screenButton.hidden = true; }
  };
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement;
    screenButton.title = ui ? (full ? ui.close + ' · ' : '') + ui.screen : full ? 'Exit full screen' : 'Full screen';
    screenButton.setAttribute('aria-label', screenButton.title);
    screenButton.querySelector('use').setAttribute('href', full ? '#shrink' : '#expand');
  });
}

window.addEventListener('hashchange', openHash);
window.addEventListener('keydown', event => {
  if (family.open || contents.open || event.ctrlKey || event.altKey || event.metaKey || event.target.closest('select')) return;
  switch (event.key) {
    case 'ArrowRight': rtl ? showPage(current - 1) : next(); break;
    case 'ArrowLeft': rtl ? next() : showPage(current - 1); break;
    case 'PageDown': next(); break;
    case 'PageUp': showPage(current - 1); break;
    case 'Home': showPage(0); break;
    case 'End': showPage(count); break;
    default: return;
  }
  event.preventDefault();
});

let touch;
book.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, {passive: true});
book.addEventListener('touchend', e => {
  if (!touch || window.visualViewport?.scale > 1) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
  if ((dx < 0) !== rtl) next();
  else showPage(current - 1);
}, {passive: true});

// Print the long reading with the short phrase in bold, followed by the family prompts.
function buildPrintNotes() {
  const intro = element('section', 'leaf notes');
  intro.append(get('letter').cloneNode(true), get('credits').cloneNode(true));
  intro.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  intro.lastChild.className = 'print-credits';
  get('cover').after(intro);
  const [kicker,...titles] = ui?.pauseTitles || ['Pause together', 'From the moon to the stars', 'From the light to Jesus'];
  for (const [i, title] of titles.entries()) {
    const guide = element('section', 'leaf notes prompts');
    guide.append(element('p', 'kicker', kicker), element('h2', '', title));
    const list = element('ol');
    list.start = i * 14 + 1;
    for (const item of readingList.slice(i * 14, i * 14 + 14)) list.append(element('li', '', item.pause));
    guide.append(list);
    const site = element('a', 'print-site', 'SpiritualWarfareCards.com');
    site.href = 'https://spiritualwarfarecards.com/';
    guide.append(site);
    book.append(guide);
  }
}

// Prepare every painting before the browser captures the printable book.
async function printBook() {
  const button = document.querySelector('.top .save');
  if (button.disabled) return;
  button.disabled = true;
  try {
    await Promise.all(pages.map(page => {
      const img = page.querySelector('img');
      img.loading = 'eager';
      return img.decode();
    }));
    await document.fonts.ready;
    window.print();
  } finally {
    button.disabled = false;
  }
}

localizeReader();
buildPages();
buildPrintNotes();
openHash();
if (ui && new URLSearchParams(location.search).get('print') === '1') {
  const url = new URL(location.href);
  url.searchParams.delete('print');
  history.replaceState(null, '', url);
  printBook();
}
document.fonts.ready.then(fitPage);
document.fonts.addEventListener('loadingdone', fitPage);
window.addEventListener('resize', fitPage);
window.addEventListener('beforeprint', () => {
  for (const page of pages) page.querySelector('img').loading = 'eager';
});
