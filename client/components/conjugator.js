$('btn-conj-search').addEventListener('click', async () => {
  const term = $('conj-term').value.trim().toLowerCase();
  const container = $('conj-results');
  container.innerHTML = '';
  if (!term) return;

  // find verb cards with infinitive tense matching the search term
  const res = await fetch(API);
  const allCards = await res.json();

  const infinitives = allCards.filter(c => {
    const ci = c.correctInfo;
    const details = ci.definitionEnglish?.details || ci.definitionSpanish?.details || {};
    return ci.term.toLowerCase().includes(term)
      && (ci.definitionEnglish?.pas === 'verb' || ci.definitionSpanish?.pas === 'verb')
      && details.tense === 'infinitive';
  });

  if (!infinitives.length) { container.textContent = 'No infinitive verbs found'; return; }

  for (const inf of infinitives) {
    const verbDiv = document.createElement('div');
    verbDiv.className = 'conj-verb';

    const details = inf.correctInfo.definitionEnglish?.details || inf.correctInfo.definitionSpanish?.details || {};
    let header = `<div class="conj-header">${escapeHtml(inf.correctInfo.term)}</div>`;
    const meta = [];
    if (details.ending) meta.push(`-${details.ending}`);
    if (details.regularity) meta.push(details.regularity);
    if (details.reflexive) meta.push('reflexive');
    if (details.auxiliary) meta.push(details.auxiliary);
    if (meta.length) header += `<div class="conj-meta">${escapeHtml(meta.join(' | '))}</div>`;

    const translations = [inf.correctInfo.translationOne, inf.correctInfo.translationTwo, inf.correctInfo.translationThree].filter(Boolean);
    if (translations.length) header += `<div class="conj-meaning">${translations.map(t => escapeHtml(t)).join(', ')}</div>`;

    verbDiv.innerHTML = header;

    // find all sibling conjugations via shared tags
    const verbTags = (inf.tags || []).filter(t => t.toLowerCase().startsWith('verb:'));
    if (!verbTags.length) {
      verbDiv.innerHTML += '<div class="conj-empty">No verb tags found — add tags like "verb:hablar" to link conjugations</div>';
      container.appendChild(verbDiv);
      continue;
    }

    const siblings = [];
    for (const tag of verbTags) {
      const tagRes = await fetch(`${API}?tag=${encodeURIComponent(tag)}`);
      if (!tagRes.ok) continue;
      const tagCards = await tagRes.json();
      tagCards.forEach(c => {
        if (!siblings.find(s => s._id === c._id)) siblings.push(c);
      });
    }

    // organize by mood → tense → person/number
    const table = {};
    siblings.forEach(c => {
      const d = c.correctInfo.definitionEnglish?.details || c.correctInfo.definitionSpanish?.details || {};
      const mood = d.mood || 'other';
      const tense = d.tense || 'other';
      const person = d.person || '';
      const number = d.pronounNumber || d.number || '';
      const key = [person, number].filter(Boolean).join(' ') || '—';

      if (!table[mood]) table[mood] = {};
      if (!table[mood][tense]) table[mood][tense] = [];
      table[mood][tense].push({
        person: key,
        term: c.correctInfo.term,
        translation: c.correctInfo.translationOne || ''
      });
    });

    // render table
    const moodOrder = ['indicative', 'subjunctive', 'imperative', 'other'];
    const sortedMoods = Object.keys(table).sort((a, b) => {
      const ai = moodOrder.indexOf(a);
      const bi = moodOrder.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

    sortedMoods.forEach(mood => {
      const moodDiv = document.createElement('div');
      moodDiv.className = 'conj-mood';
      moodDiv.innerHTML = `<div class="conj-mood-title">${escapeHtml(mood)}</div>`;

      Object.keys(table[mood]).forEach(tense => {
        const tenseDiv = document.createElement('div');
        tenseDiv.className = 'conj-tense';
        tenseDiv.innerHTML = `<div class="conj-tense-title">${escapeHtml(tense)}</div>`;

        const rows = table[mood][tense];
        const personOrder = ['first singular', 'second singular', 'third singular', 'formal singular', 'first plural', 'second plural', 'third plural', 'formal plural'];
        rows.sort((a, b) => {
          const ai = personOrder.indexOf(a.person);
          const bi = personOrder.indexOf(b.person);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });

        rows.forEach(r => {
          const row = document.createElement('div');
          row.className = 'conj-row';
          row.innerHTML = `<span class="conj-person">${escapeHtml(r.person)}</span> <span class="conj-form">${escapeHtml(r.term)}</span> <span class="conj-translation">${escapeHtml(r.translation)}</span>`;
          tenseDiv.appendChild(row);
        });

        moodDiv.appendChild(tenseDiv);
      });

      verbDiv.appendChild(moodDiv);
    });

    container.appendChild(verbDiv);
  }
});

$('conj-term').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('btn-conj-search').click();
});
