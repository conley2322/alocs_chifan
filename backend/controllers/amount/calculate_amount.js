const get_user_by_id = require('../../models/user/get_user_by_id');
const get_all_config = require('../../models/config/get_all_config');

function calculate_amount_logic(hire_date, config_data) {
  if (!config_data || typeof config_data !== 'object') {
    return 0;
  }
  
  const threshold = parseFloat(config_data.years_threshold);
  const under_amount = parseFloat(config_data.amount_under_years);
  const over_amount = parseFloat(config_data.amount_over_years);
  
  if (isNaN(threshold) || isNaN(under_amount) || isNaN(over_amount)) {
    return 0;
  }
  
  if (!hire_date) {
    return under_amount;
  }
  
  const hire = new Date(hire_date);
  const now = new Date();
  const years = (now - hire) / (365.25 * 24 * 60 * 60 * 1000);
  
  return years >= threshold ? over_amount : under_amount;
}

function calculate_amount(req, res) {
  const { user_id } = req.query;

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

    get_all_config((config_err, config) => {
      if (config_err) {
        return res.status(500).json({ error: '获取配置失败' });
      }

      const amount = calculate_amount_logic(user.hire_date, config);

      res.json({
        amount: amount
      });
    });
  });
}

module.exports = calculate_amount;
