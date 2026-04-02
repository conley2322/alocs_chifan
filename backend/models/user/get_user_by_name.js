const db = require('../../database/init_db');

module.exports = (name, callback) => {
  db.get('SELECT * FROM users WHERE name = ?', [name], callback);
};
