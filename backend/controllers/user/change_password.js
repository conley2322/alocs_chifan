const get_user_by_id = require('../../models/user/get_user_by_id');
const update_user_password = require('../../models/user/update_user_password');
const { hash_password, verify_password } = require('../../utils/password');

function change_password(req, res) {
  const { user_id, old_password, new_password } = req.body;

  if (!user_id || !old_password || !new_password) {
    return res.status(400).json({ error: '参数不完整' });
  }

  get_user_by_id(user_id, (err, user) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const password_valid = (user.password_encrypted && verify_password(old_password, user.password_encrypted)) || 
                         (!user.password_encrypted && user.password === old_password);

    if (!password_valid) {
      return res.status(403).json({ error: '原密码错误' });
    }

    const hashed_password = hash_password(new_password);

    update_user_password(user_id, hashed_password, (updateErr) => {
      if (updateErr) {
        return res.status(500).json({ error: '修改密码失败' });
      }
      res.json({ message: '密码修改成功' });
    });
  });
}

module.exports = change_password;
