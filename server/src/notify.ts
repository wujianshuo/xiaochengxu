/**
 * 微信小程序订阅消息推送模块 (真实网络请求)
 * 官方文档: https://developers.weixin.qq.com/miniprogram/dev/OpenApiDoc/mp-message-management/subscribe-message/sendMessage.html
 */

// 缓存 AccessToken 以避免频繁请求限制
let cachedAccessToken = '';
let tokenExpiresAt = 0;

const getAccessToken = async () => {
  const appId = process.env.WX_APPID;
  const secret = process.env.WX_APPSECRET;

  if (!appId || !secret || secret === 'your_app_secret') {
    throw new Error('缺少真实的 WX_APPID 或 WX_APPSECRET，无法调用微信接口');
  }

  // 如果缓存的 Token 有效，直接返回
  if (cachedAccessToken && Date.now() < tokenExpiresAt) {
    return cachedAccessToken;
  }

  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${secret}`;
  const response = await fetch(url);
  const data = await response.json();

  if (data.errcode) {
    throw new Error(`获取 AccessToken 失败: ${data.errmsg}`);
  }

  cachedAccessToken = data.access_token;
  // 提前 5 分钟过期
  tokenExpiresAt = Date.now() + (data.expires_in - 300) * 1000;
  
  return cachedAccessToken;
};

export const sendWechatPushNotification = async (
  touser: string,
  template_id: string,
  data: any,
  page: string = 'pages/index/index'
) => {
  try {
    const accessToken = await getAccessToken();
    
    const payload = {
      touser,
      template_id,
      page,
      data,
      miniprogram_state: 'developer', // developer为开发版；trial为体验版；formal为正式版
      lang: 'zh_CN'
    };

    console.log('====================================');
    console.log('🚀 [微信推送触发] 正在向微信服务器发起真实请求...');
    console.log(`👤 接收方 OpenID: ${touser}`);
    console.log(`📇 模板 ID: ${template_id}`);

    const url = `https://api.weixin.qq.com/cgi-bin/message/subscribe/send?access_token=${accessToken}`;
    
    const response = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Content-Type': 'application/json' }
    });
    
    const result = await response.json();
    console.log('📦 微信 API 返回结果:', result);
    console.log('====================================');
    
    return result;
  } catch (error) {
    console.error('❌ 发送推送失败:', error);
    return { errcode: -1, errmsg: String(error) };
  }
};
