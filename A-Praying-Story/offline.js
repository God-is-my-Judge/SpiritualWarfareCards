// Each app has one shared ZIP. Personalize only its last entry's filename.
// No image, passage, prayer, saved progress or other payload is read or repacked.
// Builders put the standalone HTML last, without an entry comment or extra fields.
(() => {
  'use strict';
  async function personalize(zip, suffix) {
    const view = async (start, end) => new DataView(await zip.slice(start, end).arrayBuffer());
    const end = await view(zip.size - 22);
    if (end.getUint32(0, true) !== 0x06054b50 || end.getUint16(20, true)) throw Error('ZIP footer');
    const directory = end.getUint32(16, true);
    const entries = await view(directory, zip.size - 22);
    let p = 0;
    for (let i = 0; i < end.getUint16(10, true); i++) {
      if (entries.getUint32(p, true) !== 0x02014b50) throw Error('ZIP entry');
      if (i + 1 === end.getUint16(10, true)) break;
      p += 46 + entries.getUint16(p + 28, true) + entries.getUint16(p + 30, true) + entries.getUint16(p + 32, true);
    }
    const offset = entries.getUint32(p + 42, true);
    const header = await view(offset, offset + 30);
    const length = entries.getUint16(p + 28, true);
    const name = new TextDecoder().decode(new Uint8Array(entries.buffer, p + 46));
    if (header.getUint32(0, true) !== 0x04034b50 || header.getUint16(26, true) !== length ||
        name.length !== length || !/^[\w -]+\.html$/.test(name)) throw Error('Expected a standalone HTML file');
    const renamed = new TextEncoder().encode(name.slice(0, -5) + '--' + suffix + '.html');
    header.setUint16(26, renamed.length, true);
    entries.setUint16(p + 28, renamed.length, true);
    const delta = renamed.length - length;
    end.setUint32(12, entries.byteLength + delta, true);
    end.setUint32(16, directory + delta, true);
    return new Blob([zip.slice(0, offset), header, renamed, zip.slice(offset + 30 + length, directory),
      entries.buffer.slice(0, p + 46), renamed, end], {type:'application/zip'});
  }

  // Keep large transfers in the browser's blob storage. A streamed JS copy of
  // every picture would take additional memory on phones.
  function getArchive(url, progress) {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('GET', url);
      request.responseType = 'blob';
      request.onprogress = event => {
        if (event.lengthComputable && event.total) {
          progress.textContent = ' · ' + Math.floor(100 * event.loaded / event.total) + '%';
        }
      };
      request.onload = () => request.status === 200 ? resolve(request.response) : reject(Error(request.status));
      request.onerror = request.onabort = request.ontimeout = reject;
      request.send();
    });
  }

  document.addEventListener('click', async event => {
    const link = event.target.closest('a[data-offline][download]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || location.protocol === 'file:') return;
    const choice = SiteLanguage.resolve(link.dataset.offline);
    if (!choice || !window.XMLHttpRequest || !Blob.prototype.arrayBuffer) return;
    const suffix = [choice.key, link.dataset.ui, link.dataset.bible].filter(Boolean).join('~');
    if (!/^[a-z0-9~-]+$/i.test(suffix)) return;
    event.preventDefault();
    if (link.hasAttribute('aria-busy')) return;
    link.setAttribute('aria-busy','true');
    const progress = document.createElement('bdi');
    progress.textContent = ' …';
    link.append(progress);
    const a = document.createElement('a');
    try {
      const download = await personalize(await getArchive(link.href, progress), suffix);
      a.href = URL.createObjectURL(download);
      a.download = link.href.split('/').pop().split('.')[0] + '-' + suffix + '.zip';
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch {
      // Older browsers, changed archive formats and failed fetches retain the ordinary ZIP.
      a.href = link.href;
      a.download = '';
    } finally {
      progress.remove();
      link.removeAttribute('aria-busy');
    }
    document.body.append(a);
    a.click();
    a.remove();
  });
})();
