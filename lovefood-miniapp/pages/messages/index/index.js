const { get, put } = require('../../../utils/request.js');

Page({
  data: {
    notifications: [],
    unreadCount: 0,
    current: 1,
    noMore: false,
    loading: false
  },

  onShow() {
    this.setData({ notifications: [], current: 1, noMore: false }, () => {
      this.loadNotifications();
      this.loadUnreadCount();
    });
  },

  async loadNotifications() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      const data = await get('/api/notifications', { current: this.data.current, size: 20 });
      const list = this.data.current === 1 ? data.records : [...this.data.notifications, ...data.records];
      this.setData({
        notifications: list,
        noMore: this.data.current >= data.pages,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  async loadUnreadCount() {
    try {
      const data = await get('/api/notifications/unread-count');
      this.setData({ unreadCount: data.count });
    } catch (e) {}
  },

  async onTapNotify(e) {
    const item = e.currentTarget.dataset.item;
    try {
      await put('/api/notifications/' + item.id + '/read');
      const list = this.data.notifications.map(n => n.id === item.id ? { ...n, isRead: 1 } : n);
      this.setData({ notifications: list, unreadCount: Math.max(0, this.data.unreadCount - 1) });
    } catch (e) {}
    if (item.orderId) {
      wx.navigateTo({ url: '/pages/order/detail/detail?id=' + item.orderId });
    }
  },

  onReachBottom() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 }, () => this.loadNotifications());
    }
  }
});
