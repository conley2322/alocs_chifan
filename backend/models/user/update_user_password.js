const db = require('../../database/init_db');

function update_user_password(user_id, password_encrypted, callback) {
  const stmt = db.prepare('UPDATE users SET password = ?, password_encrypted = ? WHERE id = ?');
  stmt.run(null, password_encrypted, user_id, function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null, { changes: this.changes });
    }
  });
  stmt.finalize();
}

module.exports = update_user_password;
