const db = require('../../database/init_db');

function format_local_datetime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function create_user(name, hire_date, company, callback) {
  if (typeof company === 'function') {
    callback = company;
    company = '上泓';
  }
  if (!company) company = '上泓';
  
  const now = new Date();
  const created_at = format_local_datetime(now);
  db.run(
    'INSERT INTO users (name, hire_date, company, password, created_at) VALUES (?, ?, ?, ?, ?)',
    [name, hire_date, company, name, created_at],
    function(err) {
      callback(err, this ? this.lastID : null);
    }
  );
}

module.exports = create_user;
