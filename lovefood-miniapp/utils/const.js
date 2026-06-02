module.exports = {
  BASE_URL: 'http://localhost:8080',

  ORDER_TYPES: [
    { value: 'FOOD', label: '菜品' },
    { value: 'MILK_TEA', label: '奶茶' },
    { value: 'SNACK', label: '零食' },
    { value: 'FRUIT', label: '水果' },
    { value: 'GIFT', label: '礼物' },
    { value: 'OTHER', label: '其他' }
  ],

  ORDER_STATUS: {
    PENDING: { label: '待处理', color: '#FAAD14' },
    NOTIFIED: { label: '已通知', color: '#1890FF' },
    PROCESSING: { label: '处理中', color: '#722ED1' },
    FINISHED: { label: '已完成', color: '#52C41A' },
    CANCELLED: { label: '已取消', color: '#999999' },
    TIMEOUT: { label: '超时关闭', color: '#FF4D4F' }
  }
};