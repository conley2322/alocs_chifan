const db = require('../../database/init_db');

function update_order_remark(order_id, remark, callback) {
  db.run(
    'UPDATE orders SET remark = ? WHERE id = ?',
    [remark, order_id],
    function(err) {
      callback(err, this ? this.changes : 0);
    }
  );
}

module.exports = update_order_remark;