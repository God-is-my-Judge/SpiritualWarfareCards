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
  !visit.has('deck') && !visit.has('edition') && !SiteLanguage.resolve(location.hash.slice(1)) &&
  (!load('edition') || load('edition') === 'featured');
const requestedDeck = useFeatured ? undefined : selection?.journeyOnly ? 'easy' : selection?.key;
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
const isRtl = code => code === 'ar' || code === 'fa';
const dirFor = code => isRtl(code) ? 'rtl' : 'ltr';
const titleOf = i => WORLD_STUDIES.languages[locale]?.titles[PAGES[i].key] || t('titles').split(' / ')[i] || PAGES[i].title;

function scriptureFor(scene, translation) {
  if (scene.guideNumber) {
    const featured = SELAH_READINGS.features[scene.key];
    if (featured.edition === translation.id && translation.id !== 'web') return featured;
    const alternate = SELAH_READINGS.alternates?.[scene.key]?.[translation.id];
    if (alternate) return alternate;
    if (translation.id === 'web') return {quote:scene.excerpt, passage:scene.passage, source:scene.source, context:scene.context};
    return WORLD_READINGS[translation.id]?.[scene.key] || null;
  }
  const i = PAGES.indexOf(scene);
  if (!translation.quotes?.[i]) return null;
  return {quote:translation.quotes[i], passage:translation.books[Math.min(2,i)] + ' ' + translation.refs[i], source:translation.sources[i]};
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
  return c+(cc?' · '+link(b.url,b.short):'')+(b.notice?'<details><summary>© '+htmlSafe(b.short)+'</summary>'+htmlSafe(b.notice)+' · '+link('https://open.bible/','open.bible')+'</details>':'');

}
function drawingKey(scene) {
  return scene.mapVersion ? scene.key + '.map' + scene.mapVersion : scene.key;
}

function selahLink(path, scene) {
  const url = new URL(path,location.href);
  url.searchParams.set('lang',locale);
  if (!followFeatured) url.searchParams.set('deck',deckForBible(preferredEdition.id));
  url.searchParams.set('bible',followFeatured ? 'featured' : preferredEdition.id);
  if (scene) url.hash = scene.key;
  return url;
}
