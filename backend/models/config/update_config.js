const db = require('../../database/init_db');

module.exports = (key_name, key_value, callback) => {
  db.run(
    'UPDATE config SET key_value = ? WHERE key_name = ?',
    [key_value, key_name],
    function(err) {
      if (err) {
        callback(err);
      } else if (this.changes === 0) {
        db.run(
          'INSERT INTO config (key_name, key_value) VALUES (?, ?)',
          [key_name, key_value],
          callback
        );
      } else {
        callback(null);
      }
    }
  );
};
