const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_login_logs = require('../controllers/login_log/get_login_logs');

router.get('/', verify_token, get_login_logs);

module.exports = router;
