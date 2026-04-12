const mongoose = require('mongoose');

const letter = require('../enums/letter');
const numeral = require('../enums/numeral');
const noun = require('../enums/noun');
const adjective = require('../enums/adjective');
const pronoun = require('../enums/pronoun');
const verb = require('../enums/verb');

const detailsSchema = new mongoose.Schema({
  // letter
  letterType: { type: String, enum: letter.type },
  // numeral
  numeralType: { type: String, enum: numeral.type },
  // noun
  nounKind: { type: String, enum: noun.kind },
  gender: { type: String, enum: noun.gender },
  nounNumber: { type: String, enum: noun.number },
  // adjective
  adjectiveKind: { type: String, enum: adjective.kind },
  // pronoun
  pronounType: { type: String, enum: pronoun.type },
  person: { type: String, enum: pronoun.person },
  pronounNumber: { type: String, enum: pronoun.number },
  // verb
  ending: { type: String, enum: verb.ending },
  regularity: { type: String, enum: verb.regularity },
  auxiliary: { type: String, enum: verb.auxiliary },
  voice: { type: String, enum: verb.voice },
  reflexive: { type: Boolean },
  mood: { type: String, enum: verb.mood },
  tense: { type: String, enum: verb.tense }
}, { _id: false });

module.exports = detailsSchema;
