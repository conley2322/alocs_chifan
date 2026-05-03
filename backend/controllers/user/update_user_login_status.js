const update_user_login_status_model = require('../../models/user/update_user_login_status');

function update_user_login_status(req, res) {
  const { user_id, can_login, login_remark } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  update_user_login_status_model(user_id, can_login, login_remark, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '更新用户登录状态失败' });
    }
    if (changes === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json({ message: '更新用户登录状态成功' });
  });
}

module.exports = update_user_login_status;
