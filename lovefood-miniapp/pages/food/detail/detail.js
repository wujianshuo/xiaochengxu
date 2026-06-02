const { get } = require('../../../utils/request.js');

Page({
  data: { food: null, loading: true },

  onLoad(options) {
    if (options.id) {
      this.loadDetail(Number(options.id));
    }
  },

  async loadDetail(id) {
    try {
      const food = await get('/api/foods/' + id);
      this.setData({ food, loading: false });
      wx.setNavigationBarTitle({ title: food.name });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onOrder() {
    const food = this.data.food;
    wx.navigateTo({
      url: '/pages/wish/create/create?type=FOOD&title=' + encodeURIComponent(food.name) + '&image=' + encodeURIComponent(food.image || '')
    });
  }
});
