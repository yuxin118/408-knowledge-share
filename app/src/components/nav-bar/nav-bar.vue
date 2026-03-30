<template>
  <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav-bar__row">
      <view class="nav-bar__side nav-bar__side--left">
        <view v-if="showBack" class="nav-bar__back" @click="onBack">
          <text class="nav-bar__back-icon">‹</text>
        </view>
      </view>
      <view class="nav-bar__title-wrap">
        <text class="nav-bar__title">{{ title }}</text>
      </view>
      <view class="nav-bar__side nav-bar__side--right" />
    </view>
  </view>
</template>

<script>
import { getSystemMeasure } from '@/utils/system';

export default {
  name: 'NavBar',
  props: {
    title: { type: String, default: '' },
    showBack: { type: Boolean, default: true },
  },
  data() {
    return {
      statusBarHeight: 20,
    };
  },
  created() {
    this.statusBarHeight = getSystemMeasure().statusBarHeight;
  },
  methods: {
    onBack() {
      this.$emit('back');
      uni.navigateBack({ fail: () => {} });
    },
  },
};
</script>

<style scoped>
.nav-bar {
  background-color: #ffffff;
  flex-shrink: 0;
}

.nav-bar__row {
  height: 88rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  border-bottom: 1rpx solid #eeeeee;
}

.nav-bar__side {
  width: 88rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 88rpx;
}

.nav-bar__side--left {
  justify-content: flex-start;
}

.nav-bar__side--right {
  pointer-events: none;
}

.nav-bar__back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-bar__back-icon {
  font-size: 48rpx;
  color: #1d1d1d;
  line-height: 1;
  margin-left: 8rpx;
}

.nav-bar__title-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8rpx;
  box-sizing: border-box;
}

.nav-bar__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}
</style>
