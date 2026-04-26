const db = require('../../database/init_db');

function get_login_logs_count(user_name, date, callback) {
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
  
  db.get(`SELECT COUNT(*) as count FROM login_logs ${where_sql}`, params, callback);
}

module.exports = get_login_logs_count;
