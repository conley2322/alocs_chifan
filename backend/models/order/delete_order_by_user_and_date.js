const db = require('../../database/init_db');

function delete_order_by_user_and_date(user_id, order_date, callback) {
  db.run(
    'DELETE FROM orders WHERE user_id = ? AND order_date = ?',
    [user_id, order_date],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
}

module.exports = delete_order_by_user_and_date;
