const get_all_config = require('../../models/config/get_all_config');

function get_config(req, res) {
  get_all_config((err, config) => {
    if (err) {
      return res.status(500).json({ error: '获取配置失败' });
    }
    res.json(config);
  });
}

module.exports = get_config;
