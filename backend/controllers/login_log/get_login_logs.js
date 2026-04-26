const get_login_logs_paginated = require('../../models/login_log/get_login_logs_paginated');
const get_login_logs_count = require('../../models/login_log/get_login_logs_count');

function get_login_logs(req, res) {
  const page = parseInt(req.query.page) || 1;
  const page_size = parseInt(req.query.page_size) || 100;
  const { user_name, date, sort_field, sort_order } = req.query;

  get_login_logs_count(user_name, date, (countErr, countResult) => {
    if (countErr) {
      return res.status(500).json({ error: '获取登录日志数量失败' });
    }

    const total = countResult.count;
    const total_pages = Math.ceil(total / page_size);

    get_login_logs_paginated(page, page_size, user_name, date, sort_field, sort_order, (logsErr, logs) => {
      if (logsErr) {
        return res.status(500).json({ error: '获取登录日志失败' });
      }
      res.json({
        logs: logs || [],
        total: total,
        total_pages: total_pages
      });
    });
  });
}

module.exports = get_login_logs;
