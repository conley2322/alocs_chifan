const db = require('../../database/init_db');

function get_all_logs(callback) {
  db.all('SELECT * FROM operation_logs ORDER BY created_at DESC', callback);
}

module.exports = get_all_logs;
