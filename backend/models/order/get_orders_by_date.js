const db = require('../../database/init_db');

module.exports = (order_date, callback) => {
  db.all(
    'SELECT * FROM orders WHERE order_date = ? ORDER BY created_at DESC',
    [order_date],
    callback
  );
};
