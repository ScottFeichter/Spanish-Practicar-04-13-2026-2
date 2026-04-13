// --- PAGE ROUTER ---
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $('page-' + btn.dataset.page).classList.add('active');
  });
});

// --- MODAL CONTROLS ---
function openModal(editMode) {
  $('card-modal').style.display = 'flex';
  if (editMode) {
    $('modal-title').textContent = 'Edit Card';
    $('btn-add-card').style.display = 'none';
    $('btn-update-card').style.display = '';
    $('btn-cancel-edit').style.display = '';
  } else {
    $('modal-title').textContent = 'Create Card';
    clearForm();
    $('btn-add-card').style.display = '';
    $('btn-update-card').style.display = 'none';
    $('btn-cancel-edit').style.display = 'none';
  }
}

function closeModal() {
  $('card-modal').style.display = 'none';
  clearForm();
}

$('btn-open-create').addEventListener('click', () => openModal(false));
$('btn-close-modal').addEventListener('click', closeModal);
$('card-modal').addEventListener('click', (e) => {
  if (e.target === $('card-modal')) closeModal();
});

// --- CARD DISPLAY ---
function renderCardDisplay(card) {
  state.displayedCardId = card._id;
  const ci = card.correctInfo;
  const fi = card.falseInfo || {};
  const h = escapeHtml;

  let html = `<div class="field"><span class="field-label">ID:</span> ${h(card._id.slice(-6))}</div>`;
  html += `<h3>${h(ci.term)}</h3>`;
  if (ci.type) html += `<div class="field"><span class="field-label">Type:</span> ${h(ci.type)}</div>`;

  if (ci.definitionEnglish?.def) html += `<div class="field"><span class="field-label">English:</span> ${h(ci.definitionEnglish.def)}</div>`;
  if (ci.definitionEnglish?.pas) html += `<div class="field"><span class="field-label">Part of Speech (EN):</span> ${h(ci.definitionEnglish.pas)}</div>`;

  if (ci.definitionSpanish?.def) html += `<div class="field"><span class="field-label">Spanish:</span> ${h(ci.definitionSpanish.def)}</div>`;
  if (ci.definitionSpanish?.pas) html += `<div class="field"><span class="field-label">Part of Speech (ES):</span> ${h(ci.definitionSpanish.pas)}</div>`;

  const translations = [ci.translationOne, ci.translationTwo, ci.translationThree].filter(Boolean);
  if (translations.length) html += `<div class="field"><span class="field-label">Translations:</span> ${translations.map(h).join(', ')}</div>`;

  if (card.examples?.length) {
    html += `<div class="field"><span class="field-label">Examples:</span></div>`;
    card.examples.forEach(ex => {
      html += `<div class="field" style="padding-left:1rem;">🇪🇸 ${h(ex.spanish || '')} &mdash; 🇬🇧 ${h(ex.english || '')}</div>`;
    });
  }

  if (card.tags?.length) html += `<div class="field"><span class="field-label">Tags:</span> ${card.tags.map(h).join(', ')}</div>`;
  if (card.notes) html += `<div class="field"><span class="field-label">Notes:</span> ${h(card.notes)}</div>`;

  $('card-display-content').innerHTML = html;
  $('card-display').style.display = 'block';
}

$('btn-close-display').addEventListener('click', () => {
  $('card-display').style.display = 'none';
  state.displayedCardId = null;
});

$('btn-edit-displayed').addEventListener('click', async () => {
  if (!state.displayedCardId) return;
  const res = await fetch(`${API}/${state.displayedCardId}`);
  const card = await res.json();
  populateForm(card);
  state.editingId = card._id;
  $('card-display').style.display = 'none';
  openModal(true);
});

$('btn-delete-displayed').addEventListener('click', async () => {
  if (!state.displayedCardId) return;
  if (!confirm('Delete this card?')) return;
  await fetch(`${API}/${state.displayedCardId}`, { method: 'DELETE' });
  $('card-display').style.display = 'none';
  state.displayedCardId = null;
  $('lookup-results').innerHTML = '';
});

// --- RANDOM CARD ---
$('btn-random-card').addEventListener('click', async () => {
  const res = await fetch(API);
  const cards = await res.json();
  if (!cards.length) { alert('No cards found'); return; }
  renderCardDisplay(cards[Math.floor(Math.random() * cards.length)]);
});

// --- INIT ---
loadEnums();
