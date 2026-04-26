const update_order_remark = require('../../models/order/update_order_remark');
const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');

function user_update_order(req, res) {
  const { order_id, user_id, remark } = req.body;

  if (!order_id || !user_id) {
    return res.status(400).json({ error: '订单ID和用户ID不能为空' });
  }

  const today = new Date();
  const today_str = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

  update_order_remark(order_id, remark, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '修改失败' });
    }
    if (changes === 0) {
      return res.status(404).json({ error: '订单不存在' });
    }
    res.json({ message: '修改成功' });
  });
}

module.exports = user_update_order;