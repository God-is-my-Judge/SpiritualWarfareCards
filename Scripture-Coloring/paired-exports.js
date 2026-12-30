'use strict';

// Print each restricted reading beside a distinct picture from an independent translation.
const BOOK_PAIRS = {
  "five-loaves-and-two-fish": "honey",
  "the-basin-and-the-towel": "in-memory-of-me",
  "the-vine-and-the-branches": "seek-your-servant",
  "oil": "treasures-for-the-child",
  "waters": "room-for-the-birds",
  "grove": "my-cup-runs-over",
  "lamp": "exceedingly-great-joy",
  "count-the-stars": "the-bow-in-the-cloud",
  "a-time-for-every-purpose": "an-olive-leaf-at-evening",
  "a-clear-way": "a-river-in-eden",
  "held-fast": "not-one-forgotten",
  "the-journey-of-a-drop": "the-river-of-life",
  "a-sky-full-of-praise": "great-and-wide",
  "in-him-all-things-hold": "at-his-command",
  "glory-in-the-highest": "lilies",
  "wrapped-in-cloth": "fullness-of-joy",
  "risen": "called-by-name",
  "breakfast-on-the-shore": "peace-be-still"
};
const NASB_PAIRS = {
  "waters": "peace-be-still",
  "grove": "my-cup-runs-over",
  "lilies": "not-one-forgotten",
  "oil": "treasures-for-the-child",
  "honey": "room-for-the-birds",
  "lamp": "exceedingly-great-joy",
  "risen": "called-by-name"
};
const pairedBookPath = 'downloads/Selah-Selection.pdf';
const bookCache = new Map();
let printCompanion;

function needsCompanion() {
  return ['nasb', 'csb', 'lsb'].includes(bible().id);
}

function reviewedPair() {
  const edition = bible();
  if (!needsCompanion()) return null;
  const nasb = edition.id === 'nasb';
  if (!nasb && edition.id !== featuredEdition(page).id) return null;
  const key = (nasb ? NASB_PAIRS : BOOK_PAIRS)[page.key];
  const next = PAGES.find(scene => scene.key === key);
  return next && next !== page ? {primary:page.key, edition, next, second:featuredEdition(next)} : null;
}

function bookSource(nasb) {
  const path = nasb ? 'downloads/Selah-Worldwide-NASB.pdf' : pairedBookPath;
  const inline = document.getElementById(nasb ? 'nasb-book-data' : 'paired-book-data');
  return {inline, path};
}

function downloadBook(nasb) {
  const {inline, path} = bookSource(nasb);
  const name = path.split('/').pop();
  if (inline) {
    const bytes = Uint8Array.from(atob(inline.textContent.trim()), c => c.charCodeAt(0));
    download(new Blob([bytes], {type:'application/pdf'}), name);
  } else {
    const a = document.createElement('a');
    a.href = path;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
  }
}

function bookForExport(nasb = false) {
  const {inline, path} = bookSource(nasb);
  if (!bookCache.has(path)) {
    const bytes = inline ? inline.textContent.trim() : fetch(path).then(response => {
      if (!response.ok) throw Error('Could not load the coloring book');
      return response.arrayBuffer();
    });
    bookCache.set(path, Promise.resolve(bytes).then(data => PDFLib.PDFDocument.load(data)).catch(error => {
      bookCache.delete(path);
      throw error;
    }));
  }
  return bookCache.get(path);
}

function paintedArt(blank) {
  const art = document.createElement('canvas');
  art.width = engine.w;
  art.height = engine.h;
  const ctx = art.getContext('2d');
  const image = ctx.createImageData(art.width, art.height);
  engine.render(image, blank ? {} : fills, $('outline').value, 0, null, true);
  ctx.putImageData(new ImageData(image.data, image.width, image.height), 0, 0);
  return art;
}

async function downloadPair(blank) {
  const pair = reviewedPair();
  if (!engine || !pair) return;
  const name = 'Selah-' + page.key + (blank ? '-outline-' : '-painting-') +
    pair.edition.short.replaceAll(' ', '') + '-and-' + pair.second.short + '.pdf';
  try {
    // Capture the painting before loading the book; the visitor can keep working.
    if (!blank && Object.keys(fills).length && !canvasReadable()) return toast(msg(14));
    const art = !blank && Object.keys(fills).length ? paintedArt(false) : null;
    const book = await bookForExport(pair.edition.id === 'nasb');
    const pages = book.getPages();
    const tag = (p, key) => p?.node.get(PDFLib.PDFName.of(key))?.decodeText();
    const first = pages.findIndex(p => tag(p, 'SelahScene') === pair.primary && tag(p, 'SelahEdition') === pair.edition.id);
    if (first < 0 || tag(pages[first + 1], 'SelahScene') !== pair.next.key || tag(pages[first + 1], 'SelahEdition') !== pair.second.id) {
      throw Error('Missing coloring page pair');
    }
    const pdf = await PDFLib.PDFDocument.create();
    const [requested, companion] = await pdf.copyPages(book, [first, first + 1]);
    if (art) {
      const image = await pdf.embedPng(art.toDataURL('image/png'));
      // The printable templates use the same illustration rectangle.
      requested.drawImage(image, SELAH_READINGS.plate);
    }
    pdf.addPage(requested);
    pdf.addPage(companion);
    pdf.setLanguage('en');
    pdf.setTitle(name.slice(0, -4));
    download(new Blob([await pdf.save()], {type:'application/pdf'}), name);
  } catch {
    toast(msg(14));
  }
}

function preparePrintCompanion(scene) {
  if (printCompanion?.scene === scene) return printCompanion;
  const entry = {scene, art:null};
  printCompanion = entry;
  entry.ready = getPixels(scene.map).then(image => {
    // The lossless map's green channel is the original outline coverage.
    for (let i = 0; i < image.data.length; i += 4) {
      const shade = 255 - Math.round(image.data[i + 1] * .63);
      image.data[i] = image.data[i + 1] = image.data[i + 2] = shade;
    }
    const art = document.createElement('canvas');
    art.width = image.width;
    art.height = image.height;
    art.getContext('2d').putImageData(new ImageData(image.data, image.width, image.height), 0, 0);
    entry.art = art;
  }).catch(() => {
    if (printCompanion === entry) printCompanion = null;
  });
  return entry;
}

function printFigure(scene, translation, art, standalone = false) {
  const nasb = translation.id === 'nasb';
  const reading = standalone ? currentReading(scene) : nasb ? scriptureFor(scene, translation) : SELAH_READINGS.features[scene.key];
  const figure = document.createElement('figure');
  const caption = document.createElement('figcaption');
  for (const voice of voicesOf(reading)) {
    const row = document.createElement('p');
    row.className = 'print-voice';
    row.lang = translation.lang;
    row.dir = dirFor(translation.lang);
    row.append(voice.quote + ' ');
    const ref = document.createElement('a');
    ref.href = voice.source;
    ref.textContent = voice.passage + ' · ' + translation.short;
    row.append(ref);
    caption.append(row);
  }
  if (standalone) {
    const prompts = promptsFor(scene);
    caption.insertAdjacentHTML('beforeend',promptMarkup(prompts,0) + promptMarkup(prompts,1));
  } else {
    const paint = nasb ? scene.lesson.steps[2] : reading.paint;
    const prayer = nasb ? scene.lesson.look : reading.prayer;
    for (const text of [scene.title + ' · ' + paint, prayer]) {
      const p = document.createElement('p');
      p.textContent = text;
      caption.append(p);
    }
  }
  const credit = document.createElement('div');
  credit.className = 'print-credit';
  credit.lang = translation.lang;
  // Some right-to-left Bibles have a publisher credit starting in English.
  credit.dir = 'auto';
  credit.innerHTML = linkedCredit(translation);
  const details = credit.querySelector('details');
  if (details) {
    details.querySelector('summary').remove();
    details.replaceWith(document.createElement('br'), ...details.childNodes);
  }
  caption.append(credit);
  figure.append(art, caption);
  return figure;
}

function prepareReadingPrint(blank) {
  const area = document.createElement('div');
  area.id = 'paired-print';
  area.className = 'single-reading';
  area.hidden = true;
  const figure = printFigure(page, bible(), paintedArt(blank), true);
  const title = document.createElement('strong');
  title.textContent = titleOf(pageNo);
  figure.prepend(title);
  area.append(figure);
  document.body.append(area);
}

function preparePairedPrint(blank) {
  const pair = reviewedPair();
  const area = document.createElement('div');
  area.id = 'paired-print';
  area.hidden = true;
  area.lang = 'en';
  area.dir = 'ltr';
  const companion = pair && preparePrintCompanion(pair.next);
  if (engine && companion?.art) {
    area.append(
      printFigure(page, bible(), paintedArt(blank)),
      printFigure(pair.next, pair.second, companion.art)
    );
  } else {
    area.textContent = pair ? msg(0) : 'A companion coloring page is not available for this selection.';
  }
  document.body.append(area);
}
