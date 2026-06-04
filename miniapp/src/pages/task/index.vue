<template>
  <view class="container">
    <view class="header">
      <text class="title">愿望小店 🎁</text>
      <text class="subtitle">用积分兑换彼此的惊喜吧</text>
    </view>

    <view class="login-tip" v-if="!coupleId">
      <text>请先在“我的”页面完成登录和情侣绑定哦~</text>
    </view>
    
    <block v-else>
      <!-- 每日打卡任务区域 -->
      <view class="daily-tasks-section">
        <text class="section-title">今日专属打卡任务 ✨</text>
        <view class="daily-task-card" v-for="t in dailyTasks" :key="t.id" :class="{'completed': t.is_completed === 1}">
          <view class="task-info">
            <text class="task-name">{{ t.task_name }}</text>
            <text class="task-reward">+{{ t.reward_points }} 积分</text>
          </view>
          <button class="checkin-btn" 
                  v-if="t.is_completed === 0" 
                  @click="checkinDailyTask(t)">
            去打卡
          </button>
          <button class="checkin-btn completed" v-else>
            已完成
          </button>
        </view>
      </view>

      <view class="points-banner mt-40">
        <text class="points-label">我的积分余额</text>
        <text class="points-value">🌟 520</text>
        <!-- 积分功能目前为演示，可以继续深入开发 -->
      </view>

      <view class="tab-list">
        <view class="tab active">可兑换的券</view>
        <button class="add-btn" @click="showAddModal = true">+ 发行新券</button>
      </view>

      <view class="voucher-list">
        <view class="voucher-card" v-for="item in vouchers" :key="item.id" :class="{ 'used': item.is_redeemed === 1 }">
          <view class="v-left">
            <text class="v-title">{{ item.title }}</text>
            <text class="v-desc">{{ item.description || '无限制，随时可用~' }}</text>
          </view>
          <view class="v-right">
            <text class="v-points" v-if="item.is_redeemed === 0">{{ item.points_cost }} 积分</text>
            <text class="v-points used-text" v-else>已使用</text>
            
            <button class="redeem-btn" 
                    v-if="item.is_redeemed === 0"
                    @click="redeemVoucher(item.id)">
              立刻兑换
            </button>
            <button class="redeem-btn disabled" v-else>不可用</button>
          </view>
        </view>

        <view class="empty-state" v-if="vouchers.length === 0">
          <text>还没有愿望券，快去发一张“洗碗免死金牌”吧~</text>
        </view>
      </view>
    </block>

    <!-- 发行新券弹窗 -->
    <view class="modal-overlay" v-if="showAddModal">
      <view class="add-modal">
        <text class="modal-title">发行一张愿望券</text>
        <input class="input-box" v-model="newVoucher.title" placeholder="券名 (例: 捶背券 10分钟)" />
        <input class="input-box" v-model="newVoucher.desc" placeholder="规则/描述" />
        <input class="input-box" v-model="newVoucher.points" type="number" placeholder="售价 (积分)" />
        
        <view class="modal-btns">
          <button class="cancel-btn" @click="showAddModal = false">取消</button>
          <button class="confirm-btn" @click="submitVoucher">发行</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BASE_URL } from '@/utils/config'

const coupleId = ref(null)
const userId = ref(null)
const vouchers = ref<any[]>([])
const dailyTasks = ref<any[]>([])
const showAddModal = ref(false)

const newVoucher = ref({
  title: '',
  desc: '',
  points: '10'
})

onShow(() => {
  const token = uni.getStorageSync('token')
  const user = uni.getStorageSync('user')

  if (user && user.coupleId) {
    coupleId.value = user.coupleId
    userId.value = user.id
    fetchDailyTasks()
    fetchVouchers()
  } else {
    coupleId.value = null
  }
})

// 获取每日打卡任务
const fetchDailyTasks = () => {
  uni.request({
    url: `${BASE_URL}/tasks/daily?coupleId=${coupleId.value}`,
    success: (res: any) => {
      if (res.data.status === 'success') {
        dailyTasks.value = res.data.data
      }
    }
  })
}

// 每日打卡签到
const checkinDailyTask = (task: any) => {
  uni.showLoading({ title: '打卡中...' })
  uni.request({
    url: `${BASE_URL}/tasks/daily/${task.id}/checkin`,
    method: 'POST',
    data: { userId: userId.value },
    success: (res: any) => {
      uni.hideLoading()
      if (res.data.status === 'success') {
        uni.showToast({ title: `打卡成功！+${task.reward_points} 积分`, icon: 'none' })
        fetchDailyTasks() // 刷新打卡列表
        
        // 更新本地 user 积分，方便我的页面更新
        const user = uni.getStorageSync('user')
        user.points = (user.points || 0) + task.reward_points
        user.exp = (user.exp || 0) + task.reward_points
        uni.setStorageSync('user', user)
      } else {
        uni.showToast({ title: res.data.message || '打卡失败', icon: 'none' })
      }
    }
  })
}

const fetchVouchers = () => {
  uni.request({
    url: `${BASE_URL}/tasks?coupleId=${coupleId.value}`,
    success: (res: any) => {
      if (res.data.status === 'success') {
        vouchers.value = res.data.data
      }
    }
  })
}

const submitVoucher = () => {
  if (!newVoucher.value.title) return uni.showToast({ title: '要填名字哦', icon: 'none' })
  
  uni.request({
    url: `${BASE_URL}/tasks`,
    method: 'POST',
    data: {
      coupleId: coupleId.value,
      title: newVoucher.value.title,
      desc: newVoucher.value.desc,
      points: parseInt(newVoucher.value.points) || 0,
      creatorId: userId.value
    },
    success: (res: any) => {
      if (res.data.status === 'success') {
        showAddModal.value = false
        newVoucher.value = { title: '', desc: '', points: '10' }
        uni.showToast({ title: '上架成功！', icon: 'success' })
        fetchVouchers()
      }
    }
  })
}

const redeemVoucher = (id: number) => {
  uni.showModal({
    title: '确认兑换',
    content: '核销后该券即失效，确定要使用吗？',
    success: (res) => {
      if (res.confirm) {
        uni.request({
          url: `${BASE_URL}/tasks/${id}/redeem`,
          method: 'POST',
          success: (r: any) => {
            if (r.data.status === 'success') {
              uni.showToast({ title: '兑换成功！赶紧去邀功吧', icon: 'none' })
              fetchVouchers()
            }
          }
        })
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

.header {
  margin-bottom: 30rpx;
  .title {
    font-size: 38rpx;
    font-weight: bold;
    color: $uni-text-color;
    display: block;
    margin-bottom: 10rpx;
  }
  .subtitle {
    font-size: 26rpx;
    color: $uni-text-color-grey;
  }
}

.daily-tasks-section {
  margin-bottom: 20rpx;
  
  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: $uni-text-color;
    margin-bottom: 20rpx;
    display: block;
  }

  .daily-task-card {
    background: #ffffff;
    border-radius: 20rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);
    transition: all 0.3s;

    &.completed {
      background: #fdfdfd;
      .task-name { color: #ccc; text-decoration: line-through; }
      .task-reward { color: #ccc; }
    }

    .task-info {
      display: flex;
      flex-direction: column;
      
      .task-name {
        font-size: 30rpx;
        font-weight: bold;
        color: $uni-text-color;
        margin-bottom: 8rpx;
      }
      .task-reward {
        font-size: 24rpx;
        color: #FFA500;
        font-weight: bold;
      }
    }

    .checkin-btn {
      margin: 0;
      font-size: 24rpx;
      background: linear-gradient(135deg, #FFB6C1, #FF8E9E);
      color: #ffffff;
      border-radius: 30rpx;
      height: 60rpx;
      line-height: 60rpx;
      padding: 0 40rpx;
      &::after { border: none; }
      
      &.completed {
        background: #f0f0f0;
        color: #999;
      }
    }
  }
}

.points-banner {
  background: linear-gradient(135deg, #FFB6C1, #FF8E9E);
  border-radius: 30rpx;
  padding: 40rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 142, 158, 0.3);

  .points-label {
    color: #ffffff;
    font-size: 30rpx;
    font-weight: bold;
  }
  .points-value {
    color: #ffffff;
    font-size: 48rpx;
    font-weight: 900;
  }
}

.tab-list {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;

  .tab {
    font-size: 32rpx;
    font-weight: bold;
    color: $uni-text-color;
    border-bottom: 6rpx solid $uni-color-primary;
    padding-bottom: 10rpx;
  }

  .add-btn {
    margin: 0;
    font-size: 24rpx;
    background: #FFF0F2;
    color: $uni-color-primary;
    border-radius: 30rpx;
    padding: 0 30rpx;
    height: 56rpx;
    line-height: 56rpx;
    &::after { border: none; }
  }
}

.voucher-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;

  .voucher-card {
    background-color: #ffffff;
    border-radius: 20rpx;
    padding: 30rpx;
    display: flex;
    justify-content: space-between;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);
    border-left: 10rpx solid #FFB6C1;
    transition: all 0.3s;

    &.used {
      border-left: 10rpx solid #e0e0e0;
      opacity: 0.6;
      .v-title, .v-desc { color: #999; }
    }

    .v-left {
      flex: 1;
      display: flex;
      flex-direction: column;
      
      .v-title {
        font-size: 32rpx;
        font-weight: bold;
        color: $uni-text-color;
        margin-bottom: 10rpx;
      }
      .v-desc {
        font-size: 24rpx;
        color: $uni-text-color-grey;
      }
    }

    .v-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      justify-content: space-between;
      width: 140rpx;
      
      .v-points {
        font-size: 30rpx;
        font-weight: bold;
        color: #FFA500;
        margin-bottom: 20rpx;
        &.used-text { color: #999; font-size: 24rpx; }
      }
      
      .redeem-btn {
        margin: 0;
        font-size: 22rpx;
        background-color: $uni-color-primary;
        color: #ffffff;
        border-radius: 30rpx;
        padding: 0 20rpx;
        height: 50rpx;
        line-height: 50rpx;
        &::after { border: none; }
        
        &.disabled {
          background-color: #f5f5f5;
          color: #cccccc;
        }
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

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;

  .add-modal {
    background: #ffffff;
    width: 80%;
    border-radius: 40rpx;
    padding: 50rpx;
    display: flex;
    flex-direction: column;
    box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.1);

    .modal-title {
      font-size: 36rpx;
      font-weight: bold;
      text-align: center;
      margin-bottom: 40rpx;
    }

    .input-box {
      width: 100%;
      height: 80rpx;
      background: #f5f5f5;
      border-radius: 20rpx;
      padding: 0 30rpx;
      margin-bottom: 30rpx;
      font-size: 28rpx;
      box-sizing: border-box;
    }

    .modal-btns {
      display: flex;
      width: 100%;
      gap: 20rpx;
      margin-top: 10rpx;
      button {
        flex: 1;
        height: 70rpx;
        line-height: 70rpx;
        border-radius: 35rpx;
        font-size: 28rpx;
        &::after { border: none; }
      }
      .cancel-btn { background: #f5f5f5; color: #666; }
      .confirm-btn { background: $uni-color-primary; color: #fff; }
    }
  }
}
</style>
