const { get, put } = require('../../../utils/request.js');
const C = require('../../../utils/const.js');

Page({
  data: {
    order: null,
    aiResult: null,
    loading: true,
    statusFlow: ['PENDING', 'NOTIFIED', 'PROCESSING', 'FINISHED']
  },

  onLoad(options) {
    if (options.id) this.loadDetail(Number(options.id));
  },

  async loadDetail(id) {
    try {
      const order = await get('/api/orders/' + id);
      this.setData({ order, loading: false });
      wx.setNavigationBarTitle({ title: '订单 #' + order.orderNo });

      this.loadAiResult(id);
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  async loadAiResult(orderId) {
    try {
      const data = await get('/api/ai/order/' + orderId);
      this.setData({ aiResult: data });
    } catch (e) {}
  },

  getStatusIndex(status) {
    return this.data.statusFlow.indexOf(status);
  },

  async onUpdateStatus(e) {
    const toStatus = e.currentTarget.dataset.status;
    try {
      const order = await put('/api/orders/' + this.data.order.id + '/status', { status: toStatus });
      this.setData({ order });
      wx.showToast({ title: '状态已更新', icon: 'success' });
    } catch (e) {}
  }
});
