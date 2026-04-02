const get_user_by_id = require('../../models/user/get_user_by_id');

function get_user_info(req, res) {
  const { user_id } = req.query;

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

    res.json({
      name: user.name,
      hire_date: user.hire_date,
      bind_device: user.bind_device === 1,
      bind_type: user.bind_type,
      ip_address: user.ip_address,
      browser_fingerprint: user.browser_fingerprint,
      remark: user.remark
    });
  });
}

module.exports = get_user_info;
