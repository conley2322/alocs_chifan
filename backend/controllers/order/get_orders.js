const get_orders_count = require('../../models/order/get_orders_count');
const get_orders_paginated = require('../../models/order/get_orders_paginated');

function get_orders(req, res) {
  const { date, page, page_size, user_id } = req.query;
  const page_num = parseInt(page) || 1;
  const size = parseInt(page_size) || 100;

  get_orders_count(date, user_id, (err, count_result) => {
    if (err) {
      return res.status(500).json({ error: '获取点餐记录失败' });
    }

    const total = count_result ? count_result.total : 0;

    get_orders_paginated(date, user_id, page_num, size, (err, orders) => {
      if (err) {
        return res.status(500).json({ error: '获取点餐记录失败' });
      }
      
      res.json({
        orders: orders,
        total,
        page: page_num,
        page_size: size,
        total_pages: Math.ceil(total / size)
      });
    });
  });
}

module.exports = get_orders;
