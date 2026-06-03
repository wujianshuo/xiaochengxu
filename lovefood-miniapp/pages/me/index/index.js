const app = getApp();

Page({
  data: {
    userInfo: null,
    orderStats: {
      pending: 0,
      processing: 0,
      completed: 0
    }
  },

  onShow() {
    const userInfo = app.globalData.userInfo;
    this.setData({ userInfo });
    this.loadOrderStats();
  },

  loadOrderStats() {
    this.setData({
      orderStats: { pending: 0, processing: 0, completed: 0 }
    });
  },

  onEditProfile() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onFoodList() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onTeaList() {
    wx.navigateTo({ url: '/pages/milktea/list/list' });
  },

  onOrderList(e) {
    const status = e && e.currentTarget && e.currentTarget.dataset.status;
    const url = status
      ? '/pages/tracking/list/list?status=' + status
      : '/pages/tracking/list/list';
    wx.navigateTo({ url });
  },

  onFavorites() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onMessages() {
    wx.navigateTo({ url: '/pages/messages/index/index' });
  },

  onAddress() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onPartner() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onAchievements() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onPreferences() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onFeedback() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onLogout() {
    app.globalData.token = '';
    app.globalData.userInfo = null;
    wx.removeStorageSync('token');
    wx.redirectTo({ url: '/pages/splash/splash' });
  }
});
