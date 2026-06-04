import { Router } from 'express';
import { db } from '../db';

const router = Router();

// 获取某对情侣的所有卡券或任务
router.get('/', async (req, res) => {
  try {
    const { coupleId } = req.query;
    if (!coupleId) return res.status(400).json({ status: 'error', message: 'Missing coupleId' });

    // 这里统一查询 voucher 表作为小红花/愿望券
    const [vouchers]: any = await db.query(
      'SELECT * FROM voucher WHERE couple_id = ? ORDER BY created_at DESC',
      [coupleId]
    );

    res.json({ status: 'success', data: vouchers });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 创建愿望券
router.post('/', async (req, res) => {
  try {
    const { coupleId, title, desc, points, creatorId } = req.body;
    if (!coupleId || !title) return res.status(400).json({ status: 'error', message: 'Missing fields' });

    await db.query(
      'INSERT INTO voucher (couple_id, title, description, points_cost, creator_id) VALUES (?, ?, ?, ?, ?)',
      [coupleId, title, desc || '', points || 0, creatorId]
    );

    res.json({ status: 'success', message: '创建成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 核销愿望券
router.post('/:id/redeem', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 把 is_redeemed 标记为 1
    await db.query(
      'UPDATE voucher SET is_redeemed = 1 WHERE id = ?',
      [id]
    );

    res.json({ status: 'success', message: '核销成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// ------------------- 以下为每日打卡任务逻辑 -------------------

// 获取当天的日常打卡任务（如果没有则自动生成3个）
router.get('/daily', async (req, res) => {
  try {
    const { coupleId } = req.query;
    if (!coupleId) return res.status(400).json({ status: 'error', message: 'Missing coupleId' });

    // 检查今天是否已经有任务
    const today = new Date().toISOString().split('T')[0];
    const [tasks]: any = await db.query(
      'SELECT * FROM daily_task WHERE couple_id = ? AND task_date = ?',
      [coupleId, today]
    );

    if (tasks.length > 0) {
      return res.json({ status: 'success', data: tasks });
    }

    // 如果今天没有任务，生成默认的 3 个情侣互动小任务
    const defaultTasks = [
      { name: '对TA说一句早安或晚安', points: 10 },
      { name: '今天喝满 8 杯水', points: 5 },
      { name: '互相夸奖对方一次', points: 15 }
    ];

    for (let t of defaultTasks) {
      await db.query(
        'INSERT INTO daily_task (couple_id, task_name, reward_points, task_date) VALUES (?, ?, ?, ?)',
        [coupleId, t.name, t.points, today]
      );
    }

    const [newTasks]: any = await db.query(
      'SELECT * FROM daily_task WHERE couple_id = ? AND task_date = ?',
      [coupleId, today]
    );

    res.json({ status: 'success', data: newTasks });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 完成每日打卡任务
router.post('/daily/:id/checkin', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    // 获取任务信息
    const [tasks]: any = await db.query('SELECT * FROM daily_task WHERE id = ?', [id]);
    const task = tasks[0];
    
    if (!task || task.is_completed === 1) {
      return res.status(400).json({ status: 'error', message: '任务不存在或已完成' });
    }

    // 更新任务为已完成
    await db.query('UPDATE daily_task SET is_completed = 1 WHERE id = ?', [id]);

    // 给用户加积分和经验
    if (userId) {
      await db.query(
        'UPDATE user SET points = points + ?, exp = exp + ? WHERE id = ?',
        [task.reward_points, task.reward_points, userId]
      );
      
      // 简单等级计算逻辑：每 100 经验升 1 级
      await db.query(
        'UPDATE user SET level = FLOOR(exp / 100) + 1 WHERE id = ?',
        [userId]
      );
    }

    res.json({ status: 'success', message: `打卡成功，积分 +${task.reward_points}` });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

export default router;
