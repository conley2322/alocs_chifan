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

function create_login_log(user_id, user_name, browser_fingerprint, ip_address, login_status, callback) {
  const now = new Date();
  const created_at = format_local_datetime(now);
  const stmt = db.prepare('INSERT INTO login_logs (user_id, user_name, browser_fingerprint, ip_address, login_status, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  stmt.run(user_id, user_name, browser_fingerprint, ip_address, login_status, created_at, function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null, { id: this.lastID });
    }
  });
  stmt.finalize();
}

module.exports = create_login_log;
