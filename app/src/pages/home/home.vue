<template>
  <view class="page-container">
    <view class="header" :style="{ paddingTop: headerPaddingTop }">
      <view class="header-title">408随身记</view>
      <view class="header-subtitle">计算机考研408·知识点速查</view>
    </view>

    <scroll-view scroll-y class="scroll-content" :style="scrollViewStyle" enable-flex>
      <view class="subject-grid">
        <view
          v-for="s in subjects"
          :key="s.id"
          class="subject-card"
          hover-class="subject-card--active"
          :hover-stay-time="100"
          @click="onSubjectTap(s.id)"
        >
          <view class="subject-card__icon" :style="{ backgroundColor: s.bgColor }">
            <image class="subject-card__icon-img" :src="s.iconUrl" mode="aspectFit" />
          </view>
          <view class="subject-card__name">{{ s.name }}</view>
          <view class="subject-card__en">{{ s.enName }}</view>
        </view>
      </view>

      <view class="tips-card">
        <view class="tips-card__icon">
          <image class="tips-card__icon-img" src="/static/icons/info-circle-filled.png" mode="aspectFit" />
        </view>
        <view class="tips-card__content">
          <view class="tips-card__title">学习小贴士</view>
          <view class="tips-card__desc">
            选择一个科目开始复习吧！建议按照章节顺序逐步学习，遇到重要知识点可以收藏哦。
          </view>
        </view>
      </view>

      <view class="bottom-placeholder"></view>
    </scroll-view>
    <!-- 自定义tabbar -->
    <custom-tab-bar />
  </view>
</template>

<script>
import { fetchSubjects } from '@/api/knowledge';
import { SUBJECT_UI, SUBJECT_FALLBACK, subjectIconUrl } from '@/utils/subject-ui';

export default {
  data() {
    return {
      headerPaddingTop: '24px',
      scrollHeight: 0,
      subjects: [],
    };
  },
  computed: {
    scrollViewStyle() {
      return this.scrollHeight > 0 ? `height: ${this.scrollHeight}px; width: 100%;` : 'flex: 1; width: 100%;';
    },
  },
  onLoad() {
    try {
      const sys = uni.getSystemInfoSync();
      const h = sys.statusBarHeight || 0;
      this.headerPaddingTop = `${h + 16}px`;
    } catch {
      this.headerPaddingTop = '24px';
    }
    this.loadSubjects();
  },
  onReady() {
    try {
      const query = uni.createSelectorQuery().in(this);
      query.select('.header').boundingClientRect((headerRect) => {
        const sys = uni.getSystemInfoSync();
        const rpxRatio = sys.screenWidth / 750;
        const tabBarHeight = Math.ceil(98 * rpxRatio);
        const safeBottom = (sys.safeAreaInsets && sys.safeAreaInsets.bottom) ? sys.safeAreaInsets.bottom : 0;
        const headerHeight = headerRect ? headerRect.height : 80;
        this.scrollHeight = sys.windowHeight - headerHeight - tabBarHeight - safeBottom;
      }).exec();
    } catch (e) {
      console.error('[home] calc scrollHeight', e);
    }
  },
  onShow() {
    this.updateTabBar(0);
  },
  methods: {
    updateTabBar(index) {
      const bar = typeof this.getTabBar === 'function' ? this.getTabBar() : null;
      if (bar && typeof bar.setData === 'function') {
        bar.setData({ selected: index });
      } else if (bar && bar.$vm) {
        bar.$vm.selected = index;
      }
    },
    mapRowToSubject(row) {
      const id = row.subject_id || row.id;
      const ui = SUBJECT_UI[id] || SUBJECT_UI.ds;
      const fb = SUBJECT_FALLBACK[id];
      return {
        id,
        name: row.name || (fb && fb.name) || id,
        enName: row.enName || (fb && fb.enName) || '',
        bgColor: ui.bgColor,
        iconUrl: subjectIconUrl(ui.icon),
      };
    },
    buildFallbackSubjects() {
      return Object.keys(SUBJECT_FALLBACK).map((key) => {
        const s = SUBJECT_FALLBACK[key];
        return {
          id: key,
          name: s.name,
          enName: s.enName,
          bgColor: s.bgColor,
          iconUrl: subjectIconUrl(s.icon),
        };
      });
    },
    async loadSubjects() {
      try {
        const list = await fetchSubjects();
        const rows = Array.isArray(list) ? list : [];
        if (rows.length === 0) {
          this.subjects = this.buildFallbackSubjects();
          return;
        }
        this.subjects = rows.map((r) => this.mapRowToSubject(r));
      } catch (err) {
        console.error('[home] fetchSubjects', err);
        this.subjects = this.buildFallbackSubjects();
      }
    },
    onSubjectTap(subjectId) {
      uni.navigateTo({
        url: `/pages/subject/subject?id=${encodeURIComponent(subjectId)}`,
      });
    },
  },
};
</script>

<style scoped>
.page-container {
  background-color: #f5f6f7;
  padding-top: 55rpx;
  height: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.header {
  background-color: #ffffff;
  padding: 0 40rpx 40rpx;
  flex-shrink: 0;
}

.header-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.3;
}

.header-subtitle {
  font-size: 26rpx;
  color: #8b8b8b;
  margin-top: 8rpx;
}

.scroll-content {
  flex: 1;
  width: 100%;
  overflow: hidden;
}

.subject-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 32rpx 24rpx 0;
  margin: -12rpx;
}

.subject-card {
  width: calc(50% - 24rpx);
  margin: 12rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
}

.subject-card--active {
  transform: scale(0.96);
  opacity: 0.85;
}

.subject-card__icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.subject-card__icon-img {
  width: 56rpx;
  height: 56rpx;
}

.subject-card__name {
  font-size: 30rpx;
  font-weight: 500;
  color: #0f0f0f;
  line-height: 1.4;
}

.subject-card__en {
  font-size: 22rpx;
  color: #a6a6a6;
  margin-top: 4rpx;
}

.tips-card {
  margin: 32rpx 24rpx 0;
  background-color: #ecf2fe;
  border-radius: 24rpx;
  padding: 32rpx;
  display: flex;
  gap: 24rpx;
}

.tips-card__icon {
  width: 64rpx;
  height: 64rpx;
  border-radius: 16rpx;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tips-card__icon-img {
  width: 36rpx;
  height: 36rpx;
}

.tips-card__content {
  flex: 1;
}

.tips-card__title {
  font-size: 28rpx;
  font-weight: 500;
  color: #0052d9;
  margin-bottom: 8rpx;
}

.tips-card__desc {
  font-size: 24rpx;
  color: #8b8b8b;
  line-height: 1.6;
}

.bottom-placeholder {
  height: 160rpx;
}
</style>
