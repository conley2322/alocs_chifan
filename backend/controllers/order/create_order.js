const get_user_by_id = require('../../models/user/get_user_by_id');
const get_all_config = require('../../models/config/get_all_config');
const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');
const create_order_model = require('../../models/order/create_order');
const create_orders_batch = require('../../models/order/create_orders_batch');
const create_log = require('../../models/log/create_log');

function is_time_in_range(current_time, start_time, end_time) {
  const current = current_time.split(':').map(Number);
  const start = start_time.split(':').map(Number);
  const end = end_time.split(':').map(Number);

  const current_minutes = current[0] * 60 + current[1];
  const start_minutes = start[0] * 60 + start[1];
  const end_minutes = end[0] * 60 + end[1];

  return current_minutes >= start_minutes && current_minutes <= end_minutes;
}

function calculate_amount(hire_date, config) {
  if (!hire_date) return parseFloat(config.amount_under_years) || 0;
  
  const hire = new Date(hire_date);
  const now = new Date();
  const years = (now - hire) / (365.25 * 24 * 60 * 60 * 1000);
  
  const threshold = parseFloat(config.years_threshold);
  const under_amount = parseFloat(config.amount_under_years);
  const over_amount = parseFloat(config.amount_over_years);
  
  return years >= threshold ? over_amount : under_amount;
}

function generate_batch_id() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `batch_${year}${month}${day}_${hours}${minutes}${seconds}_${random}`;
}

function create_order(req, res) {
  const { user_id, remark, order_dates } = req.body;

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

    get_all_config((err, config) => {
      if (err) {
        return res.status(500).json({ error: '获取配置失败' });
      }

      const now = new Date();
      const current_time = now.toTimeString().slice(0, 5);
      
      if (!is_time_in_range(current_time, config.order_start_time, config.order_end_time)) {
        return res.status(403).json({ 
          error: `不在点餐时间内，点餐时间为 ${config.order_start_time} - ${config.order_end_time}` 
        });
      }

      const amount = calculate_amount(user.hire_date, config);

      if (order_dates && Array.isArray(order_dates) && order_dates.length > 0) {
        const valid_dates = [];
        const existing_dates = [];
        
        let checked_count = 0;
        
        order_dates.forEach(order_date => {
          get_order_by_user_and_date(user_id, order_date, (err, existing_order) => {
            if (err) {
              console.error('检查订单失败:', err);
            } else if (existing_order) {
              existing_dates.push(order_date);
            } else {
              valid_dates.push(order_date);
            }
            
            checked_count++;
            
            if (checked_count === order_dates.length) {
              if (valid_dates.length === 0) {
                return res.status(400).json({ error: '所有日期都已点餐' });
              }
              
              const batch_id = generate_batch_id();
              create_orders_batch(user_id, user.name, valid_dates, amount, remark, batch_id, (err, result) => {
                if (err) {
                  return res.status(500).json({ error: '点餐失败' });
                }
                
                create_log(user_id, user.name, 'order_batch', valid_dates.join(','), remark, (log_err) => {
                  if (log_err) {
                    console.error('记录日志失败:', log_err);
                  }
                  res.json({ 
                    message: '点餐成功', 
                    success_count: result.success_count, 
                    error_count: result.error_count,
                    existing_dates: existing_dates,
                    batch_id: batch_id,
                    amount 
                  });
                });
              });
            }
          });
        });
      } else {
        const order_date = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

        get_order_by_user_and_date(user_id, order_date, (err, existing_order) => {
          if (err) {
            return res.status(500).json({ error: '服务器错误' });
          }
          if (existing_order) {
            return res.status(400).json({ error: '今日已点餐' });
          }

          create_order_model(user_id, user.name, order_date, amount, remark, (err, order_id) => {
            if (err) {
              return res.status(500).json({ error: '点餐失败' });
            }
            create_log(user_id, user.name, 'order', order_date, remark, (log_err) => {
              if (log_err) {
                console.error('记录日志失败:', log_err);
              }
              res.json({ message: '点餐成功', order_id, amount });
            });
          });
        });
      }
    });
  });
}

module.exports = create_order;