// --- QUIZ LOGIC ---

function randomizeMultipleChoice(correctAnswer, falseAnswers) {
  const possibleAnswers = [correctAnswer, ...falseAnswers].filter(Boolean);
  const randomized = [];
  const pool = [...possibleAnswers];
  while (pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    randomized.push(pool.splice(i, 1)[0]);
  }
  const correctIndex = randomized.indexOf(correctAnswer);
  return { choices: randomized, correctIndex };
}

function randomizeBoolean(correctAnswer, falseAnswers) {
  const isTrue = Math.random() < 0.5;
  if (isTrue) {
    return { displayedAnswer: correctAnswer, booleanAnswer: true, correctAnswer };
  } else {
    const pool = falseAnswers.filter(Boolean);
    const randomFalse = pool[Math.floor(Math.random() * pool.length)];
    return { displayedAnswer: randomFalse, booleanAnswer: false, correctAnswer };
  }
}

function normalizeString(str) {
  return str.toLowerCase().trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function compareWriteIn(userInput, correctAnswers) {
  const normalized = normalizeString(userInput);
  for (const answer of correctAnswers) {
    if (!answer) continue;
    if (normalizeString(answer) === normalized) return { isCorrect: true };
  }
  return { isCorrect: false };
}

function parseSentence(exampleSpanish) {
  const match = exampleSpanish.match(/\[(.+?)\]/);
  if (!match) return null;
  const answer = match[1];
  const sentence = exampleSpanish.replace(`[${answer}]`, '____');
  return { sentence, answer };
}

function findBracketedExample(card) {
  if (!card.examples || !card.examples.length) return null;
  for (const ex of card.examples) {
    if (ex.spanish && ex.spanish.includes('[')) {
      const parsed = parseSentence(ex.spanish);
      if (parsed) return { ...parsed, english: ex.english || '' };
    }
  }
  return null;
}

async function fetchSiblingTerms(card) {
  if (!card.tags || !card.tags.length) return [];
  const siblings = new Set();
  const cardTerm = card.correctInfo.term;
  for (const tag of card.tags) {
    try {
      const res = await fetch(`${API}?tag=${encodeURIComponent(tag)}`);
      if (!res.ok) continue;
      const cards = await res.json();
      cards.forEach(c => {
        if (c._id !== card._id && c.correctInfo.term !== cardTerm) {
          siblings.add(c.correctInfo.term);
        }
      });
    } catch (e) {
      console.error('Failed to fetch siblings for tag:', tag, e);
    }
  }
  return [...siblings];
}

function pickRandomMode(activeModes) {
  return activeModes[Math.floor(Math.random() * activeModes.length)];
}

function shuffleArray(arr) {
  const copy = [...arr];
  const result = [];
  while (copy.length) {
    const i = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(i, 1)[0]);
  }
  return result;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
