<template>
  <view class="tabbar-wrap">
    <view class="tabbar">
      <view class="tab-item" hover-class="tab-item--hover" @click="switchTab(0)">
        <image
          class="tab-icon"
          :class="{ 'tab-icon--active': selected === 0 }"
          src="/static/icons/home.png"
          mode="aspectFit"
        />
        <text class="tab-text" :class="{ 'tab-text--active': selected === 0 }">首页</text>
      </view>
      <view class="tab-item" hover-class="tab-item--hover" @click="switchTab(1)">
        <image
          class="tab-icon"
          :class="{ 'tab-icon--active': selected === 1 }"
          src="/static/icons/user.png"
          mode="aspectFit"
        />
        <text class="tab-text" :class="{ 'tab-text--active': selected === 1 }">我的</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      selected: 0,
    };
  },
  mounted() {
    this.syncSelected();
  },
  methods: {
    syncSelected() {
      try {
        const pages = getCurrentPages();
        const cur = pages[pages.length - 1];
        const route = cur && cur.route ? cur.route : '';
        this.selected = route.indexOf('profile') !== -1 ? 1 : 0;
      } catch {
        this.selected = 0;
      }
    },
    switchTab(index) {
      const paths = ['/pages/home/home', '/pages/profile/profile'];
      uni.switchTab({ url: paths[index] });
      this.selected = index;
    },
  },
};
</script>

<style scoped>
.tabbar-wrap {
  background: #fff;
  border-top: 1rpx solid #eee;
  padding-bottom: env(safe-area-inset-bottom);
}

.tabbar {
  height: 110rpx;
  display: flex;
  align-items: center;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0 4rpx;
}

.tab-item--hover {
  opacity: 0.85;
}

.tab-icon {
  width: 48rpx;
  height: 48rpx;
  flex-shrink: 0;
  opacity: 0.55;
}

.tab-icon--active {
  opacity: 1;
}

.tab-text {
  margin-top: 6rpx;
  font-size: 24rpx;
  line-height: 1.2;
  color: #a6a6a6;
  font-weight: 400;
}

.tab-text--active {
  color: #0052d9;
  font-weight: 500;
}
</style>
