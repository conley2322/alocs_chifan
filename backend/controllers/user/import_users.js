const xlsx = require('xlsx');
const create_user = require('../../models/user/create_user');

function format_local_date(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function parse_date(date_value) {
  if (!date_value) return null;

  if (date_value instanceof Date) {
    return format_local_date(date_value);
  }

  const date_str = String(date_value).trim();

  if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(date_str)) {
    return date_str.replace(/\//g, '-');
  }

  if (/^\d{5,}$/.test(date_str)) {
    const excel_date = parseInt(date_str);
    const excel_epoch = new Date(1900, 0, 1);
    const date = new Date(excel_epoch.getTime() + (excel_date - 2) * 24 * 60 * 60 * 1000);
    return format_local_date(date);
  }

  return date_str;
}

function import_users(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: '请上传Excel文件' });
  }

  const mode = req.body.mode || 'new';

  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheet_name = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheet_name];
    const data = xlsx.utils.sheet_to_json(worksheet);

    let success_count = 0;
    let error_count = 0;
    let processed = 0;
    const total = data.length;

    if (total === 0) {
      return res.status(400).json({ error: 'Excel文件中没有数据' });
    }

    if (mode === 'cover') {
      const delete_all_users = require('../../models/user/delete_all_users');
      delete_all_users((err) => {
        if (err) {
          return res.status(500).json({ error: '清空用户表失败' });
        }
        process_import_data();
      });
    } else {
      process_import_data();
    }

    function process_import_data() {
      data.forEach((row) => {
        const name = row['名称'] || row['name'] || row['姓名'];
        let hire_date = row['入职时间'] || row['hire_date'] || row['hireDate'];
        const company = row['公司'] || row['company'] || '上泓';

        if (!name || !hire_date) {
          error_count++;
          processed++;
          if (processed === total) {
            res.json({ success_count, error_count });
          }
          return;
        }

        hire_date = parse_date(hire_date);
        if (!hire_date) {
          error_count++;
          processed++;
          if (processed === total) {
            res.json({ success_count, error_count });
          }
          return;
        }

        create_user(name, hire_date, company, (err) => {
          if (err) {
            error_count++;
          } else {
            success_count++;
          }
          processed++;
          if (processed === total) {
            res.json({ success_count, error_count });
          }
        });
      });
    }
  } catch (error) {
    res.status(500).json({ error: '解析Excel文件失败' });
  }
}

module.exports = import_users;
