const get_monthly_stats = require('../../models/order/get_monthly_stats');

function get_monthly_stats_controller(req, res) {
  const { user_id, year_month } = req.query;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  const ym = year_month || new Date().toISOString().slice(0, 7);

  get_monthly_stats(user_id, ym, (err, stats) => {
    if (err) {
      return res.status(500).json({ error: '获取月度统计失败' });
    }
    res.json(stats);
  });
}

module.exports = get_monthly_stats_controller;
