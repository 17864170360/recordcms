const express = require('express');
const app = express();
const port = 8082;

// 允许跨域
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// 处理 getRouters 请求
app.get('/getRouters', (req, res) => {
  res.json({
    code: 200,
    data: [],
    msg: 'success'
  });
});

// 处理系统配置请求
app.get('/system/config/configKey/sys.logo.title', (req, res) => {
  res.json({
    code: 200,
    data: '数字档案管理系统',
    msg: 'success'
  });
});

// 其他系统配置请求
app.get('/system/config/*', (req, res) => {
  res.json({
    code: 200,
    data: '',
    msg: 'success'
  });
});

// 默认响应
app.use('*', (req, res) => {
  res.json({
    code: 200,
    data: {},
    msg: 'mock server response'
  });
});

app.listen(port, () => {
  console.log(`Mock server running at http://localhost:${port}`);
});