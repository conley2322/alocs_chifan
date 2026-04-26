const get_user_by_id = require('../../models/user/get_user_by_id');
const update_user_binding = require('../../models/user/update_user_binding');

function unbind_device(req, res) {
  const { user_id } = req.body;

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

    update_user_binding(user_id, null, null, false, null, (updateErr) => {
      if (updateErr) {
        return res.status(500).json({ error: '解绑失败' });
      }
      res.json({ message: '解绑成功' });
    });
  });
}

module.exports = unbind_device;
