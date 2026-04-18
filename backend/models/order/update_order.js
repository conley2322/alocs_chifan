const db = require('../../database/init_db');

function update_order(order_id, order_date, amount, remark, callback) {
  db.run(
    'UPDATE orders SET order_date = ?, amount = ?, remark = ? WHERE id = ?',
    [order_date, amount, remark, order_id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
}

module.exports = update_order;