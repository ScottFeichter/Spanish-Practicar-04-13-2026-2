function renderScore() {
  const pct = state.score.attempted ? Math.round((state.score.correct / state.score.attempted) * 100) : 0;
  $('score-display').textContent = `Score: ${state.score.correct} / ${state.score.attempted} (${pct}%)`;
}

function getFalseTranslations(card) {
  const fi = card.falseInfo || {};
  return [fi.falseTranslationOne, fi.falseTranslationTwo, fi.falseTranslationThree, fi.falseTranslationFour].filter(Boolean);
}

function getFalseDefinitions(card) {
  const fi = card.falseInfo || {};
  return [fi.falseDefinitionOne, fi.falseDefinitionTwo, fi.falseDefinitionThree, fi.falseDefinitionFour].filter(Boolean);
}

function renderMultipleChoice(card, existing) {
  const falseAnswers = getFalseTranslations(card);

  if (!card._mcData) {
    card._mcData = randomizeMultipleChoice(card.correctInfo.translationOne, falseAnswers);
  }
  const { choices, correctIndex } = card._mcData;

  const choicesDiv = $('choices');
  choicesDiv.innerHTML = '';
  $('question-text').textContent = card.correctInfo.term;

  choices.forEach((ans, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = ans;
    if (existing) {
      btn.disabled = true;
      if (i === correctIndex) btn.classList.add('correct');
      if (ans === existing.picked && !existing.isCorrect) btn.classList.add('wrong');
    } else {
      btn.addEventListener('click', () => pickAnswer(ans, ans === choices[correctIndex]));
    }
    choicesDiv.appendChild(btn);
  });
}

function renderTrueFalse(card, existing) {
  const falseAnswers = getFalseTranslations(card);
  const choicesDiv = $('choices');
  choicesDiv.innerHTML = '';

  if (!card._tfData) {
    card._tfData = randomizeBoolean(card.correctInfo.translationOne, falseAnswers);
  }
  const tf = card._tfData;

  $('question-text').innerHTML = `<strong>${escapeHtml(card.correctInfo.term)}</strong> = ${escapeHtml(tf.displayedAnswer)}`;

  [true, false].forEach(val => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = val ? 'True' : 'False';
    if (existing) {
      btn.disabled = true;
      if (val === tf.booleanAnswer) btn.classList.add('correct');
      if (val === existing.picked && !existing.isCorrect) btn.classList.add('wrong');
    } else {
      btn.addEventListener('click', () => pickAnswer(val, val === tf.booleanAnswer, tf));
    }
    choicesDiv.appendChild(btn);
  });
}

function renderWriteIn(card, existing) {
  const choicesDiv = $('choices');
  choicesDiv.innerHTML = '';
  $('question-text').textContent = card.correctInfo.term;

  if (existing) {
    const result = document.createElement('div');
    result.className = 'write-in-result ' + (existing.isCorrect ? 'correct' : 'wrong');
    result.innerHTML = `You wrote: <strong>${escapeHtml(String(existing.picked))}</strong> | Correct: <strong>${escapeHtml(existing.correct)}</strong>`;
    choicesDiv.appendChild(result);
  } else {
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'write-in-input';
    input.placeholder = 'Type your answer...';
    input.className = 'write-in-field';

    const submitBtn = document.createElement('button');
    submitBtn.textContent = 'Submit';
    submitBtn.className = 'choice-btn';

    const submit = () => {
      const userInput = input.value.trim();
      if (!userInput) return;
      const correctAnswers = [card.correctInfo.translationOne, card.correctInfo.translationTwo, card.correctInfo.translationThree];
      const { isCorrect } = compareWriteIn(userInput, correctAnswers);
      pickAnswer(userInput, isCorrect);
    };

    submitBtn.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

    choicesDiv.appendChild(input);
    choicesDiv.appendChild(submitBtn);
    setTimeout(() => input.focus(), 0);
  }
}

async function renderSentenceBuilder(card, existing) {
  const choicesDiv = $('choices');
  choicesDiv.innerHTML = '';

  if (!card._sbData) {
    const parsed = findBracketedExample(card);
    if (!parsed) {
      card._assignedMode = 'multipleChoice';
      renderMultipleChoice(card, existing);
      return;
    }
    const siblings = await fetchSiblingTerms(card);
    const hasSiblings = siblings.length >= 2;
    let sbChoices = null;
    if (hasSiblings) {
      const wrongChoices = shuffleArray(siblings).slice(0, 3);
      sbChoices = randomizeMultipleChoice(parsed.answer, wrongChoices);
    }
    card._sbData = { ...parsed, siblings, sbChoices };
  }

  const sb = card._sbData;
  const hint = sb.english ? `<span class="sb-hint">(${escapeHtml(sb.english)})</span>` : '';
  $('question-text').innerHTML = `<span class="sb-sentence">${escapeHtml(sb.sentence)}</span> ${hint}`;

  if (sb.sbChoices) {
    const { choices, correctIndex } = sb.sbChoices;
    choices.forEach((ans, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = ans;
      if (existing) {
        btn.disabled = true;
        if (i === correctIndex) btn.classList.add('correct');
        if (ans === existing.picked && !existing.isCorrect) btn.classList.add('wrong');
      } else {
        btn.addEventListener('click', () => pickAnswer(ans, ans === choices[correctIndex]));
      }
      choicesDiv.appendChild(btn);
    });
  } else {
    if (existing) {
      const result = document.createElement('div');
      result.className = 'write-in-result ' + (existing.isCorrect ? 'correct' : 'wrong');
      result.innerHTML = `You wrote: <strong>${escapeHtml(String(existing.picked))}</strong> | Correct: <strong>${escapeHtml(sb.answer)}</strong>`;
      choicesDiv.appendChild(result);
    } else {
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Fill in the blank...';
      input.className = 'write-in-field';

      const submitBtn = document.createElement('button');
      submitBtn.textContent = 'Submit';
      submitBtn.className = 'choice-btn';

      const submit = () => {
        const userInput = input.value.trim();
        if (!userInput) return;
        const { isCorrect } = compareWriteIn(userInput, [sb.answer]);
        pickAnswer(userInput, isCorrect);
      };

      submitBtn.addEventListener('click', submit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

      choicesDiv.appendChild(input);
      choicesDiv.appendChild(submitBtn);
      setTimeout(() => input.focus(), 0);
    }
  }
}

async function renderQuestion() {
  if (state.quizIndex < 0 || !state.quizCards.length) return;
  const card = state.quizCards[state.quizIndex];
  const existing = state.history.find(h => h.index === state.quizIndex);

  if (!card._assignedMode) {
    let modes = [...state.activeModes];
    if (modes.includes('sentenceBuilder') && !findBracketedExample(card)) {
      modes = modes.filter(m => m !== 'sentenceBuilder');
    }
    if (!modes.length) modes = ['multipleChoice'];
    card._assignedMode = pickRandomMode(modes);
  }
  const mode = card._assignedMode;

  if (mode === 'sentenceBuilder') await renderSentenceBuilder(card, existing);
  else if (mode === 'trueFalse') renderTrueFalse(card, existing);
  else if (mode === 'writeIn') renderWriteIn(card, existing);
  else renderMultipleChoice(card, existing);
}

function pickAnswer(picked, isCorrect, tfData) {
  const card = state.quizCards[state.quizIndex];
  if (isCorrect) state.score.correct++;
  state.score.attempted++;
  const correct = card._sbData ? card._sbData.answer : card.correctInfo.translationOne;
  const entry = { index: state.quizIndex, term: card.correctInfo.term, picked, correct, isCorrect, mode: card._assignedMode };
  if (tfData) entry.tfData = tfData;
  state.history.push(entry);
  renderScore();
  renderQuestion();
}
