const get_user_orders_by_date_range = require('../../models/order/get_user_orders_by_date_range');

function get_user_orders_calendar(req, res) {
  const { user_id, start_date, end_date } = req.query;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  const now = new Date();
  const default_start = start_date || now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-01';
  
  let default_end;
  if (end_date) {
    default_end = end_date;
  } else {
    const next_month = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    default_end = next_month.getFullYear() + '-' + String(next_month.getMonth() + 1).padStart(2, '0') + '-' + String(next_month.getDate()).padStart(2, '0');
  }

  get_user_orders_by_date_range(user_id, default_start, default_end, (err, orders) => {
    if (err) {
      return res.status(500).json({ error: '获取订餐日历失败' });
    }
    
    const order_dates = orders.map(order => order.order_date);
    
    const order_details = {};
    orders.forEach(order => {
      order_details[order.order_date] = {
        remark: order.remark || '',
        created_at: order.created_at,
        order_type: order.order_type || '正常点餐'
      };
    });
    
    res.json({
      orders: orders,
      order_dates: order_dates,
      order_details: order_details,
      start_date: default_start,
      end_date: default_end
    });
  });
}

module.exports = get_user_orders_calendar;