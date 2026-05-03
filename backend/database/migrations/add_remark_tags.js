const db = require('../init_db');

db.run(`
  CREATE TABLE IF NOT EXISTS remark_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tag_name TEXT NOT NULL UNIQUE,
    created_by TEXT NOT NULL,
    is_public INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`, (err) => {
  if (err) {
    console.error('创建 remark_tags 表失败:', err);
  } else {
    console.log('remark_tags 表创建成功');
    
    // 插入默认标签
    const default_tags = ['正常', '不要辣', '少盐', '不要香菜', '加量', '打包'];
    const stmt = db.prepare('INSERT OR IGNORE INTO remark_tags (tag_name, created_by, is_public) VALUES (?, ?, ?)');
    
    default_tags.forEach(tag => {
      stmt.run(tag, 'admin', 1);
    });
    
    stmt.finalize((err) => {
      if (err) {
        console.error('插入默认标签失败:', err);
      } else {
        console.log('默认标签插入完成');
      }
    });
  }
});
