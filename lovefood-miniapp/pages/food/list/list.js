const { get } = require('../../../utils/request.js');

Page({
  data: {
    foods: [],
    categories: [],
    currentCategoryId: 0,
    keyword: '',
    current: 1,
    total: 0,
    loading: false,
    noMore: false
  },

  onLoad(options) {
    if (options.categoryId) {
      this.setData({ currentCategoryId: Number(options.categoryId) });
    }
    this.loadCategories();
    this.loadFoods();
  },

  async loadCategories() {
    try {
      const categories = await get('/api/foods/categories');
      this.setData({ categories: [{ id: 0, name: '全部', icon: '/images/icon-dish.png' }, ...categories] });
    } catch (e) {}
  },

  async loadFoods() {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    try {
      const params = { current: this.data.current, size: 10 };
      if (this.data.currentCategoryId > 0) params.categoryId = this.data.currentCategoryId;
      if (this.data.keyword) params.keyword = this.data.keyword;

      const data = await get('/api/foods', params);
      const foods = this.data.current === 1 ? data.records : [...this.data.foods, ...data.records];
      this.setData({
        foods,
        total: data.total,
        noMore: this.data.current >= data.pages,
        loading: false
      });
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  onCategoryTap(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ currentCategoryId: id, foods: [], current: 1, noMore: false }, () => {
      this.loadFoods();
    });
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value, foods: [], current: 1, noMore: false });
  },

  onSearchConfirm() {
    this.loadFoods();
  },

  onReachBottom() {
    if (!this.data.noMore) {
      this.setData({ current: this.data.current + 1 }, () => this.loadFoods());
    }
  }
});

