const get_orders_by_user = require('../../models/order/get_orders_by_user');

function get_user_orders(req, res) {
  const { user_id } = req.query;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  get_orders_by_user(user_id, (err, orders) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    res.json(orders);
  });
}

module.exports = get_user_orders;
