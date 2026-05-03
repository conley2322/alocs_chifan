const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_login_logs = require('../controllers/login_log/get_login_logs');
const delete_log = require('../controllers/log/delete_log');

router.get('/', verify_token, get_login_logs);
router.post('/delete', verify_token, delete_log);

module.exports = router;
