const { get } = require('../../utils/request.js');

Page({
  data: {
    hotFoods: [],
    hotTeas: [],
    categories: [],
    brands: [],
    recentOrders: [],
    loading: true
  },

  onShow() {
    this.loadHomeData();
  },

  async loadHomeData() {
    try {
      const data = await get('/api/home');
      this.setData({
        hotFoods: data.hotFoods || [],
        hotTeas: data.hotTeas || [],
        categories: data.categories || [],
        brands: data.brands || [],
        recentOrders: data.recentOrders || [],
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onCategoryTap(e) {
    wx.navigateTo({ url: '/pages/food/list/list?categoryId=' + (e.currentTarget.dataset.id || '') });
  },

  onOrderTap(e) {
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + e.currentTarget.dataset.id });
  },

  onMoreFood() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onMoreTea() {
    wx.navigateTo({ url: '/pages/milktea/list/list' });
  }
});
