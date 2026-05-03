const db = require('../../database/init_db');

module.exports = (order_date, user_id, page, page_size, callback) => {
  const offset = (page - 1) * page_size;
  let sql = `SELECT o.*, u.hire_date, u.company,
    CASE 
      WHEN o.batch_id LIKE 'admin_batch_%' THEN '补点餐'
      WHEN o.batch_id IS NOT NULL THEN '批量点餐'
      ELSE '单天点餐'
    END as order_type
             FROM orders o 
             LEFT JOIN users u ON o.user_id = u.id 
             WHERE 1=1`;
  const params = [];

  if (order_date) {
    sql += ' AND o.order_date = ?';
    params.push(order_date);
  }
  if (user_id) {
    sql += ' AND o.user_id = ?';
    params.push(user_id);
  }

  sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(page_size, offset);

  db.all(sql, params, callback);
};
