const get_all_users = require('../../models/user/get_all_users');
const get_users_paginated = require('../../models/user/get_users_paginated');

function get_users(req, res) {
  const page = parseInt(req.query.page) || 1;
  const page_size = parseInt(req.query.page_size) || 10;
  
  if (req.query.page || req.query.page_size) {
    get_users_paginated(page, page_size, (err, data) => {
      if (err) {
        return res.status(500).json({ error: '获取用户列表失败' });
      }
      res.json(data);
    });
  } else {
    get_all_users((err, users) => {
      if (err) {
        return res.status(500).json({ error: '获取用户列表失败' });
      }
      res.json(users);
    });
  }
}

module.exports = get_users;
