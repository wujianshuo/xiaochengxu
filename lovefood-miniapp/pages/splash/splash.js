const app = getApp();

Page({
  onLoad() {
    // Login disabled — go straight to home
    wx.switchTab({ url: '/pages/home/home' });
  }
});
