const update_user_binding = require('../../models/user/update_user_binding');

function update_user_binding_controller(req, res) {
  const { user_id, browser_fingerprint, ip_address, bind_device, bind_type } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }

  update_user_binding(user_id, browser_fingerprint || null, ip_address || null, bind_device || false, bind_type || null, (err, result) => {
    if (err) {
      return res.status(500).json({ error: '更新用户绑定信息失败' });
    }
    res.json({ message: '更新成功', changes: result.changes });
  });
}

module.exports = update_user_binding_controller;
