const express = require('express');
const router = express.Router();
const { verify_token } = require('../middleware/auth');
const create_order = require('../controllers/order/create_order');
const cancel_order = require('../controllers/order/cancel_order');
const get_orders = require('../controllers/order/get_orders');
const export_orders = require('../controllers/order/export_orders');
const get_user_order_status = require('../controllers/order/get_user_order_status');
const get_user_orders = require('../controllers/order/get_user_orders');
const get_user_orders_calendar = require('../controllers/order/get_user_orders_calendar');
const update_order = require('../controllers/order/update_order');
const delete_order = require('../controllers/order/delete_order');
const user_update_order = require('../controllers/order/user_update_order');

router.post('/', create_order);
router.post('/cancel', cancel_order);
router.get('/', verify_token, get_orders);
router.get('/export', verify_token, export_orders);
router.get('/status', get_user_order_status);
router.get('/user', get_user_orders);
router.get('/calendar', get_user_orders_calendar);
router.post('/update', verify_token, update_order);
router.post('/delete', verify_token, delete_order);
router.post('/user_update', user_update_order);

module.exports = router;