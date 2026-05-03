const { delete_logs, delete_logs_before_date, delete_login_logs, delete_login_logs_before_date } = require('../../models/log/delete_log');
const create_log = require('../../models/log/create_log');

function handle_delete_logs(req, res) {
  const { type, ids, delete_old } = req.body;

  if (!type) {
    return res.status(400).json({ error: '日志类型不能为空' });
  }

  if (delete_old) {
    const cutoff_date = new Date();
    cutoff_date.setMonth(cutoff_date.getMonth() - 1);
    const cutoff_date_str = cutoff_date.toISOString().split('T')[0];

    const delete_fn = type === 'login' ? delete_login_logs_before_date : delete_logs_before_date;
    
    delete_fn(cutoff_date_str, (err, changes) => {
      if (err) {
        return res.status(500).json({ error: '删除旧日志失败' });
      }
      create_log(req.admin.admin_id, req.admin.username, 'delete_logs', '', `删除一个月前日志，共删除${changes}条`, (log_err) => {
        if (log_err) console.error('记录删除日志失败:', log_err);
      });
      res.json({ message: `删除成功，共删除${changes}条记录` });
    });
  } else if (ids && Array.isArray(ids) && ids.length > 0) {
    const delete_fn = type === 'login' ? delete_login_logs : delete_logs;

    console.log('收到删除请求:', JSON.stringify({ type, ids, admin: req.admin }));
    delete_fn(ids, (err, changes) => {
      if (err) {
        console.error('删除日志数据库错误:', err);
        return res.status(500).json({ error: '删除日志失败' });
      }
      console.log('删除结果:', { changes });
      create_log(req.admin.admin_id, req.admin.username, 'delete_logs', '', `删除${type === 'login' ? '登录' : '操作'}日志${changes}条`, (log_err) => {
        if (log_err) console.error('记录删除日志失败:', log_err);
      });
      res.json({ message: `删除成功，共删除${changes}条记录` });
    });
  } else {
    console.log('请求参数不合法:', JSON.stringify(req.body));
    return res.status(400).json({ error: '请指定要删除的日志ID或删除旧日志' });
  }
}

module.exports = handle_delete_logs;
