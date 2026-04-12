const mongoose = require('mongoose');
const cardType = require('../enums/cardType');
const definitionSchema = require('./Definition');

const correctInfoSchema = new mongoose.Schema({
  type: { type: String, enum: cardType, required: true },
  term: { type: String, required: true },
  definitionEnglish: { type: definitionSchema },
  definitionSpanish: { type: definitionSchema },
  translationOne: String,
  translationTwo: String,
  translationThree: String
}, { _id: false });

module.exports = correctInfoSchema;
