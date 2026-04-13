// --- EXAMPLES ---

function addExampleRow(spanish, english) {
  const container = $('examples-container');
  const row = document.createElement('div');
  row.className = 'example-row';

  const inputEs = document.createElement('input');
  inputEs.className = 'example-es';
  inputEs.placeholder = 'Spanish';
  inputEs.value = spanish || '';

  const inputEn = document.createElement('input');
  inputEn.className = 'example-en';
  inputEn.placeholder = 'English';
  inputEn.value = english || '';

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.textContent = '✕';
  removeBtn.addEventListener('click', () => row.remove());

  row.appendChild(inputEs);
  row.appendChild(inputEn);
  row.appendChild(removeBtn);
  container.appendChild(row);
}

function getExamples() {
  return [...document.querySelectorAll('.example-row')].map(row => ({
    spanish: row.querySelector('.example-es').value,
    english: row.querySelector('.example-en').value
  })).filter(e => e.spanish || e.english);
}

$('btn-add-example').addEventListener('click', () => addExampleRow());

// --- FORM DATA ---

function getFormData() {
  return {
    correctInfo: {
      type: $('card-type').value,
      term: $('card-term').value,
      definitionEnglish: { pas: $('card-pas-en').value, details: getDetails('en'), def: $('card-def-en').value },
      definitionSpanish: { pas: $('card-pas-es').value, details: getDetails('es'), def: $('card-def-es').value },
      translationOne: $('card-trans1').value,
      translationTwo: $('card-trans2').value,
      translationThree: $('card-trans3').value
    },
    falseInfo: {
      falseDefinitionOne: $('card-falseDef1').value,
      falseDefinitionTwo: $('card-falseDef2').value,
      falseDefinitionThree: $('card-falseDef3').value,
      falseDefinitionFour: $('card-falseDef4').value,
      falseTranslationOne: $('card-falseTrans1').value,
      falseTranslationTwo: $('card-falseTrans2').value,
      falseTranslationThree: $('card-falseTrans3').value,
      falseTranslationFour: $('card-falseTrans4').value
    },
    examples: getExamples(),
    tags: $('card-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    notes: $('card-notes').value
  };
}

function clearForm() {
  ['card-type', 'card-term', 'card-pas-en', 'card-def-en', 'card-pas-es', 'card-def-es',
   'card-trans1', 'card-trans2', 'card-trans3',
   'card-falseDef1', 'card-falseDef2', 'card-falseDef3', 'card-falseDef4',
   'card-falseTrans1', 'card-falseTrans2', 'card-falseTrans3', 'card-falseTrans4',
   'card-notes', 'card-tags'
  ].forEach(id => $(id).value = '');
  $('details-en').innerHTML = '';
  $('details-es').innerHTML = '';
  $('examples-container').innerHTML = '';
  state.editingId = null;
  $('btn-add-card').style.display = '';
  $('btn-update-card').style.display = 'none';
  $('btn-cancel-edit').style.display = 'none';
}

function populateForm(card) {
  $('card-type').value = card.correctInfo.type;
  $('card-term').value = card.correctInfo.term;
  $('card-pas-en').value = card.correctInfo.definitionEnglish?.pas || '';
  $('card-def-en').value = card.correctInfo.definitionEnglish?.def || '';
  $('card-pas-es').value = card.correctInfo.definitionSpanish?.pas || '';
  $('card-def-es').value = card.correctInfo.definitionSpanish?.def || '';
  $('card-trans1').value = card.correctInfo.translationOne || '';
  $('card-trans2').value = card.correctInfo.translationTwo || '';
  $('card-trans3').value = card.correctInfo.translationThree || '';

  const fi = card.falseInfo || {};
  $('card-falseDef1').value = fi.falseDefinitionOne || '';
  $('card-falseDef2').value = fi.falseDefinitionTwo || '';
  $('card-falseDef3').value = fi.falseDefinitionThree || '';
  $('card-falseDef4').value = fi.falseDefinitionFour || '';
  $('card-falseTrans1').value = fi.falseTranslationOne || '';
  $('card-falseTrans2').value = fi.falseTranslationTwo || '';
  $('card-falseTrans3').value = fi.falseTranslationThree || '';
  $('card-falseTrans4').value = fi.falseTranslationFour || '';

  $('card-notes').value = card.notes || '';
  $('card-tags').value = (card.tags || []).join(', ');

  $('examples-container').innerHTML = '';
  (card.examples || []).forEach(ex => addExampleRow(ex.spanish, ex.english));

  buildDetailsFields('details-en', 'en');
  buildDetailsFields('details-es', 'es');
  setTimeout(() => {
    setDetails('en', card.correctInfo.definitionEnglish?.details);
    setDetails('es', card.correctInfo.definitionSpanish?.details);
  }, 0);
}

// --- CRUD LISTENERS ---

$('btn-add-card').addEventListener('click', async () => {
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(getFormData()) });
  if (res.ok) { closeModal(); alert('Card added'); }
  else alert('Error: ' + (await res.json()).error);
});

$('btn-update-card').addEventListener('click', async () => {
  const res = await fetch(`${API}/${state.editingId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(getFormData()) });
  if (res.ok) { closeModal(); alert('Card updated'); }
  else alert('Error: ' + (await res.json()).error);
});

$('btn-cancel-edit').addEventListener('click', closeModal);
