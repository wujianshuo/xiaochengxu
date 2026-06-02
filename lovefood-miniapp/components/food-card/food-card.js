Component({
  properties: { food: { type: Object, value: {} } },
  methods: {
    onTap() {
      wx.navigateTo({ url: '/pages/food/detail/detail?id=' + this.data.food.id });
    }
  }
});
