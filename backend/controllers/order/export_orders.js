const xlsx = require('xlsx');
const path = require('path');
const get_all_config = require('../../models/config/get_all_config');
const get_all_orders_export = require('../../models/order/get_all_orders_export');

function export_orders(req, res) {
  const { start_date, end_date, date } = req.query;

  get_all_config((err, config) => {
    if (err) {
      return res.status(500).json({ error: '获取配置失败' });
    }

    get_all_orders_export(start_date || date, end_date, (err, orders) => {
      if (err) {
        console.error('查询订单失败:', err);
        return res.status(500).json({ error: '获取点餐记录失败' });
      }

      console.log('导出参数:', { start_date, end_date, date });
      console.log('查询到的订单数量:', orders ? orders.length : 0);
      if (orders && orders.length > 0) {
        console.log('第一条订单数据:', orders[0]);
      }

      if (!orders || orders.length === 0) {
        return res.status(404).json({ error: '没有找到对应日期的点餐记录' });
      }

      const export_data = orders.map(order => ({
        '日期': order.order_date,
        '公司': order.company || '上泓',
        '姓名': order.user_name,
        '金额': order.amount,
        '备注': order.remark || ''
      }));

      const worksheet = xlsx.utils.json_to_sheet(export_data);
      const workbook = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(workbook, worksheet, '点餐记录');

      let file_suffix = '全部';
      if (start_date && end_date) {
        file_suffix = `${start_date}_${end_date}`;
      } else if (start_date || date) {
        file_suffix = start_date || date;
      }
      
      const file_name = `点餐记录_${file_suffix}.xlsx`;
      const file_path = path.join(__dirname, '../../uploads', file_name);
      xlsx.writeFile(workbook, file_path);

      res.download(file_path, file_name);
    });
  });
}

module.exports = export_orders;
