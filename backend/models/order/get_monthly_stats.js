const db = require('../../database/init_db');

module.exports = (user_id, year_month, callback) => {
  const start_date = year_month + '-01';
  const end_date_obj = new Date(year_month + '-01');
  end_date_obj.setMonth(end_date_obj.getMonth() + 1);
  end_date_obj.setDate(0);
  const end_date = end_date_obj.toISOString().split('T')[0];

  db.all(
    `SELECT * FROM orders WHERE user_id = ? AND order_date BETWEEN ? AND ?`,
    [user_id, start_date, end_date],
    (err, orders) => {
      if (err) {
        callback(err, null);
        return;
      }
      const total_orders = orders ? orders.length : 0;
      const total_amount = orders ? orders.reduce((sum, o) => sum + (o.amount || 0), 0) : 0;
      callback(null, { total_orders, total_amount, orders: orders || [] });
    }
  );
};
