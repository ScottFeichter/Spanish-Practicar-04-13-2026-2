// --- MODE CHECKBOXES ---

function initModeCheckboxes() {
  document.querySelectorAll('.mode-check').forEach(cb => {
    cb.addEventListener('change', () => {
      state.activeModes = [...document.querySelectorAll('.mode-check:checked')].map(c => c.value);
      if (!state.activeModes.length) {
        cb.checked = true;
        state.activeModes = [cb.value];
      }
    });
  });
}

// --- CATEGORY CHECKBOXES ---

function initCategoryButtons() {
  document.querySelectorAll('.cat-check').forEach(cb => {
    cb.addEventListener('change', () => {
      const allCb = document.querySelector('.cat-check[value="all"]');
      if (cb.value === 'all') {
        document.querySelectorAll('.cat-check').forEach(c => c.checked = cb.checked);
        state.activeCategories = cb.checked ? ['all'] : [];
      } else {
        allCb.checked = false;
        state.activeCategories = [...document.querySelectorAll('.cat-check:checked')].map(c => c.value);
      }
      if (!state.activeCategories.length) {
        allCb.checked = true;
        state.activeCategories = ['all'];
      }
    });
  });
}

// --- QUIZ CONTROLS ---

$('btn-new-quiz').addEventListener('click', async () => {
  state.score = { correct: 0, attempted: 0 };
  state.history = [];
  renderScore();
  $('history').style.display = 'none';

  const res = await fetch(API);
  let cards = await res.json();
  if (!state.activeCategories.includes('all')) {
    cards = cards.filter(c => state.activeCategories.includes(c.correctInfo.type));
  }
  state.quizCards = shuffleArray(cards);
  state.quizIndex = state.quizCards.length ? 0 : -1;

  if (!state.quizCards.length) {
    $('question-text').textContent = 'No cards found for selected categories';
    $('choices').innerHTML = '';
    return;
  }
  renderQuestion();
});

$('btn-prev').addEventListener('click', async () => {
  if (state.quizIndex > 0) { state.quizIndex--; await renderQuestion(); }
});

$('btn-next').addEventListener('click', async () => {
  if (state.quizIndex < state.quizCards.length - 1) { state.quizIndex++; await renderQuestion(); }
});

// --- HISTORY ---

$('btn-history').addEventListener('click', () => {
  const div = $('history');
  div.style.display = div.style.display === 'none' ? '' : 'none';
  div.innerHTML = '';
  if (!state.history.length) { div.textContent = 'No questions answered yet'; return; }
  state.history.forEach(h => {
    const row = document.createElement('div');
    row.className = 'history-row ' + (h.isCorrect ? 'correct' : 'wrong');
    const modeLabel = `[${h.mode}]`;
    if (h.tfData) {
      row.innerHTML = `${modeLabel} <strong>${h.term}</strong> = ${h.tfData.displayedAnswer} — You picked: ${h.picked} | Answer: ${h.tfData.booleanAnswer}`;
    } else {
      row.innerHTML = `${modeLabel} <strong>${h.term}</strong> — You picked: ${h.picked} | Correct: ${h.correct}`;
    }
    div.appendChild(row);
  });
});
