import { Router } from 'express';
import { db } from '../db';

const router = Router();

// 获取物资列表
router.get('/', async (req, res) => {
  try {
    const coupleId = req.query.coupleId || 1; 
    const [rows] = await db.query(
      'SELECT * FROM inventory WHERE couple_id = ? ORDER BY created_at DESC',
      [coupleId]
    );
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 添加新物资
router.post('/', async (req, res) => {
  try {
    const { coupleId = 1, item_name, quantity, location, category } = req.body;
    await db.query(
      'INSERT INTO inventory (couple_id, item_name, quantity, location, category) VALUES (?, ?, ?, ?, ?)',
      [coupleId, item_name, quantity, location, category]
    );
    res.json({ status: 'success', message: '物资记录成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 更新物资数量
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    await db.query('UPDATE inventory SET quantity = ? WHERE id = ?', [quantity, id]);
    res.json({ status: 'success', message: '数量更新成功' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

// 删除物资
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM inventory WHERE id = ?', [id]);
    res.json({ status: 'success', message: '物资已移除' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: String(error) });
  }
});

export default router;
