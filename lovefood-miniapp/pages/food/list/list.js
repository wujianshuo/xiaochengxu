Page({
  data: {
    activeCategoryId: 1,
    categories: [
      {
        id: 1,
        name: '招牌硬菜',
        foods: [
          { id: 101, name: '糖醋小排', description: '酸甜可口，你的最爱', hotScore: 99 },
          { id: 102, name: '油焖大虾', description: '新鲜活虾，秘制酱汁', hotScore: 85 }
        ]
      },
      {
        id: 2,
        name: '清淡解腻',
        foods: [
          { id: 201, name: '清炒时蔬', description: '补充每日维生素', hotScore: 60 }
        ]
      }
    ]
  },

  onLoad() {
    // 实际项目中在这里调用 FoodService 获取真实分类和菜品
  },

  switchCategory(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ activeCategoryId: id });
  },

  placeOrder(e) {
    const food = e.currentTarget.dataset.food;
    wx.showModal({
      title: '发起点单',
      content: `确定要向大厨点一份【${food.name}】吗？`,
      success(res) {
        if (res.confirm) {
          wx.showToast({ title: '已呼叫大厨！', icon: 'success' });
          // 调用 FoodOrderController.createOrder 接口
        }
      }
    });
  }
})
