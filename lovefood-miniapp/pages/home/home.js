// pages/home/home.js
Page({
  data: {
    coupleInfo: {
      boyName: "大厨",
      girlName: "吃货",
      daysTogether: 128
    },
    quickActions: [
      { id: 1, name: '点正餐', icon: '🍲', path: '/pages/food/list/list' },
      { id: 2, name: '点奶茶', icon: '🧋', path: '/pages/milktea/list/list' },
      { id: 3, name: '冰箱贴', icon: '📝', path: '/pages/promax/magnet/magnet' },
      { id: 4, name: '时光邮局', icon: '✉️', path: '/pages/promax/capsule/capsule' }
    ],
    magnets: [
      { id: 1, content: "今晚早点回来，记得买草莓！🍓", color: "#ffeaa7" },
      { id: 2, content: "老公辛苦啦，晚饭想吃糖醋排骨~", color: "#fab1a0" }
    ]
  },

  onLoad() {
    // 可以在这里调用后端 API 获取情侣信息
  },

  navigateTo(e) {
    const path = e.currentTarget.dataset.path;
    wx.navigateTo({ url: path });
  }
})
