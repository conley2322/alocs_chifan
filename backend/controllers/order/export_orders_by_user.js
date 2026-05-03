const xlsx = require('xlsx');
const path = require('path');
const get_all_config = require('../../models/config/get_all_config');
const get_all_orders_export = require('../../models/order/get_all_orders_export');

function export_orders_by_user(req, res) {
  const { start_date, end_date, date } = req.query;

  get_all_config((err, config) => {
    if (err) {
      return res.status(500).json({ error: '获取配置失败' });
    }

    get_all_orders_export(start_date || date, end_date, (err, orders) => {
      if (err) {
        return res.status(500).json({ error: '获取点餐记录失败' });
      }

      if (!orders || orders.length === 0) {
        return res.status(404).json({ error: '没有找到对应日期的点餐记录' });
      }

      const users_map = {};
      const all_dates_set = new Set();

      orders.forEach(order => {
        if (!users_map[order.user_id]) {
          users_map[order.user_id] = {
            user_id: order.user_id,
            user_name: order.user_name,
            company: order.company || '上泓',
            orders: {}
          };
        }
        users_map[order.user_id].orders[order.order_date] = {
          amount: order.amount,
          remark: order.remark || ''
        };
        all_dates_set.add(order.order_date);
      });

      const all_dates = Array.from(all_dates_set).sort();

      const headers = ['姓名', '公司'];
      all_dates.forEach(d => {
        headers.push(d);
      });
      headers.push('总金额');

      const data = [];
      Object.values(users_map).forEach(user_data => {
        const row = [user_data.user_name, user_data.company];
        let total = 0;
        all_dates.forEach(d => {
          if (user_data.orders[d]) {
            row.push(user_data.orders[d].amount);
            total += user_data.orders[d].amount;
          } else {
            row.push('');
          }
        });
        row.push(total);
        data.push(row);
      });

      const worksheet_data = [headers, ...data];
      const worksheet = xlsx.utils.aoa_to_sheet(worksheet_data);

      worksheet['!cols'] = [
        { wch: 15 },
        { wch: 10 }
      ];
      all_dates.forEach(() => {
        worksheet['!cols'].push({ wch: 12 });
      });
      worksheet['!cols'].push({ wch: 12 });

      const workbook = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(workbook, worksheet, '点餐记录');

      let file_suffix = '全部';
      if (start_date && end_date) {
        file_suffix = `${start_date}_${end_date}`;
      } else if (start_date || date) {
        file_suffix = start_date || date;
      }
      
      const file_name = `点餐记录_按用户_${file_suffix}.xlsx`;
      const file_path = path.join(__dirname, '../../uploads', file_name);
      xlsx.writeFile(workbook, file_path);

      res.download(file_path, file_name);
    });
  });
}

module.exports = export_orders_by_user;
