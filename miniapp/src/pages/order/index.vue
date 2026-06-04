<template>
  <view class="container">
    <!-- 头部标签页 -->
    <view class="tabs">
      <view class="tab" :class="{ active: currentTab === 'food' }" @click="currentTab = 'food'; fetchOrders()">
        <text>做饭点单 🍱</text>
      </view>
      <view class="tab" :class="{ active: currentTab === 'milktea' }" @click="currentTab = 'milktea'; fetchOrders()">
        <text>奶茶点单 🧋</text>
      </view>
    </view>

    <!-- 登录提示 -->
    <view class="login-tip" v-if="!coupleId">
      <text>请先在“我的”页面完成登录和情侣绑定哦~</text>
    </view>

    <block v-else>
      <!-- 点单表单 -->
      <view class="order-form">
        <text class="section-title">想吃什么？</text>
        <input class="input-box" v-model="newItem" placeholder="输入你想吃的美食或奶茶..." />
        <button class="submit-btn" @click="submitOrder">一键发送给TA</button>
      </view>

      <!-- 订单进度列表 -->
      <view class="order-list">
        <text class="section-title">实时进度 ⏳</text>
        
        <view class="order-card" v-for="item in filteredOrders" :key="item.id">
          <view class="order-info">
            <text class="order-name">{{ item.item_name }}</text>
            <text class="order-status" :class="'status-' + item.status">{{ getStatusText(item.status) }}</text>
          </view>
          <view class="order-actions">
            <!-- 0:待接单, 1:制作中, 2:已完成 -->
            <button class="urge-btn" @click="urgeOrder(item)" v-if="item.status !== 2">
              催单 (已催 {{ item.is_urged }} 次)
            </button>
            <button class="finish-btn" @click="finishOrder(item)" v-if="item.status !== 2">
              吃完了
            </button>
          </view>
        </view>
        
        <!-- 空状态 -->
        <view class="empty-state" v-if="filteredOrders.length === 0">
          <text>目前没有任何点单记录哦~</text>
        </view>
      </view>
    </block>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BASE_URL } from '@/utils/config'

const currentTab = ref('food')
const newItem = ref('')
const orders = ref<any[]>([])
const coupleId = ref(null)
const userId = ref(null)

// 过滤当前选中类型的订单
const filteredOrders = computed(() => {
  return orders.value.filter(o => o.type === currentTab.value)
})

const getStatusText = (status: number) => {
  const map: Record<number, string> = {
    0: '待TA接单',
    1: '制作/配送中',
    2: '已完成'
  }
  return map[status] || '未知'
}

onShow(() => {
  const user = uni.getStorageSync('user')
  if (user && user.coupleId) {
    coupleId.value = user.coupleId
    userId.value = user.id
    fetchOrders()
  } else {
    coupleId.value = null
  }
})

// 获取真实订单数据
const fetchOrders = () => {
  if (!coupleId.value) return
  uni.request({
    url: `${BASE_URL}/orders?coupleId=${coupleId.value}`,
    success: (res: any) => {
      if (res.data.status === 'success') {
        orders.value = res.data.data
      }
    }
  })
}

// 提交订单
const submitOrder = () => {
  if (!newItem.value) {
    uni.showToast({ title: '要输入想吃的哦', icon: 'none' })
    return
  }
  uni.showLoading({ title: '发送中...' })
  uni.request({
    url: `${BASE_URL}/orders`,
    method: 'POST',
    data: {
      coupleId: coupleId.value,
      type: currentTab.value,
      item_name: newItem.value,
      creatorId: userId.value,
      receiverId: 0 // 简化逻辑，后端暂不校验 receiver
    },
    success: (res: any) => {
      uni.hideLoading()
      if (res.data.status === 'success') {
        newItem.value = ''
        uni.showToast({ title: '点单成功！已提醒TA', icon: 'success' })
        fetchOrders() // 刷新列表
      } else {
        uni.showToast({ title: '发送失败', icon: 'none' })
      }
    }
  })
}

// 催单
const urgeOrder = (order: any) => {
  uni.request({
    url: `${BASE_URL}/orders/${order.id}/urge`,
    method: 'POST',
    success: (res: any) => {
      if (res.data.status === 'success') {
        uni.showToast({ title: '催单成功！对方收到震动', icon: 'none' })
        fetchOrders()
      }
    }
  })
}

// 完成订单
const finishOrder = (order: any) => {
  uni.request({
    url: `${BASE_URL}/orders/${order.id}/finish`,
    method: 'POST',
    success: (res: any) => {
      if (res.data.status === 'success') {
        uni.showToast({ title: '标记完成！积分增加', icon: 'success' })
        fetchOrders()
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: $uni-bg-color;
  padding: 30rpx;
}

.login-tip {
  text-align: center;
  padding: 100rpx 0;
  color: $uni-text-color-grey;
  font-size: 28rpx;
}

.tabs {
  display: flex;
  background-color: #ffffff;
  border-radius: 40rpx;
  padding: 10rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(255, 142, 158, 0.1);

  .tab {
    flex: 1;
    text-align: center;
    padding: 20rpx 0;
    border-radius: 30rpx;
    font-size: 30rpx;
    color: $uni-text-color-grey;
    transition: all 0.3s ease;

    &.active {
      background-color: $uni-color-primary;
      color: #ffffff;
      font-weight: bold;
    }
  }
}

.section-title {
  font-size: 34rpx;
  font-weight: bold;
  color: $uni-text-color;
  margin-bottom: 20rpx;
  display: block;
}

.order-form {
  background-color: #ffffff;
  padding: 40rpx;
  border-radius: 30rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 142, 158, 0.08);
  margin-bottom: 40rpx;

  .input-box {
    background-color: #f8f8f8;
    height: 80rpx;
    border-radius: 20rpx;
    padding: 0 30rpx;
    font-size: 28rpx;
    margin-bottom: 30rpx;
  }

  .submit-btn {
    background: linear-gradient(135deg, #FF8E9E, #FFB6C1);
    color: #ffffff;
    border-radius: 40rpx;
    font-size: 32rpx;
    border: none;
    &::after { border: none; }
    &:active { opacity: 0.8; }
  }
}

.order-list {
  .order-card {
    background-color: #ffffff;
    padding: 30rpx;
    border-radius: 20rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);

    .order-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20rpx;
      
      .order-name {
        font-size: 32rpx;
        font-weight: bold;
        color: $uni-text-color;
      }
      
      .order-status {
        font-size: 24rpx;
        padding: 6rpx 16rpx;
        border-radius: 20rpx;
        
        &.status-0 { background-color: #FFF3CD; color: #856404; }
        &.status-1 { background-color: #CCE5FF; color: #004085; }
        &.status-2 { background-color: #D4EDDA; color: #155724; }
      }
    }

    .order-actions {
      display: flex;
      justify-content: flex-end;
      gap: 20rpx;
      
      button {
        margin: 0;
        font-size: 26rpx;
        padding: 0 30rpx;
        height: 60rpx;
        line-height: 60rpx;
        border-radius: 30rpx;
        &::after { border: none; }
      }
      
      .urge-btn {
        background-color: #FFF0F2;
        color: $uni-color-primary;
      }
      
      .finish-btn {
        background-color: $uni-color-success;
        color: #ffffff;
      }
    }
  }

  .empty-state {
    text-align: center;
    color: $uni-text-color-grey;
    padding: 60rpx 0;
    font-size: 28rpx;
  }
}
</style>
