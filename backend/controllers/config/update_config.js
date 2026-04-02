const get_all_config = require('../../models/config/get_all_config');
const update_config = require('../../models/config/update_config');

function update_config_handler(req, res) {
  const updates = req.body;
  const keys = Object.keys(updates);
  let completed = 0;
  let has_error = false;

  keys.forEach((key) => {
    update_config(key, String(updates[key]), (err) => {
      if (err) {
        has_error = true;
      }
      completed++;
      if (completed === keys.length) {
        if (has_error) {
          return res.status(500).json({ error: '部分配置更新失败' });
        }
        get_all_config((err, config) => {
          if (err) {
            return res.status(500).json({ error: '获取配置失败' });
          }
          res.json({ message: '配置更新成功', config });
        });
      }
    });
  });

  if (keys.length === 0) {
    res.json({ message: '没有需要更新的配置' });
  }
}

module.exports = update_config_handler;
