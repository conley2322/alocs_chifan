const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const company_analysis = require('../controllers/analysis/company_analysis');

router.get('/company_analysis', verify_token, company_analysis);

module.exports = router;
