const db = require('../../database/init_db');

function format_local_datetime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function create_orders_batch(user_id, user_name, order_dates, amount, remark, batch_id, callback) {
  const now = new Date();
  const created_at = format_local_datetime(now);
  
  db.serialize(() => {
    let success_count = 0;
    let error_count = 0;
    
    order_dates.forEach((order_date, index) => {
      db.run(
        'INSERT INTO orders (user_id, user_name, order_date, amount, remark, created_at, batch_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [user_id, user_name, order_date, amount, remark, created_at, batch_id],
        function(err) {
          if (err) {
            error_count++;
          } else {
            success_count++;
          }
          
          if (index === order_dates.length - 1) {
            callback(null, { success_count, error_count });
          }
        }
      );
    });
  });
}

module.exports = create_orders_batch;