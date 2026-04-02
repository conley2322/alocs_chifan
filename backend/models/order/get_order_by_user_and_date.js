const db = require('../../database/init_db');

module.exports = (user_id, order_date, callback) => {
  db.get(
    'SELECT * FROM orders WHERE user_id = ? AND order_date = ?',
    [user_id, order_date],
    callback
  );
};
