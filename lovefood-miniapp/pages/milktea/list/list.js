const { get } = require('../../../utils/request.js');

Page({
  data: {
    teas: [],
    brands: [],
    currentBrandId: 0,
    keyword: '',
    current: 1,
    total: 0,
    loading: false,
    noMore: false
  },

  onLoad() {
    this.loadBrands();
    this.loadTeas();
  },

  async loadBrands() {
    try {
      const brands = await get('/api/milk-teas/brands');
      this.setData({ brands: [{ id: 0, name: '全部' }, ...brands] });
    } catch (e) {}
  },

  async loadTeas() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      const params = { current: this.data.current, size: 10 };
      if (this.data.currentBrandId > 0) params.brandId = this.data.currentBrandId;
      if (this.data.keyword) params.keyword = this.data.keyword;
      const data = await get('/api/milk-teas', params);
      const teas = this.data.current === 1 ? data.records : [...this.data.teas, ...data.records];
      this.setData({
        teas,
        total: data.total,
        noMore: this.data.current >= data.pages,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onBrandTap(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ currentBrandId: id, teas: [], current: 1, noMore: false }, () => {
      this.loadTeas();
    });
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value, teas: [], current: 1, noMore: false });
  },

  onSearchConfirm() {
    this.loadTeas();
  },

  onReachBottom() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 }, () => this.loadTeas());
    }
  }
});
