const { post } = require('../../../utils/request.js');
const C = require('../../../utils/const.js');

Page({
  data: {
    types: C.ORDER_TYPES,
    currentType: 'FOOD',
    title: '',
    content: '',
    image: '',
    remark: '',
    submitting: false
  },

  onLoad(options) {
    if (options.type) this.setData({ currentType: options.type });
    if (options.title) this.setData({ title: decodeURIComponent(options.title) });
    if (options.image) this.setData({ image: decodeURIComponent(options.image) });
  },

  onTypeTap(e) {
    this.setData({ currentType: e.currentTarget.dataset.type });
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  async onSubmit() {
    if (!this.data.title.trim()) {
      wx.showToast({ title: '请输入心愿', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    try {
      const order = await post('/api/orders', {
        type: this.data.currentType,
        title: this.data.title,
        content: this.data.content,
        image: this.data.image,
        remark: this.data.remark
      });
      wx.showToast({ title: '许愿成功！', icon: 'success' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/order/detail/detail?id=' + order.id });
      }, 1500);
    } catch (e) {
      this.setData({ submitting: false });
    }
  }
});
