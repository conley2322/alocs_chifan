const db = require('../../database/init_db');

function company_analysis(req, res) {
  const { date } = req.query;
  const target_date = date || new Date().toISOString().split('T')[0];

  db.all('SELECT * FROM companies ORDER BY id', (err, companies) => {
    if (err) {
      return res.status(500).json({ error: '获取公司列表失败' });
    }

    if (!companies || companies.length === 0) {
      return res.json({ date: target_date, companies: [] });
    }

    let processed = 0;
    const results = [];

    companies.forEach((company) => {
      db.all('SELECT id, name FROM users WHERE company = ?', [company.name], (err, users) => {
        if (err) {
          results.push({ name: company.name, total: 0, ordered: 0, unpaid: 0, unpaid_users: [] });
          processed++;
          if (processed === companies.length) {
            res.json({ date: target_date, companies: results });
          }
          return;
        }

        const total = users.length;
        const user_ids = users.map(u => u.id);
        const unpaid_users = [];

        if (user_ids.length === 0) {
          results.push({ name: company.name, total: 0, ordered: 0, unpaid: 0, unpaid_users: [] });
          processed++;
          if (processed === companies.length) {
            res.json({ date: target_date, companies: results });
          }
          return;
        }

        const placeholders = user_ids.map(() => '?').join(',');
        const query = `SELECT DISTINCT user_id FROM orders WHERE order_date = ? AND user_id IN (${placeholders})`;
        const queryParams = [target_date, ...user_ids];

        db.all(
          query,
          queryParams,
          (err, ordered_records) => {
            if (err) {
              results.push({ name: company.name, total, ordered: 0, unpaid: total, unpaid_users: users.map(u => ({ id: u.id, name: u.name })) });
              processed++;
              if (processed === companies.length) {
                res.json({ date: target_date, companies: results });
              }
              return;
            }

            const ordered_user_ids = new Set(ordered_records.map(r => r.user_id));
            users.forEach(user => {
              if (!ordered_user_ids.has(user.id)) {
                unpaid_users.push({ id: user.id, name: user.name });
              }
            });

            results.push({
              name: company.name,
              total,
              ordered: ordered_user_ids.size,
              unpaid: unpaid_users.length,
              unpaid_users
            });

            processed++;
            if (processed === companies.length) {
              res.json({ date: target_date, companies: results });
            }
          }
        );
      });
    });
  });
}

module.exports = company_analysis;
