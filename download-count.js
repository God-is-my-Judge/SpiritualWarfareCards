// Counts deck downloads in GoatCounter (no cookies, nothing stored in the
// browser). Each ZIP or PDF link click is sent as an event named after the
// file, e.g. "download: Digital/Translations/HI-IRV/SWCG-HI-IRV.zip".
// The listener sits on the document, so links that scripts add or re-point
// later (edition pickers, font-style switches) are counted with their
// current address.
(function () {
  'use strict';
  function onClick(event) {
    var link = event.target && event.target.closest && event.target.closest('a[href]');
    if (!link || link.origin !== location.origin) return;
    if (!/\.(zip|pdf)$/i.test(link.pathname)) return;
    var gc = window.goatcounter;
    if (!gc || typeof gc.count !== 'function') return;
    var file;
    try { file = decodeURIComponent(link.pathname); } catch (_) { file = link.pathname; }
    try {
      gc.count({ path: 'download: ' + file.replace(/^\//, ''), title: file.split('/').pop(), event: true });
    } catch (_) {}
  }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
})();
