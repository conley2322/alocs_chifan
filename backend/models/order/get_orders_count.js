const db = require('../../database/init_db');

module.exports = (order_date, user_id, callback) => {
  let sql = 'SELECT COUNT(*) as total FROM orders WHERE 1=1';
  const params = [];

  if (order_date) {
    sql += ' AND order_date = ?';
    params.push(order_date);
  }
  if (user_id) {
    sql += ' AND user_id = ?';
    params.push(user_id);
  }

  db.get(sql, params, callback);
};
