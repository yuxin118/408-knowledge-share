<template>
  <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav-bar__row">
      <view v-if="showBack" class="nav-bar__back" @click="onBack">
        <text class="nav-bar__back-icon">‹</text>
      </view>
      <view v-else class="nav-bar__back nav-bar__back--placeholder" />
      <text class="nav-bar__title">{{ title }}</text>
      <view class="nav-bar__right" />
    </view>
  </view>
</template>

<script>
import { getSystemMeasure } from 'src/utils/system';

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
  align-items: center;
  justify-content: center;
  position: relative;
  border-bottom: 1rpx solid #eeeeee;
}

.nav-bar__back {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.nav-bar__back--placeholder {
  pointer-events: none;
  opacity: 0;
}

.nav-bar__back-icon {
  font-size: 48rpx;
  color: #1d1d1d;
  line-height: 1;
  margin-left: 8rpx;
}

.nav-bar__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  max-width: 70%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}

.nav-bar__right {
  width: 88rpx;
}
</style>
