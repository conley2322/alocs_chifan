const db = require('../../database/init_db');

module.exports = (callback) => {
  db.run('DELETE FROM users', callback);
};
