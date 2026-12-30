'use strict';
const $=document.querySelector.bind(document),C=PrayerCore;
const activeEdition = prayerEditionForVisit();
const activeBible = PRAYER_BIBLES[activeEdition];
const deskLanguage = activeBible?.lang || 'en';
const prayerCopy = PRAYER_LANGUAGES[deskLanguage];
const words = prayerCopy.ui;
const controls = prayerCopy.controls || {};
const fileLabel = (key, name, fallback) => controls[key]?.replace('{file}', () => name) || fallback;
const localized = deskLanguage !== 'en';
// The original English desk keeps its existing draft, settings, and linked file.
const deskKey = key => !activeBible ? key : key+'.'+activeEdition;


function setupEdition() {
  $('#settings .dialog-head').after(ReadingDisplay.control(deskLanguage));
  const select=$('#prayer-edition');
  for(const [key,label] of Object.entries({easy:'English · CSB',modern:'English · CSB (Modern Play)',
      ...Object.fromEntries(Object.entries(PRAYER_BIBLES).map(([key,b])=>[key,b.name+' · '+b.short]))})){
    const option=new Option(label,key);
    option.lang=PRAYER_BIBLES[key]?.lang || 'en';
    select.add(option);
  }
  select.value=activeEdition;
  select.setAttribute('aria-label',words.deckLabel);
  select.onchange=async ()=>{
    const next=select.value;
    select.value=activeEdition;
    if(state.dirty && state.handle){clearTimeout(state.timer);await queueWrite();}
    if(state.dirty && !saveDraft() && !state.storageOK){toast(controls.saveFailed||'Export .md before leaving this desk.');return;}
    const url=new URL(location.href);
    if(SiteLanguage.resolve(url.hash.slice(1)))url.hash='';
    url.searchParams.delete('lang');
    url.searchParams.delete('edition');
    url.searchParams.set('deck',next);
    location.assign(url.href);
  };
  try{localStorage.setItem('praying-story.edition',activeEdition);}catch{}
  const offline=document.querySelector('.offline-links a');
  if(offline) {
    offline.dataset.offline=activeEdition;
    offline.textContent=words.export+' · ZIP · 4.8 MB';
  }
  const back=$('#play-return');
  back.search='?edition='+encodeURIComponent(activeEdition);
  $('#prayer-play-label').textContent=PRAYER_LABELS[deskLanguage].back;
  const report=$('#translation-report');
  const contact=report.querySelector('a');
  contact.textContent=PRAYER_LABELS[deskLanguage].reportLink;
  report.replaceChildren(PRAYER_LABELS[deskLanguage].report+' ',contact);
  const selah=$('#selah-return');
  selah.search='?deck='+encodeURIComponent(activeEdition);
  selah.lang=deskLanguage;
  $('#prayer-selah-label').textContent='Selah Painter · '+PRAYER_LABELS[deskLanguage].coloring;
  const journey=$('#journey-link');
  journey.search=selah.search;
  journey.lang=deskLanguage;
  $('#journey-label').textContent=PRAYER_LABELS[deskLanguage].memory;
  back.lang=deskLanguage;
  if(activeBible){
    const notice=$('.scripture-notice');
    notice.textContent=activeBible.credit+' ';
    const source=document.createElement('a');source.href=activeBible.url;source.textContent=activeBible.short;
    const license=document.createElement('a');license.href=activeBible.license;license.textContent=activeBible.license;
    notice.append(source,' · ',license);
    if(activeBible.notice)notice.append(' · '+activeBible.notice);
    $('#help p:nth-last-child(2)').textContent=activeBible.credit;
    $('.sample-reference').textContent=activeBible.verses.abide[0].passage;
  }
  if(!localized)return;
  document.documentElement.lang=deskLanguage;
  document.documentElement.dir=['ar','fa','ur-Arab'].includes(deskLanguage)?'rtl':'ltr';
  document.title=PRAYER_LABELS[deskLanguage].title+' · A Praying Story';
  const labels={
    '.brand small':words.myCards,'.desk-tools .eyebrow':words.myCards,
    '#welcome-title':words.welcome,'.welcome-copy p':words.welcomeNote,
    '.welcome-actions [data-action=open]':words.openCards,'[data-action=close-intro]':words.closeIntro,
    '.theme-label span':words.atmosphere,'#link-button':words.linkAutosave,'#settings-link-button':words.linkAutosave,
    '#reconnect-button':words.reconnect,'.sample-face h3':words.sampleTitle,'.sample-face p':words.sampleText,
    '.header-actions [data-action=open]':words.open+' .md','.header-actions [data-action=new]':words.newFile,
    '#export-button':words.export+' .md','#add-button':'＋ '+words.add,'.desk-note':words.deskNote,
    '#empty h2':words.myCards,'#empty button':words.add,'.skip':words.myCards
  };
  for(const [selector,text] of Object.entries(labels))$(selector).textContent=text;
  $('#theme').setAttribute('aria-label',words.atmosphere);
  $('#cards').setAttribute('aria-label',words.myCards);
  $('.header-actions [data-action=settings]').setAttribute('aria-label',words.settings);
  $('#settings .dialog-head h2').textContent=words.settings;
  $('[data-close=settings]').setAttribute('aria-label',words.close);
  $('#settings [data-action=export]').textContent=words.export+' .md';
  if(prayerCopy.controls) setupDeskControls();
}

// Optional translations of the settings, help and file-management controls.
// Preserve the form elements, external links and publisher credit in the guide.
function setupDeskControls() {
  const text={
    'footer > span:first-of-type':controls.private,'[data-action=help]':controls.help,
    '#offline-status':controls.offline,'#reload-app':controls.reload,
    '[data-action=copy-look]':controls.copyLook,'.privacy-panel strong':controls.storage,
    '.privacy-panel p:first-of-type':controls.storageNote,'.privacy-panel p:last-of-type':controls.storageCaution,
    '[data-action=forget-photos]':controls.forgetPhotos,'[data-action=forget]':controls.forgetDraft,
    '#help h2':controls.guideTitle,'#help .small a:first-child':controls.inspiration+' · seeJesus',
    '#help .small a:last-child':controls.fileSupport
  };
  for(const [selector,label] of Object.entries(text)) $(selector).textContent=label;
  const aria={
    '.sample':words.sampleTitle,'#progress-top':words.today,'#progress-bottom':words.today,
    '#zoom':words.myCards,'[data-action=previous]':controls.previous,'[data-action=next]':controls.next,
    '[data-action=close-zoom]':words.close,'[data-close=help]':words.close
  };
  for(const [selector,label] of Object.entries(aria)) $(selector).setAttribute('aria-label',label);
  for(const [id,key] of [['scripture','scripture'],['large','large'],['shuffle','shuffleOpen']]){
    const label=$('#'+id+'-setting').parentElement;
    label.lastChild.textContent=controls[key];
    label.nextElementSibling.textContent=controls[id+'Note'];
  }
  const paragraphs=document.querySelectorAll('#help > p');
  ['guideFocus','guideEdit','guideSave','guidePray','guideProgress','guideOffline','guideFormat']
    .forEach((key,index)=>{paragraphs[index].textContent=controls[key];});
}

function ribbon(key) {
  if(!activeBible){
    const v=key==='complete'?{...COMPLETION_VERSE,ref:'James 5:16'}:JOURNEY_VERSES[key];
    return '“'+C.escapeHTML(v.text)+'” <span>— '+C.escapeHTML(v.ref)+' · CSB excerpt</span>';
  }
  const verses=activeBible.verses[key==='love'?'family':key];
  return verses.map(v=>C.escapeHTML(prayerQuotation(v,deskLanguage))+' <span>— <a href="'+C.escapeHTML(v.source)+'" target="_blank" rel="noopener">'+C.escapeHTML(v.passage)+'</a> · '+C.escapeHTML(activeBible.short)+'</span>').join(' ');
}

const STARTER_NAME=words.title+'.md';
const INTRO_DISMISSED_KEY='praying-story.intro-dismissed';
const state={deck:null,name:STARTER_NAME,pristineStarter:false,handle:null,remembered:null,index:0,editing:false,activeField:null,theme:'mixed',scripture:true,large:false,dirty:false,revision:0,timer:null,writeChain:Promise.resolve(),storageOK:true,db:null,toastTimer:null,mixSeed:'',viewArt:'auto',viewTint:null,cardDefaults:{},visualDirty:false,shuffleOpen:false};

const photoURLs=new Map(),photoLoads=new Map();let photoTarget=null;
async function photoStore(key,file){
 const db=await new Promise(function openPhotos(resolve,reject){const request=indexedDB.open(deskKey('praying-story-photos'),1);request.onupgradeneeded=function createPhotos(){request.result.createObjectStore('photos');/* Code by Daniel using ChatGPT — October 3, 2026 */};request.onsuccess=function photosReady(){resolve(request.result);/* Code by Daniel using ChatGPT — October 3, 2026 */};request.onerror=function photosFailed(){reject(request.error);/* Code by Daniel using ChatGPT — October 3, 2026 */};/* Code by Daniel using ChatGPT — October 3, 2026 */});
 try{return await new Promise(function photoTransaction(resolve,reject){const writing=file!==undefined,tx=db.transaction('photos',writing?'readwrite':'readonly'),store=tx.objectStore('photos');let result=null;if(writing)store.put(file,key);else{const request=store.get(key);request.onsuccess=function photoRead(){result=request.result||null;/* Code by Daniel using ChatGPT — October 3, 2026 */};}tx.oncomplete=function photoComplete(){resolve(result);/* Code by Daniel using ChatGPT — October 3, 2026 */};tx.onerror=function photoError(){reject(tx.error);/* Code by Daniel using ChatGPT — October 3, 2026 */};tx.onabort=function photoAbort(){reject(tx.error||new Error(controls.photoStorage||'Photo storage was interrupted.'));/* Code by Daniel using ChatGPT — October 3, 2026 */};/* Code by Daniel using ChatGPT — October 3, 2026 */});}finally{db.close();}
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
async function forgetPhotos(){
 if(!window.confirm(controls.confirmPhotos||'Forget photos remembered by this browser? Your original pictures and Markdown path labels will remain unchanged.'))return;
 try{await new Promise(function deletePhotos(resolve,reject){const request=indexedDB.deleteDatabase(deskKey('praying-story-photos'));request.onsuccess=function deleted(){resolve();/* Code by Daniel using ChatGPT — October 3, 2026 */};request.onerror=function failed(){reject(request.error);/* Code by Daniel using ChatGPT — October 3, 2026 */};request.onblocked=function blocked(){reject(new Error(controls.photoTabs||'Close other prayer-card tabs and try again.'));/* Code by Daniel using ChatGPT — October 3, 2026 */};/* Code by Daniel using ChatGPT — October 3, 2026 */});for(const url of photoURLs.values())if(url)URL.revokeObjectURL(url);photoURLs.clear();photoLoads.clear();refreshPhotoViews();toast(controls.clearPhotos||'Remembered photos removed. Your original files are unchanged.');}catch(error){toast((controls.photoError?controls.photoError+' ':'Could not forget photos: ')+error.message);}
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function refreshPhotoViews(){render();if($('#zoom').open&&state.deck&&state.deck.cards[state.index])decorate($('#zoom-card'),state.deck.cards[state.index]);/* Code by Daniel using ChatGPT — October 3, 2026 */}
function restorePhoto(key){
 if(photoLoads.has(key))return;const task=photoStore(key).then(function restored(file){if(!photoURLs.has(key)){photoURLs.set(key,file instanceof Blob&&['image/jpeg','image/png','image/webp'].includes(file.type)?URL.createObjectURL(file):null);refreshPhotoViews();}/* Code by Daniel using ChatGPT — October 3, 2026 */}).catch(function unavailable(){if(!photoURLs.has(key))photoURLs.set(key,null);/* Code by Daniel using ChatGPT — October 3, 2026 */});photoLoads.set(key,task);
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
async function choosePhoto(event){
 const file=event.target.files[0],card=photoTarget;event.target.value='';photoTarget=null;if(!file||!card||!state.deck?.cards.includes(card))return;
 try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw new Error(controls.photoSize||'Choose a JPEG, PNG, or WebP photo smaller than 12 MB.');const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());const valid=file.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==='image/png'?bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71:bytes[0]===82&&bytes[1]===73&&bytes[2]===70&&bytes[3]===70&&bytes[8]===87&&bytes[9]===69&&bytes[10]===66&&bytes[11]===80;if(!valid)throw new Error(controls.photoType||'That file does not contain a supported photo.');
 const key=String(card.meta.photo||file.name).slice(0,240);let remembered=true;try{await photoStore(key,file);}catch{remembered=false;}if(!state.deck?.cards.includes(card))return;const old=photoURLs.get(key);if(old)URL.revokeObjectURL(old);photoURLs.set(key,URL.createObjectURL(file));card.meta.photo=key;changed();render();if($('#zoom').open&&state.deck.cards[state.index]===card)renderZoom();toast(remembered?controls.photoSaved||'Photo remembered on this device; its name is saved in Markdown.':controls.photoOnce||'Photo is available this session only. This browser could not remember it. Keep the original and choose it again next time.');
 }catch(error){toast(error.message);}
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}

function toast(text){$('#toast').textContent=text;clearTimeout(state.toastTimer);state.toastTimer=setTimeout(function clearToast(){$('#toast').textContent='';/* Code by Daniel using ChatGPT — October 2, 2026 */},4200);/* Code by Daniel using ChatGPT — October 2, 2026 */}
function setStatus(text){$('#file-status').textContent=text;/* Code by Daniel using ChatGPT — October 2, 2026 */}
function loadStarterCards(){
 state.deck=prayerStarter(activeEdition);
 // Stable artwork lets these cards reopen the same way before a draft exists.
 for(const [index,card] of state.deck.cards.entries())card.meta['visual-id']=String(index+1);
 state.name=STARTER_NAME;
 state.pristineStarter=true;
 state.dirty=false;
}
function closeIntroduction(){
 $('#welcome').hidden=true;
 try{localStorage.setItem(INTRO_DISMISSED_KEY,'true');}catch{}
 $('#file-title').focus();
}
function appearanceOptions(search){
 const params=new URLSearchParams(search),result={},theme=params.get('theme')||params.get('atmosphere');if(theme&&Object.hasOwn(THEMES,theme))result.theme=theme;const cardTheme=params.get('card-theme');if(cardTheme==='inherit'||Object.hasOwn(THEMES,cardTheme||''))result.cardTheme=cardTheme;const art=params.get('art')||params.get('variant'),variants=new Set(['auto']);for(const data of Object.values(THEMES))for(const value of data.variants)variants.add(value);for(const key of Object.keys(ART))variants.add(key.slice(key.indexOf('-')+1));if(variants.has(art))result.art=art;const tint=params.get('tint');if(/^#[0-9a-f]{6}$/i.test(tint||'')||Object.hasOwn(C.TINTS,tint||''))result.tint=tint;const kind=params.get('kind');if(Object.hasOwn(KINDS,kind||''))result.kind=kind;const cadence=params.get('cadence');if(['daily','weekly','sometimes'].includes(cadence))result.cadence=cadence;for(const key of ['scripture','large','shuffle']){const value=params.get(key);if(['true','on','1'].includes(value))result[key]=true;else if(['false','off','0'].includes(value))result[key]=false;}const seed=params.get('seed');if(/^[a-z0-9-]{1,32}$/i.test(seed||''))result.seed=seed;return result;
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function applyAppearanceLink(search){const options=appearanceOptions(search);if(options.theme)state.theme=options.theme;if(options.scripture!==undefined)state.scripture=options.scripture;if(options.large!==undefined)state.large=options.large;if(options.seed)state.mixSeed=options.seed;if(options.shuffle!==undefined)state.shuffleOpen=options.shuffle;if(options.art)state.viewArt=options.art;if(options.tint)state.viewTint=C.tint(options.tint);state.cardDefaults={};for(const[key,value]of Object.entries({type:options.kind,cadence:options.cadence,art:options.art,tint:options.tint,theme:options.cardTheme}))if(value!==undefined)state.cardDefaults[key]=value;/* Code by Daniel using ChatGPT — October 3, 2026 */}
function appearanceLink(){const url=new URL(location.protocol==='file:'?'https://spiritualwarfarecards.com/A-Praying-Story/':'./',location.href);url.searchParams.set('deck',activeEdition);url.searchParams.set('theme',state.theme);url.searchParams.set('scripture',state.scripture?'on':'off');url.searchParams.set('large',state.large?'on':'off');url.searchParams.set('shuffle',state.shuffleOpen?'on':'off');if(state.theme==='mixed')url.searchParams.set('seed',state.mixSeed);if(state.viewArt!=='auto')url.searchParams.set('art',state.viewArt);if(state.viewTint)url.searchParams.set('tint',state.viewTint);for(const[key,value]of Object.entries(state.cardDefaults)){const name=key==='type'?'kind':key==='theme'?'card-theme':key;if(!url.searchParams.has(name))url.searchParams.set(name,value);}return url.href;/* Code by Daniel using ChatGPT — October 3, 2026 */}
async function copyAppearanceLink(){const link=appearanceLink();try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(link);toast(controls.copiedLook||'Appearance link copied. Your prayers and photos are not included.');}catch{window.prompt(controls.copyPrompt||'Copy this appearance link (your prayers and photos are not included):',link);}/* Code by Daniel using ChatGPT — October 3, 2026 */}
function validTheme(value){return Object.hasOwn(THEMES,value)?value:'mixed';/* Code by Daniel using ChatGPT — October 3, 2026 */}
function cardTheme(card){const selected=card.meta.theme&&card.meta.theme!=='inherit'?validTheme(card.meta.theme):state.theme;if(selected!=='mixed')return selected;if(card.meta['mixed-theme']&&card.meta['mixed-theme']!=='mixed'&&Object.hasOwn(THEMES,card.meta['mixed-theme']))return card.meta['mixed-theme'];if(state.deck?.cards.includes(card)&&!card.meta['visual-id']){card.meta['visual-id']=Math.floor(Math.random()*4294967296).toString(36);state.visualDirty=true;}const themes=Object.keys(THEMES).filter(function actualTheme(key){return key!=='mixed';/* Code by Daniel using ChatGPT — October 3, 2026 */});return themes[C.hash(state.mixSeed+(card.meta['visual-id']||card.title+card.meta.type))%themes.length];/* Code by Daniel using ChatGPT — October 3, 2026 */}
function artFor(card){const theme=cardTheme(card),options=THEMES[theme].variants,choice=card.meta.art&&card.meta.art!=='auto'?card.meta.art:state.viewArt,explicit=ART[theme+'-'+choice];if(choice!=='auto'&&Object.hasOwn(ART,theme+'-'+choice))return explicit;const shuffled=card.meta['mixed-art'];if(isMixedCard(card)&&Object.hasOwn(ART,theme+'-'+shuffled))return ART[theme+'-'+shuffled];const choices=THEMES[theme].autoVariants||options,variant=choices[C.hash(card.title+card.meta.type)%choices.length];return ART[theme+'-'+variant]||'';/* Code by Daniel using ChatGPT — October 3, 2026 */}
function isMixedCard(card){return (card.meta.theme&&card.meta.theme!=='inherit'?card.meta.theme:state.theme)==='mixed';/* Code by Daniel using ChatGPT — October 3, 2026 */}
function canShuffle(card){return isMixedCard(card)&&!card.meta.photo&&(!card.meta.art||card.meta.art==='auto')&&state.viewArt==='auto';/* Code by Daniel using ChatGPT — October 3, 2026 */}
function randomizeBackground(card){
 if(!canShuffle(card))return false;const current=artFor(card),choices=[];for(const[theme,data]of Object.entries(THEMES)){if(theme==='mixed')continue;for(const art of data.variants)if(ART[theme+'-'+art]!==current)choices.push({theme,art});}if(!choices.length)return false;const choice=choices[Math.floor(Math.random()*choices.length)];card.meta['mixed-theme']=choice.theme;card.meta['mixed-art']=choice.art;return true;
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function shuffleOnOpen(){
 if(!state.shuffleOpen||state.theme!=='mixed'||!state.deck)return;
 for(const card of state.deck.cards){
  if(randomizeBackground(card))state.visualDirty=true;
 }
}
function shuffleControl(card,index){return canShuffle(card)?`<button type="button" class="card-shuffle" data-action="shuffle-card" data-shuffle-index="${index}" aria-label="${controls.shuffle?C.escapeHTML(controls.shuffle)+' · ':'Shuffle background for '}${C.escapeHTML(card.title)}" title="${C.escapeHTML(controls.shuffle||'Shuffle background')}"><span aria-hidden="true">⤨</span></button>`:'';/* Code by Daniel using ChatGPT — October 3, 2026 */}
function shuffleCard(index){const card=state.deck?.cards[index];if(!card||!randomizeBackground(card))return;state.visualDirty=false;changed();render();if($('#zoom').open)renderZoom();const scope=$('#zoom').open?'#zoom-card':'#cards';$(scope+' [data-shuffle-index="'+index+'"]')?.focus?.();toast(controls.shuffled||'Background shuffled. Your prayer and reading history stay the same.');/* Code by Daniel using ChatGPT — October 3, 2026 */}
function decorate(node,card){node.dataset.theme=cardTheme(card);node.style.setProperty('--tint',state.viewTint||C.tint(card.meta.tint));const key=card.meta.photo||'',photo=photoURLs.get(key),art=photo||artFor(card);node.classList.toggle('has-photo',!!photo);node.style.setProperty('--art',art?'url("'+art+'")':'none');if(key&&!photoURLs.has(key))restorePhoto(key);/* Code by Daniel using ChatGPT — October 3, 2026 */}
function readingBadge(card){const days=PrayerProgress.recentDays(card),index=state.deck?state.deck.cards.indexOf(card):-1,due=index>=0&&PrayerProgress.plan(state.deck.cards).required.includes(index);return `<div class="reading-days">${C.escapeHTML(words.opened)} · ${days}${due?`<span class="today-pick">${PrayerProgress.history(card).has(PrayerProgress.dayKey())?C.escapeHTML(words.todayRead):C.escapeHTML(words.today)}</span>`:''}</div>`;/* Code by Daniel using ChatGPT — October 3, 2026 */}
function renderProgress(){
 const top=$('#progress-top'),bottom=$('#progress-bottom'),expanded=!!bottom.querySelector('.journey-details')?.open;top.hidden=true;bottom.hidden=true;if(!state.deck||!state.deck.cards.length)return;const config=JOURNEYS[state.theme],stats=PrayerProgress.stats(state.deck.cards),plan=PrayerProgress.plan(state.deck.cards),total=PrayerProgress.credit(state.deck),level=PrayerProgress.level(total);let html=`<div class="progress-counts"><span><strong>${stats.monthCards}</strong> ${C.escapeHTML(words.cardMonth)}</span><span><strong>${plan.remaining.length}</strong> ${C.escapeHTML(words.revisit)}</span></div><p class="reading-rhythm">${C.escapeHTML(words.daily)} ${plan.daily.read}/${plan.daily.total}${plan.weekly.total?` · ${C.escapeHTML(words.weekly)} ${plan.weekly.read}/${plan.weekly.total}`:''}${plan.sometimes.total?` · ${C.escapeHTML(words.sometimes)} ${plan.sometimes.read}/${plan.sometimes.total}`:''}</p>`;
 if(plan.complete)html+=`<div class="reading-complete"><strong>${localized?C.escapeHTML(words.complete):'Your prayers are full today.'}</strong><p>${localized?C.escapeHTML(words.continue):'Your Father in heaven is always listening, so don’t hang up the conversation!'}</p>${state.scripture?`<p>${ribbon('complete')}</p>`:'<p>'+C.escapeHTML(words.keepPraying)+'</p>'}</div>`;
 if(config.mode!=='plain'){const stage=config.stages[Math.min(level.number-1,config.stages.length-1)],keys=[config.verse,'spirit','abide'],verseKey=keys[(C.hash(stats.today+state.theme)+total)%keys.length];const journey=`<div class="journey-heading"><span>${C.escapeHTML(words.level)} ${level.number}${localized?'':' · '+C.escapeHTML(stage)}</span><strong>${level.next} ${C.escapeHTML(words.untilNext)}</strong></div><progress class="journey-meter" value="${level.within}" max="10" aria-label="${C.escapeHTML(localized?words.untilNext:'Cards toward next level')}"></progress><p class="journey-care">${C.escapeHTML(words.keepPraying)}</p>${state.scripture?`<p class="journey-scripture">${ribbon(verseKey)}</p>`:''}<p class="journey-note">${C.escapeHTML(words.journeyNote)}</p>`;html+=config.mode==='subtle'?`<details class="journey-details"${expanded?' open':''}><summary>${C.escapeHTML(words.progress)}</summary>${journey}</details>`:journey;}
 if(config.mode==='journey'||config.mode==='compact')html+=`<button data-action="read-next">${plan.remaining.length?C.escapeHTML(words.next):C.escapeHTML(words.another)}</button>`;
 const panel=config.place==='bottom'?bottom:top;
 panel.className='prayer-progress '+config.mode;panel.innerHTML=html;panel.hidden=false;
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function markRead(card){const fresh=PrayerProgress.record(state.deck,card);changed();renderProgress();return fresh;/* Code by Daniel using ChatGPT — October 3, 2026 */}
function readNext(){if(!state.deck?.cards.length)return;const plan=PrayerProgress.plan(state.deck.cards),today=PrayerProgress.dayKey();let index=plan.remaining[0];if(index===undefined)index=state.deck.cards.findIndex(function unread(card){return !PrayerProgress.history(card).has(today);/* Code by Daniel using ChatGPT — October 3, 2026 */});if(index<0)index=(state.index+1)%state.deck.cards.length;openCard(index);/* Code by Daniel using ChatGPT — October 3, 2026 */}
function cardHTML(card,zoom=false){const kind=Object.hasOwn(KINDS,card.meta.type)?KINDS[card.meta.type]:KINDS.person;return `<div class="card-illustration"></div><div class="card-content"><div class="prayer-focus"><div class="card-kind">${kind.symbol} ${C.escapeHTML(prayerCopy.kinds?.[card.meta.type]||kind.name)}</div><h2>${C.escapeHTML(card.title)}</h2><div class="prayer-body">${C.render(card.body)||'<p>'+C.escapeHTML(words.write)+'</p>'}</div></div><div class="card-reflections">${card.story?`<div class="card-story"><span class="story-label">${C.escapeHTML(words.storyLabel)}</span>${C.render(card.story)}</div>`:''}${state.scripture&&card.scripture?`<div class="scripture-ribbon"><span>${C.escapeHTML(words.scripture)}</span>${C.render(card.scripture)}</div>`:''}<div class="card-cadence">${C.escapeHTML(words[card.meta.cadence]||card.meta.cadence||words.daily)}</div>${readingBadge(card)}${zoom?'<p class="zoom-hint">'+C.escapeHTML(words.editHint)+'</p>':''}</div></div>`;/* Code by Daniel using ChatGPT — October 3, 2026 */}
function render(){
 document.body.dataset.theme=state.theme;document.body.classList.toggle('large-text',state.large);$('#theme').value=state.theme;$('#scripture-setting').checked=state.scripture;$('#large-setting').checked=state.large;$('#shuffle-setting').checked=state.shuffleOpen;$('#shuffle-setting').disabled=state.theme!=='mixed';
 const loaded=!!state.deck;$('#cards').hidden=!loaded;$('#empty').hidden=!loaded||state.deck.cards.length>0;for(const id of ['export-button','add-button'])$('#'+id).hidden=!loaded;
 $('#link-button').hidden=!loaded||!!state.handle||!window.showSaveFilePicker||!window.isSecureContext;$('#settings-link-button').hidden=$('#link-button').hidden;$('#reconnect-button').hidden=!state.remembered;$('#file-title').textContent=loaded?state.name.replace(/\.(md|markdown)$/i,''):'A place to ask. A story to watch.';
 const grid=$('#cards');grid.replaceChildren();if(loaded)for(let i=0;i<state.deck.cards.length;i++){const card=state.deck.cards[i],node=document.createElement('article');node.className='prayer-card';node.innerHTML=`<button type="button" class="card-open" data-card="${i}" aria-label="${C.escapeHTML(words.open)} · ${C.escapeHTML(card.title)}">${cardHTML(card)}</button>${shuffleControl(card,i)}`;decorate(node,card);grid.append(node);}
 if(!$('#welcome').hidden){
  const sample={title:'Sample',meta:{type:'heart',tint:'purple',theme:state.theme==='mixed'?'woodland':state.theme,art:'auto',...state.cardDefaults}};
  decorate($('.sample'),sample);
  $('.sample-reference').hidden=!state.scripture;
 }
 if(state.visualDirty){
  state.visualDirty=false;
  if(!state.pristineStarter)changed();
 }
 renderProgress();
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function settingsToDeck(){if(state.deck)Object.assign(state.deck.settings,{theme:state.theme,scripture:String(state.scripture),large:String(state.large),'mix-seed':state.mixSeed,'shuffle-on-open':String(state.shuffleOpen)});/* Code by Daniel using ChatGPT — October 3, 2026 */}
function saveDraft(){
 if(!state.deck||state.pristineStarter)return false;settingsToDeck();try{localStorage.setItem(deskKey('praying-story.draft'),JSON.stringify({md:C.serialize(state.deck),name:state.name,revision:state.revision}));state.storageOK=true;return true;}catch{state.storageOK=false;return false;}
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
function changed(){
 state.pristineStarter=false;
 state.revision++;state.dirty=true;const saved=saveDraft();setStatus(saved?(state.handle?fileLabel('saving',state.name,'Draft saved · saving to '+state.name+'…'):controls.saved||'Autosaved on this device · Export .md to keep your file current'):controls.saveFailed||'Browser draft could not save · export now to keep your changes');clearTimeout(state.timer);if(state.handle)state.timer=setTimeout(queueWrite,650);
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
function queueWrite(){
 if(!state.handle||!state.deck)return state.writeChain;const handle=state.handle,md=C.serialize(state.deck),revision=state.revision,name=state.name;
 state.writeChain=state.writeChain.then(async function writeSnapshot(){
  if(state.handle!==handle)return;
  try{if(await handle.queryPermission({mode:'readwrite'})!=='granted'){state.remembered=handle;state.handle=null;$('#reconnect-button').hidden=false;setStatus(fileLabel('reconnect',name,'Draft saved · reconnect '+name+' to resume file autosave'));return;}
   const writable=await handle.createWritable();try{await writable.write(md);await writable.close();}catch(error){try{await writable.abort();}catch{}throw error;}
   if(state.handle===handle&&state.revision===revision){state.dirty=false;setStatus(fileLabel('fileSaved',name,'Autosaved to '+name)+(state.storageOK?' · '+(controls.draftKept||'local recovery draft kept'):''));}
  }catch(error){setStatus(prayerCopy.controls?(state.storageOK?controls.writeFailed+' '+controls.draftKept:controls.saveFailed):'File could not save · your local draft '+(state.storageOK?'is kept. Reconnect or export.':'could not save either. Export now.'));toast(error.name==='NotAllowedError'?controls.permit||'File permission is needed again.':controls.writeFailed||'Could not write the file. Use Export .md for a backup.');}
  /* Code by Daniel using ChatGPT — October 2, 2026 */
 });return state.writeChain;
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
async function database(){
 if(state.db)return state.db;
 state.db=await new Promise(function openDB(resolve,reject){const request=indexedDB.open('praying-story-local',1);request.onupgradeneeded=function upgrade(){request.result.createObjectStore('desk');/* Code by Daniel using ChatGPT — October 2, 2026 */};request.onsuccess=function opened(){resolve(request.result);/* Code by Daniel using ChatGPT — October 2, 2026 */};request.onerror=function failed(){reject(request.error);/* Code by Daniel using ChatGPT — October 2, 2026 */};/* Code by Daniel using ChatGPT — October 2, 2026 */});return state.db;
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
async function storeHandle(handle){try{const db=await database();await new Promise(function writeHandle(resolve,reject){const tx=db.transaction('desk','readwrite');if(handle)tx.objectStore('desk').put(handle,deskKey('handle'));else tx.objectStore('desk').delete(deskKey('handle'));tx.oncomplete=function complete(){resolve();/* Code by Daniel using ChatGPT — October 2, 2026 */};tx.onerror=function failed(){reject(tx.error);/* Code by Daniel using ChatGPT — October 2, 2026 */};/* Code by Daniel using ChatGPT — October 2, 2026 */});}catch{if(handle)toast(controls.location||'The file can save, but this browser cannot remember its location.');}/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function loadHandle(){try{const db=await database();return await new Promise(function readHandle(resolve,reject){const request=db.transaction('desk').objectStore('desk').get(deskKey('handle'));request.onsuccess=function loaded(){resolve(request.result||null);/* Code by Daniel using ChatGPT — October 2, 2026 */};request.onerror=function failed(){reject(request.error);/* Code by Daniel using ChatGPT — October 2, 2026 */};/* Code by Daniel using ChatGPT — October 2, 2026 */});}catch{return null;}/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function beforeReplace(){
 if(!state.deck||state.pristineStarter)return true;
 if(state.handle){clearTimeout(state.timer);await queueWrite();}
 if(state.dirty||!state.handle)return window.confirm(controls.confirmNew||'Open a different deck? Your current local draft will be replaced. Export a Markdown copy first if you want to keep it.');return true;
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
function validateFile(text){const deck=C.parse(text);if(!deck.cards.length&&text.trim())throw new Error(controls.noCards||'No prayer cards found. Each card needs a heading like ## Anna.');if(deck.cards.length>1000)throw new Error(controls.tooMany||'Please use a deck with 1,000 cards or fewer.');return deck;/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function useFile(file,handle=null){
 if(file.size>5*1024*1024)throw new Error(controls.fileSize||'Choose a Markdown file smaller than 5 MB.');
 const deck=validateFile(await file.text());
 const linked=handle&&await handle.queryPermission({mode:'readwrite'})==='granted';
 state.deck=deck;
 state.name=file.name;
 state.pristineStarter=false;
 state.handle=linked?handle:null;
 state.remembered=handle;
 state.revision++;
 state.dirty=false;
 applyDeckSettings();
 saveDraft();
 await storeHandle(handle);
 shuffleOnOpen();
 render();
 setStatus(linked?fileLabel('linked',file.name,'Linked '+file.name+' · changes autosave to this file'):handle?fileLabel('reconnect',file.name,'Loaded '+file.name+' · reconnect to allow file autosave'):controls.saved?file.name+' · '+controls.saved:'Loaded '+file.name+' · changes autosave on this device; Export .md to update your file');
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
async function enableFileAutosave(handle){
 try{const permission=await handle.queryPermission({mode:'readwrite'});if(permission==='granted')return true;if(permission==='prompt')return await handle.requestPermission({mode:'readwrite'})==='granted';return false;}catch{return false;}
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
async function openFile(){
 if(!await beforeReplace())return;
 if(window.showOpenFilePicker&&window.isSecureContext){try{const [handle]=await window.showOpenFilePicker({id:'praying-story',mode:'readwrite',multiple:false,types:[{description:localized?words.myCards+' · Markdown':'Prayer cards · Markdown',accept:{'text/markdown':['.md','.markdown']}}]});await enableFileAutosave(handle);const file=await handle.getFile();await useFile(file,handle);}catch(error){if(error.name!=='AbortError'){toast(error.message);if(error.name==='SecurityError'||error.name==='NotSupportedError')$('#file-input').click();}}}
 else $('#file-input').click();
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
async function fallbackFile(event){const file=event.target.files[0];event.target.value='';if(!file)return;try{await useFile(file);}catch(error){toast(error.message);}/* Code by Daniel using ChatGPT — October 2, 2026 */}
function applyDeckSettings(){if(/^[a-z0-9-]{1,32}$/i.test(state.deck.settings['mix-seed']||''))state.mixSeed=state.deck.settings['mix-seed'];state.theme=validTheme(state.deck.settings.theme||state.theme);state.scripture=state.deck.settings.scripture!=='false';state.large=state.deck.settings.large==='true';state.shuffleOpen=state.deck.settings['shuffle-on-open']==='true';/* Code by Daniel using ChatGPT — October 3, 2026 */}
async function newDeck(){
 if(!await beforeReplace())return;
 loadStarterCards();
 state.handle=null;
 state.remembered=null;
 changed();
 shuffleOnOpen();
 render();
 await storeHandle(null);
 toast(prayerCopy.controls?words.ready:'Eight templates ready. Replace the prompts with the people and prayers on your heart.');
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function downloadMD(){if(!state.deck){toast(prayerCopy.controls?words.ready:'Open a deck or start with the templates first.');return;}settingsToDeck();download(C.serialize(state.deck),state.name,'text/markdown;charset=utf-8');toast(controls.exported||'Markdown copy exported. Keep it somewhere you can find again.');/* Code by Daniel using ChatGPT — October 2, 2026 */}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(function release(){URL.revokeObjectURL(url);/* Code by Daniel using ChatGPT — October 2, 2026 */},1000);/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function reconnect(){
 const handle=state.remembered;if(!handle)return;
 try{const permission=await handle.requestPermission({mode:'readwrite'});if(permission!=='granted'){toast(controls.deny||'File permission was not granted. Your local draft is unchanged.');return;}
  const file=await handle.getFile(),text=await file.text();const local=state.deck&&!state.pristineStarter?C.serialize(state.deck):null;
  if(local&&text!==local){if(!window.confirm(fileLabel('confirmWrite',handle.name,'Reconnect and write your recovered local draft to '+handle.name+'? Cancel keeps the draft and leaves the file unchanged. Open .md instead if you want the file’s version.')))return;state.handle=handle;state.name=handle.name;changed();await queueWrite();render();}
  else{await useFile(file,handle);}
 }catch(error){toast((controls.cannotConnect?controls.cannotConnect+' ':'Could not reconnect: ')+error.message);}
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
async function linkFile(){
 if(!state.deck)return;
 if(!window.showSaveFilePicker||!window.isSecureContext){downloadMD();return;}
 try{const handle=await window.showSaveFilePicker({id:'praying-story',suggestedName:state.name,types:[{description:localized?words.myCards+' · Markdown':'Prayer cards · Markdown',accept:{'text/markdown':['.md']}}]});state.handle=handle;state.remembered=handle;state.name=handle.name;await storeHandle(handle);changed();await queueWrite();render();}catch(error){if(error.name!=='AbortError')toast(error.message);}
 /* Code by Daniel using ChatGPT — October 2, 2026 */
}
function addCard(){if(!state.deck)return;state.deck.cards.push({title:localized?words.myCards:'A new prayer',meta:{type:'person',tint:'rose',art:'auto',cadence:'daily',...state.cardDefaults},body:'',scripture:'',story:'',extras:[]});changed();render();openCard(state.deck.cards.length-1,true);/* Code by Daniel using ChatGPT — October 2, 2026 */}
function options(values,current){let html='';for(const [key,label]of Object.entries(values))html+=`<option value="${C.escapeHTML(key)}" ${key===current?'selected':''}>${C.escapeHTML(label)}</option>`;return html;/* Code by Daniel using ChatGPT — October 2, 2026 */}
function prayerOpening(card){const openings=['Father, I ask…','Heavenly Dad, in Jesus I ask…'];return openings[C.hash(card.title+(card.meta.type||''))%openings.length];/* Code by Daniel using ChatGPT — October 3, 2026 */}
function editorHTML(card){
 let kinds={},themes={inherit:words.inheritTheme},arts={auto:prayerCopy.art?.auto||'Auto · stable selection'};const artLabels=prayerCopy.art||{plain:'Plain · no artwork','celtic-minimal':'Celtic · minimal'};for(const [key,kind]of Object.entries(KINDS))kinds[key]=prayerCopy.kinds?.[key]||kind.name;for(const [key,theme]of Object.entries(THEMES))themes[key]=prayerCopy.themes?.[key]||theme.name;for(const v of THEMES[cardTheme(card)].variants)arts[v]=artLabels[v]||v[0].toUpperCase()+v.slice(1);
 return `<div class="card-illustration"></div><div class="card-content"><label for="edit-title">${localized?C.escapeHTML(words.editTitle):"PERSON, SITUATION, OR STORY"}</label><textarea id="edit-title" class="edit-title" data-field="title" rows="1">${C.escapeHTML(card.title)}</textarea><label for="edit-type">${localized?C.escapeHTML(words.type):"PRAYER KIND"}</label><select id="edit-type" data-meta="type">${options(kinds,card.meta.type)}</select><label for="edit-body">${localized?C.escapeHTML(words.requestLabel):"PRAYERS · MARKDOWN"}</label><div class="formatting" aria-label="${C.escapeHTML(controls.format||'Format selected text')}"><button data-format="bold" aria-label="${C.escapeHTML(controls.bold||'Bold')}"><strong>B</strong></button><button data-format="italic" aria-label="${C.escapeHTML(controls.italic||'Italic')}"><em>I</em></button><button data-format="underline" aria-label="${C.escapeHTML(controls.underline||'Underline')}"><u>U</u></button></div><textarea id="edit-body" data-field="body" placeholder="${C.escapeHTML(localized?words.write:prayerOpening(card))}">${C.escapeHTML(card.body)}</textarea><label for="edit-story">${localized?C.escapeHTML(words.storyLabel):"THE STORY SO FAR · DATED NOTES"}</label><textarea id="edit-story" data-field="story" placeholder="${C.escapeHTML(localized?words.addStory:'2026-10-03 — What I’m noticing…')}">${C.escapeHTML(card.story)}</textarea><label for="edit-scripture">${localized?C.escapeHTML(words.scripture):"SCRIPTURE · YOUR WORDS STAY IN THE FILE"}</label><textarea id="edit-scripture" data-field="scripture" placeholder="${C.escapeHTML(controls.verseHint||'A passage or fragment, with reference and translation')}">${C.escapeHTML(card.scripture)}</textarea><label for="edit-cadence">${localized?C.escapeHTML(words.cadence):"PRAYER RHYTHM"}</label><select id="edit-cadence" data-meta="cadence">${options({daily:words.daily,weekly:words.weekly,sometimes:words.sometimes},card.meta.cadence)}</select><div class="small-tint"><label for="edit-tint">${C.escapeHTML(controls.tint||'Card tint')}</label><input id="edit-tint" data-meta="tint" type="color" value="${C.tint(card.meta.tint)}"></div><details class="appearance-options"><summary>${C.escapeHTML(controls.appearance||'Appearance & local photo')}</summary><div class="edit-meta"><div><label for="edit-theme">${C.escapeHTML(localized?words.atmosphere:'CARD THEME')}</label><select id="edit-theme" data-meta="theme">${options(themes,card.meta.theme||'inherit')}</select></div><div><label for="edit-art">${C.escapeHTML(controls.art||'ART VARIANT')}</label><select id="edit-art" data-meta="art">${options(arts,card.meta.art)}</select></div></div><details class="photo-options"><summary>${C.escapeHTML(controls.choosePhoto||'Choose a local photo')}</summary><div class="photo-controls"><label for="edit-photo-path">${C.escapeHTML(controls.path||'FILE NAME OR PATH LABEL')}</label><input id="edit-photo-path" data-meta="photo" maxlength="240" value="${C.escapeHTML(card.meta.photo||'')}" placeholder="…/01.jpg"><div class="photo-actions"><button data-action="choose-photo">${C.escapeHTML(controls.choosePhoto||'Choose local photo')}</button><button data-action="remove-photo">${C.escapeHTML(controls.useArt||'Use theme artwork')}</button></div><p>${C.escapeHTML(controls.photoNote||'Your photo stays on this device. Its name is saved in Markdown. Choose it again on another device or after clearing browser data.')}</p></div></details></details><div class="edit-actions"><button data-action="read-card">${localized?C.escapeHTML(words.done):"Return to prayer card"}</button><button data-action="date">${localized?C.escapeHTML(words.addStory):"Add today’s story note"}</button><button data-action="delete-card" class="danger">${C.escapeHTML(controls.remove||'Remove')}</button></div><p class="zoom-hint">${C.escapeHTML(controls.editHint||'Changes save as you type. Tap the border to return to your desk.')}</p></div>`;
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
function openCard(index,editing=false){if(!state.deck||!state.deck.cards.length)return;state.index=(index+state.deck.cards.length)%state.deck.cards.length;state.editing=editing;state.activeField=null;if(!editing)markRead(state.deck.cards[state.index]);renderZoom();if(!$('#zoom').open)$('#zoom').showModal();/* Code by Daniel using ChatGPT — October 3, 2026 */}
function renderZoom(){const card=state.deck.cards[state.index],node=$('#zoom-card');$('#zoom-count').textContent=(state.index+1)+(localized?' / ':' of ')+state.deck.cards.length;const appearance=!!node.querySelector('.appearance-options')?.open,photo=!!node.querySelector('.photo-options')?.open;node.classList.toggle('editor',state.editing);node.innerHTML=state.editing?editorHTML(card):cardHTML(card,true)+shuffleControl(card,state.index);decorate(node,card);if(state.editing){node.querySelector('.appearance-options').open=appearance;node.querySelector('.photo-options').open=photo;}/* Code by Daniel using ChatGPT — October 3, 2026 */}
function closeZoom(){if(state.handle)queueWrite();$('#zoom').close();state.editing=false;render();/* Code by Daniel using ChatGPT — October 2, 2026 */}
function editInput(event){if(!state.editing)return;const node=event.target,card=state.deck.cards[state.index];if(node.dataset.field){card[node.dataset.field]=node.value;state.activeField=node;}else if(node.dataset.meta){if(node.dataset.meta==='art')state.viewArt='auto';if(node.dataset.meta==='tint')state.viewTint=null;card.meta[node.dataset.meta]=node.value;if(node.dataset.meta==='type'&&!card.meta.tint)card.meta.tint=KINDS[node.value].tint;}else return;changed();decorate($('#zoom-card'),card);if(node.dataset.meta==='theme')renderZoom();/* Code by Daniel using ChatGPT — October 2, 2026 */}
function formatText(format){const field=state.activeField&&state.activeField.isConnected?state.activeField:$('#edit-body');if(!field)return;const a=field.selectionStart,b=field.selectionEnd,[left,right]=format==='bold'?['**','**']:format==='italic'?['*','*']:['<u>','</u>'];field.setRangeText(left+field.value.slice(a,b)+right,a,b,'select');field.focus();field.dispatchEvent(new Event('input',{bubbles:true}));/* Code by Daniel using ChatGPT — October 2, 2026 */}
function addDate(){const field=$('#edit-story');if(!field)return;const d=new Date(),date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');field.value+=(field.value.trim()?'\n':'')+date+' — ';field.focus();field.setSelectionRange(field.value.length,field.value.length);field.dispatchEvent(new Event('input',{bubbles:true}));/* Code by Daniel using ChatGPT — October 2, 2026 */}
function deleteCard(){if(!window.confirm(controls.confirmRemove||'Remove this prayer card and its story notes?'))return;state.deck.cards.splice(state.index,1);changed();closeZoom();/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function forgetDraft(){
 if(!window.confirm(controls.confirmDraft||'Remove this browser’s recovery draft and remembered file? Your Markdown file will remain unchanged.'))return;
 clearTimeout(state.timer);
 state.handle=null;
 state.remembered=null;
 state.revision++;
 try{localStorage.removeItem(deskKey('praying-story.draft'));localStorage.removeItem(deskKey('praying-story.settings'));}catch{}
 loadStarterCards();
 $('#settings').close();
 render();
 setStatus(controls.clearDraft||'Browser draft removed. The eight starter cards are ready.');
 await storeHandle(null);
}
async function action(name,index=state.index){if(name==='shuffle-card')shuffleCard(index);else if(name==='open')await openFile();else if(name==='close-intro')closeIntroduction();else if(name==='new')await newDeck();else if(name==='export')downloadMD();else if(name==='copy-look')await copyAppearanceLink();else if(name==='reload-app'){if(state.deck)saveDraft();if(state.handle)await queueWrite();location.reload();}else if(name==='link')await linkFile();else if(name==='reconnect')await reconnect();else if(name==='add')addCard();else if(name==='settings')$('#settings').showModal();else if(name==='help')$('#help').showModal();else if(name==='forget')await forgetDraft();else if(name==='close-zoom')closeZoom();else if(name==='read-card'){if(state.editing)markRead(state.deck.cards[state.index]);state.editing=false;renderZoom();}else if(name==='read-next')readNext();else if(name==='previous')openCard(state.index-1);else if(name==='next')openCard(state.index+1);else if(name==='date')addDate();else if(name==='delete-card')deleteCard();else if(name==='forget-photos')await forgetPhotos();else if(name==='choose-photo'){photoTarget=state.deck.cards[state.index];$('#photo-input').click();}else if(name==='remove-photo'){delete state.deck.cards[state.index].meta.photo;changed();renderZoom();}/* Code by Daniel using ChatGPT — October 3, 2026 */}
function onClick(event){const target=event.target;const closer=target.closest('[data-close]');if(closer){$('#'+closer.dataset.close).close();return;}const button=target.closest('[data-action]');if(button){action(button.dataset.action,button.dataset.shuffleIndex===undefined?state.index:Number(button.dataset.shuffleIndex)).catch(function failed(error){toast(error.message);/* Code by Daniel using ChatGPT — October 3, 2026 */});return;}const format=target.closest('[data-format]');if(format){formatText(format.dataset.format);return;}const card=target.closest('[data-card]');if(card){openCard(Number(card.dataset.card));return;}if(target===$('#zoom')||target===$('#zoom-frame')||target===$('#zoom-card')){closeZoom();return;}if($('#zoom').open&&!state.editing&&target.closest('#zoom-card')){const field=target.closest('.scripture-ribbon')?'scripture':target.closest('.card-story')?'story':target.closest('h2')?'title':'body';state.editing=true;renderZoom();$('#edit-'+field).focus();}/* Code by Daniel using ChatGPT — October 3, 2026 */}
function onSettings(event){if(event.target.id==='theme'){state.theme=validTheme(event.target.value);state.viewArt='auto';state.viewTint=null;}else if(event.target.id==='scripture-setting')state.scripture=event.target.checked;else if(event.target.id==='large-setting')state.large=event.target.checked;else if(event.target.id==='shuffle-setting')state.shuffleOpen=event.target.checked;else return;try{localStorage.setItem(deskKey('praying-story.settings'),JSON.stringify({theme:state.theme,scripture:state.scripture,large:state.large,mixSeed:state.mixSeed,shuffleOpen:state.shuffleOpen}));}catch{}if(state.deck)changed();render();/* Code by Daniel using ChatGPT — October 3, 2026 */}
function focusField(event){if(event.target.matches('#zoom-card textarea'))state.activeField=event.target;/* Code by Daniel using ChatGPT — October 2, 2026 */}
function beforeUnload(event){if(state.deck)saveDraft();if(state.dirty&&(state.handle||!state.storageOK)){event.preventDefault();event.returnValue='';}/* Code by Daniel using ChatGPT — October 2, 2026 */}
async function init(){
 setupEdition();
 try{$('#welcome').hidden=localStorage.getItem(INTRO_DISMISSED_KEY)==='true';}
 catch{$('#welcome').hidden=false;}
 try{
  const opts=JSON.parse(localStorage.getItem(deskKey('praying-story.settings'))||'{}');
  state.theme=validTheme(opts.theme);
  state.scripture=opts.scripture!==false;
  state.large=opts.large===true;
  state.shuffleOpen=opts.shuffleOpen===true;
  if(/^[a-z0-9-]{1,32}$/i.test(opts.mixSeed||''))state.mixSeed=opts.mixSeed;
 }catch{}
 try{
  const saved=JSON.parse(localStorage.getItem(deskKey('praying-story.draft'))||'null');
  if(saved&&typeof saved.md==='string'){
   state.deck=C.parse(saved.md);
   state.name=saved.name||STARTER_NAME;
   state.revision=Number(saved.revision)||0;
   state.dirty=true;
   applyDeckSettings();
   setStatus(controls.restored||'Recovered local draft · reconnect your file or Export .md');
  }
 }catch{state.storageOK=false;}
 if(!state.deck){
  loadStarterCards();
  setStatus(state.storageOK?(localized?words.ready:'Eight starter cards · Open one to pray.'):controls.saveFailed||'Local storage unavailable · export your prayers to keep them');
 }
 state.mixSeed||=state.pristineStarter?'starter':Math.floor(Math.random()*4294967296).toString(36);
 applyAppearanceLink(location.search||'');shuffleOnOpen();$('#app-version').textContent=APP_EDITION;let themes={};for(const[key,t]of Object.entries(THEMES))themes[key]=t.symbol+'  '+(prayerCopy.themes?.[key]||t.name);$('#theme').innerHTML=options(themes,state.theme);render();const initialRevision=state.revision,remembered=await loadHandle();if(state.revision===initialRevision)state.remembered=remembered;$('#reconnect-button').hidden=!state.remembered;
 if(location.protocol==='https:'&&'serviceWorker' in navigator){const hadController=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',function updateReady(){if(hadController){$('#offline-status').textContent=controls.update||'Update ready';$('#reload-app').hidden=false;}/* Code by Daniel using ChatGPT — October 3, 2026 */});try{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;$('#offline-status').textContent=controls.cached||'Offline application cache ready';}catch{$('#offline-status').textContent=controls.offline||'Use the download for offline access';}}
 /* Code by Daniel using ChatGPT — October 3, 2026 */
}
document.addEventListener('click',onClick);document.addEventListener('change',onSettings);$('#zoom-card').addEventListener('input',editInput);$('#zoom-card').addEventListener('change',editInput);$('#zoom-card').addEventListener('focusin',focusField);$('#file-input').addEventListener('change',fallbackFile);$('#photo-input').addEventListener('change',choosePhoto);window.addEventListener('beforeunload',beforeUnload);$('#zoom').addEventListener('close',function closed(){state.editing=false;render();/* Code by Daniel using ChatGPT — October 2, 2026 */});init();

let lastReadingDay=PrayerProgress.dayKey();
function refreshReadingDay(){if(document.hidden)return;const today=PrayerProgress.dayKey();if(today!==lastReadingDay){lastReadingDay=today;render();}else renderProgress();if(state.deck&&!state.editing&&$('#zoom').open)renderZoom();/* Code by Daniel using ChatGPT — October 3, 2026 */}
document.addEventListener('visibilitychange',refreshReadingDay);window.addEventListener('focus',refreshReadingDay);setInterval(refreshReadingDay,60000);
