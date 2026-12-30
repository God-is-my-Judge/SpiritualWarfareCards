// Keep the Lantern Road pool/shuffle. Supply script-aware tokens in place of
// its English word breaker and map every bubble back to the exact source span.
const JourneyPractice = (() => {
  const han = /\p{Script=Han}/u;
  const word = /[\p{L}\p{N}]/u;
  const sentence = /[.!?。！？؟۔።፧។៕।॥][’”»」』)\]]*$/u;
  const clause = /[,;:，、：；،؛፣፤፥…][’”»」』)\]]*$/u;
  const japanese = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('ja', {granularity:'word'});
  const simplified = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('zh-Hans', {granularity:'word'});
  const chinese = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('zh-Hant', {granularity:'word'});
  const khmer = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('km', {granularity:'word'});

  function fold(text) {
    // Keep the vowel signs used in South Asian scripts, Vietnamese accents
    // and Hausa letters. Allow unpointed Arabic and either Persian keyboard.
    return text.normalize('NFKC').toLowerCase().replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/gu, '')
      .replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[^\p{L}\p{N}\p{M}]/gu, '');
  }

  function matchesRecall(value, words, cut, lang) {
    const answer = fold(value);
    if (!answer) return false;
    function matches(parts) {
      const expected = fold(parts.join(''));
      if (answer === expected) return true;
      if (lang !== 'en' || answer.length !== expected.length) return false;

      // Allow one adjacent swap like “Beleive” in a longer English word.
      // Check the source word boundaries even if the learner omitted spaces.
      let i = 0;
      while (answer[i] === expected[i]) i++;
      if (answer[i] !== expected[i+1] || answer[i+1] !== expected[i] ||
          answer.slice(i+2) !== expected.slice(i+2)) return false;
      for (const part of parts) {
        const token = fold(part);
        if (i < token.length) return /^[a-z]{6,}$/.test(token) && i > 0 && i+2 < token.length;
        i -= token.length;
      }
      return false;
    }
    return matches(words.slice(cut)) || (cut > 0 && matches(words));
  }

  const vietPairs = new Set(('lắng nghe|đầy tớ|thế gian|sự sống|đời đời|lẽ thật|công bình|đức tin|anh em|các ngươi|con người|thánh linh|tin lành|tình yêu|kính sợ|khôn ngoan|cầu nguyện|kinh thánh|hằng sống|chiên con|sự sáng|bình an|sự thật|yêu thương|thương xót|nhân từ|nhân danh|chúng ta|chúng tôi|môn đồ|thân thể|chẳng hề|nước trời|cứu rỗi|cảm tạ|tốt lành|hết lòng|tấm lòng|lời nói|tội lỗi|linh hồn|quyền phép|vui mừng|trông cậy|đau khổ|giúp đỡ|sống lại|hôm nay|ngày sau|đầu tiên|jêsus christ|hội thánh|phước hạnh|điều răn|thiên sứ|vâng lời').split('|'));
  const haPrefixes = new Set('ya yă ta tă su sun suka na ka ki mu ku an za sai da ba ga in yana tana'.split(' '));

  // Vietnamese spaces can separate syllables of a single word. In Hausa,
  // keep the short grammatical markers with their complement. A punctuation
  // boundary always wins, particularly a sentence-final negative “ba.”
  function joinWords(words, lang) {
    if (lang !== 'vi' && lang !== 'ha') return words;
    const out = [];
    for (let i = 0; i < words.length; i++) {
      const start = i;
      while (i+1 < words.length) {
        const a = words[i].trim().replace(/^[^\p{L}]+/u,'');
        if (lang === 'ha') {
          if (!haPrefixes.has(a.toLowerCase())) break;
        } else {
          const b = words[i+1].trim().replace(/[^\p{L}-]+$/u,'');
          if (!['Đức','Đấng','Chúa'].includes(a) && !vietPairs.has((a+' '+b).toLowerCase())) break;
        }
        i++;
      }
      out.push(words.slice(start,i+1).join(''));
    }
    return out;
  }

  function tokens(line, lang) {
    const starts = [];
    // Khmer uses spaces between clauses. Leave the source's break hints in
    // place, and use dictionary word boundaries for unspaced words.
    const matches = lang === 'km' ? (khmer ? khmer.segment(line) : line.matchAll(/[^\s\u200b]+/gu)) :
      lang === 'ja' && japanese ? japanese.segment(line) :
      lang === 'zh-Hans' && simplified ? simplified.segment(line) :
      han.test(line) && chinese ? chinese.segment(line) :
      line.matchAll(han.test(line) ? /\p{Script=Han}|[^\s\p{Script=Han}]+/gu : /\S+/gu);
    for (const m of matches) {
      if (word.test(m.segment ?? m[0])) starts.push(m.index);
    }
    if (!starts.length) return [];
    // Keep quotes and punctuation between words with the original text.
    starts[0] = 0;
    return joinWords(starts.map((start, i) => line.slice(start, starts[i+1])), lang);
  }

  // Keep this normalization in sync with the verse starts in verses.js.
  // The full card retains the editors' bracketed explanations for reading.
  function practiceText(text) {
    return Road.plain(text).replace(/\s+/gu,' ').replace(/\[[^\]]*\]/gu,'…')
      .replace(/(?:…\s*){2,}/gu,'… ').trim();
  }

  const weakEnd = /^(a|an|the|his|her|my|our|their|your|its|thy|of|to|in|by|for|with|from|at|on|and|or|but|as|who|which|that|shall|will|not)$/u;
  const pair = /^(jesus christ|christ jesus|holy spirit|holy ghost|lord god|takes away|taketh away|lamb of)$/u;
  function boundary(words, i, lang) {
    const left = words[i-1].trim();
    const right = words[i].trim();
    const a = fold(left), b = fold(right);
    if (lang === 'en' && /^(said|saith|saying)$/u.test(a) && /^[“‘"]/u.test(right)) return -4;
    if (sentence.test(left) || clause.test(left)) return 5;
    if (lang === 'en') {
      if (weakEnd.test(a) || pair.test(a+' '+b)) return -7;
      if (/^(who|which|that|and|or|but|for|so|because|if|when|while|though)$/u.test(b)) return 2;
      if (/^(the|a|an|in|by|with|of|from|to|my|your|his|our)$/u.test(b)) return 1;
    }
    return 0;
  }

  // Prefer a complete thought near the middle. Leave enough to assemble,
  // including when a very short verse is only a word or two long.
  function cueLength(words, lang, preferred) {
    const n = words.length;
    if (preferred) {
      let position = 0;
      for (let i=0; i<n-1; i++) {
        position += words[i].length;
        if (position === preferred) return i+1;
      }
    }
    if (n < 3) return 0;
    let best = -Infinity, at = 0;
    for (let i = Math.ceil(n/4); i <= n-Math.max(2,Math.ceil(n/4)); i++) {
      const score = boundary(words, i, lang) - Math.abs(n/2-i)*12/n;
      if (score > best) { best = score; at = i; }
    }
    return at;
  }

  function lesson(title, body, lang, starts, cues = []) {
    const units = [];
    function add(text, headline) {
      const words = tokens(text.replace(/^[\s⋯…]+|[\s⋯…]+$/gu,''),lang);
      if (!words.length) return;
      units.push({headline, words, cut:cueLength(words,lang,cues[units.length])});
    }
    add(practiceText(title), true);
    if (starts) {
      const text = practiceText(body);
      let begin = 0;
      for (const end of [...starts,text.length]) {
        add(text.slice(begin,end),false);
        begin = end;
      }
    } else {
      // Pasted text has no edition index. Honor [3:16] / [17] markers,
      // then explicit lines. For a single paragraph use sentence boundaries.
      const marker = /\[\d{1,3}(?::\d{1,3})?(?:[-–]\d{1,3})?\]/u;
      const raw = Road.plain(body);
      const sections = marker.test(raw) ? raw.split(marker) : /\n/u.test(raw) ?
        raw.split(/\n+/u) : raw.split(/(?<=[.!?。！？؟។៕।॥][’”»」』)]?)\s+|(?<=[。！？។៕])|⋯/u);
      for (const section of sections) {
        const words = tokens(practiceText(section),lang);
        // Avoid a single, enormous recall field for unpunctuated uploads.
        while (words.length > 48) {
          const cut = cueLength(words.slice(0,48),lang);
          add(words.splice(0,cut).join(''),false);
        }
        add(words.join(''),false);
      }
    }
    return units;
  }

  // Printed references can list a chapter once for several verses, in card order.
  // Arabic, Persian and Khmer numbers can also be entered with Latin digits.
  function referenceText(text) {
    return text.normalize('NFKC').replace(/[\u2066-\u2069]/gu,'')
      .replace(/[٠-٩۰-۹០-៩]/gu,d => d.charCodeAt(0) & 15).trim();
  }
  function verseReferences(printed) {
    const refs = [];
    let book;
    const text = referenceText(printed).replace(/\s*\([^()]*\)/gu,'').replace(/[،、]/gu,',');
    for (const section of text.split(/[;؛]|,(?=\s*\d+:)/u)) {
      const match = section.match(/^(.*?)(\d+):(.+)$/u);
      if (!match) return [];
      book = match[1].trim() || book;
      if (!book) return [];
      for (const part of match[3].split(',')) {
        const range = part.trim().match(/^(\d{1,3})(?:[-–](\d{1,3}))?$/u);
        if (!range) return [];
        const first = +range[1], last = +(range[2] || range[1]);
        if (last < first) return [];
        for (let verse=first; verse<=last; verse++) refs.push({book,chapter:+match[2],verse});
      }
    }
    return refs;
  }

  // Group English tiles around articles, clauses and short verb phrases.
  // Score the whole line so the last tile isn't a stranded word.
  function englishPhrases(words) {
    const n = words.length;
    const scores = [0], previous = [];
    for (let end=1; end<=n; end++) {
      scores[end] = -Infinity;
      for (let size=1; size<=Math.min(5,end); size++) {
        if (size === n && n > 2) continue;
        const start = end-size;
        const cost = [0,5,1,0,0,2][size];
        const score = scores[start] - cost + (start ? boundary(words,start,'en') : 0);
        if (score > scores[end]) { scores[end]=score; previous[end]=start; }
      }
    }
    const parts = [];
    for (let i=n; i>0; i=previous[i]) parts.unshift(words.slice(previous[i],i).join(''));
    return parts;
  }


  function puzzle(words, stage, lang) {
    const adapter = {
      tokens() {
        return words.map((text, index) => ({text:String(index), sentenceEnd:sentence.test(text.trim()) ||
          (words.length > 6 && clause.test(text.trim()))}));
      },
      phraseParts() {
        if (stage === 1 || words.length <= 2) return words;
        if (lang === 'en') return englishPhrases(words);
        if (lang === 'ha') {
          // Give temporal openings, dependent clauses and speech tags their
          // own phrase, while keeping a subject with its short verb group.
          const phrases = [];
          let phrase = '';
          for (const word of words) {
            if (phrase && (/^(sai|gama|domin|amma|yadda|yana|tana|suna)\s/iu.test(word) ||
                phrase.trim().split(/\s+/u).length + word.trim().split(/\s+/u).length > 5)) {
              phrases.push(phrase);
              phrase = '';
            }
            phrase += word;
            if (clause.test(word.trim()) || sentence.test(word.trim()) || /^(kashegari|yanzu|sa’an nan)\s/iu.test(word)) {
              phrases.push(phrase);
              phrase = '';
            }
          }
          if (phrase) phrases.push(phrase);
          if (phrases.length > 1) return phrases;
        }
        if (words.length === 3 || words.length === 4) return [words.slice(0,2).join(''), words.slice(2).join('')];
        return Exploration.phraseParts.call(this, '').map(indices =>
          indices.split(' ').map(index => words[index]).join(''));
      }
    };
    const result = Exploration.puzzle.call(adapter, '', false, []);
    if (result.pool.length > 1 && result.pool.every((p,i) => p.n === i)) result.pool.push(result.pool.shift());
    return result;
  }

  // Each Markdown heading can start a new passage. Our own exported cards
  // also have a bold headline that should never be inserted into Scripture.
  function imported(raw, title, fallback) {
    if (raw.length > 150000 || raw.includes('\0')) return [];
    const data = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n').trim();
    const cards = [];
    const headings = [...data.matchAll(/^#{1,3}\s+(.+)$/gm)];
    const add = (ref, quote) => {
      const headline = quote.match(/^\s*\*\*([^*\n]+)\*\*\s*\n(?=\s*\S)/u);
      const body = Road.plain(quote.slice(headline?.[0].length || 0).replace(/^> ?/gm,'')).trim();
      if (!word.test(body.replace(/\[[^\]]*\]/g,''))) return;
      if (body.length > 12000) throw new RangeError();
      cards.push([Road.plain(ref).slice(0,140) || fallback, Road.plain(headline?.[1] || ''), body]);
    };
    if (!headings.length) add(title, data);
    else headings.forEach((h,i) => {
      if (!h[1].startsWith('Scripture Journey · ')) add(h[1], data.slice(h.index+h[0].length, headings[i+1]?.index));
    });
    return cards;
  }
  return {fold, matchesRecall, lesson, puzzle, imported, referenceText, verseReferences};
})();
