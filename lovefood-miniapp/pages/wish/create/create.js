const { get, post } = require('../../../utils/request.js');
const C = require('../../../utils/const.js');
const V = require('../../../utils/wish-validator.js');

Page({
  data: {
    types: C.ORDER_TYPES,
    currentType: 'FOOD',
    title: '',
    content: '',
    remark: '',
    showForm: false,
    submitting: false,
    loading: true,
    wishList: [],
    wishListTotal: 0,
    wishPage: 1,
    showSuccess: false
  },

  onLoad(options) {
    this._loaded = false;
    if (options.type) this.setData({ currentType: options.type });
    if (options.title) this.setData({ title: decodeURIComponent(options.title) });
    this.loadWishList();
  },

  onShow() {
    if (!this._loaded) {
      this._loaded = true;
      return;
    }
    this.loadWishList(true);
  },

  async loadWishList(reset) {
    if (reset) {
      this.setData({ wishPage: 1, wishList: [] });
    }
    try {
      const res = await get('/api/orders', {
        page: this.data.wishPage,
        size: 10
      });
      const records = (res && res.records) || [];
      this.setData({
        wishList: reset ? records : [...this.data.wishList, ...records],
        wishListTotal: (res && res.total) || 0,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onBannerError() {
    // Banner 图片加载失败时隐藏，CSS 渐变兜底
  },

  onTypeTap(e) {
    this.setData({ currentType: e.currentTarget.dataset.type });
    wx.vibrateShort({ type: 'light' });
  },

  onToggleForm() {
    this.setData({ showForm: V.getNextFormState(this.data.showForm) });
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
    var result = V.validateTitle(this.data.title);
    if (!result.valid) {
      wx.showToast({ title: result.error, icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    try {
      var payload = V.buildOrderPayload({
        currentType: this.data.currentType,
        title: this.data.title,
        content: this.data.content,
        remark: this.data.remark
      });
      await post('/api/orders', payload);
      this.setData({
        showForm: false,
        title: '',
        content: '',
        remark: '',
        submitting: false,
        showSuccess: true
      });
      this.loadWishList(true);
    } catch (e) {
      this.setData({ submitting: false });
    }
  },

  onDismissSuccess() {
    this.setData({ showSuccess: false });
  },

  onLoadMore() {
    this.setData({ wishPage: this.data.wishPage + 1 });
    this.loadWishList();
  }
});