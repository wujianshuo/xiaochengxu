Page({
  data: {
    currentStep: 1, // 0: 已发起, 1: 大厨已接单/制作中, 2: 正在上菜, 3: 已完成
    steps: [
      { title: '已呼叫大厨', time: '18:30', desc: '老婆发起了【糖醋小排】的点单' },
      { title: '大厨已接单并开始洗菜', time: '18:35', desc: '大厨回复：遵命！马上就去做~' },
      { title: '正在疯狂颠勺', time: '', desc: '' },
      { title: '美食出锅，请主子用膳', time: '', desc: '' }
    ]
  },

  onLoad(options) {
    // 实际应根据 options.orderId 请求后端接口获取真实状态
  },

  urgeOrder() {
    wx.showToast({
      title: '已发送催单信号！',
      icon: 'none'
    });
    // 调用后端极光/WebSocket推送通知男方
  },

  scoreOrder() {
    wx.showModal({
      title: '给大厨打个分吧',
      content: '今日菜品符合您的胃口吗？',
      confirmText: '满分好评',
      cancelText: '需要改进',
      success(res) {
        if (res.confirm) {
          wx.showToast({ title: '大厨收到了你的好评，积分+10！', icon: 'none' });
          // 调后端完成评价
        }
      }
    });
  }
})
