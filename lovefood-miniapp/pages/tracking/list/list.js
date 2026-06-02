const { get } = require('../../../utils/request.js');

Page({
  data: {
    orders: [],
    currentTab: 'all',
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'PENDING', label: '待处理' },
      { key: 'PROCESSING', label: '处理中' },
      { key: 'FINISHED', label: '已完成' }
    ],
    current: 1,
    noMore: false,
    loading: false
  },

  onShow() {
    this.setData({ orders: [], current: 1, noMore: false }, () => this.loadOrders());
  },

  async loadOrders() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      const params = { current: this.data.current, size: 10 };
      if (this.data.currentTab !== 'all') params.status = this.data.currentTab;
      const data = await get('/api/orders', params);
      const orders = this.data.current === 1 ? data.records : [...this.data.orders, ...data.records];
      this.setData({
        orders,
        noMore: this.data.current >= data.pages,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onTabTap(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab, orders: [], current: 1, noMore: false }, () => this.loadOrders());
  },

  onReachBottom() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 }, () => this.loadOrders());
    }
  }
});
