'use strict';
(() => {
const $ = id => document.getElementById(id);
const P = JourneyPractice;
const offline = typeof journeyArtwork !== 'undefined';
const source = name => offline ? journeyArtwork[name] : 'art/' + name + '.webp';
const query = new URLSearchParams(location.search);
const root = document.documentElement;
const panel = $('panel');
const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
const storage = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('scripture-journey.' + key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('scripture-journey.' + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
};
const mine = storage.get('mine', []);
const mode = $('practiceMode');
mode.value = storage.get('mode','finish');
if (!mode.value) mode.value = 'finish';
let id, lang, copy, scenes, scene, card, index, part, units, references, stage, hits, puzzle, solved, showing;
// A saved picture pins it. The two shuffle modes are all (*) and language-specific ('').
let progress, preference = storage.get('theme','*'), lastLoad = 0;
const pick = list => list[Math.floor(Math.random()*list.length)];
const number = n => n.toLocaleString(lang === 'km' ? 'km-u-nu-khmr' : lang, {useGrouping:false});
const rotation = {
  'zh-Hant':'lake lanterns peter garden', en:'meadow haven gardenroom',
  es:'plaza valley shore', pt:'shore river valley', sw:'prairie river haven',
  ha:'prairie valley haven', vi:'lake lanterns river', fr:'plaza gardenroom haven',
  id:'river shore haven', 'zh-Hans':'valley lake garden', 'ur-Arab':'prairie lanterns shore',
  ja:'garden shore lake', ko:'valley river garden', am:'lake valley shore', yo:'river garden lanterns',
  mg:'shore valley garden', km:'river lake lanterns',
  de:'meadow haven gardenroom', ru:'haven meadow lake', fa:'garden plaza haven',
  ar:'plaza prairie haven', tl:'shore river lanterns', hil:'river shore lake',
  ilo:'shore meadow river', ceb:'valley shore lake'
};
// The three focal points are deliberate portrait crops for each practice stage.
// y positions shift the most important detail into the clear space above the card.
const art = {
  lake:        ['#195859','#9a532c','#fff9ed', 12,52,99,29,27,62],
  lanterns:    ['#793321','#914627','#fff4de',  0,54,99,24,51,79],
  peter:       ['#273f74','#844612','#fff6de',  0,80,99,36,32,17],
  garden:      ['#3d4b83','#7c4e1b','#f5f6ff',  0,48,96,45,25,17],
  chariots:    ['#303c78','#8e3f17','#fff4df',  0,46,94,32,34,23],
  shepherd:    ['#07575b','#87441c','#fff9e7', 99,93, 0,20,73,65],
  haven:       ['#123e55','#8a5119','#fcf6e8', 97,55, 0,28,14,38],
  meadow:      ['#345b45','#90431a','#fff9e9', 52,15,83,21],
  gardenroom:  ['#633d2a','#893f26','#fff3db',  0,51,99,54,35,73],
  valley:      ['#075b4b','#97402d','#fff9e8',  0,57,99,22,30,48],
  plaza:       ['#44457a','#943f39','#fff5e9',  0,57,99,24],
  river:       ['#1e5541','#a03220','#fff8dc',  0,49,97,32],
  shore:       ['#07516d','#973344','#fff9ec', 98,57, 0,19],
  prairie:     ['#60314d','#8e371e','#fff2d9', 98,44, 0,70,59,35]
};
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(label, action, className) {
  const btn = el('button',label,className);
  btn.onclick = action;
  return btn;
}
function icon(key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+key);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function theme(name) {
  scene = name;
  storage.set('lastScene',name);
  const [accent,rust,paper] = art[name];
  root.dataset.theme = name;
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--rust', rust);
  root.style.setProperty('--page', paper);
  $('scene').src = source(name);
  pan();
}
function nextScene() {
  const pool = preference === '' ? scenes : Object.keys(art);
  const previous = scene || storage.get('lastScene','');
  return pick(pool.filter(name => name !== previous));
}
function pan() {
  root.style.setProperty('--crop', art[scene][3+(stage || 0)]+'%');
  root.style.setProperty('--focus', (art[scene][6+(stage || 0)] ?? art[scene][6])+'%');
}
function open(title) {
  $('panelTitle').textContent = title;
  const inside = $('inside');
  inside.replaceChildren();
  if (!panel.open) panel.showModal();
  inside.scrollTop = 0;
  return inside;
}
function gallery() {
  const inside = open(ReadingDisplay.title(lang));
  const list = el('div',undefined,'pictures');
  const shuffle = el('div',undefined,'shuffle');
  const toggle = el('input');
  toggle.type = 'checkbox';
  toggle.id = 'shuffle-backgrounds';
  toggle.setAttribute('role','switch');
  const label = el('label',copy.shuffle,'autoShuffle');
  label.append(toggle);
  function update() {
    toggle.checked = !own(art,preference);
    shuffle.hidden = !toggle.checked;
    for (const b of shuffle.children) b.setAttribute('aria-pressed',b.value === preference);
    for (const b of list.children) b.setAttribute('aria-pressed',b.value === scene);
  }
  function choose(mode, close = true) {
    if (own(art,mode) && !own(art,preference)) storage.set('shufflePool',preference);
    preference = mode;
    storage.set('theme',mode);
    if (query.has('scene')) {
      query.delete('scene');
      if (!offline) history.replaceState({},'',location.pathname+(query.size ? '?'+query : '')+location.hash);
    }
    theme(own(art,mode) ? mode : nextScene());
    update();
    if (close) panel.close();
  }
  toggle.onchange = () => choose(toggle.checked ? storage.get('shufflePool','*') : scene,false);
  for (const name of new Set([...scenes,...Object.keys(art)])) {
    const b = button('',() => choose(name));
    b.value = name;
    const img = new Image();
    img.src = source(name);
    img.alt = copy.gallery + ' ' + number(list.childElementCount+1);
    b.append(img);
    list.append(b);
  }
  const group = el('section',undefined,'scenery');
  for (const [i,label] of shuffleLabels[lang].entries()) {
    const mode = i ? '*' : '';
    const b = button('',()=>choose(mode));
    b.value = mode;
    b.id = i ? 'shuffle-all' : 'shuffle-local';
    b.setAttribute('aria-label',copy.random+' · '+label);
    b.append(icon(i ? 'globe' : 'pin'),el('span',label),icon('mix'));
    shuffle.append(b);
  }
  update();
  group.append(label,shuffle,el('h3',copy.gallery),list);
  inside.append(ReadingDisplay.control(lang),group);
}
function notice() {
  const node = el('div',undefined,'credit');
  // Only the built-in publisher notice from the catalog is HTML.
  node.innerHTML = journeyCatalog[id].credit;
  for (const a of node.querySelectorAll('a')) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  return node;
}
function fullCard() {
  const inside = open(copy.whole);
  inside.append(el('h3',card[0]));
  if (card[1]) inside.append(el('strong',displayTitle(card)));
  const text = el('p',undefined,'passage');
  text.dir = 'auto';
  const quote = displayBody(card);
  for (const piece of quote.split(/(<u>.*?<\/u>|\[[^\]]*\])/gu)) {
    const tag = piece.startsWith('<u>') ? 'u' : piece.startsWith('[') ? 'small' : 'span';
    text.append(el(tag,Road.plain(piece) === piece.trim() ? piece : Road.plain(piece)));
  }
  inside.append(text);
  const parts = el('div',undefined,'parts');
  units.forEach(({headline,words},n) => {
    const label = headline ? copy.headline : number(versePosition(n));
    const b = button(label, () => { panel.close(); selectPart(n); });
    b.setAttribute('aria-pressed', n === part);
    b.title = words.join('').trim();
    parts.append(b);
  });
  inside.append(parts);
  if (index >= 0) inside.append(notice());
}
const isNew = () => id === 'VI-OV' || id === 'HA-OSRK';
function displayTitle(row) {
  const title = Road.plain(row[1]);
  return isNew() ? title.charAt(0).toLocaleUpperCase(lang) + title.slice(1) : title;
}
function displayBody(row) {
  return isNew() && /,(?:<\/u>)?$/.test(row[2]) ? row[2] + ' …' : row[2];
}
function showLesson() {
  const title = $('pickerTitle').getBoundingClientRect();
  $('picker').hidden = true;
  $('lesson').hidden = false;
  const library = $('library');
  library.focus({preventScroll:true});
  const target = library.getBoundingClientRect();
  if (target.top < 0) window.scrollTo(0,0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Carry the book and title down to the button that reopens the picker.
    const x = title.left + title.width/2 - target.left - target.width/2;
    const y = title.top - target.top;
    library.animate([
      {transform:'translate('+x+'px,'+y+'px) scale(1.15)'},
      {transform:'none'}
    ], {duration:320,easing:'ease-out'});
  }
}
function choosePassage(n, start) {
  if (index !== n || start !== undefined) selectCard(n,start);
  showLesson();
}
function referenceLabel({book,chapter,verse}) {
  return book+' '+number(chapter)+':'+number(verse);
}
function passageItem(n,row,refs,start) {
  const item = el('div',undefined,'item');
  const choice = button('', () => choosePassage(n,start));
  const saved = progress[cardKey(n,row)];
  const subtitle = start ? lessonFor(n,row)[start].words.join('') : displayTitle(row) || row[2].slice(0,100);
  choice.append(el('span', (saved?.done ? '✓ ' : '') + number(n < 0 ? -n : n%42+1), 'ordinal'),
    el('strong',start ? referenceLabel(refs[start-1]) : row[0]),el('small',subtitle));
  if (index === n) choice.setAttribute('aria-current','true');
  item.append(choice);
  // A printed card may combine several verses. Let the reader start at any one.
  const verses = el('div',undefined,'verses');
  verses.hidden = true;
  const expand = button('',() => {
    if (!verses.childElementCount) {
      const parts = lessonFor(n,row);
      parts.forEach(({headline,words},j) => {
        const b = button('',() => choosePassage(n,j));
        const label = headline ? copy.headline : refs.length ? referenceLabel(refs[j-1]) :
          copy.verse+' '+number(parts[0].headline ? j : j+1);
        b.append(el('b',label),el('span',words.join('').trim()));
        verses.append(b);
      });
    }
    verses.hidden = !verses.hidden;
    expand.setAttribute('aria-expanded',!verses.hidden);
    if (!verses.hidden) {
      const list = $('passages');
      list.scrollTop += item.getBoundingClientRect().top-list.getBoundingClientRect().top-4;
    }
  },'expand');
  expand.append(icon('next'));
  expand.setAttribute('aria-expanded','false');
  expand.title = copy.choose+' · '+row[0];
  expand.setAttribute('aria-label',expand.title);
  item.append(expand);
  if (n < 0) {
    const remove = button('×',() => {
      if (!confirm(copy.remove + ' — ' + row[0] + '?')) return;
      delete progress[cardKey(n,row)];
      storage.set('progress.'+id,progress);
      mine.splice(-n-1,1);
      storage.set('mine',mine);
      if (n === index) {
        index = card = part = undefined;
        storage.set('last.'+id,null);
      } else if (index < n) index++;
      showLibrary(2);
    },'remove');
    remove.setAttribute('aria-label',copy.remove+' · '+row[0]);
    item.append(remove);
  }
  item.append(verses);
  return item;
}
function showLibrary(tab) {
  const opening = $('picker').hidden;
  $('lesson').hidden = true;
  $('picker').hidden = false;
  $('closePicker').hidden = !card;
  if (opening && card) $('pickerTitle').focus({preventScroll:true});
  tabs.forEach((b,i) => b.setAttribute('aria-pressed', tab === i));
  const find = $('findPassage');
  find.value = '';
  const list = $('passages');
  const custom = tab === 2;
  const all = custom ? mine : journeyDecks[id].slice(tab*42,tab*42+42);
  const printed = custom ? [] : all.map(row => P.verseReferences(row[0]));
  const render = () => {
    list.replaceChildren();
    list.scrollTop = 0;
    const search = P.fold(find.value);
    const exact = P.referenceText(find.value).match(/^(.*?)(\d+)\s*:\s*(\d+)$/u);
    all.forEach((row,i) => {
      const n = custom ? -i-1 : i+tab*42;
      const refs = printed[i] || [];
      const match = exact ? refs.findIndex(r => r.chapter === +exact[2] && r.verse === +exact[3] &&
        P.fold(r.book).includes(P.fold(exact[1]))) : -1;
      if (search && match < 0 && ((exact && refs.length) || !P.fold(row.join(' ')).includes(search))) return;
      // Some printed excerpts combine verses. Only jump to an individual verse
      // when the reviewed practice sections and printed references line up.
      const aligned = !custom && refs.length === journeyVerses[journeyCatalog[id].code][n].length+1;
      const start = aligned && match >= 0 ? match+1 : undefined;
      list.append(passageItem(n,row,aligned ? refs : [],start));
    });
    if (!list.childElementCount) list.append(button(copy.paste,() => passage.focus(),'pasteLink'));
  };
  find.oninput = render;
  render();
}
const tabs = document.querySelectorAll('#picker .tabs button');
tabs.forEach((b,i) => b.onclick = () => showLibrary(i));
const passage = $('passageText');
const ref = $('passageRef');
const file = $('passageFile');
function editPassage() {
  $('startRow').hidden = !passage.value.trim();
  $('importError').textContent = '';
  passage.rows = passage.value ? 4 : 2;
}
passage.oninput = editPassage;
$('openFile').onclick = () => file.click();
file.onchange = async () => {
  const item = file.files[0];
  if (!item) return;
  $('openFile').disabled = passage.readOnly = true;
  try {
    const text = await readPassageFile(item);
    if (!text.trim() || text.length > 150000 || text.includes('\0')) throw Error();
    passage.value = text;
    if (!ref.value || ref.value === ref.defaultValue) {
      ref.value = ref.defaultValue = item.name.replace(/\.[^.]+$/,'').slice(0,140);
    }
    editPassage();
  } catch {
    $('importError').textContent = copy.invalid+' '+copy.paste;
  } finally {
    $('openFile').disabled = passage.readOnly = false;
    file.value = '';
  }
};
$('personal').onsubmit = event => {
  event.preventDefault();
  if (passage.readOnly) return;
  let cards;
  try {
    cards = P.imported(passage.value,ref.value,copy.verse);
    if (!cards.length || mine.length+cards.length > 500) throw Error();
  } catch {
    $('importError').textContent = copy.invalid;
    return;
  }
  mine.unshift(...cards);
  const saved = storage.set('mine',mine);
  passage.value = ref.value = ref.defaultValue = '';
  editPassage();
  selectCard(-1);
  showLesson();
  if (!saved) $('guide').textContent = copy.temporary;
};
function cardKey(n, row) {
  return n < 0 ? 'mine-'+Road.hash(row[0]+' '+row[2]) : String(n);
}
function save() {
  const key = cardKey(index,card);
  const old = progress[key] || {};
  progress[key] = {layout:2,selected:true,part,stage,done:old.done || (solved && stage === 2 && part === units.length-1)};
  storage.set('progress.'+id,progress);
  storage.set('last.'+id,index < 0 ? key : index);
}
function lessonFor(n,row) {
  const code = journeyCatalog[id].code;
  // Re-importing an exported Markdown card preserves the same verse boundaries.
  const source = n < 0 ? journeyDecks[id].findIndex(entry => Road.plain(entry[2]) === row[2]) : n;
  const starts = journeyVerses[code][source];
  const cues = source === 0 && displayTitle(row) === displayTitle(journeyDecks[id][0]) ? journeyOpenings[code] : [];
  return P.lesson(displayTitle(row),row[2],lang,starts,cues);
}
function selectCard(n, start) {
  const previous = card;
  index = n;
  card = n < 0 ? mine[-n-1] : journeyDecks[id][n];
  const saved = progress[cardKey(n,card)];
  units = lessonFor(n,card);
  references = n < 0 ? [] : P.verseReferences(card[0]);
  if (n < 0) $('deckSide').textContent = copy.mine;
  else $('deckSide').replaceChildren(icon(n < 42 ? 'sun':'moon'),(n<42 ? copy.day : copy.night)+' '+number(n%42+1));
  // Previous versions saved a fragment index that did not include a headline.
  const resume = start === undefined && saved?.layout === 2;
  selectPart(resume ? saved.part : start === -1 ? units.length-1 : start ?? 0,
    resume ? saved.stage : 0,previous !== card);
}
function versePosition(n) { return units[0].headline ? n : n+1; }
function selectPart(n, level=0, changedCard=false) {
  const next = Math.min(n,units.length-1);
  if (part !== undefined && (changedCard || next !== part) && !own(art,preference)) theme(nextScene());
  part = next;
  const verse = references.length === units.length-1 && references[part-1];
  const version = card[0].match(/\s*[(（][^()（）]+[)）]$/u)?.[0] || '';
  $('full').textContent = verse ? referenceLabel(verse)+version : card[0];
  $('full').setAttribute('aria-label',$('full').textContent+' · '+copy.whole);
  $('unitLabel').textContent = units[part].headline ? copy.headline : copy.verse;
  $('counter').hidden = units[part].headline;
  $('counter').textContent = number(versePosition(part))+' / '+number(versePosition(units.length-1));
  begin(level);
}
function move(by) {
  if (units[part+by]) return selectPart(part+by);
  if (index < 0) {
    if (mine.length === 1) return selectPart(0);
    return selectCard(-1-((-index-1+by+mine.length)%mine.length));
  }
  selectCard((index+by+84)%84,by < 0 ? -1 : 0);
}
function cutAt() {
  return mode.value === 'finish' ? units[part].cut : 0;
}
function showLine() {
  const target = $('sentence');
  const {words} = units[part];
  const cut = cutAt();
  const shown = showing || solved || (mode.value === 'guided' && stage === 0);
  const recall = cut ? copy.rest : copy.recall;
  $('answer').hidden = $('check').hidden = stage !== 2 || solved;
  $('advance').hidden = !solved;
  $('choices').hidden = stage === 2 || solved;
  $('hint').disabled = solved;
  $('hint').setAttribute('aria-expanded',showing);
  $('hint').lastElementChild.textContent = showing ? copy.hide :
    mode.value === 'guided' && stage === 0 ? copy.hint : copy.show;
  $('hint').title = showing ? copy.hide : copy.hint;
  target.replaceChildren();
  if (cut) {
    // Let a quotation stand out from a short introduction by its narrator.
    const cue = words.slice(0,cut).join('');
    const speech = cue.match(/^(.+?[,，:：]\s*)([“「«].+)$/u);
    if (speech) target.append(el('span',speech[1],'narrator'));
    target.append(el('span',speech ? speech[2] : cue,'cue'));
  }
  if (stage < 2 && hits) target.append(el('strong',puzzle.parts.slice(0,hits).join('')));
  if (!shown) {
    const blank = el('span',undefined,'blank');
    blank.setAttribute('aria-hidden','true');
    target.append(blank);
  } else if (stage === 2) {
    target.append(words.slice(cut).join(''));
  } else {
    if (showing && !solved) target.append(el('mark',puzzle.parts[hits]));
    target.append(puzzle.parts.slice(hits+(showing && !solved ? 1 : 0)).join(''));
  }
  $('track').firstChild.style.width = (100*(part+(stage+(solved?1:0))/3)/units.length)+'%';
  $('guide').textContent = solved ? copy.good : stage === 2 ? recall :
    lang === 'en' ? (stage ? 'Tap the words in order' : 'Tap the phrases in order') : copy.order;
  $('practice').classList.toggle('success',solved);
  $('practice').dataset.level = stage;
}
function hideHint() {
  if (!showing) return;
  showing = false;
  showLine();
}
function finish() {
  solved = true;
  showing = false;
  showLine();
  save();
  $('advance').focus({preventScroll:true});
}
function miss(b) {
  $('guide').textContent = copy.retry;
  b.classList.remove('wrong');
  void b.offsetWidth;
  b.classList.add('wrong');
}
// A long verse is still one lesson. Offer a small, shuffled set at a time
// so the opening and the bubbles stay together on a phone.
function drawChoices() {
  const count = puzzle.parts.length-hits;
  const size = Math.ceil(count/Math.ceil(count/12));
  $('choices').replaceChildren();
  for (const item of puzzle.pool) {
    if (item.n < hits || item.n >= hits+size) continue;
    const b = button(item.text.trim(),()=>tap(b,item),'bubble');
    b.dir = 'auto';
    $('choices').append(b);
  }
}
function tap(b,item) {
  if (solved || b.disabled) return;
  hideHint();
  if (P.fold(item.text) !== P.fold(puzzle.parts[hits])) return miss(b);
  const keyboard = b.matches(':focus-visible');
  b.disabled = true;
  b.classList.remove('wrong');
  hits++;
  if (hits === puzzle.parts.length) finish();
  else {
    if (!$('choices').querySelector('button:enabled')) drawChoices();
    showLine();
    if (keyboard) $('choices').querySelector('button:enabled').focus();
  }
}
function begin(level) {
  stage = level;
  showing = solved = false;
  hits = 0;
  $('answer').value = '';
  $('answer').classList.remove('wrong');
  $('answer').placeholder = cutAt() ? copy.rest : copy.recall;
  $('answer').setAttribute('aria-label',$('answer').placeholder);
  $('modeLabel').textContent = copy[mode.value];
  $('choices').replaceChildren();
  for (const [i,b] of [...$('levels').children].entries()) {
    b.setAttribute('aria-pressed',i === stage);
    b.firstChild.textContent = i<stage ? '✓' : number(i+1);
  }
  if (stage < 2) {
    puzzle = P.puzzle(units[part].words.slice(cutAt()),stage,lang);
    drawChoices();
  }
  pan();
  showLine();
  save();
}
function check() {
  hideHint();
  if (P.matchesRecall($('answer').value,units[part].words,cutAt(),lang)) {
    $('answer').blur();
    finish();
  } else {
    miss($('answer'));
    $('answer').focus();
  }
}
function launch(request) {
  const key = request === 'modern' ? 'easy' : request;
  const meta = journeyCatalog[key];
  const ticket = ++lastLoad;
  function ready() {
    if (ticket !== lastLoad) return;
    id = key;
    lang = meta.lang;
    const labels = PRAYER_LABELS[lang];
    copy = journeyCopy[lang];
    root.lang = lang;
    root.dir = ['ar','fa','ur-Arab'].includes(lang) ? 'rtl':'ltr';
    $('edition').value = key;
    if (!offline) $('download').dataset.offline = request;
    $('code').textContent = meta.code === 'CSB' ? 'CSB / LSB' : meta.code;
    $('languages').title = meta.name;
    const title = labels.memory;
    document.title = title;
    const brand = document.querySelector('.brand');
    brand.dir = root.dir;
    const name = el('span',title);
    brand.replaceChildren(icon('sprig'),name);
    for (const node of document.querySelectorAll('[data-t]')) node.textContent = copy[node.dataset.t];
    for (const node of document.querySelectorAll('[data-label]')) {
      node.title = copy[node.dataset.label];
      node.setAttribute('aria-label',node.title);
      if (node.matches('input,textarea')) node.placeholder = node.title;
    }
    $('gallery').title = ReadingDisplay.title(lang) + ' · ' + copy.gallery;
    $('gallery').setAttribute('aria-label',$('gallery').title);
    const base = offline ? 'https://spiritualwarfarecards.com/' : '../';
    for (const [node,page,label] of [['game','play.html?edition=','back'],['paint','Scripture-Coloring/?deck=','coloring'],['pray','A-Praying-Story/?deck=','title']]) {
      $(node).textContent = labels[label];
      $(node).href = base+page+encodeURIComponent(request)+(node==='paint'?'#grove':node==='game'?'#play-downloads':'');
    }
    storage.set('edition',request);
    progress = storage.get('progress.'+id,{});
    scenes = (rotation[lang] || 'river lake valley').split(' ');
    const given = query.get('scene');
    index = card = part = stage = undefined;
    theme(own(art,given) ? given : own(art,preference) ? preference : nextScene());
    const last = storage.get('last.'+id,null);
    const personal = mine.findIndex((row,i) => cardKey(-i-1,row) === last);
    // Older builds automatically saved the first headline just by opening the page.
    const first = progress[0];
    const untouched = last === 0 && Object.keys(progress).length <= 1 &&
      !first?.selected && !first?.part && !first?.stage && !first?.done;
    const resume = personal >= 0 || (!untouched && Number.isInteger(last) && last>=0 && last<84);
    $('picker').hidden = resume;
    $('lesson').hidden = !resume;
    if (resume) selectCard(personal >= 0 ? -1-personal : last);
    else showLibrary(0);
    $('practice').hidden = false;
    panel.close();
  }
  if (journeyDecks[key]) return ready();
  const script = el('script');
  script.src = 'decks/'+meta.code+'.js';
  script.onload = ready;
  script.onerror = () => {
    if (ticket === lastLoad) open(meta.name).append(button(journeyCopy[meta.lang].retry,()=>launch(request),'primary'));
  };
  document.head.append(script);
}
$('library').onclick = $('deckSide').onclick = () => showLibrary(index < 0 ? 2 : index < 42 ? 0 : 1);
$('closePicker').onclick = showLesson;
document.addEventListener('keydown',event => {
  if (event.target === $('findPassage') && event.target.value) return;
  if (event.key === 'Escape' && !panel.open && !$('picker').hidden && card && !event.defaultPrevented) showLesson();
});
$('full').onclick = fullCard;
$('sources').onclick = () => open(copy.credits).append(el('h3',journeyCatalog[id].name),notice());
$('surprise').onclick = () => selectCard((Math.max(0,index) + 1 + Math.floor(Math.random()*83))%84);
$('gallery').onclick = gallery;
$('close').onclick = () => panel.close();
panel.onclick = e => { if (e.target === panel && !panel.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentElement)) panel.close(); };
$('prevPart').onclick = () => move(-1);
$('nextPart').onclick = () => move(1);
$('restart').onclick = () => begin(stage);
$('hint').onclick = () => { showing = !showing; showLine(); };
$('advance').onclick = () => stage < 2 ? begin(stage+1) : move(1);
$('check').onclick = check;
mode.onchange = () => {
  storage.set('mode',mode.value);
  begin(stage);
};
$('answer').oninput = hideHint;
$('answer').onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing && !e.shiftKey) {
    e.preventDefault();
    check();
  }
};
for (const b of $('levels').children) b.onclick = () => begin(+b.dataset.stage);
for (const [key,m] of Object.entries(journeyCatalog)) {
  const opt = new Option(m.name,key);
  opt.lang = m.lang;
  opt.dir = 'auto';
  $('edition').append(opt);
}
$('edition').onchange = () => {
  const key = $('edition').value;
  query.delete('scene');
  SiteLanguage.remember(key);
  if (!offline) history.replaceState({},'', '?deck='+encodeURIComponent(key));
  launch(key);
};
const initial = (SiteLanguage.linked() || SiteLanguage.saved())?.key || storage.get('edition','') || SiteLanguage.choose().key;
$('practice').hidden = true;
launch(initial === 'modern' || own(journeyCatalog,initial) ? initial : 'easy');
})();
