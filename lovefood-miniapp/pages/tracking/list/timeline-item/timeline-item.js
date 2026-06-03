Component({
  properties: {
    node: {
      type: Object,
      value: {}
    },
    isLast: {
      type: Boolean,
      value: false
    }
  },

  data: {
    labelMap: {
      PENDING:    "待处理",
      NOTIFIED:   "已通知",
      PROCESSING: "处理中",
      FINISHED:   "已完成",
      CANCELLED:  "已取消",
      TIMEOUT:    "超时关闭"
    }
  }
});