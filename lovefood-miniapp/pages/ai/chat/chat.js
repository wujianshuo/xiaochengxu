const { post } = require('../../../utils/request.js');

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  async onSend() {
    const text = this.data.inputText.trim();
    if (!text) return;
    const userMsg = { role: 'user', content: text };
    this.setData({
      messages: [...this.data.messages, userMsg],
      inputText: '',
      loading: true
    });

    try {
      const data = await post('/api/ai/chat', { message: text });
      const aiMsg = { role: 'ai', content: data.reply || '让我想想...' };
      this.setData({
        messages: [...this.data.messages, aiMsg],
        loading: false
      });
    } catch (e) {
      this.setData({
        messages: [...this.data.messages, { role: 'ai', content: 'AI 暂时走神了~ 换个方式问问？' }],
        loading: false
      });
    }
  },

  onQuickAsk(e) {
    const q = e.currentTarget.dataset.q;
    this.setData({ inputText: q }, () => this.onSend());
  }
});
