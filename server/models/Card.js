const mongoose = require('mongoose');
const correctInfoSchema = require('./CorrectInfo');
const falseInfoSchema = require('./FalseInfo');

const cardSchema = new mongoose.Schema({
  correctInfo: { type: correctInfoSchema, required: true },
  falseInfo: { type: falseInfoSchema },
  examples: [mongoose.Schema.Types.Mixed],
  tags: [String],
  notes: String
});

module.exports = mongoose.model('Card', cardSchema);
