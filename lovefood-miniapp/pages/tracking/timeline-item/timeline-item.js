const { ORDER_STATUS } = require('../../../utils/const.js');

const STATUS_COLORS = {
  PENDING:    { dot: '#FAAD14', line: '#E8E8E8' },
  NOTIFIED:   { dot: '#1890FF', line: '#E8E8E8' },
  PROCESSING: { dot: '#FF6B81', line: '#FF6B81' },
  FINISHED:   { dot: '#52C41A', line: '#52C41A' },
  CANCELLED:  { dot: '#999999', line: '#999999' },
  TIMEOUT:    { dot: '#FF4D4F', line: '#FF4D4F' }
};

Component({
  properties: {
    node: { type: Object, value: {} },
    isLast: { type: Boolean, value: false }
  },
  data: {
    dotColor: '#E8E8E8',
    lineColor: '#E8E8E8',
    label: '',
    isCancel: false
  },
  lifetimes: {
    attached() {
      this.updateState();
    }
  },
  observers: {
    'node.status': function(val) {
      this.updateState();
    }
  },
  methods: {
    updateState: function() {
      var s = this.data.node || {};
      var cfg = STATUS_COLORS[s.status] || { dot: '#E8E8E8', line: '#E8E8E8' };
      var statusInfo = ORDER_STATUS[s.status] || { label: s.status || '', color: '#999' };
      this.setData({
        dotColor: s.passed ? cfg.dot : '#E8E8E8',
        lineColor: s.passed ? cfg.line : '#E8E8E8',
        label: statusInfo.label,
        isCancel: s.status === 'CANCELLED' || s.status === 'TIMEOUT'
      });
    }
  }
});
