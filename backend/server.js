const express = require('express');
const cors = require('cors');
const path = require('path');
const os = require('os');

console.log('正在初始化服务器...');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', true);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

console.log('正在初始化数据库...');
require('./database/init_db');

console.log('正在加载路由...');

app.use('/api/auth', require('./routes/auth'));
app.use('/api/config', require('./routes/config'));
app.use('/api/users', require('./routes/user'));
app.use('/api/orders', require('./routes/order'));
app.use('/api/logs', require('./routes/log'));
app.use('/api/login_logs', require('./routes/login_log'));
app.use('/api/amount', require('./routes/amount'));
app.use('/api/companies', require('./routes/company'));
app.use('/api/analysis', require('./routes/analysis'));
app.use('/api/tags', require('./routes/tag'));

console.log('路由加载完成');

const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.use('/', (req, res, next) => {
  if (!req.url.startsWith('/api')) {
    res.sendFile(path.join(publicPath, 'index.html'));
  } else {
    next();
  }
});

app.use((req, res) => {
  console.log(`404: ${req.method} ${req.url}`);
  res.status(404).json({ error: '接口不存在' });
});

function getLocalIPv4() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const localIPv4 = getLocalIPv4();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务器运行在 http://${localIPv4}:${PORT}`);
  console.log(`本地访问 http://localhost:${PORT}`);
});

module.exports = app;
