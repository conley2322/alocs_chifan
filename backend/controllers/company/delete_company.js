const delete_company_model = require('../../models/company/delete_company');
const get_all_companies = require('../../models/company/get_all_companies');
const db = require('../../database/init_db');

function delete_company(req, res) {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ error: '公司ID不能为空' });
  }

  db.get('SELECT COUNT(*) as count FROM users WHERE company = (SELECT name FROM companies WHERE id = ?)', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: '检查关联用户失败' });
    }
    
    if (row.count > 0) {
      return res.status(400).json({ error: `该公司下有${row.count}个用户，无法删除` });
    }

    delete_company_model(id, (err, changes) => {
      if (err) {
        return res.status(500).json({ error: '删除公司失败' });
      }
      if (changes === 0) {
        return res.status(404).json({ error: '公司不存在' });
      }
      get_all_companies((err, companies) => {
        if (err) {
          res.json({ message: '删除公司成功' });
        } else {
          res.json({ message: '删除公司成功', companies });
        }
      });
    });
  });
}

module.exports = delete_company;
