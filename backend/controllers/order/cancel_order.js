const get_user_by_id = require('../../models/user/get_user_by_id');
const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');
const delete_order_by_user_and_date = require('../../models/order/delete_order_by_user_and_date');
const create_log = require('../../models/log/create_log');

function cancel_order(req, res) {
  const { user_id, order_dates } = req.body;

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

    if (order_dates && Array.isArray(order_dates) && order_dates.length > 0) {
      const canceled_dates = [];
      const not_found_dates = [];
      let completed_count = 0;
      const total_count = order_dates.length;
      
      function check_complete() {
        completed_count++;
        if (completed_count === total_count) {
          if (canceled_dates.length === 0) {
            return res.status(400).json({ error: '没有可取消的订单' });
          }
          
          create_log(user_id, user.name, 'cancel_batch', canceled_dates.join(','), '', (log_err) => {
            if (log_err) {
              console.error('记录日志失败:', log_err);
            }
            res.json({ 
              message: '取消成功', 
              canceled_dates: canceled_dates,
              not_found_dates: not_found_dates
            });
          });
        }
      }
      
      order_dates.forEach(order_date => {
        get_order_by_user_and_date(user_id, order_date, (err, existing_order) => {
          if (err) {
            console.error('检查订单失败:', err);
            not_found_dates.push(order_date);
            check_complete();
          } else if (!existing_order) {
            not_found_dates.push(order_date);
            check_complete();
          } else {
            delete_order_by_user_and_date(user_id, order_date, (err, changes) => {
              if (err) {
                console.error('取消订单失败:', err);
                not_found_dates.push(order_date);
              } else if (changes > 0) {
                canceled_dates.push(order_date);
              } else {
                not_found_dates.push(order_date);
              }
              check_complete();
            });
          }
        });
      });
    } else {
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
    }
  });
}

module.exports = cancel_order;