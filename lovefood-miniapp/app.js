App({
  globalData: {
    token: '',
    userInfo: null,
    baseUrl: 'http://localhost:8080',
    loginReady: false,
    loginCallbacks: []
  },

  onLaunch() {
    // 从缓存恢复 token
    const cachedToken = wx.getStorageSync('token');
    if (cachedToken) {
      this.globalData.token = cachedToken;
    }
    this.login();
  },

  /**
   * 登录流程：wx.login 获取 code -> 后端换 token
   * 登录失败时不阻塞页面，前端仍可正常访问（后端 dev 模式使用默认用户）
   */
  login() {
    const self = this;
    wx.login({
      success(res) {
        if (res.code) {
          wx.request({
            url: self.globalData.baseUrl + '/api/auth/login',
            method: 'POST',
            data: {
              code: res.code,
              nickname: '测试用户',
              role: 'GIRLFRIEND'
            },
            success(loginRes) {
              if (loginRes.data && loginRes.data.code === 200 && loginRes.data.data) {
                self.setToken(loginRes.data.data.token);
                self.globalData.userInfo = loginRes.data.data;
              }
              self._notifyLoginReady();
            },
            fail() {
              // 登录失败也继续，后端 dev 模式会分配默认用户
              self._notifyLoginReady();
            }
          });
        } else {
          self._notifyLoginReady();
        }
      },
      fail() {
        self._notifyLoginReady();
      }
    });
  },

  /**
   * 通知等待中的页面，登录流程已完成
   */
  _notifyLoginReady() {
    this.globalData.loginReady = true;
    const cbs = this.globalData.loginCallbacks;
    for (let i = 0; i < cbs.length; i++) {
      cbs[i]();
    }
    this.globalData.loginCallbacks = [];
  },

  /**
   * 页面可调用此方法等待登录完成后再加载数据
   */
  onLoginReady(cb) {
    if (this.globalData.loginReady) {
      cb();
    } else {
      this.globalData.loginCallbacks.push(cb);
    }
  },

  setToken(token) {
    this.globalData.token = token;
    wx.setStorageSync('token', token);
  }
});
