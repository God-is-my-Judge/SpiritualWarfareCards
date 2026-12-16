// Reads a lossless WebP file (VP8L) into pixels without a canvas.
// Browsers with fingerprint protection (Tor Browser, Mullvad Browser,
// LibreWolf, Firefox with resistFingerprinting) block or scramble canvas
// readback, but the painter needs the exact colors of its region maps.
// Follows the WebP Lossless Bitstream Specification (RFC 9649).
(function (root) {
  'use strict';
  const ORDER = [17, 18, 0, 1, 2, 3, 4, 5, 16, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const DIST = [
    0, 1, 1, 0, 1, 1, -1, 1, 0, 2, 2, 0, 1, 2, -1, 2,
    2, 1, -2, 1, 2, 2, -2, 2, 0, 3, 3, 0, 1, 3, -1, 3,
    3, 1, -3, 1, 2, 3, -2, 3, 3, 2, -3, 2, 0, 4, 4, 0,
    1, 4, -1, 4, 4, 1, -4, 1, 3, 3, -3, 3, 2, 4, -2, 4,
    4, 2, -4, 2, 0, 5, 3, 4, -3, 4, 4, 3, -4, 3, 5, 0,
    1, 5, -1, 5, 5, 1, -5, 1, 2, 5, -2, 5, 5, 2, -5, 2,
    4, 4, -4, 4, 3, 5, -3, 5, 5, 3, -5, 3, 0, 6, 6, 0,
    1, 6, -1, 6, 6, 1, -6, 1, 2, 6, -2, 6, 6, 2, -6, 2,
    4, 5, -4, 5, 5, 4, -5, 4, 3, 6, -3, 6, 6, 3, -6, 3,
    0, 7, 7, 0, 1, 7, -1, 7, 5, 5, -5, 5, 7, 1, -7, 1,
    4, 6, -4, 6, 6, 4, -6, 4, 2, 7, -2, 7, 7, 2, -7, 2,
    3, 7, -3, 7, 7, 3, -7, 3, 5, 6, -5, 6, 6, 5, -6, 5,
    8, 0, 4, 7, -4, 7, 7, 4, -7, 4, 8, 1, 8, 2, 6, 6,
    -6, 6, 8, 3, 5, 7, -5, 7, 7, 5, -7, 5, 8, 4, 6, 7,
    -6, 7, 7, 6, -7, 6, 8, 5, 7, 7, -7, 7, 8, 6, 8, 7,
  ];
  const fail = why => { throw new Error('WebP: ' + why); };

  class Bits {
    constructor(bytes, pos, end) { this.b = bytes; this.p = pos; this.end = end; this.v = 0; this.n = 0; }
    read(n) {
      while (this.n < n) {
        if (this.p >= this.end) fail('truncated');
        this.v |= this.b[this.p++] << this.n;
        this.n += 8;
      }
      const r = this.v & ((1 << n) - 1);
      this.v >>>= n; this.n -= n;
      return r;
    }
  }

  // Canonical prefix code, read one bit at a time (most significant code bit first).
  // A table of the first 8 bits makes most symbols a single lookup.
  const FAST = 8;
  function build(lens) {
    const counts = new Uint16Array(16);
    let used = 0, only = 0;
    for (let s = 0; s < lens.length; s++) if (lens[s]) { counts[lens[s]]++; used++; only = s; }
    if (used <= 1) return { single: only };
    const offs = new Uint16Array(16);
    for (let l = 1; l < 16; l++) offs[l] = offs[l - 1] + counts[l - 1];
    const syms = new Uint16Array(used);
    for (let s = 0; s < lens.length; s++) if (lens[s]) syms[offs[lens[s]]++] = s;
    // fast[bits read LSB-first] = symbol << 4 | length, or 0 when longer than FAST
    const fast = new Uint16Array(1 << FAST);
    let code = 0, k = 0;
    for (let l = 1; l <= FAST; l++) {
      for (let c = 0; c < counts[l]; c++, k++) {
        let rev = 0;
        for (let i = 0; i < l; i++) rev |= ((code >> (l - 1 - i)) & 1) << i;
        for (let f = rev; f < (1 << FAST); f += 1 << l) fast[f] = (syms[k] << 4) | l;
        code++;
      }
      code <<= 1;
    }
    return { single: -1, counts, syms, fast };
  }

  function sym(bits, code) {
    if (code.single >= 0) return code.single;
    if (bits.n < FAST) {
      while (bits.n < 24 && bits.p < bits.end) { bits.v |= bits.b[bits.p++] << bits.n; bits.n += 8; }
    }
    if (bits.n >= FAST) {
      const hit = code.fast[bits.v & ((1 << FAST) - 1)];
      if (hit) { const l = hit & 15; bits.v >>>= l; bits.n -= l; return hit >> 4; }
    }
    let c = 0, first = 0, index = 0;
    for (let l = 1; l < 16; l++) {
      c |= bits.read(1);
      const count = code.counts[l];
      if (c - first < count) return code.syms[index + c - first];
      index += count; first += count;
      first <<= 1; c <<= 1;
    }
    fail('bad code');
  }

  function readCode(bits, size) {
    const lens = new Uint8Array(size);
    if (bits.read(1)) {
      const two = bits.read(1);
      const s0 = bits.read(bits.read(1) ? 8 : 1);
      if (!two) return { single: s0 };
      const s1 = bits.read(8);
      if (s0 >= size || s1 >= size) fail('bad symbol');
      lens[s0] = 1; lens[s1] = 1;
      return build(lens);
    }
    const cl = new Uint8Array(19);
    const n = 4 + bits.read(4);
    for (let i = 0; i < n; i++) cl[ORDER[i]] = bits.read(3);
    const lengths = build(cl);
    let max = size;
    if (bits.read(1)) max = 2 + bits.read(2 + 2 * bits.read(3));
    let prev = 8, s = 0;
    while (s < size) {
      if (max-- === 0) break;
      const c = sym(bits, lengths);
      if (c < 16) { lens[s++] = c; if (c) prev = c; continue; }
      let rep = c === 16 ? 3 + bits.read(2) : c === 17 ? 3 + bits.read(3) : 11 + bits.read(7);
      if (s + rep > size) fail('bad lengths');
      const v = c === 16 ? prev : 0;
      while (rep--) lens[s++] = v;
    }
    return build(lens);
  }

  const span = (n, b) => (n + (1 << b) - 1) >> b;
  function prefixValue(bits, p) {
    if (p < 4) return p + 1;
    const extra = (p - 2) >> 1;
    return ((2 + (p & 1)) << extra) + bits.read(extra) + 1;
  }

  function stream(bits, w, h, top) {
    let cacheBits = 0;
    if (bits.read(1)) { cacheBits = bits.read(4); if (cacheBits < 1 || cacheBits > 11) fail('bad cache'); }
    let meta = null, metaBits = 0, metaW = 0, groupCount = 1;
    if (top && bits.read(1)) {
      metaBits = bits.read(3) + 2; metaW = span(w, metaBits);
      meta = stream(bits, metaW, span(h, metaBits), false);
      for (let i = 0; i < meta.length; i++) { meta[i] = (meta[i] >> 8) & 0xffff; if (meta[i] >= groupCount) groupCount = meta[i] + 1; }
    }
    const cacheSize = cacheBits ? 1 << cacheBits : 0;
    const groups = [];
    for (let g = 0; g < groupCount; g++) {
      groups.push([readCode(bits, 280 + cacheSize), readCode(bits, 256), readCode(bits, 256), readCode(bits, 256), readCode(bits, 40)]);
    }
    const n = w * h, out = new Uint32Array(n), cache = cacheSize ? new Uint32Array(cacheSize) : null;
    const shift = 32 - cacheBits, mask = (1 << metaBits) - 1;
    let pos = 0, cached = 0, x = 0, y = 0, G = groups[0];
    while (pos < n) {
      if (meta && (x & mask) === 0) G = groups[meta[(y >> metaBits) * metaW + (x >> metaBits)]];
      const s = sym(bits, G[0]);
      if (s < 256) {
        const r = sym(bits, G[1]), b = sym(bits, G[2]), a = sym(bits, G[3]);
        out[pos++] = (a << 24) | (r << 16) | (s << 8) | b;
        if (++x === w) { x = 0; y++; }
      } else if (s < 280) {
        const len = prefixValue(bits, s - 256);
        const dc = prefixValue(bits, sym(bits, G[4]));
        let dist = dc - 120;
        if (dc <= 120) { dist = DIST[2 * dc - 2] + DIST[2 * dc - 1] * w; if (dist < 1) dist = 1; }
        if (dist > pos || pos + len > n) fail('bad copy');
        for (let k = 0; k < len; k++, pos++) out[pos] = out[pos - dist];
        x += len;
        while (x >= w) { x -= w; y++; }
        if (meta && x) G = groups[meta[(y >> metaBits) * metaW + (x >> metaBits)]];
      } else {
        if (!cache || s - 280 >= cacheSize) fail('bad cache index');
        out[pos++] = cache[s - 280];
        if (++x === w) { x = 0; y++; }
      }
      if (cache) while (cached < pos) { const p = out[cached++]; cache[Math.imul(p, 0x1e35a7bd) >>> shift] = p; }
    }
    return out;
  }

  const add = (a, b) => (((a & 0xff00ff00) + (b & 0xff00ff00)) & 0xff00ff00) | (((a & 0x00ff00ff) + (b & 0x00ff00ff)) & 0x00ff00ff);
  const avg = (a, b) => (((a ^ b) & 0xfefefefe) >>> 1) + (a & b);
  const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;
  function select(L, T, TL) {
    let pL = 0, pT = 0;
    for (let s = 0; s < 32; s += 8) {
      const l = (L >>> s) & 255, t = (T >>> s) & 255, tl = (TL >>> s) & 255;
      pL += Math.abs(t - tl); pT += Math.abs(l - tl);
    }
    return pL < pT ? L : T;
  }
  function full(a, b, c) {
    let r = 0;
    for (let s = 0; s < 32; s += 8) r |= clamp(((a >>> s) & 255) + ((b >>> s) & 255) - ((c >>> s) & 255)) << s;
    return r;
  }
  function half(a, b) {
    let r = 0;
    for (let s = 0; s < 32; s += 8) { const x = (a >>> s) & 255; r |= clamp(x + Math.trunc((x - ((b >>> s) & 255)) / 2)) << s; }
    return r;
  }
  function predict(mode, img, i, w) {
    const L = img[i - 1], T = img[i - w], TR = img[i - w + 1], TL = img[i - w - 1];
    switch (mode) {
      case 1: return L;
      case 2: return T;
      case 3: return TR;
      case 4: return TL;
      case 5: return avg(avg(L, TR), T);
      case 6: return avg(L, TL);
      case 7: return avg(L, T);
      case 8: return avg(TL, T);
      case 9: return avg(T, TR);
      case 10: return avg(avg(L, TL), avg(T, TR));
      case 11: return select(L, T, TL);
      case 12: return full(L, T, TL);
      case 13: return half(avg(L, T), TL);
      default: return 0xff000000;
    }
  }
  const int8 = v => (v << 24) >> 24;

  function undo(t, img, h) {
    const w = t.w;
    if (t.type === 2) {
      for (let i = 0; i < img.length; i++) {
        const p = img[i], g = (p >> 8) & 255;
        img[i] = (p & 0xff00ff00) | ((((p >> 16) + g) & 255) << 16) | ((p + g) & 255);
      }
      return img;
    }
    if (t.type === 0) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const pred = y === 0 ? (x === 0 ? 0xff000000 : img[i - 1])
            : x === 0 ? img[i - w]
            : predict((t.data[(y >> t.bits) * t.bw + (x >> t.bits)] >> 8) & 15, img, i, w);
          img[i] = add(img[i], pred);
        }
      }
      return img;
    }
    if (t.type === 1) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x, e = t.data[(y >> t.bits) * t.bw + (x >> t.bits)], p = img[i];
          const g = int8((p >> 8) & 255);
          const r = ((p >> 16) + ((int8(e & 255) * g) >> 5)) & 255;
          let b = (p + ((int8((e >> 8) & 255) * g) >> 5)) & 255;
          b = (b + ((int8((e >> 16) & 255) * int8(r)) >> 5)) & 255;
          img[i] = (p & 0xff00ff00) | (r << 16) | b;
        }
      }
      return img;
    }
    const out = new Uint32Array(w * h), per = 1 << t.bits, depth = 8 >> t.bits, mask = (1 << depth) - 1, pw = span(w, t.bits);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const packed = img[y * pw + (x >> t.bits)];
        out[y * w + x] = t.table[(((packed >> 8) & 255) >> ((x & (per - 1)) * depth)) & mask] || 0;
      }
    }
    return out;
  }

  function decode(buffer) {
    const b = new Uint8Array(buffer);
    const tag = i => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
    if (b.length < 20 || tag(0) !== 'RIFF' || tag(8) !== 'WEBP') fail('not a WebP file');
    let at = 12, start = -1, end = 0;
    while (at + 8 <= b.length) {
      const size = (b[at + 4] | (b[at + 5] << 8) | (b[at + 6] << 16) | (b[at + 7] << 24)) >>> 0;
      if (tag(at) === 'VP8L') { start = at + 8; end = Math.min(b.length, start + size); break; }
      at += 8 + size + (size & 1);
    }
    if (start < 0) fail('not lossless');
    const bits = new Bits(b, start, end);
    if (bits.read(8) !== 0x2f) fail('bad signature');
    const width = bits.read(14) + 1, height = bits.read(14) + 1;
    bits.read(1);
    if (bits.read(3) !== 0) fail('unknown version');
    const transforms = [], seen = new Set();
    let w = width;
    while (bits.read(1)) {
      const type = bits.read(2);
      if (seen.has(type)) fail('repeated transform');
      seen.add(type);
      if (type === 0 || type === 1) {
        const tb = bits.read(3) + 2, bw = span(w, tb);
        transforms.push({ type, w, bits: tb, bw, data: stream(bits, bw, span(height, tb), false) });
      } else if (type === 2) {
        transforms.push({ type, w });
      } else {
        const size = bits.read(8) + 1, table = stream(bits, size, 1, false);
        for (let i = 1; i < size; i++) table[i] = add(table[i], table[i - 1]);
        const tb = size > 16 ? 0 : size > 4 ? 1 : size > 2 ? 2 : 3;
        transforms.push({ type, w, bits: tb, table });
        w = span(w, tb);
      }
    }
    let img = stream(bits, w, height, true);
    for (let i = transforms.length - 1; i >= 0; i--) img = undo(transforms[i], img, height);
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0, j = 0; i < img.length; i++, j += 4) {
      const p = img[i];
      data[j] = (p >> 16) & 255; data[j + 1] = (p >> 8) & 255; data[j + 2] = p & 255; data[j + 3] = p >>> 24;
    }
    return { width, height, data };
  }

  root.decodeLosslessWebP = decode;
  if (typeof module !== 'undefined') module.exports = decode;
})(typeof window !== 'undefined' ? window : globalThis);
