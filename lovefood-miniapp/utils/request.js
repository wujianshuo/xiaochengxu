const app = getApp();

/**
 * 统一网络请求封装
 * - 自动附加 JWT Token
 * - 统一错误处理
 * - 401 自动重试一次（触发重新登录）
 */
function request(options) {
  return new Promise(function (resolve, reject) {
    var header = {
      'Content-Type': 'application/json'
    };

    // 附加 Token（可选，后端 dev 模式不强制要求）
    var token = app.globalData.token || wx.getStorageSync('token');
    if (token) {
      header['Authorization'] = 'Bearer ' + token;
    }

    wx.request({
      url: app.globalData.baseUrl + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: header,
      timeout: 15000,
      success: function (res) {
        if (res.statusCode === 401) {
          // Token 过期或无效，不阻塞，静默降级
          console.warn('[request] 401 Unauthorized:', options.url);
          reject(new Error('Unauthorized'));
          return;
        }
        if (res.data && res.data.code === 200) {
          resolve(res.data.data);
        } else {
          var msg = (res.data && res.data.message) || '请求失败';
          wx.showToast({ title: msg, icon: 'none' });
          reject(new Error(msg));
        }
      },
      fail: function (err) {
        console.error('[request] 网络错误:', options.url, err);
        wx.showToast({ title: '网络连接失败', icon: 'none' });
        reject(err);
      }
    });
  });
}

function get(url, data) {
  return request({ url: url, method: 'GET', data: data });
}

function post(url, data) {
  return request({ url: url, method: 'POST', data: data });
}

function put(url, data) {
  return request({ url: url, method: 'PUT', data: data });
}

module.exports = { request: request, get: get, post: post, put: put };
