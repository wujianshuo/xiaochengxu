import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { db } from './db';
import authRouter from './routes/auth';
import orderRouter from './routes/order';
import inventoryRouter from './routes/inventory';
import taskRouter from './routes/task';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 静态文件托管（头像等上传文件）
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 注册业务路由
app.use('/api/auth', authRouter);
app.use('/api/orders', orderRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/tasks', taskRouter);

// 健康检查路由
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '情侣小程序后端服务运行正常 🚀' });
});

// 测试数据库连接路由
app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: '数据库连接失败', error: String(error) });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
