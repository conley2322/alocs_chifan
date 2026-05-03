const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_companies = require('../controllers/company/get_companies');
const add_company = require('../controllers/company/add_company');
const delete_company = require('../controllers/company/delete_company');

router.get('/', verify_token, get_companies);
router.post('/', verify_token, add_company);
router.post('/delete', verify_token, delete_company);

module.exports = router;
