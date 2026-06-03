var request = require('../../../utils/request.js');
var get = request.get;

var ALL_STATUSES = ['PENDING', 'NOTIFIED', 'PROCESSING', 'FINISHED'];

var TYPE_ICONS = {
  FOOD:     '/images/icon-type-food.png',
  MILK_TEA: '/images/icon-type-milktea.png',
  SNACK:    '/images/icon-type-snack.png',
  FRUIT:    '/images/icon-type-fruit.png',
  GIFT:     '/images/icon-type-gift.png',
  OTHER:    '/images/icon-type-other.png'
};

var STATUS_ICONS = {
  PENDING:    '/images/icon-status-pending.png',
  NOTIFIED:   '/images/icon-status-notified.png',
  PROCESSING: '/images/icon-status-processing.png',
  FINISHED:   '/images/icon-status-finished.png',
  CANCELLED:  '/images/icon-status-cancelled.png',
  TIMEOUT:    '/images/icon-status-timeout.png'
};

function formatTimeline(order) {
  var currentStatus = order.status;
  var isTerminal = currentStatus === 'CANCELLED' || currentStatus === 'TIMEOUT';
  var statusLogs = order.statusLogs || [];
  var logMap = {};
  statusLogs.forEach(function(log) { logMap[log.status] = log; });

  var statusList = isTerminal ? ALL_STATUSES.concat([currentStatus]) : ALL_STATUSES;
  var timeline = [];

  for (var i = 0; i < statusList.length; i++) {
    var s = statusList[i];
    var log = logMap[s];
    var active = !!log;
    var alreadyPassed = log ? (s !== currentStatus || isTerminal) : false;

    timeline.push({
      status: s,
      icon: STATUS_ICONS[s] || '',
      time: log ? log.createdAt.slice(11, 16) : null,
      active: active,
      passed: alreadyPassed
    });
  }

  return {
    typeIcon: TYPE_ICONS[order.type] || TYPE_ICONS.OTHER,
    timeline: timeline
  };
}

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

  onShow: function() {
    this.setData({ orders: [], current: 1, noMore: false });
    this.loadOrders();
  },

  loadOrders: async function() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      var params = { current: this.data.current, size: 10 };
      if (this.data.currentTab !== 'all') params.status = this.data.currentTab;
      var data = await get('/api/orders', params);
      var raw = this.data.current === 1 ? data.records : this.data.orders.concat(data.records);
      var orders = raw.map(function(order) {
        var fmt = formatTimeline(order);
        return Object.assign({}, order, fmt);
      });
      this.setData({
        orders: orders,
        noMore: this.data.current >= data.pages || data.records.length < 10,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onTabTap: function(e) {
    var tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab, orders: [], current: 1, noMore: false });
    this.loadOrders();
  },

  onReachBottom: function() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 });
      this.loadOrders();
    }
  },

  onOrderTap: function(e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/order/detail/detail?id=' + id });
  },

  onRefresh: function() {
    this.setData({ orders: [], current: 1, noMore: false });
    this.loadOrders();
  }
});
