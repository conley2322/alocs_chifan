const db = require('../../database/init_db');

module.exports = (start_date, end_date, callback) => {
  if (start_date && end_date) {
    db.all(
      `SELECT o.*, u.hire_date FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.order_date BETWEEN ? AND ? ORDER BY o.created_at DESC`,
      [start_date, end_date],
      callback
    );
  } else if (start_date) {
    db.all(
      `SELECT o.*, u.hire_date FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.order_date = ? ORDER BY o.created_at DESC`,
      [start_date],
      callback
    );
  } else {
    db.all(`SELECT o.*, u.hire_date FROM orders o 
            LEFT JOIN users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC`, callback);
  }
};
