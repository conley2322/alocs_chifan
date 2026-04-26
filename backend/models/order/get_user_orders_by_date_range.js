const db = require('../../database/init_db');

function get_user_orders_by_date_range(user_id, start_date, end_date, callback) {
  db.all(
    'SELECT * FROM orders WHERE user_id = ? AND order_date >= ? AND order_date <= ? ORDER BY order_date ASC',
    [user_id, start_date, end_date],
    callback
  );
}

module.exports = get_user_orders_by_date_range;