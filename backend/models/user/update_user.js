const db = require('../../database/init_db');

module.exports = (id, name, hire_date, company, callback) => {
  if (typeof company === 'function') {
    callback = company;
    company = null;
  }
  
  if (company) {
    db.run(
      'UPDATE users SET name = ?, hire_date = ?, company = ? WHERE id = ?',
      [name, hire_date, company, id],
      function(err) {
        callback(err, this ? this.changes : 0);
      }
    );
  } else {
    db.run(
      'UPDATE users SET name = ?, hire_date = ? WHERE id = ?',
      [name, hire_date, id],
      function(err) {
        callback(err, this ? this.changes : 0);
      }
    );
  }
};
