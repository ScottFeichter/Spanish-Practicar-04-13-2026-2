const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    cardType: require('../enums/cardType'),
    pas: require('../enums/pas'),
    letter: require('../enums/letter'),
    numeral: require('../enums/numeral'),
    noun: require('../enums/noun'),
    adjective: require('../enums/adjective'),
    pronoun: require('../enums/pronoun'),
    verb: require('../enums/verb')
  });
});

module.exports = router;
