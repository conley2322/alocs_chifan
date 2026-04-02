const db = require('../../database/init_db');

module.exports = (id, name, hire_date, callback) => {
  db.run(
    'UPDATE users SET name = ?, hire_date = ? WHERE id = ?',
    [name, hire_date, id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
};
