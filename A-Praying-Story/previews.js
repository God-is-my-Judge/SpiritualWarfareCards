// The main image stays recognizable. Its two smaller neighbors vary on each visit.
(() => {
  const galleries = {
    prayer: [0, 1, 2, 3, 4, 5],
    play: [6, 7, 8],
    selah: [9, 10, 11, 12, 13],
    journey: [14, 15, 16, 17, 18, 19]
  };
  const tileCount = Object.values(galleries).flat().length;
  for (const gallery of document.querySelectorAll('.activity-peek[data-preview]')) {
    const others = [...galleries[gallery.dataset.preview]];
    const tiles = gallery.dataset.preview === 'journey' ? [] : [others.shift()];
    while (tiles.length < 3) {
      const index = Math.floor(Math.random() * others.length);
      tiles.push(others.splice(index, 1)[0]);
    }
    for (const tile of tiles) {
      const picture = document.createElement('span');
      picture.style.backgroundSize = (tileCount * 100) + '% 100%';
      picture.style.backgroundPosition = (tile * 100 / (tileCount - 1)) + '% center';
      gallery.append(picture);
    }
  }
})();
