const delete_order_model = require('../../models/order/delete_order');
const create_log = require('../../models/log/create_log');

function delete_order(req, res) {
  const { order_id } = req.body;

  if (!order_id) {
    return res.status(400).json({ error: '订单ID不能为空' });
  }

  delete_order_model(order_id, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '删除失败' });
    }
    if (changes === 0) {
      return res.status(404).json({ error: '订单不存在' });
    }
    create_log(0, '管理员', 'delete_order', '', `删除订单ID: ${order_id}`, (log_err) => {
      if (log_err) {
        console.error('记录日志失败:', log_err);
      }
      res.json({ message: '删除成功' });
    });
  });
}

module.exports = delete_order;