const db = require('../../database/init_db');

module.exports = (callback) => {
  db.all('SELECT * FROM users ORDER BY id', callback);
};
