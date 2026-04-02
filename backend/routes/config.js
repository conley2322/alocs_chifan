const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const get_config = require('../controllers/config/get_config');
const update_config = require('../controllers/config/update_config');

router.get('/', get_config);
router.post('/update', verify_token, update_config);

module.exports = router;
