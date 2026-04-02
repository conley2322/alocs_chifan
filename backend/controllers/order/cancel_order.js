const get_user_by_id = require('../../models/user/get_user_by_id');
const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');
const delete_order_by_user_and_date = require('../../models/order/delete_order_by_user_and_date');
const create_log = require('../../models/log/create_log');

function cancel_order(req, res) {
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  get_user_by_id(user_id, (err, user) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const now = new Date();
    const order_date = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

    get_order_by_user_and_date(user_id, order_date, (err, existing_order) => {
      if (err) {
        return res.status(500).json({ error: '服务器错误' });
      }
      if (!existing_order) {
        return res.status(400).json({ error: '今日未点餐' });
      }

      delete_order_by_user_and_date(user_id, order_date, (err, changes) => {
        if (err) {
          return res.status(500).json({ error: '取消失败' });
        }
        create_log(user_id, user.name, 'cancel', order_date, existing_order.remark, (log_err) => {
          if (log_err) {
            console.error('记录日志失败:', log_err);
          }
          res.json({ message: '取消成功' });
        });
      });
    });
  });
}

module.exports = cancel_order;
