const { post } = require('../../../utils/request.js');

const TAG_CLOUD_DATA = [
  {
    title: '用餐时段',
    tags: [
      { key: 'breakfast', text: '早餐', icon: 'icon-tag-breakfast.png', hot: 4 },
      { key: 'lunch', text: '午餐', icon: 'icon-tag-lunch.png', hot: 6 },
      { key: 'teatime', text: '下午茶', icon: 'icon-tag-teatime.png', hot: 5 },
      { key: 'dinner', text: '晚餐', icon: 'icon-tag-dinner.png', hot: 8 },
      { key: 'midnight', text: '夜宵', icon: 'icon-tag-midnight.png', hot: 3 }
    ]
  },
  {
    title: '心情选择',
    tags: [
      { key: 'sweet', text: '想吃甜的', icon: 'icon-tag-sweet.png', hot: 7 },
      { key: 'tired', text: '累了想犒劳自己', icon: 'icon-tag-tired.png', hot: 2 },
      { key: 'celebrate', text: '庆祝一下', icon: 'icon-tag-celebrate.png', hot: 4 },
      { key: 'random', text: '随便吃点', icon: 'icon-tag-random.png', hot: 6 }
    ]
  },
  {
    title: '菜系偏好',
    tags: [
      { key: 'chinese', text: '中餐', icon: 'icon-tag-chinese.png', hot: 9 },
      { key: 'western', text: '西餐', icon: 'icon-tag-western.png', hot: 5 },
      { key: 'japanese', text: '日料', icon: 'icon-tag-japanese.png', hot: 7 },
      { key: 'hotpot', text: '火锅', icon: 'icon-tag-hotpot.png', hot: 8 },
      { key: 'bbq', text: '烧烤', icon: 'icon-tag-bbq.png', hot: 6 }
    ]
  }
];

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false,
    tagGroups: TAG_CLOUD_DATA
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  onTagTap(e) {
    const text = '我想吃' + e.detail.text;
    this.setData({ inputText: text }, () => this.onSend());
  },

  async onSend() {
    const text = this.data.inputText.trim();
    if (!text) return;
    const userMsg = { id: 'u_' + Date.now(), role: 'user', content: text, cards: [] };
    const messages = [...this.data.messages, userMsg];
    this.setData({ messages, inputText: '', loading: true });

    try {
      const data = await post('/api/ai/chat', { message: text });
      const aiMsg = {
        id: 'a_' + Date.now(),
        role: 'ai',
        content: data.reply || '正在为你推荐...',
        cards: data.cards || []
      };
      this.setData({ messages: [...this.data.messages, aiMsg], loading: false });
    } catch (e) {
      this.setData({
        messages: [...this.data.messages, {
          id: 'a_' + Date.now(),
          role: 'ai',
          content: 'AI 暂时无法响应，请稍后再试',
          cards: []
        }],
        loading: false
      });
    }
  },

  onMsgLike(e) {
    wx.showToast({ title: '已点赞', icon: 'none' });
  },

  onMsgDislike(e) {
    wx.showToast({ title: '已反馈，我们会优化推荐', icon: 'none' });
  },

  onMsgWishlist(e) {
    wx.showToast({ title: '已加入心愿单', icon: 'success' });
  }
});