const db = require('../../database/init_db');

module.exports = (id, callback) => {
  db.run('DELETE FROM companies WHERE id = ?', [id], function(err) {
    callback(err, this ? this.changes : 0);
  });
};
