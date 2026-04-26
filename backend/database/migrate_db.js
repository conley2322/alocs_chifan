const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db_path = path.join(__dirname, 'ordering_system.db');

const db = new sqlite3.Database(db_path, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('已连接到 SQLite 数据库，开始迁移...');
    migrateTables();
  }
});

function migrateTables() {
  db.serialize(() => {
    console.log('检查并添加 users 表的 remark 字段...');
    db.run(`ALTER TABLE users ADD COLUMN remark TEXT`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('添加 users remark 字段失败:', err.message);
      } else if (!err) {
        console.log('添加 users remark 字段成功');
      }
    });

    console.log('检查并添加 orders 表的 remark 字段...');
    db.run(`ALTER TABLE orders ADD COLUMN remark TEXT`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('添加 orders remark 字段失败:', err.message);
      } else if (!err) {
        console.log('添加 orders remark 字段成功');
      }
    });

    console.log('检查并添加 operation_logs 表的 remark 字段...');
    db.run(`ALTER TABLE operation_logs ADD COLUMN remark TEXT`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('添加 operation_logs remark 字段失败:', err.message);
      } else if (!err) {
        console.log('添加 operation_logs remark 字段成功');
      }
    });

    console.log('检查并添加 orders 表的 batch_id 字段...');
    db.run(`ALTER TABLE orders ADD COLUMN batch_id TEXT`, (err) => {
      if (err && !err.message.includes('duplicate column name')) {
        console.error('添加 orders batch_id 字段失败:', err.message);
      } else if (!err) {
        console.log('添加 orders batch_id 字段成功');
      }
    });

    console.log('数据库迁移完成！');
    setTimeout(() => {
      db.close();
    }, 1000);
  });
}
