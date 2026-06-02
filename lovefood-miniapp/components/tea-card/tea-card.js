Component({
  properties: { tea: { type: Object, value: {} } },
  methods: {
    onTap() {
      wx.navigateTo({ url: '/pages/milktea/detail/detail?id=' + this.data.tea.id });
    }
  }
});
