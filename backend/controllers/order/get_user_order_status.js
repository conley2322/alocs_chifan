const get_order_by_user_and_date = require('../../models/order/get_order_by_user_and_date');
const get_user_orders_by_date_range = require('../../models/order/get_user_orders_by_date_range');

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
    
    const future_start = order_date;
    const future_end_date = new Date(now);
    future_end_date.setDate(future_end_date.getDate() + 30);
    const future_end = future_end_date.getFullYear() + '-' + String(future_end_date.getMonth() + 1).padStart(2, '0') + '-' + String(future_end_date.getDate()).padStart(2, '0');
    
    get_user_orders_by_date_range(user_id, future_start, future_end, (err2, future_orders) => {
      if (err2) {
        console.error('获取未来订单失败:', err2);
      }
      
      const order_dates = (future_orders || []).map(o => o.order_date);
      
      res.json({ 
        ordered: !!order,
        order_dates: order_dates
      });
    });
  });
}

module.exports = get_user_order_status;