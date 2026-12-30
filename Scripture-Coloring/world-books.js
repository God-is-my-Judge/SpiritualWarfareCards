'use strict';

// Each translation has its own typeset captions, embedded fonts and credit
// links. Copy only the outline image from the corresponding English plate.
async function assembleWorldBook(captionBytes, plates, editionId) {
  const {PDFDocument, PDFName, PDFString, PDFObjectCopier, pushGraphicsState,
    popGraphicsState, concatTransformationMatrix, drawObject} = PDFLib;
  const name = key => PDFName.of(key);
  const book = await PDFDocument.load(captionBytes);
  const pages = book.getPages();
  const labels = book.catalog.lookup(name('PageLabels')).lookup(name('Nums'));
  const outlines = new Map();
  for (const plate of plates.getPages()) {
    const scene = plate.node.get(name('SelahScene'))?.decodeText();
    if (scene) outlines.set(scene, plate);
  }
  if (pages.length !== PAGES.length || labels.size() !== pages.length * 2) {
    throw Error('Incomplete book');
  }
  const order = editionById(editionId).lang === 'en' ? PAGES : bookOrder();
  const copier = PDFObjectCopier.for(plates.context, book.context);
  pages.forEach((sheet, i) => {
    const scene = labels.lookup(i * 2 + 1).lookup(name('P')).decodeText();
    if (labels.lookup(i * 2).asNumber() !== i || order[i].key !== scene) throw Error('Caption order mismatch');
    const plate = outlines.get(scene);
    const objects = plate.node.Resources().lookup(name('XObject')).entries();
    const images = objects.filter(([,ref]) => plates.context.lookup(ref).dict.get(name('Subtype')) === name('Image'));
    if (images.length !== 1) throw Error('Missing or ambiguous outline for ' + scene);
    const image = sheet.node.newXObject('Outline', copier.copy(images[0][1]));
    const height = sheet.node.get(name('SelahPlateHeight')).asNumber();
    const width = height * 1.5;
    sheet.pushOperators(pushGraphicsState(), concatTransformationMatrix(width, 0, 0, height, (792-width)/2, 588-height),
      drawObject(image), popGraphicsState());
    sheet.node.set(name('SelahScene'), PDFString.of(scene));
    sheet.node.set(name('SelahEdition'), PDFString.of(editionId));
  });
  return book.save();
}

let savingBook = false;
async function downloadWorldBook(translation) {
  if (savingBook || !(WORLD_READINGS[translation.id] || translation.id === 'web')) return;
  savingBook = true;
  const label = translation.short;
  toast(msg(0) + ' · ' + label);
  try {
    const inline = document.getElementById('book-captions-' + translation.id);
    const captions = inline ? inline.textContent.trim() : fetch('book-captions/' + translation.id + '.pdf')
      .then(response => {
        if (!response.ok) throw Error('Could not load captions');
        return response.arrayBuffer();
      });
    const [bytes, plates] = await Promise.all([captions, bookForExport()]);
    const result = await assembleWorldBook(bytes, plates, translation.id);
    download(new Blob([result], {type:'application/pdf'}), 'Selah-37-' + translation.id + '.pdf');
  } catch {
    toast(msg(14));
  } finally {
    savingBook = false;
  }
}
