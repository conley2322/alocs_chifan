const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_logs = require('../controllers/log/get_logs');

router.get('/', verify_token, get_logs);

module.exports = router;
