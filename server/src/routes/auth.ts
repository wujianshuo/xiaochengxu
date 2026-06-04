import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../db';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lovefood_secret_key';

// ==================== 头像上传配置 ====================
const uploadsDir = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const name = `avatar_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, name);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 最大 2MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('仅支持 jpg/png/gif/webp 格式的图片') as any, false);
    }
    cb(null, true);
  }
});

// ==================== JWT 认证中间件 ====================
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ status: 'error', message: '未登录，请先登录' });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    (req as any).userId = decoded.userId;
    (req as any).openid = decoded.openid;
    next();
  } catch {
    return res.status(401).json({ status: 'error', message: 'Token 已过期，请重新登录' });
  }
};

// ==================== 1. 微信登录（真实 jscode2session）====================
router.post('/login', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ status: 'error', message: '缺少登录凭证 code' });
    }

    // 校验后端配置
    const appId = process.env.WX_APPID;
    const secret = process.env.WX_APPSECRET;
    if (!appId || !secret || secret === 'your_app_secret') {
      throw new Error('服务端未配置 WX_APPID 或 WX_APPSECRET，请在 .env 中填写');
    }

    // 临时清除代理环境变量（防止 singbox/clash 等工具干扰 TLS 握手）
    const proxyKeys = ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy'];
    const savedProxy: Record<string, string | undefined> = {};
    proxyKeys.forEach(k => { savedProxy[k] = process.env[k]; delete process.env[k]; });

    // 请求微信 jscode2session 接口，用 code 换取 openid
    const wxUrl = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;
    console.log('🔑 [微信登录] 正在验证 code...');
    const wxRes = await fetch(wxUrl).then(r => r.json()) as any;

    // 恢复代理环境变量
    Object.entries(savedProxy).forEach(([k, v]) => { if (v) process.env[k] = v; });

    console.log('🔑 [微信登录] 微信返回:', JSON.stringify(wxRes));
    if (wxRes.errcode) {
      throw new Error(`微信接口错误 (${wxRes.errcode}): ${wxRes.errmsg}`);
    }

    const openid: string = wxRes.openid;

    // 查找或创建用户
    let [users]: any = await db.query('SELECT * FROM user WHERE openid = ?', [openid]);
    let user = users[0];
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      // 新用户注册，昵称留空，等待用户通过资料设置页面填写
      const [result]: any = await db.query(
        'INSERT INTO user (openid, nickname) VALUES (?, ?)',
        [openid, '']
      );
      const [rows]: any = await db.query('SELECT * FROM user WHERE id = ?', [result.insertId]);
      user = rows[0];
      console.log(`✅ [新用户注册] id=${user.id}, openid=${openid}`);
    } else {
      console.log(`✅ [老用户登录] id=${user.id}, nickname=${user.nickname}`);
    }

    // 查询情侣绑定关系
    let coupleId = null;
    if (user.partner_id) {
      const [couples]: any = await db.query(
        'SELECT id FROM couple WHERE user1_id = ? OR user2_id = ? LIMIT 1',
        [user.id, user.id]
      );
      if (couples.length > 0) coupleId = couples[0].id;
    }

    // 生成 JWT（有效期 30 天，适合情侣小程序的使用频率）
    const token = jwt.sign(
      { userId: user.id, openid },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // 判断是否需要设置资料（昵称为空视为新用户未设置）
    const needSetProfile = !user.nickname;

    res.json({
      status: 'success',
      data: {
        token,
        isNewUser,
        needSetProfile,
        user: {
          id: user.id,
          openid: user.openid,
          nickname: user.nickname || '',
          avatar: user.avatar || '',
          partnerId: user.partner_id,
          coupleId,
          points: user.points || 0,
          exp: user.exp || 0,
          level: user.level || 1
        }
      }
    });
  } catch (error: any) {
    console.error('❌ [登录失败]', error);
    res.status(500).json({ status: 'error', message: error.message || '服务器内部错误' });
  }
});

// ==================== 2. 获取当前登录用户的最新信息 ====================
router.get('/me', authMiddleware, async (req: any, res) => {
  try {
    const [users]: any = await db.query('SELECT * FROM user WHERE id = ?', [req.userId]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: '用户不存在' });
    }

    const user = users[0];

    // 查询情侣关系
    let coupleId = null;
    if (user.partner_id) {
      const [couples]: any = await db.query(
        'SELECT id FROM couple WHERE user1_id = ? OR user2_id = ? LIMIT 1',
        [user.id, user.id]
      );
      if (couples.length > 0) coupleId = couples[0].id;
    }

    // 查询伴侣的基本信息（昵称、头像）
    let partner = null;
    if (user.partner_id) {
      const [rows]: any = await db.query(
        'SELECT id, nickname, avatar, points, exp, level FROM user WHERE id = ?',
        [user.partner_id]
      );
      if (rows.length > 0) partner = rows[0];
    }

    res.json({
      status: 'success',
      data: {
        id: user.id,
        openid: user.openid,
        nickname: user.nickname || '',
        avatar: user.avatar || '',
        partnerId: user.partner_id,
        partner,
        coupleId,
        points: user.points || 0,
        exp: user.exp || 0,
        level: user.level || 1
      }
    });
  } catch (error: any) {
    console.error('❌ [获取用户信息失败]', error);
    res.status(500).json({ status: 'error', message: error.message || '服务器内部错误' });
  }
});

// ==================== 3. 更新用户资料（头像 + 昵称）====================
router.post('/update-profile', authMiddleware, upload.single('avatar'), async (req: any, res) => {
  try {
    const { nickname } = req.body;
    const file = req.file;

    const updates: string[] = [];
    const values: any[] = [];

    // 更新昵称
    if (nickname && nickname.trim()) {
      updates.push('nickname = ?');
      values.push(nickname.trim());
    }

    // 更新头像（如果上传了文件）
    if (file) {
      const avatarPath = `/uploads/avatars/${file.filename}`;
      updates.push('avatar = ?');
      values.push(avatarPath);
    }

    if (updates.length === 0) {
      return res.status(400).json({ status: 'error', message: '请提供昵称或头像' });
    }

    values.push(req.userId);
    await db.query(`UPDATE user SET ${updates.join(', ')} WHERE id = ?`, values);

    // 返回更新后的用户信息
    const [users]: any = await db.query('SELECT id, nickname, avatar FROM user WHERE id = ?', [req.userId]);
    const user = users[0];

    console.log(`✅ [资料更新] 用户 ${req.userId}: 昵称="${user.nickname}", 头像="${user.avatar}"`);

    res.json({
      status: 'success',
      message: '资料更新成功',
      data: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar
      }
    });
  } catch (error: any) {
    console.error('❌ [更新资料失败]', error);
    res.status(500).json({ status: 'error', message: error.message || '服务器内部错误' });
  }
});

// ==================== 4. 情侣绑定 ====================
router.post('/bind', async (req, res) => {
  try {
    const { userId, inviteCode } = req.body;
    const partnerId = parseInt(inviteCode);

    if (!userId || !partnerId || isNaN(partnerId)) {
      return res.status(400).json({ status: 'error', message: '参数错误' });
    }
    if (userId === partnerId) {
      return res.status(400).json({ status: 'error', message: '不能绑定自己哦' });
    }

    // 检查对方是否存在
    const [partners]: any = await db.query('SELECT * FROM user WHERE id = ?', [partnerId]);
    if (partners.length === 0) {
      return res.status(404).json({ status: 'error', message: '邀请码无效，找不到该用户' });
    }

    // 检查双方是否已有绑定
    const [self]: any = await db.query('SELECT partner_id FROM user WHERE id = ?', [userId]);
    if (self[0]?.partner_id) {
      return res.status(400).json({ status: 'error', message: '你已经绑定了伴侣' });
    }
    if (partners[0].partner_id) {
      return res.status(400).json({ status: 'error', message: '对方已经有伴侣了' });
    }

    // 创建情侣关系
    const [coupleRes]: any = await db.query(
      'INSERT INTO couple (user1_id, user2_id, start_date) VALUES (?, ?, CURDATE())',
      [userId, partnerId]
    );
    const coupleId = coupleRes.insertId;

    // 双向绑定
    await db.query('UPDATE user SET partner_id = ? WHERE id = ?', [partnerId, userId]);
    await db.query('UPDATE user SET partner_id = ? WHERE id = ?', [userId, partnerId]);

    console.log(`💕 [绑定成功] 用户 ${userId} ↔ ${partnerId}, coupleId=${coupleId}`);

    res.json({ status: 'success', message: '绑定成功！', data: { coupleId } });
  } catch (error: any) {
    console.error('❌ [绑定失败]', error);
    res.status(500).json({ status: 'error', message: error.message || '服务器内部错误' });
  }
});

export default router;
