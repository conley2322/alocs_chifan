const get_user_by_id = require('../../models/user/get_user_by_id');
const update_user_binding = require('../../models/user/update_user_binding');
const { get_client_ip } = require('../../utils/ip');

function user_bind_device(req, res) {
  const { user_id, browser_fingerprint, ip_address, bind_type } = req.body;
  const client_ip = get_client_ip(req);

  if (!user_id || !bind_type) {
    return res.status(400).json({ error: '参数不完整' });
  }

  get_user_by_id(user_id, (err, user) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const final_ip = ip_address || client_ip;

    update_user_binding(user_id, browser_fingerprint || null, final_ip, true, bind_type, (updateErr) => {
      if (updateErr) {
        return res.status(500).json({ error: '绑定失败' });
      }
      res.json({ message: '绑定成功' });
    });
  });
}

module.exports = user_bind_device;
