const db = require('../../database/init_db');

module.exports = (user_id, remark, callback) => {
  db.run(
    'UPDATE users SET remark = ? WHERE id = ?',
    [remark, user_id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
};
