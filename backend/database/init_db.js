const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db_path = path.join(__dirname, 'ordering_system.db');

const db = new sqlite3.Database(db_path, (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('已连接到SQLite数据库');
    initTables();
  }
});

function addColumnIfNotExists(table, column, type) {
  return new Promise((resolve) => {
    db.all(`PRAGMA table_info(${table})`, (err, rows) => {
      if (err) {
        console.error(`获取 ${table} 表信息失败:`, err.message);
        resolve();
        return;
      }
      const exists = rows.some(r => r.name === column);
      if (exists) {
        resolve();
        return;
      }
      db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`, (alterErr) => {
        if (alterErr) {
          console.error(`添加 ${column} 字段失败:`, alterErr.message);
        } else {
          console.log(`添加 ${column} 字段成功`);
        }
        resolve();
      });
    });
  });
}

async function migrateUsersTable() {
  await addColumnIfNotExists('users', 'can_login', 'INTEGER DEFAULT 1');
  await addColumnIfNotExists('users', 'login_remark', 'TEXT');
}

function initTables() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      hire_date TEXT NOT NULL,
      company TEXT DEFAULT '上泓',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      browser_fingerprint TEXT,
      ip_address TEXT,
      bind_device INTEGER DEFAULT 0,
      bind_type TEXT,
      password TEXT,
      password_encrypted TEXT,
      remark TEXT,
      can_login INTEGER DEFAULT 1,
      login_remark TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      order_date TEXT NOT NULL,
      amount REAL NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      remark TEXT,
      batch_id TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key_name TEXT NOT NULL UNIQUE,
      key_value TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      operation_type TEXT NOT NULL,
      operation_date TEXT NOT NULL,
      remark TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS login_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      browser_fingerprint TEXT,
      ip_address TEXT,
      login_status TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS remark_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tag_name TEXT NOT NULL UNIQUE,
      created_by TEXT NOT NULL,
      is_public INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('创建 remark_tags 表失败:', err);
      } else {
        const stmt = db.prepare('INSERT OR IGNORE INTO remark_tags (tag_name, created_by, is_public) VALUES (?, ?, ?)');
        const default_tags = ['正常', '不要辣', '少盐', '不要香菜', '加量', '打包'];
        default_tags.forEach(tag => {
          stmt.run(tag, 'admin', 1);
        });
        stmt.finalize((err) => {
          if (err) {
            console.error('插入默认标签失败:', err);
          }
        });
      }
    });

    const stmt = db.prepare('INSERT OR IGNORE INTO admins (username, password) VALUES (?, ?)');
    stmt.run('admin', 'admin123');
    stmt.finalize();

    const default_companies = ['上泓', '开普乐'];
    const companyStmt = db.prepare('INSERT OR IGNORE INTO companies (name) VALUES (?)');
    default_companies.forEach(name => {
      companyStmt.run(name);
    });
    companyStmt.finalize();

    const default_config = [
      { key: 'order_start_time', value: '10:00' },
      { key: 'order_end_time', value: '23:59' },
      { key: 'years_threshold', value: '3' },
      { key: 'amount_under_years', value: '10' },
      { key: 'amount_over_years', value: '20' }
    ];

    const configStmt = db.prepare('INSERT OR IGNORE INTO config (key_name, key_value) VALUES (?, ?)');
    default_config.forEach(item => {
      configStmt.run(item.key, item.value);
    });
    configStmt.finalize();

    console.log('数据库表初始化完成');
  });

  migrateUsersTable();
}

module.exports = db;
