'use strict';
// Selah's gallery and studio must agree on the picture, Bible and interface language.
const memory=new Map(), storageKey='selah.v3.';
function load(key) {
  if(memory.has(key))return memory.get(key);
  try{
    const old=['edition','last','lines'].includes(key)?localStorage.getItem('selah.v2.'+key):null;
    return JSON.parse(localStorage.getItem(storageKey+key)??old)
  }catch{return undefined}
}
PAGES.push(...COLLECTION_SCENES);

const {ui,editions,lessons,migration}=SELAH_LANGUAGES;
editions.push(...SELAH_READINGS.editions);
const htmlSafe=s=>{ return (String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')); };
const visit = new URLSearchParams(location.search);
const bundled = !['deck','edition','lang'].some(k=>visit.has(k)) && !SiteLanguage.resolve(location.hash.slice(1)) ? SiteLanguage.offline : {};
// A gallery link can pin the artist’s selection or distinguish Bibles sharing one Play deck.
const chosenBible = visit.get('bible') || bundled.bible;
const selection = SiteLanguage.linked() || SiteLanguage.saved() || (!load('language') && SiteLanguage.choose());
// A bilingual visit can specify the interface and Bible separately.
// Returning to English from another tool should also clear an old foreign-language Bible.
// Keep the painter's featured readings on an ordinary first visit.
const useFeatured = chosenBible === 'featured' || !chosenBible && selection?.lang === 'en' && selection.key !== 'kjv' &&
  (!visit.has('deck') || ['easy','modern'].includes(visit.get('deck'))) && !visit.has('edition') && !SiteLanguage.resolve(location.hash.slice(1)) &&
  (!load('edition') || load('edition') === 'featured');
const requestedDeck = useFeatured ? undefined : selection?.key;
const requestedUI = SiteLanguage.resolve(visit.get('lang'))?.lang || bundled.ui?.lang;
const englishDeck = selection?.key === 'modern' ? 'modern' : 'easy';
const deckAliases = {
  nasb: englishDeck, web: englishDeck, csb: englishDeck, lsb: englishDeck,
  oeb: englishDeck, asv: englishDeck, bsb: englishDeck, kjv: 'kjv', rv1909: 'es', svd: 'ar',
  lsg: 'fr', rst: 'ru', cuv: 'zh', lut: 'DE-LUT1912', elb: 'DE-ELB1905'
};
function deckForBible(id) {
  return deckAliases[id] || id.toUpperCase();
}
function editionById(id) {
  return editions.find(e => e.id === id) || editions[0];
}
const savedEdition = editionById(load('edition'));
const explicitEdition = editions.find(e => e.id === chosenBible);
const linkedEdition = useFeatured ? undefined : explicitEdition ||
  (deckForBible(savedEdition.id) === requestedDeck ? savedEdition : editions.find(e => deckForBible(e.id) === requestedDeck));
let preferredEdition = linkedEdition || savedEdition;
let followFeatured = chosenBible === 'featured' || !linkedEdition && (!load('edition') || load('edition') === 'featured');
const savedLanguage = load('language');
let locale = Object.hasOwn(ui,requestedUI) ? requestedUI : linkedEdition?.lang || (useFeatured && 'en') ||
  (Object.hasOwn(ui,savedLanguage) ? savedLanguage : 'en');
const t = key => ui[locale][key] || ui.en[key];
const isRtl = code => code === 'ar' || code === 'fa' || code === 'ur-Arab';
const dirFor = code => isRtl(code) ? 'rtl' : 'ltr';
const titleOf = i => WORLD_STUDIES.languages[locale]?.titles[PAGES[i].key] || t('titles').split(' / ')[i] || PAGES[i].title;

// Explicit Bibles keep their own text, including older English selections.
function scriptureFor(scene, translation) {
  const id = translation.id;
  const world = WORLD_READINGS[id]?.[scene.key];
  if (world) return world;
  if (scene.guideNumber && id === 'web') {
    return {quote:scene.excerpt, passage:scene.passage, source:scene.source, context:scene.context};
  }
  const alternate = SELAH_READINGS.alternates[scene.key]?.[id];
  if (alternate) return alternate;
  const i = PAGES.indexOf(scene);
  if (translation.quotes?.[i]) {
    return {quote:translation.quotes[i], passage:translation.books[Math.min(2,i)] + ' ' + translation.refs[i], source:translation.sources[i]};
  }
  const featured = SELAH_READINGS.features[scene.key];
  return featured.edition === id ? featured : null;
}

function currentReading(scene) {
  return (!followFeatured && scriptureFor(scene,preferredEdition)) || SELAH_READINGS.features[scene.key];
}

function voicesOf(reading) {
  return reading.voices || [reading];
}

function bookOrder() {
  return SELAH_READINGS.order.map(key => PAGES.find(scene => scene.key === key));
}

function inBookOrder() {
  return followFeatured || preferredEdition.lang !== 'en';
}

function featuredEdition(scene) {
  return editionById(SELAH_READINGS.features[scene.key]?.edition || 'nasb');
}

function readingEdition(scene) {
  return !followFeatured && scriptureFor(scene, preferredEdition) ? preferredEdition : featuredEdition(scene);
}

function link(url,text){return '<a target="_blank" rel="noopener noreferrer" href="'+htmlSafe(url)+'">'+htmlSafe(text)+'</a>' }
function linkedCredit(b){
  if(b.id==='lsb')return htmlSafe(b.credit).replace('LSBible.org',link(b.url,'LSBible.org')).replace('316publishing.com',link('https://316publishing.com/','316publishing.com'));
  if(b.id==='csb')return link(b.url,b.credit);
  if(b.id==='nasb')return htmlSafe(b.credit).replace('www.Lockman.org',link(b.url,'www.Lockman.org'));
  if(b.id==='web')return htmlSafe(b.credit).replace('eBible.org',link(b.license,'eBible.org'));
  const cc=b.license.includes('creativecommons.org');
  const c=cc?htmlSafe(b.credit).replace('CC BY-SA 4.0',link(b.license,'CC BY-SA 4.0')):link(b.license,b.credit);
  const openBible = b.credit.includes('Biblica') ? ' · '+link('https://open.bible/','open.bible') : '';
  const summary=(b.credit.includes('©')?'© ':'')+htmlSafe(b.short);
  return c+(cc?' · '+link(b.url,b.short):'')+(b.notice?'<details><summary>'+summary+'</summary>'+htmlSafe(b.notice)+openBible+'</details>':'');

}
function drawingKey(scene) {
  return scene.mapVersion ? scene.key + '.map' + scene.mapVersion : scene.key;
}

function remapDrawing(saved, mapping) {
  const fills = {};
  mapping.forEach((oldId, newId) => {
    if (newId && oldId && saved.fills[oldId]) fills[newId] = saved.fills[oldId];
  });
  return {...saved, fills};
}

// Look up the newest available record, including a deliberately erased drawing.
// Never write through to an earlier record. File imports only consult that file.
function savedDrawing(scene, drawings) {
  const get = key => drawings ? drawings[key] : load(key);
  const key = scene.key;
  const current = get(drawingKey(scene));
  if (current?.fills) return current;
  if (scene.previousInkRegions) {
    const ink = get(key + '.map2');
    if (ink?.fills) return remapDrawing(ink, scene.previousInkRegions);
  }
  let old = get(key);
  if (!old?.fills && !drawings && migration[key]) {
    let legacy;
    try { legacy = JSON.parse(localStorage.getItem('selah.v2.' + key)); } catch { return {}; }
    if (legacy?.fills) old = remapDrawing(legacy, migration[key]);
  }
  if (!old?.fills) return {};
  return scene.previousRegions ? remapDrawing(old, scene.previousRegions) : old;
}

// Names for links people share or type, such as #Wise-Men-Worship. Every picture also
// answers to its key and English title. Capitals, hyphens and spaces don't matter.
const SCENE_NAMES = {
  'wrapped-in-cloth': ['Baby Jesus','Nativity','Manger','Away in a Manger'],
  'glory-in-the-highest': ['Shepherds and Angels','Angels and Shepherds','Shepherds','Angels'],
  'exceedingly-great-joy': ['Star of Bethlehem','Bethlehem Star','Christmas Star','Follow the Star'],
  'treasures-for-the-child': ['Wise Men Worship','Wise Men','Three Wise Men','Magi'],
  'in-him-all-things-hold': ['Snowflake']
};
function linkedPicture() {
  const plain = s => s.toLowerCase().replaceAll('&','and').replace(/[^a-z0-9]/g,'');
  let name = location.hash.slice(1);
  try { name = decodeURIComponent(name); } catch {}
  name = plain(name);
  return name ? PAGES.find(p => [p.key,p.title,...(SCENE_NAMES[p.key] || [])].some(n => plain(n) === name)) : undefined;
}

function selahLink(path, scene) {
  const url = new URL(path,location.href);
  url.searchParams.set('lang',locale);
  if (!followFeatured) url.searchParams.set('deck',deckForBible(preferredEdition.id));
  url.searchParams.set('bible',followFeatured ? 'featured' : preferredEdition.id);
  if (scene) url.hash = scene.key;
  return url;
}
