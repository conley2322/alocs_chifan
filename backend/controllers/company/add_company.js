const create_company = require('../../models/company/create_company');
const get_all_companies = require('../../models/company/get_all_companies');

function add_company(req, res) {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: '公司名称不能为空' });
  }

  create_company(name, (err, company_id) => {
    if (err) {
      if (err.message && err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: '该公司已存在' });
      }
      return res.status(500).json({ error: '添加公司失败' });
    }
    get_all_companies((err, companies) => {
      if (err) {
        res.json({ message: '添加公司成功', company_id });
      } else {
        res.json({ message: '添加公司成功', company_id, companies });
      }
    });
  });
}

module.exports = add_company;
