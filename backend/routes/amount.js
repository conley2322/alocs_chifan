const express = require('express');
const router = express.Router();
const calculate_amount = require('../controllers/amount/calculate_amount');

router.get('/calculate', calculate_amount);

module.exports = router;
