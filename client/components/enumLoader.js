function buildSelect(el, values, placeholder) {
  el.innerHTML = `<option value="">${placeholder}</option>`;
  values.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    el.appendChild(opt);
  });
}

function buildDetailsFields(containerId, lang) {
  const container = $(containerId);
  container.innerHTML = '';
  const pas = $(`card-pas-${lang}`).value;

  if (pas === 'letter') {
    container.innerHTML = `<select id="detail-letterType-${lang}"></select>`;
    buildSelect($(`detail-letterType-${lang}`), state.enums.letter.type, '-- Letter Type --');
  } else if (pas === 'numeral') {
    container.innerHTML = `<select id="detail-numeralType-${lang}"></select>`;
    buildSelect($(`detail-numeralType-${lang}`), state.enums.numeral.type, '-- Numeral Type --');
  } else if (pas === 'noun') {
    container.innerHTML = `
      <select id="detail-nounKind-${lang}"></select>
      <select id="detail-gender-${lang}"></select>
      <select id="detail-nounNumber-${lang}"></select>`;
    buildSelect($(`detail-nounKind-${lang}`), state.enums.noun.kind, '-- Kind --');
    buildSelect($(`detail-gender-${lang}`), state.enums.noun.gender, '-- Gender --');
    buildSelect($(`detail-nounNumber-${lang}`), state.enums.noun.number, '-- Number --');
  } else if (pas === 'adjective') {
    container.innerHTML = `<select id="detail-adjectiveKind-${lang}"></select>`;
    buildSelect($(`detail-adjectiveKind-${lang}`), state.enums.adjective.kind, '-- Kind --');
  } else if (pas === 'pronoun') {
    container.innerHTML = `
      <select id="detail-pronounType-${lang}"></select>
      <select id="detail-person-${lang}"></select>
      <select id="detail-pronounNumber-${lang}"></select>`;
    buildSelect($(`detail-pronounType-${lang}`), state.enums.pronoun.type, '-- Pronoun Type --');
    buildSelect($(`detail-person-${lang}`), state.enums.pronoun.person, '-- Person --');
    buildSelect($(`detail-pronounNumber-${lang}`), state.enums.pronoun.number, '-- Number --');
  } else if (pas === 'verb') {
    container.innerHTML = `
      <select id="detail-ending-${lang}"></select>
      <select id="detail-regularity-${lang}"></select>
      <select id="detail-auxiliary-${lang}"></select>
      <select id="detail-voice-${lang}"></select>
      <select id="detail-reflexive-${lang}">
        <option value="">-- Reflexive --</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
      <select id="detail-mood-${lang}"></select>
      <select id="detail-tense-${lang}"></select>`;
    buildSelect($(`detail-ending-${lang}`), state.enums.verb.ending, '-- Ending --');
    buildSelect($(`detail-regularity-${lang}`), state.enums.verb.regularity, '-- Regularity --');
    buildSelect($(`detail-auxiliary-${lang}`), state.enums.verb.auxiliary, '-- Auxiliary --');
    buildSelect($(`detail-voice-${lang}`), state.enums.verb.voice, '-- Voice --');
    buildSelect($(`detail-mood-${lang}`), state.enums.verb.mood, '-- Mood --');
    buildSelect($(`detail-tense-${lang}`), state.enums.verb.tense, '-- Tense --');
  }
}

function getDetails(lang) {
  const pas = $(`card-pas-${lang}`).value;
  if (pas === 'letter') {
    return { letterType: $(`detail-letterType-${lang}`)?.value || undefined };
  } else if (pas === 'numeral') {
    return { numeralType: $(`detail-numeralType-${lang}`)?.value || undefined };
  } else if (pas === 'noun') {
    return {
      nounKind: $(`detail-nounKind-${lang}`)?.value || undefined,
      gender: $(`detail-gender-${lang}`)?.value || undefined,
      nounNumber: $(`detail-nounNumber-${lang}`)?.value || undefined
    };
  } else if (pas === 'adjective') {
    return { adjectiveKind: $(`detail-adjectiveKind-${lang}`)?.value || undefined };
  } else if (pas === 'pronoun') {
    return {
      pronounType: $(`detail-pronounType-${lang}`)?.value || undefined,
      person: $(`detail-person-${lang}`)?.value || undefined,
      pronounNumber: $(`detail-pronounNumber-${lang}`)?.value || undefined
    };
  } else if (pas === 'verb') {
    const reflexive = $(`detail-reflexive-${lang}`)?.value;
    return {
      ending: $(`detail-ending-${lang}`)?.value || undefined,
      regularity: $(`detail-regularity-${lang}`)?.value || undefined,
      auxiliary: $(`detail-auxiliary-${lang}`)?.value || undefined,
      voice: $(`detail-voice-${lang}`)?.value || undefined,
      reflexive: reflexive === '' ? undefined : reflexive === 'true',
      mood: $(`detail-mood-${lang}`)?.value || undefined,
      tense: $(`detail-tense-${lang}`)?.value || undefined
    };
  }
  return undefined;
}

function setDetails(lang, details) {
  if (!details) return;
  const fields = ['letterType', 'numeralType', 'nounKind', 'gender', 'nounNumber', 'adjectiveKind', 'pronounType', 'person', 'pronounNumber', 'ending', 'regularity', 'auxiliary', 'voice', 'mood', 'tense'];
  fields.forEach(f => {
    const el = $(`detail-${f}-${lang}`);
    if (el && details[f]) el.value = details[f];
  });
  const reflexEl = $(`detail-reflexive-${lang}`);
  if (reflexEl && details.reflexive !== undefined) reflexEl.value = String(details.reflexive);
}

async function loadEnums() {
  const res = await fetch(ENUM_API);
  state.enums = await res.json();

  buildSelect($('card-type'), state.enums.cardType, '-- Type --');
  buildSelect($('card-pas-en'), state.enums.pas, '-- Part of Speech --');
  buildSelect($('card-pas-es'), state.enums.pas, '-- Part of Speech --');

  $('card-pas-en').addEventListener('change', () => buildDetailsFields('details-en', 'en'));
  $('card-pas-es').addEventListener('change', () => buildDetailsFields('details-es', 'es'));

  const catDiv = $('category-checkboxes');
  catDiv.innerHTML = '<label><input type="checkbox" class="cat-check" value="all" checked> All</label>';
  state.enums.cardType.forEach(t => {
    catDiv.innerHTML += `<label><input type="checkbox" class="cat-check" value="${t}" checked> ${t}</label>`;
  });
  initCategoryButtons();
  initModeCheckboxes();
}
