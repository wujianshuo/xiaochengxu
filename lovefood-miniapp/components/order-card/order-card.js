var TYPE_ICON_PATHS = require('../../utils/const.js').TYPE_ICON_PATHS;
Component({
  properties: { order: { type: Object, value: {} } },
  data: { typeIcon: '' },
  lifetimes: {
    attached: function() { this.updateIcon(); }
  },
  observers: {
    'order.type': function(val) { this.updateIcon(); }
  },
  methods: {
    updateIcon: function() {
      var order = this.data.order || {};
      this.setData({
        typeIcon: TYPE_ICON_PATHS[order.type] || TYPE_ICON_PATHS.OTHER
      });
    },
    onTap: function() {
      wx.navigateTo({ url: '/pages/order/detail/detail?id=' + this.data.order.id });
    }
  }
});
