const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_logs = require('../controllers/log/get_logs');
const delete_log = require('../controllers/log/delete_log');

router.get('/', verify_token, get_logs);
router.post('/delete', verify_token, delete_log);

module.exports = router;
