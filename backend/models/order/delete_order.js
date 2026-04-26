const db = require('../../database/init_db');

function delete_order(order_id, callback) {
  db.run(
    'DELETE FROM orders WHERE id = ?',
    [order_id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
}

module.exports = delete_order;