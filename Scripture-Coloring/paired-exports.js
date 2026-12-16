'use strict';

// Print each restricted reading beside a distinct picture from an independent translation.
const BOOK_PAIRS = {
  "breakfast-on-the-shore": "the-basin-and-the-towel",
  "risen": "called-by-name",
  "waters": "peace-be-still",
  "grove": "my-cup-runs-over",
  "in-him-all-things-hold": "a-sky-full-of-praise",
  "lilies": "not-one-forgotten",
  "oil": "treasures-for-the-child",
  "honey": "five-loaves-and-two-fish",
  "lamp": "a-clear-way"
};
const pairedBookPath = 'downloads/Selah-Selection.pdf';
let pairedBookPromise;
let printCompanion;

function needsCompanion() {
  return ['nasb', 'csb', 'lsb'].includes(bible().id);
}

function reviewedPair() {
  if (!needsCompanion() || bible().id !== featuredEdition(page).id) return null;
  const next = PAGES.find(scene => scene.key === BOOK_PAIRS[page.key]);
  return next && next !== page ? {primary:page.key, edition:bible(), next, second:featuredEdition(next)} : null;
}

function bookForExport() {
  if (!pairedBookPromise) {
    const inline = document.getElementById('paired-book-data');
    const bytes = inline ? inline.textContent.trim() : fetch(pairedBookPath).then(response => {
      if (!response.ok) throw Error('Could not load the coloring book');
      return response.arrayBuffer();
    });
    pairedBookPromise = Promise.resolve(bytes).then(data => PDFLib.PDFDocument.load(data)).catch(error => {
      pairedBookPromise = null;
      throw error;
    });
  }
  return pairedBookPromise;
}

function paintedArt(blank) {
  const art = document.createElement('canvas');
  art.width = engine.w;
  art.height = engine.h;
  const ctx = art.getContext('2d');
  const image = ctx.createImageData(art.width, art.height);
  engine.render(image, blank ? {} : fills, $('outline').value, 0, null, true);
  ctx.putImageData(image, 0, 0);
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
    const book = await bookForExport();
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
      requested.drawImage(image, {x:78, y:152, width:636, height:424});
    }
    pdf.addPage(requested);
    pdf.addPage(companion);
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
    art.getContext('2d').putImageData(image, 0, 0);
    entry.art = art;
  }).catch(() => {
    if (printCompanion === entry) printCompanion = null;
  });
  return entry;
}

function printFigure(scene, translation, art, prompts) {
  const reading = scriptureFor(scene, translation);
  const figure = document.createElement('figure');
  const caption = document.createElement('figcaption');
  const quote = document.createElement('p');
  quote.textContent = reading.quote;
  const reference = document.createElement('strong');
  reference.textContent = reading.passage + ' · ' + translation.short;
  caption.append(quote, reference);
  for (const text of prompts) {
    const p = document.createElement('p');
    p.textContent = text;
    caption.append(p);
  }
  const notice = document.createElement('a');
  notice.href = translation.url;
  notice.textContent = translation.credit;
  caption.append(notice);
  if (translation.id === 'lsb') {
    const partner = document.createElement('a');
    partner.href = 'https://316publishing.com/';
    partner.textContent = '316publishing.com';
    caption.append(partner);
  }
  figure.append(art, caption);
  return figure;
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
      printFigure(page, bible(), paintedArt(blank), [page.title + ' · ' + page.lesson.look, page.lesson.steps[2]]),
      printFigure(pair.next, pair.second, companion.art, [pair.next.title + ' · ' + pair.next.lesson.look])
    );
  } else {
    area.textContent = pair ? msg(0) : 'A companion coloring page is not available for this selection.';
  }
  document.body.append(area);
}
