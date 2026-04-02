const delete_users_model = require('../../models/user/delete_users');

function delete_users(req, res) {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: '请选择要删除的用户' });
  }

  delete_users_model(ids, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '删除用户失败' });
    }
    res.json({ message: '删除成功', deleted_count: changes });
  });
}

module.exports = delete_users;
