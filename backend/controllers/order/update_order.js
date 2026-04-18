const get_user_by_id = require('../../models/user/get_user_by_id');
const update_order_model = require('../../models/order/update_order');
const create_log = require('../../models/log/create_log');

function update_order(req, res) {
  const { id, user_id, user_name, order_date, amount, remark } = req.body;

  if (!id || !order_date || !amount) {
    return res.status(400).json({ error: '订单ID、日期和金额不能为空' });
  }

  update_order_model(id, order_date, amount, remark, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '修改失败' });
    }
    if (changes === 0) {
      return res.status(404).json({ error: '订单不存在' });
    }
    create_log(user_id, user_name, 'update_order', order_date, remark, (log_err) => {
      if (log_err) {
        console.error('记录日志失败:', log_err);
      }
      res.json({ message: '修改成功' });
    });
  });
}

module.exports = update_order;