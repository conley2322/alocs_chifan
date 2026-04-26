const express = require('express');
const router = express.Router();
const admin_login = require('../controllers/auth/admin_login');
const user_login = require('../controllers/auth/user_login');
const get_user_info = require('../controllers/auth/get_user_info');
const get_client_ip = require('../controllers/auth/get_client_ip');

router.post('/admin/login', admin_login);
router.post('/user/login', user_login);
router.get('/user/info', get_user_info);
router.get('/client_ip', get_client_ip);

module.exports = router;
