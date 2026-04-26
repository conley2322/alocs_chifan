const db = require('../../database/init_db');

module.exports = (user_id, callback) => {
  db.all(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY order_date DESC',
    [user_id],
    callback
  );
};
