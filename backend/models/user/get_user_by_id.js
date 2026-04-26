const db = require('../../database/init_db');

module.exports = (id, callback) => {
  db.get('SELECT * FROM users WHERE id = ?', [id], callback);
};
