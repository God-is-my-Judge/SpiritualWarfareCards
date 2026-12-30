// Read a local document into the editable passage box, including in the offline HTML.
// Only the main Word document is needed. Skip media, links and other ZIP entries.
const readPassageFile = (() => {
  const decoder = new TextDecoder('utf-8', {fatal:true});
  async function documentXml(file) {
    if (file.size > 10*1024*1024) throw new RangeError();
    const zip = new DataView(await file.arrayBuffer());
    const short = at => zip.getUint16(at,true);
    const long = at => zip.getUint32(at,true);
    // Read sizes from the central directory. Word can leave them out of local headers.
    let end = zip.byteLength-22;
    while (end >= Math.max(0,zip.byteLength-22-65535) &&
      (long(end) !== 0x06054b50 || end+22+short(end+20) !== zip.byteLength)) end--;
    if (end < 0 || long(end) !== 0x06054b50) throw Error();
    let entry = long(end+16);
    for (let i = 0; i < short(end+10); i++) {
      if (long(entry) !== 0x02014b50) throw Error();
      const length = short(entry+28);
      const name = decoder.decode(new Uint8Array(zip.buffer,entry+46,length));
      if (name === 'word/document.xml') {
        const method = short(entry+10), size = long(entry+24), offset = long(entry+42);
        if (short(entry+8)&1 || long(offset) !== 0x04034b50 || !size || size > 4*1024*1024) throw Error();
        const start = offset+30+short(offset+26)+short(offset+28);
        const stop = start+long(entry+20);
        if (stop > long(end+16)) throw Error();
        if (method === 0 && stop-start === size) return decoder.decode(new Uint8Array(zip.buffer,start,size));
        if (method !== 8) throw Error();
        const stream = file.slice(start,stop).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        // Enforce the limit on the actual output as well as the declared size.
        const xml = new Uint8Array(size);
        let written = 0;
        await stream.pipeTo(new WritableStream({write(chunk) {
          xml.set(chunk,written);
          written += chunk.length;
        }}));
        if (written !== size) throw Error();
        return decoder.decode(xml);
      }
      entry += 46+length+short(entry+30)+short(entry+32);
    }
    throw Error();
  }
  function wordText(xml) {
    if (/<!DOCTYPE/i.test(xml)) throw Error();
    const doc = new DOMParser().parseFromString(xml,'application/xml');
    const ns = doc.documentElement.namespaceURI;
    const body = doc.getElementsByTagNameNS(ns,'body')[0];
    if (doc.documentElement.localName !== 'document' || !body || doc.querySelector('parsererror')) throw Error();
    const lines = [];
    for (const p of body.getElementsByTagNameNS(ns,'p')) {
      let line = '';
      for (const node of p.getElementsByTagNameNS(ns,'*')) {
        if (node.localName === 't') line += node.textContent;
        if (node.localName === 'tab') line += '\t';
        if (node.localName === 'br' || node.localName === 'cr') line += '\n';
      }
      if (line.trim()) lines.push(line.trim());
    }
    return lines.join('\n');
  }
  return async file => {
    if (/\.docx$/i.test(file.name)) return wordText(await documentXml(file));
    if (file.size > 512000 || !/\.(txt|md|markdown)$/i.test(file.name)) throw Error();
    return decoder.decode(await file.arrayBuffer());
  };
})();
