import { Router } from 'express';
import { db } from '../db';
import { sendWechatPushNotification } from '../notify';

const router = Router();

// 获取订单列表
router.get('/', async (req, res) => {
  try {
    const coupleId = req.query.coupleId || 1; // 临时写死，后续通过 token 解析
    const [rows] = await db.query(
      'SELECT * FROM `order` WHERE couple_id = ? ORDER BY created_at DESC',
      [coupleId]
    );
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 创建新订单
router.post('/', async (req, res) => {
  try {
    const { coupleId = 1, type, item_name, creatorId = 1, receiverId = 2 } = req.body;
    const [insertRes]: any = await db.query(
      'INSERT INTO `order` (couple_id, type, item_name, creator_id, receiver_id) VALUES (?, ?, ?, ?, ?)',
      [coupleId, type, item_name, creatorId, receiverId]
    );

    // 触发微信消息推送 (模拟)
    const [receivers]: any = await db.query('SELECT openid FROM user WHERE id = ?', [receiverId]);
    if (receivers.length > 0 && receivers[0].openid) {
      await sendWechatPushNotification(
        receivers[0].openid,
        'YOUR_TEMPLATE_ID_HERE', // 待替换
        {
          thing1: { value: item_name },
          time2: { value: new Date().toLocaleString() },
          phrase3: { value: '新点单' }
        },
        'pages/order/index'
      );
    }

    res.json({ status: 'success', message: '提交成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 催单
router.post('/:id/urge', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query(
      'UPDATE `order` SET is_urged = is_urged + 1 WHERE id = ?',
      [id]
    );

    // 查询对方 openid 并推送催单通知
    const [orders]: any = await db.query('SELECT * FROM `order` WHERE id = ?', [id]);
    const order = orders[0];
    if (order && order.receiver_id) {
      const [receivers]: any = await db.query('SELECT openid FROM user WHERE id = ?', [order.receiver_id]);
      if (receivers.length > 0 && receivers[0].openid) {
        await sendWechatPushNotification(
          receivers[0].openid,
          'YOUR_TEMPLATE_ID_HERE',
          {
            thing1: { value: order.item_name },
            phrase2: { value: '加急催单' },
            time3: { value: new Date().toLocaleString() }
          },
          'pages/order/index'
        );
      }
    }

    res.json({ status: 'success', message: '催单成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 标记完成
router.post('/:id/finish', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 更新订单状态为 2 (已完成)
    await db.query(
      'UPDATE `order` SET status = 2 WHERE id = ?',
      [id]
    );

    // 查询订单信息以给点单发起者（或者接单者）发奖励积分
    const [orders]: any = await db.query('SELECT * FROM `order` WHERE id = ?', [id]);
    const order = orders[0];
    if (order && order.creator_id) {
      // 假设这顿饭值 20 积分和 20 经验
      await db.query(
        'UPDATE user SET points = points + 20, exp = exp + 20 WHERE id = ?',
        [order.creator_id]
      );
      // 计算等级
      await db.query(
        'UPDATE user SET level = FLOOR(exp / 100) + 1 WHERE id = ?',
        [order.creator_id]
      );
    }

    res.json({ status: 'success', message: '已完成！积分 +20' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

export default router;
