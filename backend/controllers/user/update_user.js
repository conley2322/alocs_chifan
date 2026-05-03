const update_user_model = require('../../models/user/update_user');

function format_local_date(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function parse_date(date_value) {
  if (!date_value) return null;

  if (date_value instanceof Date) {
    return format_local_date(date_value);
  }

  const date_str = String(date_value).trim();

  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(date_str)) {
    return date_str.replace(/\//g, '-');
  }

  if (/^\d{5,}$/.test(date_str)) {
    const excel_date = parseInt(date_str);
    const excel_epoch = new Date(1900, 0, 1);
    const date = new Date(excel_epoch.getTime() + (excel_date - 2) * 24 * 60 * 60 * 1000);
    return format_local_date(date);
  }

  return date_str;
}

function update_user(req, res) {
  const { id, name, hire_date, company } = req.body;

  if (!id || !name || !hire_date) {
    return res.status(400).json({ error: 'ID、姓名和入职时间不能为空' });
  }

  const hire_date_formatted = parse_date(hire_date);
  if (!hire_date_formatted) {
    return res.status(400).json({ error: '日期格式错误' });
  }

  update_user_model(id, name, hire_date_formatted, company, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '更新用户失败' });
    }
    if (changes === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json({ message: '更新用户成功' });
  });
}

module.exports = update_user;
