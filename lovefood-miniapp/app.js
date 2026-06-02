App({
  globalData: {
    token: '',
    userInfo: null,
    baseUrl: 'http://localhost:8080'
  },

  onLaunch() {
    // Login disabled
  },

  setToken(token) {
    this.globalData.token = token;
    wx.setStorageSync('token', token);
  }
});
