const mongoose = require('mongoose');

const falseInfoSchema = new mongoose.Schema({
  falseDefinitionOne: String,
  falseDefinitionTwo: String,
  falseDefinitionThree: String,
  falseDefinitionFour: String,
  falseTranslationOne: String,
  falseTranslationTwo: String,
  falseTranslationThree: String,
  falseTranslationFour: String
}, { _id: false });

module.exports = falseInfoSchema;
