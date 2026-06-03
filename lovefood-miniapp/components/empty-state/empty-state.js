Component({
  properties: {
    text: { type: String, value: '暂无数据' },
    image: { type: String, value: '' },
    showBtn: { type: Boolean, value: false },
    btnText: { type: String, value: '刷新' }
  },
  methods: {
    onAction: function() { this.triggerEvent('action'); }
  }
});
