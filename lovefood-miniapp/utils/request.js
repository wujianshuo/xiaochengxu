const app = getApp();

function request(options) {
  return new Promise((resolve, reject) => {
    const header = {
      'Content-Type': 'application/json'
    };
    // Token is optional — backend auth is disabled
    if (app.globalData.token) {
      header['Authorization'] = 'Bearer ' + app.globalData.token;
    }

    wx.request({
      url: app.globalData.baseUrl + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: header,
      success: (res) => {
        if (res.data.code === 200) {
          resolve(res.data.data);
        } else {
          wx.showToast({ title: res.data.message || 'Error', icon: 'none' });
          reject(new Error(res.data.message));
        }
      },
      fail: (err) => {
        wx.showToast({ title: 'Network error', icon: 'none' });
        reject(err);
      }
    });
  });
}

function get(url, data) {
  return request({ url, method: 'GET', data });
}

function post(url, data) {
  return request({ url, method: 'POST', data });
}

function put(url, data) {
  return request({ url, method: 'PUT', data });
}

module.exports = { request, get, post, put };
