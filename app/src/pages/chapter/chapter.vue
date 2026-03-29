<template>
  <view class="page-container">
    <nav-bar :title="navTitle" />

    <view class="chapter-header">
      <view class="chapter-header__icon" :style="{ backgroundColor: subjectBgColor }">
        <text class="chapter-header__num" :style="{ color: subjectColor }">{{ chapterNum }}</text>
      </view>
      <view class="chapter-header__info">
        <view class="chapter-header__name">{{ chapterName }}</view>
        <view class="chapter-header__meta">共{{ knowledgePoints.length }}个知识点 · {{ subjectName }}</view>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-content" enable-flex>
      <view class="section-title">知识点列表</view>

      <view v-if="knowledgePoints.length === 0" class="chapter-empty">
        <text class="chapter-empty__text">{{ emptyHintText }}</text>
      </view>

      <view v-else class="knowledge-list">
        <view
          v-for="(item, index) in knowledgePoints"
          :key="item.kp_id"
          class="cell"
          :class="{ 'cell--bordered': index < knowledgePoints.length - 1 }"
          hover-class="cell--hover"
          @click="onKnowledgeTap(item.kp_id, index)"
        >
          <view class="cell__left">
            <view class="knowledge-dot-wrap">
              <view class="knowledge-dot" :style="{ backgroundColor: subjectColor }" />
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
import { fetchChaptersBySubjectId, fetchPointsByChapterId } from 'src/api/knowledge';
import { SUBJECT_UI } from 'src/utils/subject-ui';
import NavBar from 'src/components/nav-bar/nav-bar.vue';

const PENDING_KNOWLEDGE_HINT_TEXT = '知识点还未更新，请先复习前面的内容哦！';

export default {
  components: { NavBar },
  data() {
    return {
      subjectId: '',
      subjectName: '',
      subjectColor: '',
      subjectBgColor: '',
      chapterId: '',
      chapterName: '',
      chapterNum: 0,
      knowledgePoints: [],
      emptyHintText: PENDING_KNOWLEDGE_HINT_TEXT,
    };
  },
  computed: {
    navTitle() {
      return `第${this.chapterNum}章 · ${this.chapterName || '章节'}`;
    },
  },
  async onLoad(options) {
    const subjectId = (options.subjectId || 'ds').trim();
    const chapterId = (options.chapterId || '').trim();
    const chapterIndex = parseInt(options.chapterIndex || '0', 10) || 0;
    const colors = SUBJECT_UI[subjectId] || SUBJECT_UI.ds;

    uni.showLoading({ title: '加载中' });
    try {
      const chList = await fetchChaptersBySubjectId(subjectId);
      const sorted = Array.isArray(chList) ? chList : [];
      const ch = sorted.find((c) => (c.chapter_id || c.id) === chapterId);
      const idx = sorted.findIndex((c) => (c.chapter_id || c.id) === chapterId);

      const chapterNum =
        (ch && ch.chapter_number) ||
        (chapterId.includes('-') ? parseInt(chapterId.split('-')[1] || '1', 10) : chapterIndex + 1);

      const pts = await fetchPointsByChapterId(chapterId);
      const list = Array.isArray(pts) ? pts : [];

      this.subjectId = subjectId;
      this.subjectColor = colors.color;
      this.subjectBgColor = colors.bgColor;
      this.chapterId = chapterId;
      this.chapterName = (ch && ch.name) || '';
      this.chapterNum = Number.isFinite(chapterNum) ? chapterNum : chapterIndex + 1;
      this.subjectName = (ch && ch.subject_name) || '';
      this.knowledgePoints = list.map((kp) => ({
        kp_id: kp.kp_id,
        name: kp.name,
        content_id: kp.content_id,
      }));
      if (!this.subjectName && list[0] && list[0].subject_name) {
        this.subjectName = list[0].subject_name;
      }
    } catch (err) {
      console.error('[chapter] load', err);
      uni.showToast({ title: '知识点加载失败', icon: 'none' });
      this.subjectId = subjectId;
      this.subjectColor = colors.color;
      this.subjectBgColor = colors.bgColor;
      this.chapterId = chapterId;
      this.chapterName = '章节';
      this.chapterNum = chapterIndex + 1;
      this.knowledgePoints = [];
    } finally {
      uni.hideLoading();
    }
  },
  methods: {
    onKnowledgeTap(kpId, kpIndex) {
      const { subjectId, chapterId } = this;
      uni.navigateTo({
        url: `/pages/detail/detail?subjectId=${encodeURIComponent(
          subjectId
        )}&chapterId=${encodeURIComponent(chapterId)}&kpId=${encodeURIComponent(
          kpId
        )}&kpIndex=${kpIndex}`,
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

.chapter-header {
  background-color: #ffffff;
  padding: 32rpx 40rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  border-bottom: 1rpx solid #eeeeee;
  flex-shrink: 0;
}

.chapter-header__icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.chapter-header__num {
  font-size: 36rpx;
  font-weight: 700;
}

.chapter-header__name {
  font-size: 28rpx;
  font-weight: 500;
  color: #1d1d1d;
}

.chapter-header__meta {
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

.knowledge-list {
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

.knowledge-dot-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  min-height: 48rpx;
}

.knowledge-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  flex-shrink: 0;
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

.chapter-empty {
  margin: 24rpx 32rpx 40rpx;
  padding: 48rpx 32rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.chapter-empty__text {
  display: block;
  font-size: 30rpx;
  color: #8b8b8b;
  line-height: 1.85;
  text-align: center;
}
</style>
