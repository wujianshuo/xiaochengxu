<template>
  <view class="container">
    <!-- 用户信息卡片 -->
    <view class="profile-card">
      <view class="avatar-group">
        <view class="avatar-wrapper">
          <image v-if="isLogged && myProfile.avatar" class="avatar me image-avatar" :src="getAvatarUrl(myProfile.avatar)" mode="aspectFill" @click="openProfileModal" />
          <view v-else class="avatar me" @click="isLogged ? openProfileModal() : null">
            <text>{{ isLogged ? (myProfile.nickname || '设置') : '未登录' }}</text>
          </view>
          <text class="name-tag" v-if="isLogged">{{ myProfile.nickname || '我' }}</text>
        </view>
        
        <view class="heart-icon">❤️</view>
        
        <view class="avatar-wrapper">
          <image v-if="hasPartner && partnerProfile.avatar" class="avatar partner image-avatar" :src="getAvatarUrl(partnerProfile.avatar)" mode="aspectFill" />
          <view v-else class="avatar partner" :class="{ unbind: !hasPartner }">
            <text>{{ hasPartner ? (partnerProfile.nickname || 'TA') : '?' }}</text>
          </view>
          <text class="name-tag" v-if="hasPartner">{{ partnerProfile.nickname || 'TA' }}</text>
        </view>
      </view>
      
      <text class="status-text" v-if="!isLogged">登录后开启你们的浪漫空间</text>
      <text class="status-text" v-else-if="!hasPartner">你的专属邀请码: {{ myInviteCode }}</text>
      <text class="status-text" v-else>情侣绑定成功！</text>
      
      <button class="action-btn" v-if="!isLogged" @click="handleLogin">一键微信登录</button>
      <view class="bind-actions" v-else-if="!hasPartner">
        <button class="action-btn copy-btn" @click="copyInviteCode">复制邀请码</button>
        <button class="action-btn bind-btn" @click="showBindModal = true">输入TA的邀请码</button>
      </view>
    </view>

    <!-- 完善个人资料弹窗 -->
    <view class="modal-overlay" v-if="showProfileModal">
      <view class="profile-modal">
        <text class="modal-title">设置个人资料</text>
        <button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
          <image v-if="tempAvatar" class="temp-avatar" :src="tempAvatar" mode="aspectFill" />
          <view v-else class="avatar-placeholder">点击获取微信头像</view>
        </button>
        
        <input class="nickname-input" type="nickname" placeholder="点击获取微信昵称" :value="tempNickname" @blur="onNicknameBlur" />
        
        <view class="modal-btns">
          <button class="cancel-btn" @click="showProfileModal = false">稍后设置</button>
          <button class="confirm-btn" @click="submitProfile">保存资料</button>
        </view>
      </view>
    </view>

    <!-- 绑定弹窗 (简易版) -->
    <view class="modal-overlay" v-if="showBindModal">
      <view class="bind-modal">
        <text class="modal-title">邀请绑定</text>
        <input class="bind-input" v-model="partnerCode" placeholder="请输入TA的邀请码" type="number" />
        <view class="modal-btns">
          <button class="cancel-btn" @click="showBindModal = false">取消</button>
          <button class="confirm-btn" @click="submitBind">确认绑定</button>
        </view>
      </view>
    </view>

    <!-- 数据面板 -->
    <view class="stats-panel">
      <view class="stat-item">
        <text class="stat-value">Lv.{{ userInfo.level }}</text>
        <text class="stat-label">恩爱等级 ({{ userInfo.exp }} Exp)</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ userInfo.points }}</text>
        <text class="stat-label">可用积分</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">💖</text>
        <text class="stat-label">专属空间</text>
      </view>
    </view>

    <!-- 设置列表 -->
    <view class="settings-list">
      <view class="setting-item">
        <text class="setting-text">纪念日设置</text>
        <text class="arrow">〉</text>
      </view>
      <view class="setting-item" @click="clearCache">
        <text class="setting-text">清理缓存退出</text>
        <text class="arrow">〉</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { BASE_URL, getAvatarUrl } from '@/utils/config'

const isLogged = ref(false)
const hasPartner = ref(false)
const myInviteCode = ref('')

const showBindModal = ref(false)
const partnerCode = ref('')

// 个人资料相关
const showProfileModal = ref(false)
const tempAvatar = ref('') // 暂存的本地头像路径
const tempNickname = ref('')
const myProfile = ref({ nickname: '', avatar: '' })
const partnerProfile = ref({ nickname: '', avatar: '' })

const userInfo = ref({ level: 1, exp: 0, points: 0 })

// 页面每次显示时拉取最新状态
onShow(() => {
  const token = uni.getStorageSync('token')
  if (token) {
    isLogged.value = true
    fetchMe()
  } else {
    isLogged.value = false
    hasPartner.value = false
    userInfo.value = { level: 1, exp: 0, points: 0 }
    myProfile.value = { nickname: '', avatar: '' }
    partnerProfile.value = { nickname: '', avatar: '' }
  }
})

// 拉取后端最新用户数据
const fetchMe = () => {
  const token = uni.getStorageSync('token')
  if (!token) return

  uni.request({
    url: `${BASE_URL}/auth/me`,
    method: 'GET',
    header: { Authorization: `Bearer ${token}` },
    success: (res: any) => {
      if (res.data.status === 'success') {
        const data = res.data.data
        userInfo.value.level = data.level
        userInfo.value.points = data.points
        userInfo.value.exp = data.exp
        
        myProfile.value.nickname = data.nickname
        myProfile.value.avatar = data.avatar
        myInviteCode.value = data.id
        
        if (data.partner) {
          hasPartner.value = true
          partnerProfile.value.nickname = data.partner.nickname
          partnerProfile.value.avatar = data.partner.avatar
        } else {
          hasPartner.value = false
        }
        
        // 更新本地存储
        uni.setStorageSync('user', data)
      } else if (res.data.message && res.data.message.includes('过期')) {
        clearCache()
      }
    }
  })
}

// ==================== 登录流程 ====================
const handleLogin = () => {
  uni.showLoading({ title: '安全登录中...' })
  uni.login({
    provider: 'weixin',
    success: (loginRes) => {
      uni.request({
        url: `${BASE_URL}/auth/login`,
        method: 'POST',
        data: { code: loginRes.code },
        success: (res: any) => {
          uni.hideLoading()
          if (res.data.status === 'success') {
            const { token, user, needSetProfile } = res.data.data
            uni.setStorageSync('token', token)
            uni.setStorageSync('user', user)
            
            isLogged.value = true
            myInviteCode.value = user.id
            if (user.partnerId || user.coupleId) hasPartner.value = true
            
            uni.showToast({ title: '登录成功', icon: 'success' })
            fetchMe() // 获取完整详情
            
            if (needSetProfile) {
              openProfileModal()
            }
          } else {
            uni.showToast({ title: res.data.message || '登录失败', icon: 'none' })
          }
        },
        fail: () => {
          uni.hideLoading()
          uni.showToast({ title: '网络请求失败，请检查后端是否启动', icon: 'none' })
        }
      })
    }
  })
}

// ==================== 个人资料更新 ====================
const openProfileModal = () => {
  tempAvatar.value = myProfile.value.avatar ? getAvatarUrl(myProfile.value.avatar) : ''
  tempNickname.value = myProfile.value.nickname || ''
  showProfileModal.value = true
}

const onChooseAvatar = (e: any) => {
  tempAvatar.value = e.detail.avatarUrl
}

const onNicknameBlur = (e: any) => {
  tempNickname.value = e.detail.value
}

const submitProfile = () => {
  if (!tempNickname.value && !tempAvatar.value) {
    return uni.showToast({ title: '请至少设置昵称或头像', icon: 'none' })
  }

  uni.showLoading({ title: '保存中...' })
  const token = uni.getStorageSync('token')

  // 如果头像是本地临时文件（需要上传）
  if (tempAvatar.value && tempAvatar.value.startsWith('http://tmp')) {
    uni.uploadFile({
      url: `${BASE_URL}/auth/update-profile`,
      filePath: tempAvatar.value,
      name: 'avatar',
      formData: {
        nickname: tempNickname.value
      },
      header: { Authorization: `Bearer ${token}` },
      success: (res) => {
        const data = JSON.parse(res.data)
        if (data.status === 'success') {
          showProfileModal.value = false
          uni.showToast({ title: '资料更新成功', icon: 'success' })
          fetchMe()
        } else {
          uni.showToast({ title: data.message || '更新失败', icon: 'none' })
        }
      },
      complete: () => uni.hideLoading()
    })
  } else {
    // 只有昵称需要更新
    uni.request({
      url: `${BASE_URL}/auth/update-profile`,
      method: 'POST',
      data: { nickname: tempNickname.value },
      header: { Authorization: `Bearer ${token}` },
      success: (res: any) => {
        if (res.data.status === 'success') {
          showProfileModal.value = false
          uni.showToast({ title: '资料更新成功', icon: 'success' })
          fetchMe()
        } else {
          uni.showToast({ title: res.data.message || '更新失败', icon: 'none' })
        }
      },
      complete: () => uni.hideLoading()
    })
  }
}

// ==================== 绑定情侣 ====================
const submitBind = () => {
  if (!partnerCode.value) {
    return uni.showToast({ title: '邀请码不能为空', icon: 'none' })
  }
  
  uni.showLoading({ title: '正在绑定...' })
  uni.request({
    url: `${BASE_URL}/auth/bind`,
    method: 'POST',
    data: { 
      userId: myInviteCode.value, 
      inviteCode: partnerCode.value 
    },
    success: (res: any) => {
      uni.hideLoading()
      if (res.data.status === 'success') {
        showBindModal.value = false
        uni.showToast({ title: '💖 绑定成功！', icon: 'success' })
        fetchMe() // 重新拉取以更新伴侣头像
      } else {
        uni.showToast({ title: res.data.message || '绑定失败', icon: 'none' })
      }
    }
  })
}

const copyInviteCode = () => {
  uni.setClipboardData({
    data: myInviteCode.value.toString(),
    success: () => uni.showToast({ title: '邀请码已复制，快去发给TA吧！', icon: 'none' })
  })
}

const clearCache = () => {
  uni.clearStorageSync()
  isLogged.value = false
  hasPartner.value = false
  myProfile.value = { nickname: '', avatar: '' }
  partnerProfile.value = { nickname: '', avatar: '' }
  userInfo.value = { level: 1, exp: 0, points: 0 }
  uni.showToast({ title: '已退出登录', icon: 'success' })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: $uni-bg-color;
  padding: 30rpx;
}

.profile-card {
  background: linear-gradient(135deg, #ffffff, #FFF0F2);
  border-radius: 40rpx;
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 10rpx 30rpx rgba(255, 142, 158, 0.15);
  margin-bottom: 40rpx;
  margin-top: 40rpx;

  .avatar-group {
    display: flex;
    align-items: center;
    gap: 30rpx;
    margin-bottom: 30rpx;

    .avatar-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12rpx;

      .name-tag {
        font-size: 26rpx;
        color: #666;
        font-weight: bold;
        max-width: 150rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    
    .avatar {
      width: 130rpx;
      height: 130rpx;
      border-radius: 50%;
      background-color: #e0e0e0;
      border: 6rpx solid #ffffff;
      box-shadow: 0 4rpx 10rpx rgba(0,0,0,0.1);
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 28rpx;
      color: #fff;
      font-weight: bold;
      
      &.me { background-color: #FFB6C1; }
      &.partner { background-color: #AEC6CF; }
      &.unbind {
        background-color: #f5f5f5;
        color: #cccccc;
        font-size: 40rpx;
        border-style: dashed;
      }
      &.image-avatar {
        padding: 0;
      }
    }
    
    .heart-icon {
      font-size: 44rpx;
      animation: pulse 2s infinite;
      margin-bottom: 40rpx;
    }
  }

  .status-text {
    font-size: 28rpx;
    color: $uni-text-color-grey;
    margin-bottom: 30rpx;
    font-weight: bold;
  }

  .action-btn {
    background-color: $uni-color-primary;
    color: #ffffff;
    font-size: 28rpx;
    border-radius: 40rpx;
    padding: 0 60rpx;
    height: 70rpx;
    line-height: 70rpx;
    &::after { border: none; }
  }

  .bind-actions {
    display: flex;
    gap: 20rpx;
    .copy-btn { background-color: #FFF5F7; color: $uni-color-primary; border: 2rpx solid #FF8E9E;}
    .bind-btn { background-color: $uni-color-primary; color: #ffffff;}
  }
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;

  .bind-modal, .profile-modal {
    background: #ffffff;
    width: 80%;
    border-radius: 40rpx;
    padding: 50rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.1);

    .modal-title {
      font-size: 36rpx;
      font-weight: bold;
      margin-bottom: 40rpx;
    }

    .bind-input, .nickname-input {
      width: 100%;
      height: 80rpx;
      background: #f5f5f5;
      border-radius: 20rpx;
      padding: 0 30rpx;
      text-align: center;
      margin-bottom: 40rpx;
      font-size: 32rpx;
      box-sizing: border-box;
    }

    .avatar-btn {
      width: 160rpx;
      height: 160rpx;
      padding: 0;
      margin-bottom: 40rpx;
      border-radius: 50%;
      background: #f9f9f9;
      display: flex;
      justify-content: center;
      align-items: center;
      border: 4rpx solid #FFB6C1;
      &::after { border: none; }
      
      .temp-avatar {
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }
      .avatar-placeholder {
        font-size: 24rpx;
        color: #999;
        text-align: center;
      }
    }

    .modal-btns {
      display: flex;
      width: 100%;
      gap: 20rpx;
      button {
        flex: 1;
        height: 80rpx;
        line-height: 80rpx;
        border-radius: 40rpx;
        font-size: 28rpx;
        &::after { border: none; }
      }
      .cancel-btn { background: #f5f5f5; color: #666; }
      .confirm-btn { background: $uni-color-primary; color: #fff; }
    }
  }
}

.stats-panel {
  display: flex;
  background-color: #ffffff;
  border-radius: 30rpx;
  padding: 40rpx 20rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);
  
  .stat-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 2rpx solid #f0f0f0;
    
    &:last-child { border-right: none; }
    
    .stat-value {
      font-size: 36rpx;
      font-weight: bold;
      color: $uni-color-primary;
      margin-bottom: 10rpx;
    }
    
    .stat-label {
      font-size: 24rpx;
      color: $uni-text-color-grey;
    }
  }
}

.settings-list {
  background-color: #ffffff;
  border-radius: 30rpx;
  padding: 10rpx 40rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);

  .setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 0;
    border-bottom: 2rpx solid #f9f9f9;
    
    &:last-child { border-bottom: none; }
    
    .setting-text {
      font-size: 30rpx;
      color: $uni-text-color;
    }
    
    .arrow {
      color: #cccccc;
      font-size: 30rpx;
    }
  }
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}
</style>
