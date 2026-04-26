const db = require('../../database/init_db');

module.exports = (username, callback) => {
  db.get('SELECT * FROM admins WHERE username = ?', [username], callback);
};
