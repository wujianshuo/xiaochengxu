<template>
  <view class="container">
    <view class="header">
      <text class="title">家里有什么 📦</text>
      <button class="add-btn" @click="showAddModal = true" v-if="coupleId">+ 记录物资</button>
    </view>

    <view class="login-tip" v-if="!coupleId">
      <text>请先在“我的”页面完成登录和情侣绑定哦~</text>
    </view>

    <!-- 物资列表 -->
    <view class="inventory-grid" v-else>
      <view class="item-card" v-for="item in inventoryList" :key="item.id">
        <view class="item-icon">{{ item.category || '📦' }}</view>
        <view class="item-details">
          <text class="item-name">{{ item.item_name }}</text>
          <text class="item-location">📍 {{ item.location || '未记录位置' }}</text>
        </view>
        <view class="item-actions">
          <text class="item-quantity">x{{ item.quantity }}</text>
          <text class="delete-btn" @click="deleteItem(item.id)">消耗完了</text>
        </view>
      </view>
      
      <view class="empty-state" v-if="inventoryList.length === 0">
        <text>家里空空如也，快去囤点货吧~</text>
      </view>
    </view>

    <!-- 新增物资弹窗 -->
    <view class="modal-overlay" v-if="showAddModal">
      <view class="add-modal">
        <text class="modal-title">买新东西啦</text>
        <input class="input-box" v-model="newItem.name" placeholder="买了什么好吃的？" />
        <view class="row">
          <input class="input-box half" v-model="newItem.quantity" type="number" placeholder="数量" />
          <input class="input-box half" v-model="newItem.location" placeholder="放在哪了？(如:冷藏)" />
        </view>
        <input class="input-box" v-model="newItem.category" placeholder="输入个表情包做分类，如 🥩 或 🥬" />
        
        <view class="modal-btns">
          <button class="cancel-btn" @click="showAddModal = false">取消</button>
          <button class="confirm-btn" @click="submitInventory">记录</button>
        </view>
      </view>
    </view>


  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BASE_URL } from '@/utils/config'

const categories = ref([
  { id: 1, name: '生鲜水果', icon: '🍎' },
  { id: 2, name: '零食饮料', icon: '🍿' },
  { id: 3, name: '日用百货', icon: '🧻' }
])

const inventoryList = ref<any[]>([])
const isLogged = ref(false)
const showAddModal = ref(false)

const newItem = ref({
  categoryId: 1,
  name: '',
  quantity: 1,
  unit: '个'
})

// 拉取最新库存
const fetchInventory = () => {
  const token = uni.getStorageSync('token')
  if (!token) return

  uni.request({
    url: `${BASE_URL}/inventory/list`,
    method: 'GET',
    header: {
      Authorization: `Bearer ${token}`
    },
    success: (res: any) => {
      if (res.data.status === 'success') {
        inventoryList.value = res.data.data
      }
    }
  })
}

onShow(() => {
  const token = uni.getStorageSync('token')
  if (token) {
    isLogged.value = true
    fetchInventory()
  } else {
    isLogged.value = false
    inventoryList.value = []
  }
})

// 添加物品
const submitAddItem = () => {
  if (!newItem.value.name) return uni.showToast({ title: '请输入物品名称', icon: 'none' })

  const token = uni.getStorageSync('token')
  uni.showLoading({ title: '正在添加...' })

  uni.request({
    url: `${BASE_URL}/inventory/add`,
    method: 'POST',
    header: {
      Authorization: `Bearer ${token}`
    },
    data: newItem.value,
    success: (res: any) => {
      uni.hideLoading()
      if (res.data.status === 'success') {
        uni.showToast({ title: '添加成功', icon: 'success' })
        showAddModal.value = false
        // 重置表单
        newItem.value = { categoryId: 1, name: '', quantity: 1, unit: '个' }
        fetchInventory()
      } else {
        uni.showToast({ title: res.data.message || '添加失败', icon: 'none' })
      }
    }
  })
}

// 修改数量
const updateQuantity = (item: any, delta: number) => {
  const newQuantity = item.quantity + delta
  if (newQuantity < 0) return

  const token = uni.getStorageSync('token')
  uni.request({
    url: `${BASE_URL}/inventory/update`,
    method: 'POST',
    header: { Authorization: `Bearer ${token}` },
    data: {
      itemId: item.id,
      quantity: newQuantity
    },
    success: (res: any) => {
      if (res.data.status === 'success') {
        item.quantity = newQuantity
      }
    }
  })
}

const getCategoryIcon = (id: number) => categories.value.find(c => c.id === id)?.icon || '📦'
const getCategoryName = (id: number) => categories.value.find(c => c.id === id)?.name || '未分类'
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40rpx;

  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: $uni-text-color;
  }

  .add-btn {
    margin: 0;
    font-size: 26rpx;
    background: linear-gradient(135deg, #FF8E9E, #FFB6C1);
    color: #ffffff;
    border-radius: 30rpx;
    height: 64rpx;
    line-height: 64rpx;
    padding: 0 30rpx;
    &::after { border: none; }
  }
}

.inventory-grid {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  
  .item-card {
    display: flex;
    align-items: center;
    background-color: #ffffff;
    padding: 30rpx;
    border-radius: 24rpx;
    box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);
    
    .item-icon {
      width: 80rpx;
      height: 80rpx;
      background-color: #FFF5F7;
      border-radius: 20rpx;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 40rpx;
      margin-right: 30rpx;
    }
    
    .item-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      
      .item-name {
        font-size: 32rpx;
        font-weight: bold;
        color: $uni-text-color;
        margin-bottom: 8rpx;
      }
      
      .item-location {
        font-size: 24rpx;
        color: $uni-text-color-grey;
      }
    }
    
    .item-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      
      .item-quantity {
        font-size: 36rpx;
        font-weight: bold;
        color: $uni-color-primary;
        margin-bottom: 10rpx;
      }
      
      .delete-btn {
        font-size: 22rpx;
        color: #999;
        text-decoration: underline;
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

    .row {
      display: flex;
      gap: 20rpx;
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

      &.half { flex: 1; width: auto; }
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
