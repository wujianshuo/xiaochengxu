const STATUS = require('../../utils/const.js').ORDER_STATUS;
Component({
  properties: { status: { type: String, value: 'PENDING' } },
  data: { label: '', color: '#999' },
  lifetimes: {
    attached() {
      const s = STATUS[this.data.status] || { label: this.data.status, color: '#999' };
      this.setData({ label: s.label, color: s.color });
    }
  },
  observers: {
    'status'(val) {
      const s = STATUS[val] || { label: val, color: '#999' };
      this.setData({ label: s.label, color: s.color });
    }
  }
});
