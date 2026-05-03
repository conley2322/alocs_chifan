const get_user_by_name = require('../../models/user/get_user_by_name');
const update_user_binding = require('../../models/user/update_user_binding');
const create_login_log = require('../../models/login_log/create_login_log');
const { verify_password } = require('../../utils/password');
const { get_client_ip } = require('../../utils/ip');

function user_login(req, res) {
  const { name, browser_fingerprint, ip_address, bind_device, bind_type, password, use_password_login } = req.body;
  const client_ip = get_client_ip(req);

  if (!name) {
    return res.status(400).json({ error: '用户名不能为空' });
  }

  get_user_by_name(name, (err, user) => {
    if (err) {
      return res.status(500).json({ error: '服务器错误' });
    }
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    if (user.can_login === 0) {
      create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
        if (logErr) console.error('记录登录日志失败:', logErr);
      });
      return res.status(403).json({
        error: '账号已被禁用，无法登录',
        login_remark: user.login_remark || '请联系管理员'
      });
    }

    let login_success = false;

    if (user.bind_device === 1) {
      if (use_password_login) {
        if (!password) {
          create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
            if (logErr) console.error('记录登录日志失败:', logErr);
          });
          return res.status(400).json({ error: '请输入密码' });
        }

        const password_valid = (user.password_encrypted && verify_password(password, user.password_encrypted)) || 
                             (!user.password_encrypted && user.password === password);

        if (!password_valid) {
          create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
            if (logErr) console.error('记录登录日志失败:', logErr);
          });
          return res.status(403).json({ error: '密码错误' });
        }
        login_success = true;
      } else {
        if (user.bind_type === 'ip') {
          if (user.ip_address !== ip_address) {
            create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
              if (logErr) console.error('记录登录日志失败:', logErr);
            });
            return res.status(403).json({ error: '只能在绑定的IP地址登录' });
          }
        } else if (user.bind_type === 'fingerprint') {
          if (user.browser_fingerprint !== browser_fingerprint) {
            create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
              if (logErr) console.error('记录登录日志失败:', logErr);
            });
            return res.status(403).json({ error: '只能在绑定的浏览器登录' });
          }
        } else {
          if (user.browser_fingerprint !== browser_fingerprint || user.ip_address !== ip_address) {
            create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'failed', (logErr) => {
              if (logErr) console.error('记录登录日志失败:', logErr);
            });
            return res.status(403).json({ error: '只能在绑定的浏览器和IP地址登录' });
          }
        }
        login_success = true;
      }
    } else {
      login_success = true;
    }

    if (!login_success) {
      return;
    }

    create_login_log(user.id, user.name, browser_fingerprint, client_ip, 'success', (logErr) => {
      if (logErr) console.error('记录登录日志失败:', logErr);
    });

    if (bind_device && bind_type) {
      update_user_binding(user.id, browser_fingerprint, ip_address || client_ip, true, bind_type, (updateErr) => {
        if (updateErr) {
          console.error('更新用户绑定信息失败:', updateErr);
        }
      });
    }

    res.json({ user_id: user.id });
  });
}

module.exports = user_login;
