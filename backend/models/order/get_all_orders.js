const db = require('../../database/init_db');

module.exports = (callback) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', callback);
};
