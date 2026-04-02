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

module.exports = (user_id, user_name, order_date, amount, remark, callback) => {
  const now = new Date();
  const created_at = format_local_datetime(now);
  db.run(
    'INSERT INTO orders (user_id, user_name, order_date, amount, remark, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [user_id, user_name, order_date, amount, remark, created_at],
    function(err) {
      callback(err, this ? this.lastID : null);
    }
  );
};
