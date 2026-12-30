// The book has one shelf entry. Keep its link useful when storage is blocked.
(() => {
  const shelf = document.getElementById('library');
  if (!shelf || !window.SiteLanguage) return;
  const {lang, dir} = SiteLanguage.choose();
  const entry = pictureLanguages[lang];
  if (!entry) return;
  const link = shelf.querySelector('.post-link');
  link.setAttribute('href', 'Meditative-Picture-Books/?lang=' + encodeURIComponent(lang));
  if (lang === 'en') return;
  shelf.lang = lang;
  shelf.dir = dir;
  shelf.querySelector('h2').textContent = entry.library;
  shelf.querySelector('.post-meta').textContent = entry.series + ' · ' + entry.name;
  link.textContent = entry.title.join(lang.startsWith('zh-') || lang === 'ja' ? '' : ' ');
  shelf.querySelector('.post-body > p:not(.post-meta)').textContent = entry.shelf;
  const english = shelf.querySelector('[download]');
  english.textContent = 'PDF · ' + entry.english;
  const print = document.createElement('a');
  print.className = english.className;
  print.href = link.href + '&print=1';
  print.textContent = entry.print;
  english.before(print);
})();
