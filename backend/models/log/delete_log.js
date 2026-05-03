const db = require('../../database/init_db');

function delete_logs(ids, callback) {
  if (!ids || ids.length === 0) {
    return callback(null, 0);
  }
  const placeholders = ids.map(() => '?').join(',');
  db.run(`DELETE FROM operation_logs WHERE id IN (${placeholders})`, ids, function(err) {
    callback(err, this ? this.changes : 0);
  });
}

function delete_logs_before_date(date, callback) {
  db.run('DELETE FROM operation_logs WHERE created_at < ?', [date], function(err) {
    callback(err, this ? this.changes : 0);
  });
}

function delete_login_logs(ids, callback) {
  if (!ids || ids.length === 0) {
    return callback(null, 0);
  }
  const placeholders = ids.map(() => '?').join(',');
  db.run(`DELETE FROM login_logs WHERE id IN (${placeholders})`, ids, function(err) {
    callback(err, this ? this.changes : 0);
  });
}

function delete_login_logs_before_date(date, callback) {
  db.run('DELETE FROM login_logs WHERE created_at < ?', [date], function(err) {
    callback(err, this ? this.changes : 0);
  });
}

module.exports = {
  delete_logs,
  delete_logs_before_date,
  delete_login_logs,
  delete_login_logs_before_date
};
