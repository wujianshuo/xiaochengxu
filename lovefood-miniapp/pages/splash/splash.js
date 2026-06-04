const app = getApp();

Page({
  data: {
    loading: true,
    showRetry: false
  },

  onLoad() {
    // 等待登录完成后跳转到首页
    app.onLoginReady(() => {
      wx.switchTab({ url: '/pages/home/home' });
    });
    // 3 秒超时保护
    setTimeout(() => {
      if (!app.globalData.loginReady) {
        this.setData({ loading: false, showRetry: true });
      }
    }, 3000);
  },

  onRetry() {
    this.setData({ loading: true, showRetry: false });
    app.login();
    app.onLoginReady(() => {
      wx.switchTab({ url: '/pages/home/home' });
    });
  }
});
