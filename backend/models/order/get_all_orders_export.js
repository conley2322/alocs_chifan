const db = require('../../database/init_db');

module.exports = (start_date, end_date, callback) => {
  const baseSelect = `SELECT o.*, u.hire_date, u.company,
    CASE 
      WHEN o.batch_id LIKE 'admin_batch_%' THEN '补点餐'
      WHEN o.batch_id IS NOT NULL THEN '批量点餐'
      ELSE '单天点餐'
    END as order_type`;

  if (start_date && end_date) {
    db.all(
      `${baseSelect} FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.order_date BETWEEN ? AND ? ORDER BY o.created_at DESC`,
      [start_date, end_date],
      callback
    );
  } else if (start_date) {
    db.all(
      `${baseSelect} FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.order_date = ? ORDER BY o.created_at DESC`,
      [start_date],
      callback
    );
  } else {
    db.all(`${baseSelect} FROM orders o 
            LEFT JOIN users u ON o.user_id = u.id 
            ORDER BY o.created_at DESC`, callback);
  }
};
