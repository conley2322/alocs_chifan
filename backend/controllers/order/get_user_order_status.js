const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');

function get_user_order_status(req, res) {
  const { user_id } = req.query;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  const now = new Date();
  const order_date = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

  get_order_by_user_and_date(user_id, order_date, (err, order) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    res.json({ ordered: !!order });
  });
}

module.exports = get_user_order_status;
