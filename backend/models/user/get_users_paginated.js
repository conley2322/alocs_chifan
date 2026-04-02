const db = require('../../database/init_db');

module.exports = (page, page_size, callback) => {
  const offset = (page - 1) * page_size;
  
  db.all('SELECT * FROM users ORDER BY id LIMIT ? OFFSET ?', [page_size, offset], (err, users) => {
    if (err) {
      return callback(err);
    }
    
    db.get('SELECT COUNT(*) as total FROM users', (count_err, count_result) => {
      if (count_err) {
        return callback(count_err);
      }
      
      const total = count_result.total;
      const total_pages = Math.ceil(total / page_size);
      
      callback(null, {
        users,
        total,
        total_pages,
        page,
        page_size
      });
    });
  });
};
