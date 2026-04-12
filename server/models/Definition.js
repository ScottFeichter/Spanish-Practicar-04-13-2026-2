const mongoose = require('mongoose');
const pas = require('../enums/pas');
const detailsSchema = require('./Details');

const definitionSchema = new mongoose.Schema({
  pas: { type: String, enum: pas },
  details: { type: detailsSchema },
  def: String
}, { _id: false });

module.exports = definitionSchema;
