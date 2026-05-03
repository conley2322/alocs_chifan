const get_all_companies = require('../../models/company/get_all_companies');

function get_companies(req, res) {
  get_all_companies((err, companies) => {
    if (err) {
      return res.status(500).json({ error: '获取公司列表失败' });
    }
    res.json(companies || []);
  });
}

module.exports = get_companies;
