<template>
  <view class="page-wrap">
    <nav-bar title="知识点详情" />

    <view v-if="loading" class="status-block">
      <text class="status-text">加载中...</text>
    </view>
    <view v-else-if="errorMessage" class="status-block">
      <text class="status-text error">{{ errorMessage }}</text>
    </view>
    <view v-else class="page-inner">
      <view class="detail-header">
        <view class="detail-header__tags">
          <view class="tag tag--primary">{{ subjectName || '科目' }}</view>
          <view class="tag tag--outline">第{{ chapterNum }}章 · {{ chapterName }}</view>
        </view>
        <view class="detail-header__title-row">
          <view class="detail-header__title">{{ knowledgeName }}</view>
          <view class="detail-header__star" @click="onToggleFavorite">
            <image
              class="detail-header__star-img"
              :src="isFavorited ? '/src/static/icons/star_filled.png' : '/src/static/icons/star.png'"
              mode="aspectFit"
            />
          </view>
        </view>
      </view>

      <scroll-view scroll-y class="scroll-content" enable-flex>
        <view class="detail-content">
          <view v-if="renderMode === 'blocks'" class="detail-blocks">
            <template v-for="(b, index) in contentBlocks" :key="index">
              <view
                v-if="b.type === 'heading'"
                :class="headingClassList(b, index)"
              >
                <text v-if="b.level === 1" class="detail-h1-mark">▍</text>
                <text class="detail-heading-text">{{ b.text }}</text>
              </view>
              <text v-else-if="b.type === 'paragraph'" class="detail-para">{{ b.text }}</text>
              <image
                v-else-if="b.type === 'image'"
                :src="b.src"
                mode="widthFix"
                class="detail-img"
                @click="onPreviewImage(b.src)"
              />
            </template>
          </view>
          <rich-text v-else-if="contentHtml" :nodes="contentHtml" />
          <view v-else class="pending-hint">{{ pendingHintText }}</view>
        </view>
        <view class="scroll-spacer" />
      </scroll-view>

      <view class="nav-btns">
        <view
          class="nav-btn nav-btn--prev"
          :class="{ 'nav-btn--disabled': !hasPrev }"
          @click="onPrev"
        >
          <image class="nav-btn__img" src="/src/static/icons/chevron-left.png" mode="aspectFit" />
        </view>
        <view
          class="nav-btn nav-btn--next"
          :class="{ 'nav-btn--disabled': !hasNext }"
          @click="onNext"
        >
          <image class="nav-btn__img nav-btn__img--next" src="/src/static/icons/chevron-right.png" mode="aspectFit" />
        </view>
      </view>
    </view>

    <view v-if="showLoginDialog" class="login-mask" @click.self="onCancelLogin">
      <view class="login-dialog">
        <view class="login-dialog__title">提示</view>
        <view class="login-dialog__content">请先登录后再收藏知识点</view>
        <view class="login-dialog__actions">
          <button class="login-dialog__btn login-dialog__btn--cancel" @click="onCancelLogin">取消</button>
          <button class="login-dialog__btn login-dialog__btn--ok" @click="onGoLogin">去登录</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { fetchPointDetail } from 'src/api/knowledge';
import { toggleFavorite } from 'src/api/favorites';
import { useAppStore } from 'src/stores/app';
import NavBar from 'src/components/nav-bar/nav-bar.vue';

const pendingHintText = '知识点还未更新，请先复习前面的内容哦！';

export default {
  components: { NavBar },
  data() {
    return {
      loading: false,
      errorMessage: '',
      subjectId: '',
      subjectName: '',
      chapterId: '',
      chapterName: '',
      chapterNum: 0,
      kpId: '',
      knowledgeName: '',
      kpIndex: 0,
      renderMode: 'pending',
      contentHtml: '',
      contentBlocks: [],
      contentImageUrls: [],
      isFavorited: false,
      hasPrev: false,
      hasNext: false,
      knowledgeList: [],
      pendingHintText,
      showLoginDialog: false,
    };
  },
  async onLoad(options) {
    const kpId = options.kpId || '';
    const kpIndexHint = options.kpIndex !== undefined && options.kpIndex !== '' ? parseInt(options.kpIndex, 10) : -1;
    if (!kpId) {
      uni.showToast({ title: '缺少知识点参数', icon: 'none' });
      this.errorMessage = '缺少知识点参数';
      return;
    }
    uni.showLoading({ title: '加载中' });
    try {
      await this.loadByKpId(kpId, kpIndexHint);
    } catch (e) {
      console.error('[detail] onLoad', e);
      this.errorMessage = (e && e.message) || '加载失败';
    } finally {
      uni.hideLoading();
    }
  },
  methods: {
    headingClassList(b, blockIndex) {
      const level = Math.min(3, Math.max(1, Number(b.level) || 2));
      const classes = ['detail-heading', `detail-heading--${level}`];
      if (level === 2 && b.h2First) classes.push('detail-heading--2-first');
      if (level === 1 && blockIndex === 0) classes.push('detail-heading--1-first');
      return classes;
    },
    async loadByKpId(kpId, kpIndexHint) {
      this.loading = true;
      this.errorMessage = '';
      try {
        const result = await fetchPointDetail({ kpId, kpIndexHint });

        this.subjectId = result.subjectId || '';
        this.subjectName = result.subjectName || '';
        this.chapterId = result.chapterId || '';
        this.chapterName = result.chapterName || '';
        this.chapterNum = result.chapterNum || 0;

        this.kpId = result.kpId || '';
        this.knowledgeName = result.knowledgeName || '';
        this.kpIndex = result.kpIndex || 0;

        this.renderMode = result.renderMode || 'pending';
        this.contentHtml = result.contentHtml || '';
        this.contentBlocks = Array.isArray(result.contentBlocks) ? result.contentBlocks : [];
        this.contentImageUrls = Array.isArray(result.contentImageUrls) ? result.contentImageUrls : [];

        this.isFavorited = Boolean(result.isFavorited);
        const appStore = useAppStore();
        if (appStore.isLoggedIn && appStore.favorites.length) {
          this.isFavorited = appStore.isFavorited(this.kpId);
        }

        this.hasPrev = Boolean(result.hasPrev);
        this.hasNext = Boolean(result.hasNext);
        this.knowledgeList = Array.isArray(result.knowledgeList) ? result.knowledgeList : [];
      } catch (e) {
        this.errorMessage = (e && e.message) || '加载失败';
      } finally {
        this.loading = false;
      }
    },
    async onToggleFavorite() {
      const appStore = useAppStore();
      if (!appStore.isLoggedIn) {
        this.showLoginDialog = true;
        return;
      }
      try {
        const res = await toggleFavorite({ kpId: this.kpId });
        this.isFavorited = Boolean(res.isFavorited);
        if (res && Array.isArray(res.favorites)) {
          appStore.setFavorites(res.favorites);
        }
        uni.showToast({ title: this.isFavorited ? '已收藏' : '已取消收藏', icon: 'none' });
      } catch (e) {
        uni.showToast({ title: '请先登录', icon: 'none' });
      }
    },
    onGoLogin() {
      this.showLoginDialog = false;
      uni.switchTab({ url: '/pages/profile/profile' });
    },
    onCancelLogin() {
      this.showLoginDialog = false;
    },
    async onPrev() {
      if (!this.hasPrev) return;
      const newIndex = this.kpIndex - 1;
      const next = this.knowledgeList[newIndex];
      if (!next) return;
      await this.switchKnowledge(newIndex);
    },
    async onNext() {
      if (!this.hasNext) return;
      const newIndex = this.kpIndex + 1;
      const next = this.knowledgeList[newIndex];
      if (!next) return;
      await this.switchKnowledge(newIndex);
    },
    async switchKnowledge(newIndex) {
      const { knowledgeList } = this;
      if (newIndex < 0 || newIndex >= knowledgeList.length) return;
      const next = knowledgeList[newIndex];
      uni.showLoading({ title: '加载中', mask: true });
      try {
        await this.loadByKpId(next.kp_id, newIndex);
        const appStore = useAppStore();
        this.isFavorited = appStore.isLoggedIn ? appStore.isFavorited(next.kp_id) : this.isFavorited;
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' });
      } finally {
        uni.hideLoading();
      }
    },
    onPreviewImage(src) {
      const urls =
        this.contentImageUrls && this.contentImageUrls.length > 0 ? this.contentImageUrls : [src];
      uni.previewImage({ current: src, urls });
    },
  },
};
</script>

<style scoped>
.page-wrap {
  background-color: #f5f6f7;
  min-height: 100vh;
  box-sizing: border-box;
}

.status-block {
  padding: 48rpx 32rpx;
}

.status-text {
  color: #8b8b8b;
  font-size: 28rpx;
}

.status-text.error {
  color: #d93026;
}

.page-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - env(safe-area-inset-bottom));
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.detail-header {
  background-color: #ffffff;
  padding: 24rpx 32rpx 28rpx;
  border-bottom: 1rpx solid #eeeeee;
  flex: 0 0 auto;
}

.detail-header__tags {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.tag {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  line-height: 1.3;
}

.tag--primary {
  background-color: #ecf2fe;
  color: #0052d9;
}

.tag--outline {
  border: 1rpx solid #e7e7e7;
  color: #8b8b8b;
  background-color: #ffffff;
}

.detail-header__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.detail-header__title {
  flex: 1;
  min-width: 0;
  font-size: 36rpx;
  font-weight: 700;
  color: #0f0f0f;
  line-height: 1.4;
  word-break: break-word;
}

.detail-header__star {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8rpx;
  margin: -8rpx -8rpx -8rpx 0;
}

.detail-header__star-img {
  width: 48rpx;
  height: 48rpx;
}

.scroll-content {
  flex: 1;
  min-height: 0;
  height: 0;
  width: 100%;
  box-sizing: border-box;
}

.detail-content {
  margin: 24rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.pending-hint {
  color: #8b8b8b;
  font-size: 30rpx;
  text-align: center;
  padding: 48rpx 16rpx;
  line-height: 1.85;
}

.detail-blocks {
  overflow: hidden;
}

.detail-heading {
  font-weight: 600;
  color: #1d1d1d;
}

.detail-heading--1 {
  display: flex;
  align-items: flex-start;
  font-size: 36rpx;
  line-height: 1.35;
  margin: 24rpx 0 16rpx;
}

.detail-heading--1-first {
  margin-top: 0;
}

.detail-h1-mark {
  color: #0052d9;
  font-weight: 600;
  margin-right: 10rpx;
  flex-shrink: 0;
}

.detail-heading-text {
  word-break: break-word;
}

.detail-heading--1 .detail-heading-text {
  flex: 1;
  min-width: 0;
}

.detail-heading--2 {
  display: block;
  font-size: 32rpx;
  line-height: 1.4;
  margin: 48rpx 0 16rpx;
}

.detail-heading--2-first {
  margin-top: 0;
}

.detail-heading--3 {
  display: block;
  font-size: 28rpx;
  line-height: 1.4;
  margin: 24rpx 0 16rpx;
}

.detail-para {
  font-size: 28rpx;
  color: #555555;
  line-height: 1.85;
  margin: 32rpx 0;
  text-indent: 2em;
  text-align: justify;
  white-space: pre-wrap;
  word-break: break-word;
  display: block;
}

.detail-blocks .detail-para:first-child {
  margin-top: 0;
}

.detail-img {
  width: 100%;
  display: block;
  margin: 32rpx 0;
  border-radius: 12rpx;
}

.scroll-spacer {
  height: 200rpx;
}

.nav-btns {
  position: fixed;
  bottom: calc(40rpx + env(safe-area-inset-bottom));
  left: 32rpx;
  right: 32rpx;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
  z-index: 100;
}

.nav-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);
  background-color: #ffffff;
}

.nav-btn--disabled {
  opacity: 0.4;
  pointer-events: none;
}

.nav-btn__img {
  width: 40rpx;
  height: 40rpx;
  opacity: 0.6;
}

.nav-btn__img--next {
  opacity: 1;
}

.nav-btn--disabled .nav-btn__img {
  opacity: 0.35;
}

.login-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  box-sizing: border-box;
}

.login-dialog {
  width: 100%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.login-dialog__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  text-align: center;
  margin-bottom: 16rpx;
}

.login-dialog__content {
  font-size: 28rpx;
  color: #666;
  text-align: center;
  margin-bottom: 40rpx;
}

.login-dialog__actions {
  display: flex;
  gap: 24rpx;
  justify-content: flex-end;
}

.login-dialog__btn {
  flex: 1;
  font-size: 28rpx;
  border-radius: 12rpx;
  padding: 20rpx;
  border: none;
}

.login-dialog__btn--cancel {
  background: #f5f5f5;
  color: #666;
}

.login-dialog__btn--ok {
  background: #0052d9;
  color: #fff;
}
</style>
