<template>
  <view class="page-container">
    <nav-bar :title="subjectName" />

    <view class="subject-header">
      <view class="subject-header__icon" :style="{ backgroundColor: subjectBgColor }">
        <image class="subject-header__icon-img" :src="subjectIconUrl" mode="aspectFit" />
      </view>
      <view class="subject-header__info">
        <view class="subject-header__en">{{ subjectEnName }}</view>
        <view class="subject-header__meta">共{{ chapters.length }}章 · 点击章节查看知识点</view>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-content" enable-flex>
      <view class="section-title">章节目录</view>

      <view class="chapter-list">
        <view
          v-for="(item, index) in chapters"
          :key="item.id"
          class="cell"
          :class="{ 'cell--bordered': index < chapters.length - 1 }"
          hover-class="cell--hover"
          @click="onChapterTap(item.id, index)"
        >
          <view class="cell__left">
            <view
              class="chapter-index"
              :style="{ backgroundColor: subjectBgColor, color: subjectColor }"
            >
              {{ index + 1 }}
            </view>
          </view>
          <text class="cell__title">{{ item.name }}</text>
          <text class="cell__arrow">›</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { fetchChaptersBySubjectId, fetchSubjects } from 'src/api/knowledge';
import { SUBJECT_FALLBACK, SUBJECT_UI, subjectIconUrl as iconUrl } from 'src/utils/subject-ui';
import NavBar from 'src/components/nav-bar/nav-bar.vue';

export default {
  components: { NavBar },
  data() {
    return {
      subjectId: '',
      subjectName: '',
      subjectEnName: '',
      subjectIcon: '',
      subjectColor: '',
      subjectBgColor: '',
      chapters: [],
    };
  },
  computed: {
    subjectIconUrl() {
      return iconUrl(this.subjectIcon);
    },
  },
  async onLoad(options) {
    const subjectId = (options.id || options.subjectId || 'ds').trim();
    const ui = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;
    const fb = SUBJECT_FALLBACK[subjectId];

    uni.showLoading({ title: '加载中' });
    try {
      const [subjects, chapters] = await Promise.all([
        fetchSubjects(),
        fetchChaptersBySubjectId(subjectId),
      ]);
      const list = Array.isArray(subjects) ? subjects : [];
      const row = list.find((s) => (s.subject_id || s.id) === subjectId);

      this.subjectId = subjectId;
      this.subjectName = (row && row.name) || (fb && fb.name) || subjectId;
      this.subjectEnName = (row && row.enName) || (fb && fb.enName) || '';
      this.subjectIcon = ui.icon;
      this.subjectColor = ui.color;
      this.subjectBgColor = ui.bgColor;
      const ch = Array.isArray(chapters) ? chapters : [];
      this.chapters = ch.map((c) => ({
        id: c.chapter_id || c.id,
        name: c.name || c.chapter_id,
      }));
    } catch (err) {
      console.error('[subject] load', err);
      uni.showToast({ title: '章节加载失败', icon: 'none' });
      this.subjectId = subjectId;
      this.subjectName = (fb && fb.name) || subjectId;
      this.subjectEnName = (fb && fb.enName) || '';
      this.subjectIcon = ui.icon;
      this.subjectColor = ui.color;
      this.subjectBgColor = ui.bgColor;
      this.chapters = [];
    } finally {
      uni.hideLoading();
    }
  },
  methods: {
    onChapterTap(chapterId, chapterIndex) {
      uni.navigateTo({
        url: `/pages/chapter/chapter?subjectId=${encodeURIComponent(
          this.subjectId
        )}&chapterId=${encodeURIComponent(chapterId)}&chapterIndex=${chapterIndex}`,
      });
    },
  },
};
</script>

<style scoped>
.page-container {
  background-color: #f5f6f7;
  box-sizing: border-box;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.subject-header {
  background-color: #ffffff;
  padding: 32rpx 40rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  border-bottom: 1rpx solid #eeeeee;
  flex-shrink: 0;
}

.subject-header__icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.subject-header__icon-img {
  width: 44rpx;
  height: 44rpx;
}

.subject-header__en {
  font-size: 28rpx;
  font-weight: 500;
  color: #1d1d1d;
}

.subject-header__meta {
  font-size: 24rpx;
  color: #a6a6a6;
  margin-top: 4rpx;
}

.scroll-content {
  flex: 1;
  min-height: 0;
  height: 0;
  width: 100%;
}

.section-title {
  font-size: 24rpx;
  color: #a6a6a6;
  padding: 24rpx 32rpx 16rpx;
  font-weight: 500;
}

.chapter-list {
  margin: 0 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.cell {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  background-color: #ffffff;
}

.cell--bordered {
  border-bottom: 1rpx solid #f0f0f0;
}

.cell--hover {
  background-color: #f9f9f9;
}

.cell__left {
  flex-shrink: 0;
}

.chapter-index {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 500;
  margin-right: 16rpx;
}

.cell__title {
  flex: 1;
  font-size: 30rpx;
  color: #1d1d1d;
  min-width: 0;
}

.cell__arrow {
  flex-shrink: 0;
  color: #c5c5c5;
  font-size: 36rpx;
  line-height: 1;
  margin-left: 12rpx;
}
</style>
