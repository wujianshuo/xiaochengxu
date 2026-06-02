Component({
  properties: { order: { type: Object, value: {} } },
  methods: {
    onTap() {
      wx.navigateTo({ url: '/pages/order/detail/detail?id=' + this.data.order.id });
    }
  }
});
