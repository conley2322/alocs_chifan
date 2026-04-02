const db = require('../../database/init_db');

function update_user_binding(user_id, browser_fingerprint, ip_address, bind_device, bind_type, callback) {
  if (typeof bind_type === 'function') {
    callback = bind_type;
    bind_type = null;
  }
  
  const stmt = db.prepare('UPDATE users SET browser_fingerprint = ?, ip_address = ?, bind_device = ?, bind_type = ? WHERE id = ?');
  stmt.run(browser_fingerprint, ip_address, bind_device ? 1 : 0, bind_type, user_id, function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null, { changes: this.changes });
    }
  });
  stmt.finalize();
}

module.exports = update_user_binding;
