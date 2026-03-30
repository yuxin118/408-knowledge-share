<template>
  <view class="page-container">
    <nav-bar title="我的收藏" />

    <view v-if="favoriteItems.length > 0" class="fav-stats">
      <text>共收藏 </text>
      <text class="fav-stats__count">{{ favoriteItems.length }}</text>
      <text> 个知识点</text>
    </view>

    <scroll-view v-if="favoriteItems.length > 0" scroll-y class="scroll-content" enable-flex>
      <view class="fav-list">
        <view
          v-for="item in favoriteItems"
          :key="item.kpId"
          class="fav-item"
          hover-class="fav-item--active"
          @click="onFavItemTap(item)"
        >
          <view class="fav-item__content">
            <view class="fav-item__tags">
              <view class="fav-tag" :class="'fav-tag--' + (item.tagTheme || 'primary')">{{ item.subjectShort }}</view>
              <text class="fav-item__chapter">{{ item.chapterLabel }}</text>
            </view>
            <view class="fav-item__name">{{ item.name }}</view>
          </view>
          <image class="fav-item__icon" src="/static/icons/star_filled.png" mode="aspectFit" />
        </view>
      </view>
    </scroll-view>

    <view v-else class="empty-wrapper">
      <view class="empty-icon-wrap">
        <image class="empty-icon" src="/static/icons/star_filled.png" mode="aspectFit" />
      </view>
      <text class="empty-title">暂无收藏</text>
      <view class="empty-tip">浏览知识点时点击星号即可收藏</view>
    </view>
  </view>
</template>

<script>
import { fetchKnowledgePointsByKpIds } from '@/api/knowledge';
import { SUBJECT_SHORT, SUBJECT_THEME } from '@/utils/subject-ui';
import { useAppStore } from '@/stores/app';
import NavBar from '@/components/nav-bar/nav-bar.vue';

export default {
  components: { NavBar },
  data() {
    return {
      favoriteItems: [],
    };
  },
  onShow() {
    useAppStore().hydrateFromStorage();
    this.loadFavorites();
  },
  methods: {
    async loadFavorites() {
      const appStore = useAppStore();
      const favorites = appStore.favorites || [];
      if (favorites.length === 0) {
        this.favoriteItems = [];
        return;
      }
      try {
        const kpDocs = await fetchKnowledgePointsByKpIds(favorites);
        const byKpId = new Map((kpDocs || []).map((k) => [k.kp_id, k]));

        this.favoriteItems = favorites.map((kpId) => {
          const kp = byKpId.get(kpId);
          if (!kp) {
            return {
              kpId,
              name: kpId,
              subjectId: '',
              subjectShort: '',
              chapterId: '',
              chapterLabel: '',
              tagTheme: 'primary',
            };
          }
          const parts = String(kp.chapter_id || '').split('-');
          const chapterNum = parts.length > 1 ? parts[1] : '';
          const chapterName = kp.chapter_name || '';
          return {
            kpId: kp.kp_id,
            name: kp.name,
            subjectId: kp.subject_id,
            subjectShort: SUBJECT_SHORT[kp.subject_id] || kp.subject_name || kp.subject_id,
            chapterId: kp.chapter_id,
            chapterLabel: chapterNum ? `第${chapterNum}章 · ${chapterName}` : chapterName,
            tagTheme: SUBJECT_THEME[kp.subject_id] || 'primary',
          };
        });
      } catch (err) {
        console.error('[favorites] load', err);
        uni.showToast({ title: '收藏列表加载失败', icon: 'none' });
        this.favoriteItems = [];
      }
    },
    onFavItemTap(item) {
      uni.navigateTo({
        url: `/pages/detail/detail?kpId=${encodeURIComponent(item.kpId)}`,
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

.fav-stats {
  background-color: #ffffff;
  padding: 20rpx 32rpx;
  font-size: 24rpx;
  color: #a6a6a6;
  border-bottom: 1rpx solid #eeeeee;
  flex-shrink: 0;
}

.fav-stats__count {
  color: #0052d9;
  font-weight: 500;
}

.scroll-content {
  flex: 1;
  min-height: 0;
  height: 0;
  width: 100%;
}

.fav-list {
  margin: 24rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
}

.fav-item {
  padding: 28rpx 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f3f3f3;
}

.fav-item:last-child {
  border-bottom: none;
}

.fav-item--active {
  background-color: #f5f6f7;
}

.fav-item__content {
  flex: 1;
  min-width: 0;
  padding-right: 24rpx;
}

.fav-item__tags {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.fav-tag {
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  line-height: 1.3;
}

.fav-tag--primary {
  background-color: #ecf2fe;
  color: #0052d9;
}

.fav-tag--success {
  background-color: rgba(0, 168, 112, 0.1);
  color: #00a870;
}

.fav-tag--warning {
  background-color: rgba(227, 115, 24, 0.1);
  color: #e37318;
}

.fav-tag--danger {
  background-color: rgba(139, 92, 246, 0.12);
  color: #8b5cf6;
}

.fav-item__chapter {
  font-size: 20rpx;
  color: #c5c5c5;
}

.fav-item__name {
  font-size: 28rpx;
  font-weight: 500;
  color: #1d1d1d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fav-item__icon {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
}

.empty-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 200rpx;
}

.empty-icon-wrap {
  width: 120rpx;
  height: 120rpx;
  opacity: 0.25;
}

.empty-icon {
  width: 120rpx;
  height: 120rpx;
}

.empty-title {
  font-size: 28rpx;
  color: #a6a6a6;
  margin-top: 24rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: #c5c5c5;
  margin-top: 16rpx;
}
</style>
