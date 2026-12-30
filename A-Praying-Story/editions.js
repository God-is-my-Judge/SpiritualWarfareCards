'use strict';

// Some verse divisions fall mid-sentence. Keep all source words in the excerpt.
function prayerQuotation(verse, lang) {
  let text = verse.quote.replace(/[,;:،؛，；：]([”’»」』)]*)$/u, '…$1');
  // John 15:5 and Luke 12:27 start a longer speech. Close the excerpt
  // on the desk, leaving the source text intact. Urdu opens on the right.
  if (lang==='ur-Arab' && text.startsWith('”') && !text.includes('“')) text+='“';
  if (lang==='yo' && text.startsWith('“') && !text.includes('”')) text+='”';
  return text;
}

function prayerStarter(id) {
  const deck = PrayerCore.parse(STARTER);
  const bible = PRAYER_BIBLES[id];
  if (!bible) return deck;
  const copy = PRAYER_LANGUAGES[bible.lang];
  deck.settings.edition = id;
  const credits = [bible.credit, bible.notice, bible.license, bible.url];
  const sources = [];
  for (const card of deck.cards) {
    const kind = card.meta.type;
    if (copy.cards) {
      const content = copy.cards[kind];
      card.title = content.title;
      card.body = content.body.map(line => '- ' + line).join('\n');
      card.story = '[' + copy.ui.date + '] — ' + content.story;
    }
    const [verse] = bible.verses[kind];
    card.scripture = prayerQuotation(verse, bible.lang) + ' — ' + verse.passage + ' (' + bible.short + ')';
    sources.push(verse.source);
  }
  deck.preamble = '# ' + copy.ui.title + '\n\n' +
    [...new Set(credits.filter(Boolean))].join('\n\n') + '\n\n' +
    [...new Set(sources.filter(link => !credits.includes(link)))].join('\n');
  return deck;
}

function prayerEditionForVisit() {
  let id = (SiteLanguage.linked() || SiteLanguage.saved())?.key;
  if (!id) {
    try { id = localStorage.getItem('praying-story.edition'); } catch {}
  }
  id ||= SiteLanguage.choose().key;
  return id === 'modern' || id === 'easy' || Object.hasOwn(PRAYER_BIBLES,id) ? id : 'easy';
}
