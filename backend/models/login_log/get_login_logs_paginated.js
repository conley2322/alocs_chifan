const db = require('../../database/init_db');

function get_login_logs_paginated(page, page_size, user_name, date, sort_field, sort_order, callback) {
  const offset = (page - 1) * page_size;
  
  let where_clauses = [];
  let params = [];
  
  if (user_name) {
    where_clauses.push('user_name LIKE ?');
    params.push(`%${user_name}%`);
  }
  
  if (date) {
    where_clauses.push('DATE(created_at) = ?');
    params.push(date);
  }
  
  let where_sql = where_clauses.length > 0 ? 'WHERE ' + where_clauses.join(' AND ') : '';
  
  let sort_sql = 'ORDER BY created_at DESC';
  if (sort_field) {
    const order = sort_order === 'asc' ? 'ASC' : 'DESC';
    sort_sql = `ORDER BY ${sort_field} ${order}`;
  }
  
  params.push(page_size, offset);
  
  db.all(
    `SELECT * FROM login_logs ${where_sql} ${sort_sql} LIMIT ? OFFSET ?`,
    params,
    callback
  );
}

module.exports = get_login_logs_paginated;
