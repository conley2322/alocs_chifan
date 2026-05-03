const db = require('../../database/init_db');

module.exports = (user_id, can_login, login_remark, callback) => {
  db.run(
    'UPDATE users SET can_login = ?, login_remark = ? WHERE id = ?',
    [can_login, login_remark || '', user_id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
};
