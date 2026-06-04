<template>
  <view class="container">
    <!-- 顶部头像栏与问候 -->
    <view class="hero-header">
      <view class="avatar-pair">
        <view class="avatar me"><text>我</text></view>
        <view class="heart-beat">💖</view>
        <view class="avatar partner"><text>TA</text></view>
      </view>
      <text class="greeting">今天也是充满爱的一天 ✨</text>
    </view>

    <!-- 恋爱天数大屏 (毛玻璃效果) -->
    <view class="days-board glass-card">
      <text class="days-title">我们已经相恋</text>
      <view class="days-count">
        <text class="number">99</text>
        <text class="unit">天</text>
      </view>
      <text class="days-quote">“遇到你，是我这辈子最幸运的事”</text>
    </view>

    <!-- 下一个纪念日倒数 -->
    <view class="countdown-card glass-card mt-30">
      <view class="countdown-info">
        <text class="event-name">🎂 距离 你的生日</text>
        <text class="event-date">还剩</text>
      </view>
      <view class="countdown-days">
        <text class="num">72</text>
        <text class="txt">天</text>
      </view>
    </view>

    <!-- 快捷互动区 -->
    <view class="action-grid mt-40">
      <view class="action-btn poke-btn" @click="interactiveAction('戳了戳')">
        <text class="icon">👉</text>
        <text>戳一戳</text>
      </view>
      <view class="action-btn miss-btn" @click="interactiveAction('说想你')">
        <text class="icon">🥺</text>
        <text>想你了</text>
      </view>
      <view class="action-btn hug-btn" @click="interactiveAction('求抱抱')">
        <text class="icon">🫂</text>
        <text>求抱抱</text>
      </view>
    </view>

    <!-- 最新留言墙 -->
    <view class="message-board glass-card mt-40 mb-40">
      <view class="board-header">
        <text class="title">悄悄话留言板 💌</text>
        <text class="more">写留言 ></text>
      </view>
      <view class="message-list">
        <view class="message-item">
          <text class="msg-content">“今天天气有点冷，记得多穿件衣服哦！中午记得吃好吃的~”</text>
          <text class="msg-time">2小时前 · 小宝 留</text>
        </view>
      </view>
    </view>

  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const interactiveAction = (action: string) => {
  uni.showToast({
    title: `已${action}，对方手机将震动！`,
    icon: 'none'
  })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background-color: $uni-bg-color;
  padding: 40rpx;
  /* 增加一点可爱的背景渐变图案感觉 */
  background-image: radial-gradient(circle at 10% 20%, rgba(255, 230, 234, 0.6) 0%, transparent 20%),
                    radial-gradient(circle at 90% 80%, rgba(255, 218, 224, 0.6) 0%, transparent 20%);
}

.hero-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40rpx;
  margin-top: 20rpx;

  .avatar-pair {
    display: flex;
    align-items: center;
    gap: 30rpx;
    margin-bottom: 20rpx;

    .avatar {
      width: 110rpx;
      height: 110rpx;
      border-radius: 50%;
      background-color: #ffffff;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 32rpx;
      font-weight: bold;
      color: $uni-color-primary;
      box-shadow: 0 8rpx 20rpx rgba(255, 142, 158, 0.3);
      border: 4rpx solid #ffffff;
      
      &.me { background-color: #FFB6C1; color: white; }
      &.partner { background-color: #AEC6CF; color: white; }
    }

    .heart-beat {
      font-size: 50rpx;
      animation: pulse 1.5s infinite;
    }
  }

  .greeting {
    font-size: 28rpx;
    color: #8c6a70;
    letter-spacing: 2rpx;
  }
}

.glass-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  border: 2rpx solid rgba(255, 255, 255, 0.9);
  border-radius: 40rpx;
  padding: 40rpx;
  box-shadow: 0 16rpx 40rpx rgba(255, 142, 158, 0.1);
}

.days-board {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50rpx; left: -50rpx;
    width: 150rpx; height: 150rpx;
    background: radial-gradient(circle, rgba(255,142,158,0.2) 0%, transparent 70%);
  }

  .days-title {
    font-size: 30rpx;
    color: #8c6a70;
    margin-bottom: 10rpx;
  }

  .days-count {
    display: flex;
    align-items: baseline;
    color: $uni-color-primary;
    margin: 20rpx 0;
    
    .number {
      font-size: 110rpx;
      font-weight: 900;
      text-shadow: 0 8rpx 16rpx rgba(255, 142, 158, 0.2);
    }
    
    .unit {
      font-size: 36rpx;
      margin-left: 12rpx;
      font-weight: bold;
    }
  }

  .days-quote {
    font-size: 24rpx;
    color: #a88a8f;
    font-style: italic;
  }
}

.countdown-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  background: linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255, 240, 242, 0.9));

  .countdown-info {
    display: flex;
    flex-direction: column;
    
    .event-name {
      font-size: 30rpx;
      font-weight: bold;
      color: $uni-text-color;
      margin-bottom: 8rpx;
    }
    .event-date {
      font-size: 24rpx;
      color: #8c6a70;
    }
  }

  .countdown-days {
    display: flex;
    align-items: baseline;
    color: #FF8E9E;
    
    .num { font-size: 48rpx; font-weight: 900; }
    .txt { font-size: 24rpx; margin-left: 4rpx; font-weight: bold;}
  }
}

.action-grid {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
  
  .action-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 160rpx;
    border-radius: 30rpx;
    font-size: 26rpx;
    font-weight: bold;
    box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.05);
    transition: transform 0.2s;

    &:active { transform: scale(0.95); }
    
    .icon {
      font-size: 48rpx;
      margin-bottom: 12rpx;
    }
  }

  .poke-btn { background: #E8F0FE; color: #1A73E8; }
  .miss-btn { background: #FCE8E6; color: #D93025; }
  .hug-btn { background: #E6F4EA; color: #1E8E3E; }
}

.message-board {
  padding: 30rpx 40rpx;

  .board-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    padding-bottom: 20rpx;
    border-bottom: 2rpx dashed #f0e0e2;

    .title { font-size: 32rpx; font-weight: bold; color: $uni-text-color; }
    .more { font-size: 24rpx; color: $uni-color-primary; font-weight: bold; }
  }

  .message-list {
    .message-item {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      padding: 24rpx;
      border-radius: 20rpx;
      
      .msg-content {
        font-size: 28rpx;
        color: #5A3A41;
        line-height: 1.5;
        margin-bottom: 16rpx;
      }
      
      .msg-time {
        font-size: 22rpx;
        color: #b09a9f;
        text-align: right;
      }
    }
  }
}

.mt-30 { margin-top: 30rpx; }
.mt-40 { margin-top: 40rpx; }
.mb-40 { margin-bottom: 40rpx; }

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}
</style>
