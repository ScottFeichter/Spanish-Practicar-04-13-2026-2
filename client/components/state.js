const API = '/api/cards';
const ENUM_API = '/api/enums';

const QUIZ_MODES = ['multipleChoice', 'trueFalse', 'writeIn', 'sentenceBuilder'];

const state = {
  enums: {},
  quizCards: [],
  quizIndex: -1,
  score: { correct: 0, attempted: 0 },
  history: [],
  activeCategories: ['all'],
  activeModes: ['multipleChoice', 'trueFalse', 'writeIn', 'sentenceBuilder'],
  editingId: null
};

const $ = id => document.getElementById(id);
