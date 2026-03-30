<template>
  <view class="tabbar-wrap">
    <view class="tabbar" :style="{ height: tabBarContentRpx + 'rpx' }">
      <view class="tab-item" hover-class="tab-item--hover" @click="onTabTap(0)">
        <image
          class="tab-icon"
          :class="{ 'tab-icon--active': current === 0 }"
          src="/static/icons/home.png"
          mode="aspectFit"
        />
        <text class="tab-text" :class="{ 'tab-text--active': current === 0 }">首页</text>
      </view>
      <view class="tab-item" hover-class="tab-item--hover" @click="onTabTap(1)">
        <image
          class="tab-icon"
          :class="{ 'tab-icon--active': current === 1 }"
          src="/static/icons/user.png"
          mode="aspectFit"
        />
        <text class="tab-text" :class="{ 'tab-text--active': current === 1 }">我的</text>
      </view>
    </view>
    <!-- 底部安全区：JS ��env 取较大��，适配异形屏与部分 Android WebView -->
    <view class="tabbar-safe-area" :style="{ height: safeBottomPx + 'px' }" />
  </view>
</template>

<script>
import { TAB_BAR_CONTENT_RPX } from '@/utils/tab-bar.js';

/** ��pages.json ��tabBar.list ��pagePath ��致（��带前��/ ��switchTab 使用��*/
const TAB_PAGE_URLS = ['/pages/home/home', '/pages/profile/profile'];

export default {
  props: {
    /** 当前 Tab 索引�� 首页�� 我的（由��在页面传入） */
    current: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      tabBarContentRpx: TAB_BAR_CONTENT_RPX,
      /** 底部安全区（px），来自 uni.getSystemInfoSync().safeAreaInsets.bottom */
      safeBottomPx: 0,
    };
  },
  mounted() {
    this.applySafeArea();
  },
  methods: {
    applySafeArea() {
      try {
        const sys = uni.getSystemInfoSync();
        const b =
          sys.safeAreaInsets && typeof sys.safeAreaInsets.bottom === 'number'
            ? sys.safeAreaInsets.bottom
            : 0;
        this.safeBottomPx = b;
      } catch {
        this.safeBottomPx = 0;
      }
    },
    onTabTap(index) {
      if (index === this.current) return;
      const url = TAB_PAGE_URLS[index];
      if (!url) return;
      uni.switchTab({
        url,
        fail: () => {
          uni.reLaunch({ url });
        },
      });
    },
  },
};
</script>

<style scoped>
.tabbar-wrap {
  height: 130rpx;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  border-top: 1rpx solid #eee;
}

.tabbar-safe-area {
  width: 100%;
  flex-shrink: 0;
  min-height: constant(safe-area-inset-bottom);
  min-height: env(safe-area-inset-bottom);
}

.tabbar {
  display: flex;
  align-items: center;
  min-height: 88rpx;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx 0 10rpx;
  min-height: 96rpx;
  box-sizing: border-box;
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
