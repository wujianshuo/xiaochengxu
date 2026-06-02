const { get } = require('../../../utils/request.js');

Page({
  data: { tea: null, loading: true },

  onLoad(options) {
    if (options.id) this.loadDetail(Number(options.id));
  },

  async loadDetail(id) {
    try {
      const tea = await get('/api/milk-teas/' + id);
      this.setData({ tea, loading: false });
      wx.setNavigationBarTitle({ title: tea.name });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onOrder() {
    const tea = this.data.tea;
    wx.navigateTo({
      url: '/pages/wish/create/create?type=MILK_TEA&title=' + encodeURIComponent(tea.name) + '&image=' + encodeURIComponent(tea.image || '')
    });
  }
});
