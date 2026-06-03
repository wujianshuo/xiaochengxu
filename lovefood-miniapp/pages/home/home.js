const { get } = require('../../utils/request.js');

Page({
  data: {
    coupleInfo: { wishCount: 0, daysTogether: 0 },
    quickEntries: [
      { name: '想吃饭', icon: '/images/icon-wish-meal.png', type: 'meal' },
      { name: '想喝奶茶', icon: '/images/icon-wish-tea.png', type: 'milktea' },
      { name: '想吃零食', icon: '/images/icon-wish-snack.png', type: 'snack' },
      { name: '想要礼物', icon: '/images/icon-wish-gift.png', type: 'gift' }
    ],
    aiRecommendations: [],
    recentActivities: [],
    hotFoods: [],
    hotTeas: [],
    loading: true,
    loadError: false
  },

  onShow() {
    this.loadHomeData();
  },

  onPullDownRefresh() {
    this.loadHomeData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  async loadHomeData() {
    this.setData({ loading: true, loadError: false });
    try {
      const data = await get('/api/home');
      this.setData({
        coupleInfo: data.coupleInfo || { wishCount: 0, daysTogether: 0 },
        quickEntries: data.quickEntries || this.data.quickEntries,
        aiRecommendations: data.aiRecommendations || [],
        recentActivities: data.recentActivities || [],
        hotFoods: data.hotFoods || [],
        hotTeas: data.hotTeas || [],
        loading: false,
        loadError: false
      });
    } catch (e) {
      this.setData({ loading: false, loadError: true });
    }
  },

  onRetry() {
    this.loadHomeData();
  },

  onSearchTap() {
    wx.navigateTo({ url: '/pages/food/list/list' });
  },

  onQuickEntry(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({ url: '/pages/wish/create/create?type=' + type });
  },

  onAIChat() {
    wx.navigateTo({ url: '/pages/ai/chat/chat' });
  },

  onGoWish() {
    wx.navigateTo({ url: '/pages/wish/create/create' });
  },

  onActivityTap(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + id });
  }
});
