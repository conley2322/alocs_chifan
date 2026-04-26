const jwt = require('jsonwebtoken');

const JWT_SECRET = 'ordering_system_secret_key_2024';

function verify_token(req, res, next) {
  const auth_header = req.headers['authorization'];
  if (!auth_header) {
    return res.status(401).json({ error: '未提供认证token' });
  }

  const token = auth_header.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: '无效的认证格式' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: '无效的token' });
    }
    req.admin = decoded;
    next();
  });
}

module.exports = {
  verify_token,
  JWT_SECRET
};
