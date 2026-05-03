const xlsx = require('xlsx');
const path = require('path');

function download_template(req, res) {
  const template_data = [
    { '名称': '张三', '入职时间': '2024-01-01', '公司': '上泓' },
    { '名称': '李四', '入职时间': '2023-06-15', '公司': '开普乐' }
  ];

  const worksheet = xlsx.utils.json_to_sheet(template_data);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, '用户模板');

  const file_name = '用户导入模板.xlsx';
  const file_path = path.join(__dirname, '../../uploads', file_name);
  xlsx.writeFile(workbook, file_path);

  res.download(file_path, file_name);
}

module.exports = download_template;
