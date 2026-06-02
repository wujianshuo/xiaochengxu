const app = getApp();

Page({
  data: {
    userInfo: null
  },

  onShow() {
    this.setData({ userInfo: app.globalData.userInfo });
  },

  onFoodList() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onTeaList() {
    wx.navigateTo({ url: '/pages/milktea/list/list' });
  },

  onOrderList() {
    wx.navigateTo({ url: '/pages/tracking/list/list' });
  },

  onMessages() {
    wx.navigateTo({ url: '/pages/messages/index/index' });
  },

  onLogout() {
    app.globalData.token = '';
    app.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.redirectTo({ url: '/pages/splash/splash' });
  }
});
