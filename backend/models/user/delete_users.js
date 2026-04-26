const db = require('../../database/init_db');

module.exports = (ids, callback) => {
  const placeholders = ids.map(() => '?').join(',');
  db.run(
    `DELETE FROM users WHERE id IN (${placeholders})`,
    ids,
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
};
