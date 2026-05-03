const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { verify_token } = require('../middleware/auth');
const get_users = require('../controllers/user/get_users');
const add_user = require('../controllers/user/add_user');
const update_user = require('../controllers/user/update_user');
const delete_users = require('../controllers/user/delete_users');
const import_users = require('../controllers/user/import_users');
const download_template = require('../controllers/user/download_template');
const update_user_binding = require('../controllers/user/update_user_binding');
const change_password = require('../controllers/user/change_password');
const unbind_device = require('../controllers/user/unbind_device');
const user_bind_device = require('../controllers/user/user_bind_device');
const update_user_remark = require('../controllers/user/update_user_remark');
const update_user_login_status = require('../controllers/user/update_user_login_status');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.get('/', verify_token, get_users);
router.post('/', verify_token, add_user);
router.post('/update', verify_token, update_user);
router.post('/delete', verify_token, delete_users);
router.post('/import', verify_token, upload.single('file'), import_users);
router.get('/template', download_template);
router.post('/update_binding', verify_token, update_user_binding);
router.post('/change_password', change_password);
router.post('/unbind_device', unbind_device);
router.post('/user_bind_device', user_bind_device);
router.post('/update_remark', update_user_remark);
router.post('/update_login_status', verify_token, update_user_login_status);

module.exports = router;
