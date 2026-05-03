const db = require('../../database/init_db');

function get_remark_tags(req, res) {
  const { user_id, is_admin } = req.query;
  
  if (!user_id) {
    return res.status(400).json({ error: '用户ID不能为空' });
  }
  
  // 管理员获取所有标签，并关联用户名
  if (is_admin === '1') {
    db.all(
      `SELECT rt.*, u.name as user_name 
       FROM remark_tags rt 
       LEFT JOIN users u ON rt.created_by = u.id
       ORDER BY rt.created_by = 'admin' DESC, rt.created_at ASC`,
      (err, tags) => {
        if (err) {
          return res.status(500).json({ error: '获取标签失败' });
        }
        res.json(tags);
      }
    );
    return;
  }
  
  // 普通用户获取：管理员公开标签 + 自己的标签 + 其他用户公开标签
  db.all(
    `SELECT * FROM remark_tags 
     WHERE (created_by = 'admin' AND is_public = 1) 
        OR created_by = ? 
        OR (is_public = 1 AND created_by != 'admin' AND created_by != ?)
     ORDER BY 
       CASE WHEN created_by = 'admin' THEN 0 WHEN created_by = ? THEN 1 ELSE 2 END,
       created_at ASC`,
    [user_id, user_id, user_id],
    (err, tags) => {
      if (err) {
        return res.status(500).json({ error: '获取标签失败' });
      }
      res.json(tags);
    }
  );
}

function add_remark_tag(req, res) {
  const { user_id, tag_name, is_public = 0 } = req.body;
  
  if (!user_id || !tag_name) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  db.run(
    'INSERT INTO remark_tags (tag_name, created_by, is_public) VALUES (?, ?, ?)',
    [tag_name.trim(), user_id, is_public ? 1 : 0],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint')) {
          return res.status(400).json({ error: '标签已存在' });
        }
        return res.status(500).json({ error: '添加标签失败' });
      }
      res.json({ id: this.lastID, message: '添加成功' });
    }
  );
}

function delete_remark_tag(req, res) {
  const { user_id, tag_id, is_admin } = req.body;
  
  if (!user_id || !tag_id) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  if (is_admin) {
    db.run('DELETE FROM remark_tags WHERE id = ?', [tag_id], function(err) {
      if (err) {
        return res.status(500).json({ error: '删除失败' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: '标签不存在' });
      }
      res.json({ message: '删除成功' });
    });
  } else {
    db.run('DELETE FROM remark_tags WHERE id = ? AND created_by = ?', [tag_id, user_id], function(err) {
      if (err) {
        return res.status(500).json({ error: '删除失败' });
      }
      if (this.changes === 0) {
        return res.status(403).json({ error: '无权删除此标签' });
      }
      res.json({ message: '删除成功' });
    });
  }
}

function update_tag_public(req, res) {
  const { user_id, tag_id, is_public } = req.body;
  
  if (!user_id || !tag_id || is_public === undefined) {
    return res.status(400).json({ error: '参数不完整' });
  }
  
  // 管理员可以修改所有标签
  if (user_id === 'admin') {
    db.run(
      'UPDATE remark_tags SET is_public = ? WHERE id = ?',
      [is_public ? 1 : 0, tag_id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: '更新失败' });
        }
        if (this.changes === 0) {
          return res.status(404).json({ error: '标签不存在' });
        }
        res.json({ message: '更新成功' });
      }
    );
  } else {
    // 普通用户只能修改自己创建的标签
    db.run(
      'UPDATE remark_tags SET is_public = ? WHERE id = ? AND created_by = ?',
      [is_public ? 1 : 0, tag_id, user_id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: '更新失败' });
        }
        if (this.changes === 0) {
          return res.status(403).json({ error: '无权修改此标签' });
        }
        res.json({ message: '更新成功' });
      }
    );
  }
}

module.exports = {
  get_remark_tags,
  add_remark_tag,
  delete_remark_tag,
  update_tag_public
};
