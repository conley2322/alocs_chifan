const jwt = require('jsonwebtoken');
const get_admin_by_username = require('../../models/admin/get_admin_by_username');
const { JWT_SECRET } = require('../../middleware/auth');

function admin_login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  get_admin_by_username(username, (err, admin) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    if (!admin) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }
    if (admin.password !== password) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { admin_id: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, username: admin.username });
  });
}

module.exports = admin_login;
