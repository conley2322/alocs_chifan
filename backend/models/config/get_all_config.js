const db = require('../../database/init_db');

module.exports = (callback) => {
  db.all('SELECT * FROM config', (err, rows) => {
    if (err) {
      callback(err, null);
    } else {
      const config = {};
      rows.forEach(row => {
        config[row.key_name] = row.key_value;
      });
      callback(null, config);
    }
  });
};
