const express = require('express');
const router = express.Router();
const { get_remark_tags, add_remark_tag, delete_remark_tag, update_tag_public } = require('../controllers/tag/remark_tags');

router.get('/', get_remark_tags);
router.post('/add', add_remark_tag);
router.post('/delete', delete_remark_tag);
router.post('/update_public', update_tag_public);

module.exports = router;
