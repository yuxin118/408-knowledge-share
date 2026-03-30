<template>
  <view class="page-container profile-page">
    <nav-bar title="我的" :show-back="false" />

    <view class="profile-top">
      <view class="section-user" hover-class="section-user--hover" @click="onOpenEditProfile">
        <view class="user-avatar-ring">
          <image class="user-avatar" :src="displayAvatar" mode="aspectFill" />
        </view>
        <text class="user-name">{{ nickName || '未设置昵称' }}</text>
        <text class="user-edit-tip">轻触编辑资料</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-group">
        <view class="menu-cell" @click="onFavoriteTap">
          <image class="menu-icon menu-icon--star" src="/static/icons/star_filled.png" mode="aspectFit" />
          <text class="menu-title menu-title--strong">
            我的收藏
          </text>
          <view class="menu-cell__tail">
            <text class="menu-note">{{ favoriteCountText }}</text>
            <text class="menu-arrow">›</text>
          </view>
        </view>
        <view class="menu-cell" @click="onAboutTap">
          <image class="menu-icon" src="/static/icons/info-circle-filled.png" mode="aspectFit" />
          <text class="menu-title menu-title--strong">说明</text>
          <view class="menu-cell__tail">
            <text class="menu-arrow">›</text>
          </view>
        </view>
        <view class="menu-cell menu-cell--last" @click="onFeedbackTap">
          <image class="menu-icon menu-icon--feedback" src="/static/icons/edit.png" mode="aspectFit" />
          <text class="menu-title menu-title--strong">
            反馈
          </text>
          <view class="menu-cell__tail">
            <text class="menu-arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <view class="footer">
      <text class="footer-text">408随身记 · 考研加油</text>
    </view>

    <view v-if="showEditProfilePopup" class="popup-mask" @click.self="onCancelEditProfile">
      <view class="edit-profile-popup" @click.stop>
        <view class="edit-profile-popup__title">编辑资料</view>
        <view class="edit-profile-popup__hint">头像请使用相册选择</view>
        <view class="edit-profile-avatar-outer" @click="onEditPickAvatar">
          <image
            class="edit-profile-avatar-img"
            :src="editDialogAvatar"
            mode="aspectFill"
          />
          <view class="edit-profile-avatar-label">点击更换头像</view>
        </view>
        <view class="edit-profile-nickname">
          <view class="edit-profile-label">昵称</view>
          <input
            v-model="editNickName"
            class="edit-profile-input"
            placeholder="请输入昵称"
            maxlength="20"
          />
        </view>
        <view class="edit-profile-popup__actions">
          <button class="edit-btn edit-btn--light" @click="onCancelEditProfile">取消</button>
          <button
            class="edit-btn edit-btn--primary"
            :loading="editProfileLoading"
            @click="onSaveEditProfile"
          >
            保存
          </button>
        </view>
      </view>
    </view>

    <view v-if="showFeedbackPopup" class="popup-mask" @click.self="onFeedbackCancel">
      <view class="feedback-popup" @click.stop>
        <view class="feedback-popup__title">意见反馈</view>
        <textarea
          v-model="feedbackText"
          class="feedback-popup__textarea"
          maxlength="100"
          placeholder="请输入您的建议或问题（最多100字）"
          placeholder-class="feedback-placeholder"
        />
        <view class="feedback-popup__count">{{ feedbackCharCount }}/100</view>
        <view class="feedback-popup__actions">
          <button class="edit-btn edit-btn--light" @click="onFeedbackCancel">取消</button>
          <button
            class="edit-btn edit-btn--primary"
            :loading="feedbackSubmitting"
            @click="onFeedbackSubmit"
          >
            提交
          </button>
        </view>
      </view>
    </view>
    
    <!-- 自定义tabbar -->
    <custom-tab-bar />
  </view>
</template>

<script>
import { useAppStore } from '@/stores/app';
import NavBar from '@/components/nav-bar/nav-bar.vue';
import defaultAvatarImg from '@/assets/icons/icon_day.png';

const ABOUT_DIALOG_CONTENT =
  '本应用中的知识点参考了王道408辅导书，加上本人的总结整理而成，用于辅助各位考研er复习。\n\n如有疑问请联系wx：blingc_l';

export default {
  components: { NavBar },
  data() {
    return {
      nickName: '',
      /** 自定义头像本地路径；空字符串表示使用默认图（打包后的 icon_day） */
      avatarUrl: '',
      defaultAvatarUrl: defaultAvatarImg,
      showEditProfilePopup: false,
      editTempAvatarUrl: '',
      editNickName: '',
      editProfileLoading: false,
      showFeedbackPopup: false,
      feedbackText: '',
      feedbackSubmitting: false,
    };
  },
  computed: {
    favoriteCountText() {
      const appStore = useAppStore();
      return `${appStore.favorites.length}个知识点`;
    },
    feedbackCharCount() {
      return String(this.feedbackText || '').length;
    },
    displayAvatar() {
      return this.avatarUrl ? this.avatarUrl : this.defaultAvatarUrl;
    },
    editDialogAvatar() {
      return this.editTempAvatarUrl || this.displayAvatar;
    },
  },
  onShow() {
    useAppStore().hydrateFromStorage();
    this.updateTabBar(1);
    this.syncFromStore();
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
    syncFromStore() {
      const appStore = useAppStore();
      if (appStore.userInfo) {
        const info = appStore.userInfo;
        this.nickName = info.nickName || '';
        const raw = info.avatarUrl ? String(info.avatarUrl) : '';
        if (!raw || raw === '/static/icons/icon_day.png') {
          this.avatarUrl = '';
        } else {
          this.avatarUrl = raw;
        }
      } else {
        this.nickName = '';
        this.avatarUrl = '';
      }
    },
    onOpenEditProfile() {
      this.showEditProfilePopup = true;
      this.editTempAvatarUrl = '';
      this.editNickName = this.nickName || '';
    },
    onEditPickAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const path = res.tempFilePaths && res.tempFilePaths[0];
          if (path) this.editTempAvatarUrl = path;
        },
      });
    },
    onCancelEditProfile() {
      this.showEditProfilePopup = false;
      this.editTempAvatarUrl = '';
      this.editNickName = '';
      this.editProfileLoading = false;
    },
    async onSaveEditProfile() {
      const nick = (this.editNickName || '').trim();
      if (!nick) {
        uni.showToast({ title: '请输入昵称', icon: 'none' });
        return;
      }
      this.editProfileLoading = true;
      uni.showLoading({ title: '保存中', mask: true });
      try {
        let avatarPath = '';
        if (this.editTempAvatarUrl) {
          if (this.editTempAvatarUrl.indexOf('http') === 0) {
            avatarPath = this.editTempAvatarUrl;
          } else {
            avatarPath = await this._saveAvatarToLocal(this.editTempAvatarUrl);
          }
        } else {
          avatarPath = this.avatarUrl || '';
        }
        const appStore = useAppStore();
        appStore.saveLocalProfile({ nickName: nick, avatarUrl: avatarPath });
        this.nickName = nick;
        this.avatarUrl = avatarPath;
        this.showEditProfilePopup = false;
        this.editTempAvatarUrl = '';
        uni.showToast({ title: '已保存到本机', icon: 'none' });
      } catch (err) {
        uni.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
      } finally {
        uni.hideLoading();
        this.editProfileLoading = false;
      }
    },
    _saveAvatarToLocal(tempFilePath) {
      return new Promise((resolve) => {
        if (!tempFilePath || tempFilePath.indexOf('http') === 0) {
          resolve(tempFilePath || '');
          return;
        }
        uni.saveFile({
          tempFilePath,
          success: (res) => resolve(res.savedFilePath || tempFilePath),
          fail: () => resolve(tempFilePath),
        });
      });
    },
    onFavoriteTap() {
      uni.navigateTo({ url: '/pages/favorites/favorites' });
    },
    onAboutTap() {
      uni.showModal({
        title: '说明',
        content: ABOUT_DIALOG_CONTENT,
        showCancel: false,
        confirmText: '我知道了',
      });
    },
    onFeedbackTap() {
      this.showFeedbackPopup = true;
      this.feedbackText = '';
    },
    onFeedbackCancel() {
      this.showFeedbackPopup = false;
      this.feedbackText = '';
      this.feedbackSubmitting = false;
    },
    onFeedbackSubmit() {
      const text = (this.feedbackText || '').trim();
      if (!text) {
        uni.showToast({ title: '请输入反馈内容', icon: 'none' });
        return;
      }
      this.feedbackSubmitting = true;
      try {
        uni.setClipboardData({
          data: text,
          success: () => {
            this.showFeedbackPopup = false;
            this.feedbackText = '';
            uni.showToast({ title: '已复制到剪贴板', icon: 'none' });
          },
          fail: () => {
            uni.showToast({ title: '复制失败', icon: 'none' });
          },
        });
      } finally {
        this.feedbackSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.profile-page.page-container {
  background-color: #f2f3f5;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.profile-top {
  flex-shrink: 0;
  padding: 24rpx 32rpx 8rpx;
  box-sizing: border-box;
}

.section-user {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56rpx 40rpx 48rpx;
  box-sizing: border-box;
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.04);
}

.section-user--hover {
  opacity: 0.96;
}

.user-avatar-ring {
  width: 200rpx;
  height: 200rpx;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f0f2f5;
  flex-shrink: 0;
}

.user-avatar {
  width: 200rpx;
  height: 200rpx;
  display: block;
}

.user-name {
  margin-top: 32rpx;
  font-size: 38rpx;
  font-weight: 600;
  color: #141414;
  letter-spacing: 1rpx;
  line-height: 1.35;
}

.user-edit-tip {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: #c4c4c8;
  letter-spacing: 0.5rpx;
}

.menu-section {
  flex: 1;
  padding: 24rpx 32rpx 32rpx;
  box-sizing: border-box;
  min-height: 0;
}

.menu-group {
  background-color: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.035);
}

.menu-cell {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 28rpx 28rpx 28rpx 24rpx;
  box-sizing: border-box;
  border-bottom: 1rpx solid #f0f0f0;
}

.menu-cell--last {
  border-bottom: none;
}

.menu-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.menu-icon--star {
  width: 44rpx;
  height: 44rpx;
}

.menu-icon--feedback {
  opacity: 0.55;
}

.menu-title {
  flex: 1;
  min-width: 0;
  font-size: 30rpx;
  line-height: 1.4;
}

.menu-title--strong {
  color: #1d1d1d;
  font-weight: 500;
}

.menu-title--mid {
  color: #666666;
  font-weight: 400;
}

.menu-title--light {
  color: #a6a6a6;
  font-weight: 400;
}

.menu-cell__tail {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  margin-left: 16rpx;
}

.menu-note {
  font-size: 26rpx;
  color: #c8c8c8;
  margin-right: 4rpx;
}

.menu-arrow {
  font-size: 36rpx;
  color: #d8d8d8;
  line-height: 1;
  font-weight: 300;
}

.footer {
  flex-shrink: 0;
  padding: 16rpx 32rpx 32rpx;
  text-align: center;
}

.footer-text {
  font-size: 22rpx;
  color: #d0d0d0;
  line-height: 1.5;
}

.popup-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.45);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  box-sizing: border-box;
}

.edit-profile-popup {
  width: 100%;
  max-width: 640rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.edit-profile-popup__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  text-align: center;
}

.edit-profile-popup__hint {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #8b8b8b;
  text-align: center;
}

.edit-profile-avatar-outer {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.edit-profile-avatar-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
}

.edit-profile-avatar-label {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #0052d9;
}

.edit-profile-nickname {
  margin-top: 32rpx;
  padding: 20rpx 24rpx;
  background-color: #f7f7f7;
  border-radius: 16rpx;
}

.edit-profile-label {
  font-size: 24rpx;
  color: #8b8b8b;
  margin-bottom: 12rpx;
}

.edit-profile-input {
  font-size: 28rpx;
  color: #1d1d1d;
  width: 100%;
}

.edit-profile-popup__actions {
  margin-top: 32rpx;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 24rpx;
}

.edit-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  font-size: 28rpx;
  border-radius: 16rpx;
  border: none;
}

.edit-btn::after {
  border: none;
}

.edit-btn--light {
  background-color: #f0f0f0;
  color: #666666;
}

.edit-btn--primary {
  background-color: #0052d9;
  color: #ffffff;
}

.feedback-popup {
  width: 100%;
  max-width: 640rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 40rpx 32rpx 32rpx;
  box-sizing: border-box;
}

.feedback-popup__title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  text-align: center;
}

.feedback-popup__textarea {
  margin-top: 24rpx;
  width: 100%;
  min-height: 200rpx;
  padding: 20rpx;
  box-sizing: border-box;
  font-size: 28rpx;
  background-color: #f7f7f7;
  border-radius: 16rpx;
}

.feedback-popup__count {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #a6a6a6;
  text-align: right;
}

.feedback-popup__actions {
  margin-top: 24rpx;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  gap: 24rpx;
}
</style>
