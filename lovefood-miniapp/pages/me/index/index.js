Page({
  data: {
    userInfo: null
  },

  onLoad() {
    // 拉取用户基本信息与积分
  },

  unbind() {
    wx.showModal({
      title: '心碎警告',
      content: '解除绑定后，您将无法再向大厨点餐，且所有积分与纪念日数据将清空。确定要解绑吗？',
      confirmColor: '#ff4757',
      success(res) {
        if (res.confirm) {
          wx.showToast({ title: '已解绑', icon: 'success' });
          // 调后端解绑接口
        }
      }
    });
  }
})
