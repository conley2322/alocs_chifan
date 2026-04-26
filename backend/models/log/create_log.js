const db = require('../../database/init_db');

function format_local_datetime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function create_log(user_id, user_name, operation_type, operation_date, remark, callback) {
  const now = new Date();
  const created_at = format_local_datetime(now);
  db.run(
    'INSERT INTO operation_logs (user_id, user_name, operation_type, operation_date, remark, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [user_id, user_name, operation_type, operation_date, remark, created_at],
    function(err) {
      callback(err, this ? this.lastID : null);
    }
  );
}

module.exports = create_log;
