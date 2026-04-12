$('btn-dict-search').addEventListener('click', async () => {
  const term = $('dict-term').value.trim();
  const container = $('dict-results');
  container.innerHTML = '';
  if (!term) return;

  const res = await fetch(API);
  const cards = await res.json();
  const matches = cards.filter(c => c.correctInfo.term.toLowerCase().includes(term.toLowerCase()));

  if (!matches.length) { container.textContent = 'No entries found'; return; }

  matches.forEach(card => {
    const entry = document.createElement('div');
    entry.className = 'dict-entry';

    const ci = card.correctInfo;
    const defEn = ci.definitionEnglish || {};
    const defEs = ci.definitionSpanish || {};

    let html = `<div class="dict-term">${escapeHtml(ci.term)}</div>`;
    html += `<div class="dict-type">${escapeHtml(ci.type)}</div>`;

    if (defEn.pas) {
      html += `<div class="dict-pas">${escapeHtml(defEn.pas)}`;
      if (defEn.details) {
        const detailParts = Object.entries(defEn.details)
          .filter(([k, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => `${k}: ${v}`);
        if (detailParts.length) html += ` (${escapeHtml(detailParts.join(', '))})`;
      }
      html += `</div>`;
    }

    if (defEn.def) html += `<div class="dict-def"><span class="dict-label">EN:</span> ${escapeHtml(defEn.def)}</div>`;
    if (defEs.def) html += `<div class="dict-def"><span class="dict-label">ES:</span> ${escapeHtml(defEs.def)}</div>`;

    const translations = [ci.translationOne, ci.translationTwo, ci.translationThree].filter(Boolean);
    if (translations.length) {
      html += `<div class="dict-translations"><span class="dict-label">Translations:</span> ${translations.map(t => escapeHtml(t)).join(', ')}</div>`;
    }

    if (card.examples && card.examples.length) {
      html += `<div class="dict-examples"><span class="dict-label">Examples:</span>`;
      card.examples.forEach(ex => {
        const sp = (ex.spanish || '').replace(/\[(.+?)\]/g, '<u>$1</u>');
        html += `<div class="dict-example">${sp}`;
        if (ex.english) html += ` — <em>${escapeHtml(ex.english)}</em>`;
        html += `</div>`;
      });
      html += `</div>`;
    }

    if (card.tags && card.tags.length) {
      html += `<div class="dict-tags"><span class="dict-label">Tags:</span> ${card.tags.map(t => escapeHtml(t)).join(', ')}</div>`;
    }

    if (card.notes) {
      html += `<div class="dict-notes"><span class="dict-label">Notes:</span> ${escapeHtml(card.notes)}</div>`;
    }

    entry.innerHTML = html;
    container.appendChild(entry);
  });
});

$('dict-term').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('btn-dict-search').click();
});
