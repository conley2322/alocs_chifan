const db = require('../../database/init_db');

module.exports = (callback) => {
  db.all('SELECT * FROM companies ORDER BY id', callback);
};
