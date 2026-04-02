const update_user_remark_model = require('../../models/user/update_user_remark');

function update_user_remark(req, res) {
  const { user_id, remark } = req.body;
  
  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }
  
  update_user_remark_model(user_id, remark, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: '更新备注失败' });
    }
    
    if (changes === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    res.json({ message: '更新备注成功' });
  });
}

module.exports = update_user_remark;
