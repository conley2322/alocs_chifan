const get_logs_count = require('../../models/log/get_logs_count');
const get_logs_paginated = require('../../models/log/get_logs_paginated');

function get_logs(req, res) {
  const { page, page_size, user_name, date, sort_field, sort_order } = req.query;
  const page_num = parseInt(page) || 1;
  const size = parseInt(page_size) || 100;

  get_logs_count(user_name, date, (err, count_result) => {
    if (err) {
      return res.status(500).json({ error: '获取日志记录失败' });
    }

    const total = count_result ? count_result.count : 0;

    get_logs_paginated(page_num, size, user_name, date, sort_field, sort_order, (err, logs) => {
      if (err) {
        return res.status(500).json({ error: '获取日志记录失败' });
      }
      
      res.json({
        logs: logs,
        total,
        page: page_num,
        page_size: size,
        total_pages: Math.ceil(total / size)
      });
    });
  });
}

module.exports = get_logs;
