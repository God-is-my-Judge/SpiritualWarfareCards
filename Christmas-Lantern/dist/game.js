'use strict';
const $ = function select(selector){return document.querySelector(selector);/* Code by Daniel using ChatGPT November 11, 2026 */};
const canvas=$('#game'),ctx=canvas.getContext('2d'),panel=$('#panel');
const STORE='christmas-lantern-v1';
const state={coop28:null,play10:null,elfName:'Pip',tales:null,room:'hall',player:{x:52,y:82},avatar:'boy',motion:true,motionChosen:false,pad:'auto',occlusion:'hide',volume:.25,sound:false,recall:{mode:'phrases',difficulty:'easy',scope:'excerpts'},recalls:{},quest:{toys:{},helped:{},chapter:0,lastVisit:null,caught:false},adventureMode:false,storyPace:'daily',vehicle:null,riding:false,cameraDepth:true,keepsakes:{},seenBooks:{},learned:{},markdown:CHRISTMAS_VERSES};
try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(saved){for(const k of ['coop28','play10','elfName','tales','avatar','motion','motionChosen','pad','occlusion','volume','recall','recalls','quest','adventureMode','storyPace','vehicle','cameraDepth','keepsakes','seenBooks','learned','markdown'])if(saved[k]!==undefined)state[k]=saved[k];if(!['boy','girl'].includes(state.avatar))state.avatar='boy';if(state.motionChosen!==true)state.motion=true;/* Animation is on unless the player turned it off themselves. Claude, November 18, 2026 */if(!state.learned||typeof state.learned!=='object')state.learned={};state.volume=Math.max(0,Math.min(1,(Number.isFinite(Number(state.volume))?Number(state.volume):.25)));}}catch{}
if(['jhy5ub','1jhiud7','1q14osu'].includes(Road.hash(state.markdown)))state.markdown=CHRISTMAS_VERSES;/* 1q14osu: the default before the longer CSB context (Nov 18). Edited collections are left alone. Claude */
let cards;try{cards=Road.parse(state.markdown,'scripture');}catch{state.markdown=CHRISTMAS_VERSES;cards=Road.parse(CHRISTMAS_VERSES,'scripture');}
const g={keys:new Set(),direction:0,last:0,padPrev:[],padDir:null,padNavAt:0,velocity:{x:0,y:0},steps:[],ride:false,rideTime:0,paused:false,frames:[],images:{},hover:null,customAudio:null,audioTracks:{},pending:null,journey:[],transition:null,sceneAge:0,arrivalAge:0,camera:{zoom:1,focus:0},lastHint:'',previewToken:0};
const ROOMS={
 hall:{title:'The Lantern Hall',image:'hall',caption:'Walk through a doorway. Let the house unfold.',help:'Click a doorway.',spawn:[52,82],floor:50,blocked:[{polygon:[[52,49],[79,49],[79,53],[52,53]]}],arrivals:{gifts:[16,63],closet:[40,63],rink:[87,63]},objects:[{sprite:0,x:72,y:82,w:22,h:16,rx:9,ry:1.8},{sprite:2,x:29,y:74,w:11,h:20,rx:3,ry:1.8}],spots:[{id:'hall-tree',x:13,y:53,mark:[13,39],hit:[7,20,15,34],label:'The Christmas Tree',to:'gifts'},{id:'hall-bedroom',x:39,y:53,mark:[39,37],hit:[32,22,13,32],label:'The Christmas Bedroom',to:'closet'},{id:'hall-pond',x:90,y:53,mark:[90,38],hit:[83,20,14,35],label:'The Lantern Pond',to:'rink'},{id:'stocking',x:63,y:58,mark:[64,37],hit:[60,30,10,15],label:'A surprise in the stocking',reading:'nutcracker',keepsake:'nutcracker'}]},
 gifts:{title:'The Christmas Tree',image:'tree',caption:'Gifts to discover, and a song to share.',help:'Open a present.',spawn:[50,88],floor:49,arrivals:{hall:[50,88],ornaments:[86,60]},objects:[{sprite:0,x:75,y:82,w:22,h:16,rx:9,ry:1.8}],spots:[{id:'tree-hall',x:51,y:93,mark:[51,92],label:'Return to the hall',to:'hall',edge:true},{id:'tree-ornaments',x:91,y:52,mark:[91,36],hit:[85,17,11,35],label:'The Glass Angel Nook',to:'ornaments'},{id:'tree-song',x:24,y:54,mark:[24,28],hit:[7,2,28,44],label:'Gather around the Christmas tree',music:'tree'}]},
 closet:{title:'The Christmas Bedroom',image:'bedroom',caption:'A quiet bedroom. A story waiting behind a door.',help:'The wardrobe is at the back.',spawn:[14,66],floor:50,blocked:[{polygon:[[11,49],[43,49],[43,55.5],[11,55.5]]}],arrivals:{hall:[13,65],nativity:[75,74]},objects:[{sprite:1,x:75,y:60,w:17,h:36,rx:5.5,ry:1.5},{prop:1,x:14,y:45,w:5,h:10,rx:1,ry:.5},{prop:2,x:58,y:78,w:4.5,h:14,rx:1.5,ry:.8}],spots:[{id:'wardrobe',x:75,y:65,mark:[75,43],hit:[66,23,19,38],label:'Step into the sage-green wardrobe',to:'nativity',wardrobe:true},{id:'bedroom-hall',x:8,y:54,mark:[8,40],hit:[0,23,16,32],label:'Back to the hall',to:'hall'},{id:'bedroom-books',x:47,y:54,mark:[49,29],hit:[44,18,13,23],label:'Three little Christmas books',library:true},{id:'bedroom-globe',x:18,y:58,mark:[14,40],hit:[11,34,8,13],label:'Turn the snowglobe',reading:'globe'},{id:'bedroom-toy',x:58,y:82,mark:[58,69],hit:[55,63,7,15],label:'A nutcracker with a solemn duty',reading:'nutcracker',keepsake:'nutcracker'}]},
 nativity:{title:'The Light of Bethlehem',image:'nativity',caption:'Walk toward the light. The way home stays behind you.',help:'Follow the stars.',spawn:[50,92],floor:45,objects:[],spots:[{id:'bethlehem-home',x:50,y:93.2,mark:[50,94],label:'Back through the wardrobe',to:'closet',wardrobe:true,edge:true}]},
 ornaments:{title:'The Glass Angel Nook',image:'ornaments',caption:'A small room full of borrowed light.',help:'A glass angel, a little winter world, and a quiet song.',spawn:[15,67],floor:49,arrivals:{gifts:[14,64]},objects:[{prop:3,x:40,y:70,w:10,h:22,rx:2.5,ry:1},{prop:1,x:73,y:69,w:7,h:13,rx:2,ry:1}],spots:[{id:'ornament-tree',x:10,y:53,mark:[10,39],hit:[0,20,19,35],label:'Back to the Christmas tree',to:'gifts'},{id:'angel',x:40,y:75,mark:[40,58],hit:[34,47,12,24],label:'Good tidings in glass',reading:'angel',keepsake:'angel'},{id:'ornament-globe',x:73,y:73,mark:[73,61],hit:[69,55,8,14],label:'A house within the snow',reading:'globe'},{id:'ornament-song',x:55,y:55,mark:[55,34],hit:[49,20,15,27],label:'A quiet Christmas song',music:'ornaments'}]},
 rink:{title:'The Lantern Pond',image:'winter',caption:'Glide beneath the lanterns.',help:'Skate on the ice. The house is behind you.',spawn:[50,66],floor:43,arrivals:{hall:[19,57],sleigh:[73,60]},objects:[],spots:[{id:'pond-hall',x:13,y:46,mark:[13,27],hit:[0,10,23,28],label:'Warm up inside',to:'hall'},{id:'pond-sleigh',x:77,y:51,mark:[77,43],label:'The Sleigh Ride',to:'sleigh'}]},
 sleigh:{title:'Through the Snowy Woods',image:'winter',caption:'Over the fields we go.',help:'Walk to the sleigh to ride.',spawn:[23,58],floor:43,arrivals:{rink:[22,58]},objects:[],spots:[{id:'sleigh-pond',x:15,y:48,mark:[15,43],label:'Return to the pond',to:'rink'},{id:'sleigh-start',x:50,y:70,mark:[50,70],hit:[37,46,27,25],label:'Set off on the sleigh ride',ride:true}]}
};

function activity(){ /* Code by Daniel using ChatGPT November 11, 2026 */ }
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{toast('Couldn’t save. Download your verses in Settings.');return false;}/* Code by Daniel using ChatGPT November 18, 2026 */}
function clearToast(context=null){
 if(context!==null&&g.toastContext!==context)return;
 clearTimeout(g.toastTimer);g.toastTimer=null;g.toastContext=null;const notice=$('#toast');notice.classList.remove('show');notice.textContent='';
 /* Code by Daniel using ChatGPT November 20, 2026 */
}
function toast(message,context=null){
 const notice=$('#toast');notice.textContent=message;notice.classList.add('show');g.toastContext=context;clearTimeout(g.toastTimer);
 g.toastTimer=setTimeout(function hideToast(){notice.classList.remove('show');g.toastTimer=null;/* Code by Daniel using ChatGPT November 20, 2026 */},3500);
 /* Code by Daniel using ChatGPT November 20, 2026 */
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,function entity(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */}
function plain(value){return Road.plain(value).replace(/&amp;/g,'&').replace(/&quot;/g,'"');/* Code by Daniel using ChatGPT November 11, 2026 */}
function known(c){return state.learned[c.id]===c.fingerprint;/* Code by Daniel using ChatGPT November 11, 2026 */}
function refreshCount(){$('#count').textContent=cards.filter(known).length;refreshScriptureCredit();/* Code by Daniel using ChatGPT November 11, 2026 */}
function roomMap(){
 const r=ROOMS[state.room],blocked=[...taleObstacles(),...signObstacles23(),...(r.blocked||[]),...r.objects.map(solidObjectShape)];
 if(vehicleHere()&&!state.riding)blocked.push(...vehicleWalkingObstacles());
 return {semantic:true,walkAreas:r.walkAreas,blocked,roadAreas:[],lowRocks:[],footRadius:(r.footRadius||.65)*Math.min(1,depthScale()),speeds:{grass:1},walkSpeed:16};
 /* Code by Daniel using ChatGPT November 14, 2026 */
}

function enterRoom(id,options={/* Code by Daniel using ChatGPT November 13, 2026 */}){if(!ROOMS[id])return;if(!options.aboard)clearToast('ride');dogDeparture27(id,options);state.room=id;state.riding=false;g.slide=null;if(id!=='pinepass')g.carolPlaying=false;const r=ROOMS[id],spawn=options.spawn||r.arrivals?.[options.from]||r.spawn;state.player={x:spawn[0],y:spawn[1]};if(!options.aboard)state.player=safeRoomArrival(state.player);g.velocity={x:0,y:0};g.steps=[];g.pending=null;g.ride=false;g.rideTime=0;g.sceneAge=0;g.arrivalAge=0;g.camera={zoom:1,focus:0};g.keys.clear();TouchStick.reset();Walker.reset();$('#room-title').textContent=r.title;$('#scene-caption').textContent=r.caption;$('#nearby').textContent=r.help;document.body.classList.toggle('reduced',!state.motion);wonderArrival20(id);talesRoomArrival(id,options.from);dogArrival27(id,options);coopArrival28();AudioScene.change();save();canvas.focus({preventScroll:true});/* Code by Daniel using ChatGPT November 15, 2026 *//* Code by Daniel using ChatGPT November 20, 2026 */
}
function discover(c){if(!c)return;const fresh=!known(c);state.learned[c.id]=c.fingerprint;save();refreshCount();showPanel(`<div class="verse-card"><div class="ornament">✧</div><p class="verse-meta">${fresh?'A NEW SCRIPTURE TO TREASURE':'A SCRIPTURE TO RETURN TO'}</p><h2 id="panel-title">${escapeHTML(plain(c.summary))}</h2>${verseSpeaker09(c)}<blockquote>${escapeHTML(verseDisplay09(c)).replace(/\n\n/g,'<br><br>')}</blockquote><p class="verse-meta">${escapeHTML(verseReference(c))}</p>${scriptureContextHTML(c)}<p>Pause here a moment. Read it together, or carry these words into the rest of your day.</p><div class="row"><button class="primary" id="keep-verse">Keep exploring</button><button id="practice-verse">Rehearse this card</button></div></div>`,'A GIFT OF THE WORD');$('#keep-verse').onclick=closePanel;$('#practice-verse').onclick=function practiceGift(){startPractice(c.id);/* Code by Daniel using ChatGPT November 11, 2026 */};if(fresh)AudioScene.chime();/* Code by Daniel using ChatGPT November 11, 2026 *//* Code by Daniel using ChatGPT November 12, 2026 */}
function showPanel(html,label){leaveVale31();pauseCoop28();if(g.wonder20?.play21)endRoomPlay21();if(wonderWatching20())endBethlehem20();stopWonderScene20();document.body.classList.remove('bedtime20');stopActivity10();g.dialogue=null;panel.classList.remove('conversation-panel','has-dialogue-replies');g.musicPanelOpen=false;g.cornerPreviewKey=null;g.pending=null;g.journey=[];g.keys.clear();TouchStick.reset();g.velocity={x:0,y:0};g.steps=[];$('#panel-content').innerHTML=html;$('#panel-label').textContent=label;if(!panel.open)panel.showModal();AudioScene.hush();focusPanelPrimary21();/* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
 /* Code by Daniel using ChatGPT December 5, 2026 */
}
function closePanel(){const backToRail=leaveVale31();pauseCoop28();stopWonderScene20();document.body.classList.remove('bedtime20');stopActivity10();g.dialogue=null;panel.classList.remove('conversation-panel','has-dialogue-replies');g.musicPanelOpen=false;g.cornerPreviewKey=null;panel.close();g.keys.clear();TouchStick.reset();canvas.focus({preventScroll:true});AudioScene.hush();/* Code by Daniel using ChatGPT November 11, 2026 *//* Code by Daniel using ChatGPT November 12, 2026 *//* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using Claude November 14, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
 if(backToRail&&state.room==='workshop')beginRoomPlay21('railway',true);
 /* Code by Daniel using ChatGPT December 5, 2026 */
}
function collection(){if(g.transition)finishTransition();const found=cards.filter(known);showPanel(`<h2 id="panel-title">Your Christmas treasures</h2><p>${found.length} of ${cards.length} Scripture cards discovered. Every gift holds words to return to.</p><div class="collection-list">${found.map(function cardButton(c){return `<button data-card="${escapeHTML(c.id)}">${escapeHTML(plain(c.summary))}<small>${escapeHTML(verseReference(c))}</small></button>`;/* Code by Daniel using ChatGPT November 11, 2026 */}).join('')||'<p>Your collection begins with a present under the Christmas tree. You can also follow the stars in Bethlehem.</p>'}</div><div class="row"><button class="primary" id="go-tree">Visit the Christmas tree</button></div>`,'THE VERSE COLLECTION');$('#go-tree').onclick=function visitTree(){closePanel();planRoom('gifts');/* Code by Daniel using ChatGPT November 11, 2026 */};panel.querySelectorAll('[data-card]').forEach(function wireCard(b){b.onclick=function readCollected(){discover(cards.find(function sameCard(c){return c.id===b.dataset.card;/* Code by Daniel using ChatGPT November 11, 2026 */}));/* Code by Daniel using ChatGPT November 11, 2026 */};/* Code by Daniel using ChatGPT November 11, 2026 */});appendKeepsakes();$('#panel-content').insertAdjacentHTML('beforeend','<div class="row"><button id="collection-practice">Rehearse Scripture</button><button id="collection-quest">The workshop map</button></div>');$('#collection-practice').onclick=recallLibrary;$('#collection-quest').onclick=showQuestMap;/* Code by Daniel using ChatGPT November 11, 2026 */}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(function releaseDownload(){URL.revokeObjectURL(url);/* Code by Daniel using ChatGPT November 11, 2026 */},1000);/* Code by Daniel using ChatGPT November 11, 2026 */}
function settings(){showPanel(`<h2 id="panel-title">Make yourself at home.</h2><p>Choose your elf, adjust the atmosphere, and bring your own Scripture collection.</p><div class="row"><button class="char-choice ${state.avatar==='boy'?'selected':''}" data-avatar="boy"><canvas class="char-portrait" id="boy-preview" role="img" aria-label="Boy elf with a lantern"></canvas>Boy elf</button><button class="char-choice ${state.avatar==='girl'?'selected':''}" data-avatar="girl"><canvas class="char-portrait" id="girl-preview" role="img" aria-label="Girl elf with a lantern"></canvas>Girl elf</button></div><div class="settings-grid"><div><label for="pad-mode">Controller</label><select id="pad-mode"><option value="auto">Automatic · any controller</option><option value="standard">Standard gamepad</option><option value="f310-direct">Logitech F310 · DirectInput (D switch)</option></select></div><p id="pad-live" role="status">Press a gamepad button to check input.</p><p>Furniture stays opaque. Your elf finds a clear route around it.</p></div><div class="row setting-check"><input id="motion" type="checkbox" ${state.motion?'checked':''}><label for="motion">Animated walking and gentle snowfall · turn off to save power</label></div><label for="volume">Sound volume</label><input id="volume" type="range" min="0" max="1" step=".05" value="${state.volume}"><p>Move: WASD / arrows, or a controller’s stick or D-pad · Interact: E or A · Close: Escape or B · Collection: J or Y · Waypack: controller X · Settings: Escape or Start. Use Play together above for a second elf. With that mode off, a keyboard and one controller can still share the built snow friend. Touch: drag the joystick and tap Interact. Click a doorway or discovery to walk there and interact on arrival.</p><details><summary>Your Scripture Markdown</summary><p>The same format as Lantern Road: <code>## reference</code>, <code>### headline</code>, verse text, <code>*Tags: …*</code>, then <code>#### Metadata</code> and a JSON code block with a unique <code>id</code> and <code>translation</code>. Existing CSB, LSB, KJV and CUSTOM files work. Optional context_reference, context_note and context_verses metadata add wider reading below a card. For other translations use CUSTOM plus an optional translation_label.</p><label for="md-file">Choose a local Markdown file</label><input id="md-file" type="file" accept=".md,.markdown,.txt"><label for="md-editor">Edit or paste your collection</label><textarea id="md-editor" spellcheck="false"></textarea><label for="import-mode">Apply verses</label><select id="import-mode"><option value="replace">Use this collection</option><option value="append">Add these verses to the current collection</option></select><p id="md-feedback" role="status"></p><div class="row"><button class="primary" id="apply-md">Validate & apply</button><button id="download-md">Download .md</button><button id="restore-md">Reset to the Christmas verses</button></div><p>Your cards stay on this device. Download a copy to keep.</p><p>Apply saves a browser copy. Imported cards receive their own gifts. The supplied Christmas set uses CSB. Each card offers a folded context section; imported collections may include the same optional context metadata.</p></details>`,'SETTINGS & YOUR VERSES');
 $('#md-editor').value=state.markdown;$('#pad-mode').value=state.pad;
 for(const a of ['boy','girl']){const frame=g.frames[a==='boy'?0:8];if(frame)copyCanvas32($('#'+a+'-preview'),frame.canvas);}
 panel.querySelectorAll('[data-avatar]').forEach(function wireAvatar(b){b.onclick=function chooseAvatar(){state.avatar=b.dataset.avatar;save();panel.querySelectorAll('[data-avatar]').forEach(function markAvatar(c){c.classList.toggle('selected',c.dataset.avatar===state.avatar);/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */};/* Code by Daniel using ChatGPT November 11, 2026 */});
 $('#pad-mode').onchange=function setPad(e){state.pad=e.target.value;save();/* Code by Daniel using ChatGPT November 11, 2026 */};$('#motion').onchange=function setMotion(e){state.motion=e.target.checked;state.motionChosen=true;document.body.classList.toggle('reduced',!state.motion);save();/* Code by Daniel using ChatGPT November 11, 2026 */};$('#volume').oninput=function setVolume(e){state.volume=Number(e.target.value);AudioScene.change();save();/* Code by Daniel using ChatGPT November 11, 2026 */};
 $('#md-file').onchange=async function loadMarkdown(e){const file=e.target.files[0];if(!file)return;if(file.size>1200000){$('#md-feedback').textContent='Choose a file under 1.2 MB.';return;}$('#md-editor').value=await file.text();$('#md-feedback').textContent='Loaded for review. Choose Validate & apply to use it.';/* Code by Daniel using ChatGPT November 11, 2026 */};
 $('#apply-md').onclick=function applyMarkdown(){try{const text=$('#md-editor').value;let parsed=Road.parse(text,'scripture'),merged=text;if($('#import-mode').value==='append'){const duplicates=parsed.filter(function existing(c){return cards.some(function idMatch(o){return o.id===c.id;/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */});if(duplicates.length)throw Error('These IDs already exist: '+duplicates.map(function getID(c){return c.id;/* Code by Daniel using ChatGPT November 11, 2026 */}).join(', ')+'. Give added cards new IDs.');merged=state.markdown+'\n\n'+text;parsed=Road.parse(merged,'scripture');}cards=parsed;state.markdown=merged;g.giftPage=0;refreshCount();const persisted=save();$('#md-editor').value=merged;$('#md-feedback').textContent=`${cards.length} cards ready. ${persisted?'Saved on this device.':'Use Download .md to save a backup.'}`;g.steps=[];}catch(error){$('#md-feedback').textContent=error.message;}/* Code by Daniel using ChatGPT November 11, 2026 */};
 $('#download-md').onclick=function exportMD(){download('Christmas-Scripture.md',christmasDownload($('#md-editor').value));/* Code by Daniel using ChatGPT November 11, 2026 */};$('#restore-md').onclick=function resetMD(){const button=$('#restore-md');if(button.dataset.armed!=='yes'){button.dataset.armed='yes';button.textContent='Yes, reset my verses';$('#md-feedback').textContent='This replaces your collection with the supplied Christmas verses. Gifts you have opened stay opened where the words are the same. Press again to reset, or choose Download .md first to keep a copy.';return;}cards=Road.parse(CHRISTMAS_VERSES,'scripture');state.markdown=CHRISTMAS_VERSES;g.giftPage=0;g.steps=[];refreshCount();const persisted=save();$('#md-editor').value=CHRISTMAS_VERSES;$('#import-mode').value='replace';button.dataset.armed='';button.textContent='Reset to the Christmas verses';$('#md-feedback').textContent=cards.length+' Christmas cards restored.'+(persisted?' Saved on this device.':'');/* Code by Daniel using Claude November 14, 2026 */};$('#restore-md').onblur=function disarmResetMD(){const button=$('#restore-md');if(button.dataset.armed!=='yes')return;button.dataset.armed='';button.textContent='Reset to the Christmas verses';$('#md-feedback').textContent='Nothing was changed.';/* Code by Daniel using Claude November 14, 2026 */};
 extendSettings();coopSettings28();if(typeof appendHymnalSettings==='function')appendHymnalSettings();/* Code by Daniel using ChatGPT November 18, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
 if(window.OfflineSave)OfflineSave.settings($('#panel-content'),'details','Christmas Lantern');/* Code by Daniel using Claude November 30, 2026: Play offline */
 /* Code by Daniel using ChatGPT December 8, 2026 */
}

function targets(){
 const r=ROOMS[state.room],all=discoveryGifts09([...r.spots]);
 if(state.room==='nativity'){
  let found=cards.filter(function christmas(c){return /nativity|birth|bethlehem|light|incarnation/.test(c.tags.join(' '));/* Code by Daniel using ChatGPT November 12, 2026 */});
  if(!found.length)found=cards;
  const points=[[24,84],[36,74],[25,63],[43,57],[57,53],[69,60],[80,70],[70,83]];
  found.slice(0,8).forEach(function star(c,i){all.push({id:c.id,x:points[i][0],y:points[i][1],card:c,star:true,label:'Follow the star · '+c.title});/* Code by Daniel using ChatGPT November 12, 2026 */});
 }
 return paintingTargets21(winterTargets(all));
 /* Code by Daniel using ChatGPT November 12, 2026 */
/* Code by Daniel using ChatGPT November 13, 2026 */}

function activate(t){if(!t||g.transition)return;if(paintingAction21(t))return;if(winterAction(t))return;if(t.to){if(t.wardrobe)beginWardrobe(t.to);else beginDoor(t.to,t);return;}if(t.picture!==undefined&&t.picture!==null)showPictureGift09(t);else if(t.card)discover(t.card);else if(t.library)showLibrary();else if(t.reading==='train-choice')trainChoice09();else if(t.reading==='globe')globeChoice09();else if(t.reading){if(t.keepsake){state.keepsakes[t.keepsake]=true;save();}readWonder(t.reading,-1);}else if(t.music)musicCorner(t.music);else if(t.nextPage)g.giftPage=(Math.min(g.giftPage||0,giftPages18().length-1)+1)%giftPages18().length;else if(t.ride){g.ride=!g.ride;toast(g.ride?'Settle in. The lanterns will guide us.':'The sleigh comes gently to a stop.');}/* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 13, 2026 */}
function nearest(point=state.player){return targets().map(function distance(t){return {...t,distance:Math.hypot(t.x-point.x,(t.y-point.y)*.75)};/* Code by Daniel using ChatGPT November 11, 2026 */}).sort(function near(a,b){return a.distance-b.distance;/* Code by Daniel using ChatGPT November 11, 2026 */})[0];/* Code by Daniel using ChatGPT November 11, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
}
function interact(){if(g.coop28)g.coop28.parcelOwner=1;if(g.transition){finishTransition();return;}if(panel.open)return;if(g.wonder20?.play21?.mode){roomAction21();return;}if(coopSeat28(1)){standUp20();return;}if(state.riding){leaveVehicle();return;}const n=nearest();if(n&&n.distance<5)activate(n);else if(n)requestAction(n);/* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
}
function frameAsset(image,col,row,columns,rows){
 const w=Math.floor(image.naturalWidth/columns),h=Math.floor(image.naturalHeight/rows);
 return atlasRegion(image,col*w,row*h,w,h);
 /* Code by Daniel using ChatGPT December 8, 2026 */
}
function atlasRegion(image,x,y,w,h){
 const name=image.dataset.artName32;
 const rect=SPRITE_METRICS32.crops[name][[x,y,w,h].join(',')];
 const [sx,sy,width,height]=rect,out=document.createElement('canvas');
 out.width=width;out.height=height;
 out.getContext('2d').drawImage(image,sx,sy,width,height,0,0,width,height);
 return {canvas:out,w:width,h:height};
 /* Code by Daniel using ChatGPT December 8, 2026 */
}
function shadow(x,y,w,h,alpha=.24){ctx.fillStyle=`rgba(20,22,12,${alpha})`;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();/* Code by Daniel using ChatGPT November 11, 2026 */}
function drawObject(o){const selected=plainObjectFrame21(o);if(selected?.hide)return;const f=selected?.frame||(o.carollers?g.carollers:o.monster?g.rime[state.adventureMode&&state.quest.caught?1:0]:o.npc!==undefined?g.neighbors[o.npc+g.npcTurns[o.npc].face*4]:o.prop===undefined?g.furniture[o.sprite]:g.wonders[o.prop]),x=o.x*15.36,y=o.y*10.24,h=(selected?.height??o.h*10.24)*(onRoad()?depthScale(o):1),w=selected?.height!==undefined||o.npc!==undefined||o.carollers?h*f.w/f.h:o.w*15.36;shadow(x,y,w*.35,7);ctx.drawImage(f.canvas,x-w/2,y-h,w,h);/* Code by Daniel using ChatGPT November 14, 2026 */}
function drawPlayer(second=false){
 if(wonderWatching20())return;
 const c=g.coop28,seat=coopSeat28(second?2:1),p=seat?{x:seat.seatX,y:seat.seatY}:second?c.player:state.player,walker=second?c.walker:Walker,x=p.x*15.36,y=p.y*10.24-(seat?18:0),size=128*elfVisualScale24(p)/(state.room==='nativity'?sceneView().zoom:1),original=journeyWalkerFrame(second?state.coop28.avatar:state.avatar,second?c.direction:g.direction,walker,p),frame=second&&original?coopAccentFrame28(original):original;
 if(!frame)return;
 const skating=second?coopOnIce28():onIce(),moving=walker.moving&&state.motion;
 shadow(x,y,size*.22,Math.max(2,size*.043),.28);
 if(skating){ctx.strokeStyle='#e9f6ff9c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-size*.094,y+2);ctx.lineTo(x-size*.023,y+2);ctx.moveTo(x+size*.047,y+2);ctx.lineTo(x+size*.125,y+2);ctx.stroke();}
 ctx.save();ctx.translate(x,y);
 if(seat){ctx.translate(0,size*.28);ctx.beginPath();ctx.rect(-size,-size*1.4,size*2,size*1.12);ctx.clip();}
 if(!second&&g.wonder20?.angelPose){ctx.rotate(Math.PI/2);ctx.scale(.8,.8);}
 if(!second&&g.wonder20?.play21?.bow)ctx.rotate(.15*Math.sin((1-g.wonder20.play21.bow)*Math.PI));
 if(moving&&skating)ctx.rotate(Math.sin(walker.phase*Math.PI*2)*.07);
 if(frame.rootY!==undefined){const scale=size/frame.bodyHeight;ctx.drawImage(frame.canvas,-frame.rootX*scale,-frame.rootY*scale,frame.w*scale,frame.h*scale);}
 else ctx.drawImage(frame.canvas,-size*frame.w/frame.h/2,-size,size*frame.w/frame.h,size);
 ctx.restore();if(!second)drawWonderPlayer20();
 /* Code by Daniel using ChatGPT November 14, 2026 */
/* Code by Daniel using ChatGPT November 19, 2026 */
}

function drawGift(t,i,time){
 const x=t.x*15.36,y=t.y*10.24,opened=known(t.card),asset=g.gifts[i%4],scale=depthScale(t),w=(t.smallGift?32:55+(i%3)*5)*scale,h=w*asset.h/asset.w;
 shadow(x,y+2,w*.35,3,.2);ctx.save();const parcel=g.wonder20?.play21?.parcel;if(parcel?.id===t.id&&parcel.age<.6&&state.motion){ctx.translate(x,y);ctx.rotate(Math.sin(parcel.age*35)*.055);ctx.translate(-x,-y);}ctx.globalAlpha=opened?.65:1;ctx.drawImage(asset.canvas,x-w/2,y-h,w,h);ctx.restore();
 paintGiftRibbon21(t);

 if(opened&&!t.smallGift){ctx.fillStyle='#1b4033';ctx.beginPath();ctx.arc(x+18*scale,y-h+5*scale,8*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f6df9b';ctx.font=(13*scale)+'px sans-serif';ctx.fillText('✓',x+13*scale,y-h+10*scale);}
 if(t.smallGift&&(g.hoverId===t.id||g.pending?.id===t.id)){drawMarker({...t,mark:[t.x,t.y-h/10.24-2]},time);}
 /* Code by Daniel using ChatGPT November 14, 2026 */
}

function drawStar(x,y,size){ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?size*.25:size,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();ctx.fill();/* Code by Daniel using ChatGPT November 11, 2026 */}
function drawMarker(t,time){if(g.wonder20?.play21?.mode?.kind==='railway')return;if(t.play10||t.wonder20)return;if(WAY_SIGNS14[state.room]&&t.to&&(t.edgeDirection==='front'||state.room==='nativity'&&t.wardrobe))return;if(g.cleanScene)return;const x=(t.mark?.[0]??t.x)*15.36,y=(t.mark?.[1]??t.y)*10.24,pulse=state.motion?Math.sin(time/700+t.x)*.12:0;ctx.save();const glow=ctx.createRadialGradient(x,y,2,x,y,t.star?29:23);glow.addColorStop(0,t.star?'#ffe5a970':'#ffe7aa70');glow.addColorStop(1,'#ffd86500');ctx.fillStyle=glow;ctx.fillRect(x-30,y-30,60,60);ctx.globalAlpha=t.star&&known(t.card)?.48:.85+pulse;ctx.fillStyle='#ffe3a1';drawStar(x,y,t.star?12:8);if(!t.star&&!t.nextPage){const n=nearest(),selected=g.hoverId===t.id||g.pending?.id===t.id||n?.id===t.id&&n.distance<7;if(selected){ctx.font='18px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff0c8';ctx.shadowColor='#1a2419';ctx.shadowBlur=5;ctx.fillText(t.label,x,y+32);}}ctx.restore();/* Code by Daniel using ChatGPT November 14, 2026 */
}
function drawSleigh(){const x=state.player.x*15.36,y=state.player.y*10.24,w=390,h=w*g.sleigh.h/g.sleigh.w;shadow(x,y,165,12,.2);ctx.save();ctx.translate(x,y);if(state.motion&&g.ride)ctx.rotate(Math.sin(g.rideTime*2)*.008);ctx.drawImage(g.sleigh.canvas,-w/2,-h,w,h);ctx.restore();/* Code by Daniel using ChatGPT November 11, 2026 */}
function draw(now){ctx.clearRect(0,0,1536,1024);const r=ROOMS[state.room],view=sceneView();ctx.save();if(g.transition?.type==='edge'){const p=ease(g.transition.elapsed/g.transition.duration);ctx.translate(g.transition.dx*1536*(1-p),g.transition.dy*1024*(1-p));}ctx.scale(view.zoom,view.zoom);ctx.translate(-view.left,-view.top);if(g.images[r.image])ctx.drawImage(g.images[r.image],0,0,1536,1024);if(!wonderWatching20())drawSnowMarks20();drawCoopRibbons28();if(state.room==='nativity'&&!wonderWatching20())drawStarTrail();if(onIce()&&state.motion&&Walker.moving){ctx.strokeStyle='#e6f4ff66';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(state.player.x*15.36-20,state.player.y*10.24+10);ctx.lineTo((state.player.x-g.velocity.x*.1)*15.36-20,(state.player.y-g.velocity.y*.1)*10.24+10);ctx.stroke();}const ordered=r.objects.map(function objectLayer(o){return {y:o.y,draw:function paintObject(){drawObject(o);/* Code by Daniel using ChatGPT November 13, 2026 */}};/* Code by Daniel using ChatGPT November 13, 2026 */});(wonderWatching20()?[]:targets()).forEach(function targetLayer(t,i){ordered.push({y:t.y,draw:function paintTarget(){if(t.gift)drawGift(t,i,now);else drawMarker(t,now);/* Code by Daniel using ChatGPT November 13, 2026 */}});/* Code by Daniel using ChatGPT November 13, 2026 */});if(!wonderWatching20())ordered.push(...extraSceneLayers());if(state.room==='sleigh')ordered.push({y:61.2,draw:drawBridgeForeground});if(state.room==='cave')ordered.push({y:60,draw:drawCaveProps09});if(!state.riding||(g.slide&&!g.slide.fade))ordered.push({y:coopSeat28(1)?coopSeat28(1).seatY+6:state.player.y,draw:drawPlayer});if(coopEnabled28()&&!state.riding&&!g.slide)ordered.push({y:coopSeat28(2)?coopSeat28(2).seatY+6:g.coop28.player.y,draw:function secondElf(){drawPlayer(true);/* Code by Daniel using ChatGPT November 19, 2026 */}});ordered.sort(function layer(a,b){return a.y-b.y;/* Code by Daniel using ChatGPT November 13, 2026 */});for(const layer of ordered)layer.draw();paintChairOcclusion21();drawPondLamp09();paintLightOcclusion21();drawWinterDetails(now);ctx.restore();if(state.room==='nativity'&&!wonderWatching20()){const opacity=clamp((state.player.y-77)/15);if(opacity>0){ctx.save();ctx.globalAlpha=opacity*.93;ctx.drawImage(g.images['stable-frame'],0,0,1536,1024);ctx.restore();}}if(state.room==='rink'&&state.motion){ctx.fillStyle='#fff9';for(let i=0;i<55;i++){const x=(i*237.7+now*.009*(1+i%3))%1536,y=(i*141.2+now*.025*(1+i%2))%1024;ctx.beginPath();ctx.arc(x,y,1.3+i%3*.5,0,Math.PI*2);ctx.fill();}}if(g.transition)drawTransition();const n=nearest(),hint=g.transition?'A doorway opens into the Christmas story…':g.pending&&!g.pending.nextPage?'Walking to '+g.pending.label.toLowerCase()+'…':winterHint()|| (n&&!n.nextPage&&n.distance<6?n.label:r.help);if(hint!==g.lastHint){$('#nearby').textContent=hint;g.lastHint=hint;}/* Code by Daniel using ChatGPT November 13, 2026 *//* Code by Daniel using ChatGPT November 14, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
}

function tick(now){
 const dt=Math.max(0,Math.min(.04,(now-(g.last||now))/1000));g.last=now;const pad=pollPad();
 if(g.transition){
  if(!document.hidden&&!g.paused){g.transition.elapsed+=dt;if(g.transition.elapsed>=g.transition.duration)finishTransition();}
 }else if(!panel.open&&!document.hidden&&!g.paused&&!wonderWatching20()&&!g.wonder20?.angelPose&&!roomCaptures21()){
  g.sceneAge+=dt;g.arrivalAge+=dt;
  let input=TouchStick.active?TouchStick.input():pad;
  input={x:g.keys.has('KeyD')||g.keys.has('ArrowRight')?1:g.keys.has('KeyA')||g.keys.has('ArrowLeft')?-1:input.x,y:g.keys.has('KeyS')||g.keys.has('ArrowDown')?1:g.keys.has('KeyW')||g.keys.has('ArrowUp')?-1:input.y};
  if(coopEnabled28()&&state.riding){const other=coopInput28();if(Math.hypot(other.x,other.y)>Math.hypot(input.x,input.y))input=other;}
  input=edgeSteer30(input,dt);/* Code by Daniel using Claude November 28, 2026: walking to a frame's edge goes through it */
  if(Math.hypot(input.x,input.y)>.05){g.steps=[];g.pending=null;g.journey=[];}
  else if(g.steps.length){
   const t=g.steps[0],dx=t.x-state.player.x,dy=t.y-state.player.y;
   const tolerance=g.steps.length===1&&g.pending?.to&&(g.pending.edgeDirection==='front'||state.room==='nativity'&&g.pending.wardrobe)? .05 : .35;
   if(Math.hypot(dx,dy)<tolerance)g.steps.shift();else input={x:dx,y:dy};
  }
  const before={...state.player},scale=depthScale(),map=roomMap();
  if(g.slide){}else if(state.riding&&onRoad())moveVehicle(input,dt);
  else if(onIce()&&!g.pending&&!g.steps.length){
   const drag=Math.exp(-dt*1.45);g.velocity.x=g.velocity.x*drag+input.x*dt*33;g.velocity.y=g.velocity.y*drag+input.y*dt*24;
   const speed=Math.min(26,Math.hypot(g.velocity.x,g.velocity.y));state.player=Exploration.move(state.player,g.velocity,dt,map,true,speed*scale);
   if(Math.abs(state.player.x-before.x)<.0001)g.velocity.x*=.6;if(Math.abs(state.player.y-before.y)<.0001)g.velocity.y*=.6;
   if(!onIce())g.velocity={x:0,y:0};
  }else{g.velocity={x:0,y:0};state.player=Exploration.move(state.player,input,dt,map,true,(state.room==='rink'?19:17)*scale);}
  const dx=state.player.x-before.x,dy=state.player.y-before.y;
  Walker.advance(dx,dy,.35/scale);
  if(Math.hypot(dx,dy)>.0001)g.direction=(Math.round((Math.atan2(dy,dx)-Math.PI/2)/(Math.PI/4))+8)%8;
  updateCamera(dt);
  if(g.pending&&g.pending.room===state.room){
   const end=g.pending.destination||g.pending;
   if(g.pending.boarding)updateVehicleBoarding(dt,Math.hypot(dx,dy));
   else if((Math.hypot(end.x-state.player.x,end.y-state.player.y)<.65&&(!(g.pending.edgeDirection==='front'||state.room==='nativity'&&g.pending.wardrobe)||state.player.y>=FRONT_WALK23))||(g.pending.to&&reachedDoor(g.pending,before,dx,dy))){const action=g.pending;g.pending=null;g.steps=[];activate(action);}
  }else if(g.sceneAge>.8&&!state.riding&&!g.slide&&Math.hypot(dx,dy)>.0001){
   const door=targets().find(function reached(t){return reachedDoor(t,before,dx,dy);/* Code by Daniel using ChatGPT November 12, 2026 */});if(door)activate(door);
  }
  if(state.room==='nativity'&&!g.transition&&g.sceneAge>.8&&dy>0&&state.player.y>=FRONT_WALK23&&Math.abs(state.player.x-50)<8)beginWardrobe('closet');
 }
 if(!panel.open&&!document.hidden&&!g.transition){updateWinter(dt);updatePlay10(dt);}refreshPlayHUD10();refreshWayfinding14();
 updateCoop28(dt);updateCoopCamera28(dt);updateWonder20(dt);updatePaintingPlay21(dt);updateVillage31(dt);updateDog27(dt);drawRestitution20(dt);updateImmersiveView(dt);draw(now);AudioScene.update(dt);requestAnimationFrame(tick);
 /* Code by Daniel using ChatGPT November 15, 2026 *//* Code by Daniel using ChatGPT November 19, 2026 */
 /* Code by Daniel using ChatGPT December 5, 2026 */
}

function walkTo(target){
 const map=roomMap(),route=routeTo09(state.player,target,map),limit=target.to?3:target.id?7:2.5;
 if(route.distance>limit){g.steps=[];return false;}
 g.steps=smoothWalk(route.path,map);
 if(g.pending)g.pending.destination=route.end;
 return true;
 /* Code by Daniel using ChatGPT November 12, 2026 */
}

const QUIET_PANEL_MUSIC=.3; // Share of the normal music volume kept under conversations, Scripture and other reading panels.
function softRecording(key){return key!==g.cornerPreviewKey&&key!=='tree'&&key!=='carollers';/* Code by Daniel using Claude November 14, 2026 */}
function panelMusicLevel(){
 // 1 in the open room, a soft level under conversations, Scripture and other reading panels,
 // and 0 (as before) in Settings and wherever the panel makes its own music or sounds.
 if(!panel.open)return 1;
 if(g.musicPanelOpen||g.cornerPreviewKey||g.play10?.activity||g.wonder20?.scene||panel.querySelector('#lantern-hymnal,#winter-songbook16,#volume'))return 0;
 return QUIET_PANEL_MUSIC;
 /* Code by Daniel using Claude November 14, 2026 */
}
const AudioScene={context:null,next:0,note:0,active:[],bus:null,level:1,target:1,
 unlock(){if(!this.context){const C=window.AudioContext||window.webkitAudioContext;if(!C){toast('Audio is not supported in this browser.');return;}this.context=new C();}this.context.resume().catch(function resumeBlocked(){toast('Tap Sound again to enable audio.');/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */},
 tone(freq,duration,volume=.1,type='sine',allowPanel=false,background=false){if(!state.sound||!this.context||document.hidden||(panel.open&&!allowPanel))return;const c=this.context,o=c.createOscillator(),gain=c.createGain();o.type=type;o.frequency.value=freq;gain.gain.setValueAtTime(0,c.currentTime);gain.gain.linearRampToValueAtTime(volume*state.volume,c.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(gain);gain.connect(background?this.musicBus():c.destination);o.background=background;o.start();o.stop(c.currentTime+duration+.05);this.active.push(o);o.onended=()=>{this.active=this.active.filter(function stillActive(v){return v!==o;/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */};/* Code by Daniel using ChatGPT November 11, 2026 */},
 chime(){if(!state.sound)return;this.unlock();[659.25,830.61,987.77,1318.51].forEach((f,i)=>{setTimeout(()=>{this.tone(f,.9,.22,'sine',true);/* Code by Daniel using ChatGPT November 11, 2026 */},i*95);/* Code by Daniel using ChatGPT November 11, 2026 */});/* Code by Daniel using ChatGPT November 11, 2026 */},
 musicBus(){if(!this.bus){this.bus=this.context.createGain();this.bus.gain.value=this.target?this.level:0;this.bus.connect(this.context.destination);}return this.bus;/* Code by Daniel using Claude November 14, 2026 */},
 hush(){g.previewToken++;const ringing=[];for(const o of this.active){if(o.background)ringing.push(o);else try{o.stop();}catch{}}this.active=ringing;synchronizeRecordings();/* Code by Daniel using Claude November 14, 2026 */},
 change(){this.next=0;this.note=0;g.previewToken++;for(const o of this.active)try{o.stop();}catch{}this.active=[];synchronizeRecordings();/* Code by Daniel using ChatGPT November 11, 2026 */},
 update(dt){
  const target=panelMusicLevel();if(target!==this.target){this.target=target;synchronizeRecordings();}
  if(target>0){const step=Math.max(0,dt)*(target<this.level?1.6:1.1);this.level=target<this.level?Math.max(target,this.level-step):Math.min(target,this.level+step);}
  if(this.bus)this.bus.gain.setTargetAtTime(target?this.level:0,this.context.currentTime,.04);
  if(g.activeTrack)g.activeTrack.volume=state.volume*(target>0&&softRecording(g.activeKey)?this.level:1);
  if(!state.sound||!this.context||document.hidden||!target||g.paused||g.activeTrack)return;this.next-=dt;if(this.next>0)return;const sleigh=state.room==='sleigh',melody=sleigh?[72,76,79,76,74,77,81,77,76,79,84,81,79,76,74,72]:[60,67,72,76,74,67,64,67,62,69,74,77,76,69,67,64],note=melody[this.note++%melody.length];this.tone(440*2**((note-69)/12),sleigh?.65:1.9,sleigh?.13:.09,'sine',true,true);if(this.note%4===1)this.tone(440*2**((note-81)/12),2.5,.07,'triangle',true,true);this.next=sleigh?.28:.8;/* Code by Daniel using ChatGPT November 11, 2026 *//* Code by Daniel using Claude November 14, 2026 */}
};
$('#skip-transition').onclick=finishTransition;$('#settings').onclick=function openSettings(){if(!g.transition)settings();/* Code by Daniel using ChatGPT November 11, 2026 */};$('#journal').onclick=collection;$('#close').onclick=closePanel;$('#interact').onclick=interact;$('#home').onclick=function goHome(){planRoom('hall');/* Code by Daniel using ChatGPT November 11, 2026 */};$('#sound').onclick=function toggleSound(){state.sound=!state.sound;if(state.sound)AudioScene.unlock();AudioScene.change();holidayGesture20();$('#sound').setAttribute('aria-pressed',state.sound);$('#sound span').textContent=state.sound?'Sound on':'Sound off';/* Code by Daniel using ChatGPT November 11, 2026 */};$('#fullscreen').onclick=toggleFullScreen;
for(const b of document.querySelectorAll('[data-room]'))b.onclick=function visitRoom(){planRoom(b.dataset.room);/* Code by Daniel using ChatGPT November 11, 2026 */};
window.addEventListener('keydown',function keyDown(e){
 if(['Enter','Space'].includes(e.code)&&e.target.closest('button,a[href],summary'))return;
 if(roomKey21(e)||wonderWatching20())return;
 if(g.transition){
  if(['KeyE','Enter','Space','Escape'].includes(e.code)){e.preventDefault();finishTransition();}
  return;
 }
 if(panel.open||e.target.matches('input,textarea,select'))return;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 g.keys.add(e.code);
 if(e.repeat)return;
 if(e.code==='KeyE'||e.code==='Enter'){e.preventDefault();interact();}
 if(e.code==='KeyJ')collection();
 if(e.code==='Escape')settings();
 /* Code by Daniel using ChatGPT November 26, 2026 */
});
window.addEventListener('keyup',function keyUp(e){g.keys.delete(e.code);/* Code by Daniel using ChatGPT November 13, 2026 */});window.addEventListener('blur',function clearInput(){g.keys.clear();TouchStick.reset();g.velocity={x:0,y:0};/* Code by Daniel using ChatGPT November 13, 2026 */});document.addEventListener('visibilitychange',function visibility(){g.keys.clear();TouchStick.reset();g.last=0;AudioScene.change();/* Code by Daniel using ChatGPT November 13, 2026 */});panel.addEventListener('cancel',function cancel(e){e.preventDefault();closePanel();/* Code by Daniel using ChatGPT November 13, 2026 */});window.addEventListener('pagehide',save);
canvas.addEventListener('pointerdown',function clickScene(e){if(panel.open||g.transition||wonderWatching20())return;canvas.focus({preventScroll:true});const point=scenePoint(e),all=targets().map(function hitDistance(t){return {...t,d:targetHitDistance(t,point)};/* Code by Daniel using ChatGPT November 11, 2026 */}).sort(function nearestHit(a,b){return a.d-b.d;/* Code by Daniel using ChatGPT November 11, 2026 */}),t=all[0];g.journey=[];if(t&&t.d<5){requestAction(t);return;}g.pending=null;walkTo(point);/* Code by Daniel using ChatGPT November 12, 2026 */});

async function boot(){installWinterWorld();installPlay10();installWonder20();installPaintingPlay21();installRailway22();installDog27();installEdgeWalk30();installConfiguredRecordings();const names=['hall','tree','nativity','winter','characters','furniture','sleigh','gifts','bedroom','ornaments','wonder-props','stable-frame',...WINTER_ART];const results=await Promise.allSettled(names.map(function loadImage(name){return new Promise(function imagePromise(resolve,reject){const im=new Image();im.onload=function imageLoaded(){im.dataset.artName32=name;g.images[name]=im;resolve();/* Code by Daniel using ChatGPT December 8, 2026 */};im.onerror=function imageError(){reject(Error('Could not load '+name));/* Code by Daniel using ChatGPT November 13, 2026 */};im.src='assets/'+name+'.webp';/* Code by Daniel using ChatGPT November 13, 2026 */});/* Code by Daniel using ChatGPT November 13, 2026 */}));if(results.some(function failed(r){return r.status==='rejected';/* Code by Daniel using ChatGPT November 13, 2026 */})){$('#loading').textContent='An illustration could not load. Refresh to try again.';return;}for(let row=0;row<2;row++)for(let col=0;col<8;col++)g.frames.push(frameAsset(g.images.characters,col,row,8,2));g.furniture=[];for(let row=0;row<2;row++)for(let col=0;col<2;col++)g.furniture.push(frameAsset(g.images.furniture,col,row,2,2));g.sleigh=frameAsset(g.images.sleigh,0,0,1,1);g.gifts=[];for(let row=0;row<2;row++)for(let col=0;col<2;col++)g.gifts.push(frameAsset(g.images.gifts,col,row,2,2));g.wonders=[];for(let row=0;row<2;row++)for(let col=0;col<2;col++)g.wonders.push(frameAsset(g.images['wonder-props'],col,row,2,2));initializeWinterArt();initializeJourneyArt();await loadPaintedArt21();await loadDetailedArt22();await loadWayfindingArt23();await Promise.all([loadDogArt27(),loadCoopArt32()]);TouchStick.init();setupDiscoveryHover();setupWinterControls();refreshHymnalShortcut();setupPlay10();setupWonder20();setupPaintingControls21();setupWayfinding14();setupCoop28();refreshCount();enterRoom('hall');$('#loading').remove();updateFullScreenLabel();requestAnimationFrame(tick);openLinkedHymnal();/* Code by Daniel using ChatGPT November 18, 2026 */
/* Code by Daniel using ChatGPT November 19, 2026 */
/* Code by Daniel using ChatGPT December 8, 2026 */
}
boot();
