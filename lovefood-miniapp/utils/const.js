module.exports = {
  BASE_URL: 'http://localhost:8080',

  ORDER_TYPES: [
    { value: 'FOOD',  label: '菜品', icon: '/images/icon-type-food.png', iconActive: '/images/icon-type-food-active.png' },
    { value: 'MILK_TEA', label: '奶茶', icon: '/images/icon-type-milktea.png', iconActive: '/images/icon-type-milktea-active.png' },
    { value: 'SNACK', label: '零食', icon: '/images/icon-type-snack.png', iconActive: '/images/icon-type-snack-active.png' },
    { value: 'FRUIT', label: '水果', icon: '/images/icon-type-fruit.png', iconActive: '/images/icon-type-fruit-active.png' },
    { value: 'GIFT',  label: '礼物', icon: '/images/icon-type-gift.png', iconActive: '/images/icon-type-gift-active.png' },
    { value: 'OTHER', label: '其他', icon: '/images/icon-type-other.png', iconActive: '/images/icon-type-other-active.png' }
  ],

  ORDER_STATUS: {
    PENDING: { label: '待处理', color: '#FAAD14' },
    NOTIFIED: { label: '已通知', color: '#1890FF' },
    PROCESSING: { label: '处理中', color: '#722ED1' },
    FINISHED: { label: '已完成', color: '#52C41A' },
    CANCELLED: { label: '已取消', color: '#999999' },
    TIMEOUT: { label: '超时关闭', color: '#FF4D4F' }
  },

  TYPE_ICON_PATHS: {
    FOOD:     '/images/icon-type-food.png',
    MILK_TEA: '/images/icon-type-milktea.png',
    SNACK:    '/images/icon-type-snack.png',
    FRUIT:    '/images/icon-type-fruit.png',
    GIFT:     '/images/icon-type-gift.png',
    OTHER:    '/images/icon-type-other.png'
  },

  STATUS_ICON_PATHS: {
    PENDING:    '/images/icon-status-pending.png',
    NOTIFIED:   '/images/icon-status-notified.png',
    PROCESSING: '/images/icon-status-processing.png',
    FINISHED:   '/images/icon-status-finished.png',
    CANCELLED:  '/images/icon-status-cancelled.png',
    TIMEOUT:    '/images/icon-status-timeout.png'
  }
};
