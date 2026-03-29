<template>
  <view class="page-container profile-page">
    <nav-bar title="我的" :show-back="false" />

    <view class="profile-top">
      <view v-if="loginStatus === 'unlogged'" class="section-unlogged">
        <view class="avatar-placeholder">
          <image class="icon-user" src="/src/static/icons/user.png" mode="aspectFit" />
        </view>
        <view class="login-hint">登录后可收藏知识点</view>
        <button class="wechat-btn" hover-class="wechat-btn--hover" @click="onWechatLogin">
          <image class="icon-wechat" src="/src/static/icons/logo-wechat-stroke-filled.png" mode="aspectFit" />
          <text class="wechat-btn__text">微信一键登录</text>
        </button>
      </view>

      <view v-else-if="loginStatus === 'loading'" class="section-loading">
        <text class="loading-text">登录中…</text>
      </view>

      <view v-else-if="loginStatus === 'setup'" class="section-setup">
      <view class="setup-title">完善资料</view>
      <view class="setup-subtitle">设置头像和昵称以完成登录</view>
      <view class="avatar-picker" @click="onPickAvatar">
        <image
          class="avatar-img"
          :src="tempAvatarUrl || defaultAvatar"
          mode="aspectFill"
        />
        <view class="avatar-edit-badge">
          <image class="icon-edit" src="/src/static/icons/edit.png" mode="aspectFit" />
        </view>
      </view>
      <view class="nickname-cell">
        <view class="nickname-label">昵称</view>
        <input
          v-model="nickName"
          class="nickname-input"
          placeholder="请输入昵称"
          placeholder-class="nickname-placeholder"
          maxlength="20"
        />
      </view>
      <button
        class="save-btn"
        hover-class="save-btn--hover"
        :loading="setupLoading"
        :disabled="setupLoading"
        @click="onSaveProfile"
      >
        完成
      </button>
      </view>

      <view v-else-if="loginStatus === 'logged'" class="section-logged">
      <view class="user-card-wrap">
        <view class="user-avatar-wrap" hover-class="user-avatar-wrap--hover" @click="onOpenEditProfile">
          <image class="user-avatar" :src="avatarUrl || defaultAvatar" mode="aspectFill" />
        </view>
        <view class="user-card-main">
          <view class="user-name">{{ nickName || '微信用户' }}</view>
          <view class="user-logged-row">
            <text class="user-label">已登录</text>
            <view class="logout-row" hover-class="logout-row--active" @click.stop="onLogoutTap">
              <text class="logout-row__text">退出登录</text>
            </view>
          </view>
        </view>
      </view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-group">
        <view class="menu-cell" @click="onFavoriteTap">
          <image class="menu-icon menu-icon--star" src="/src/static/icons/star_filled.png" mode="aspectFit" />
          <text
            class="menu-title"
            :class="loginStatus === 'logged' ? 'menu-title--strong' : 'menu-title--mid'"
          >
            我的收藏
          </text>
          <view class="menu-cell__tail">
            <text class="menu-note">{{ loginStatus === 'logged' ? favoriteCountText : '登录后查看' }}</text>
            <text class="menu-arrow">›</text>
          </view>
        </view>
        <view class="menu-cell" @click="onAboutTap">
          <image class="menu-icon" src="/src/static/icons/info-circle-filled.png" mode="aspectFit" />
          <text class="menu-title menu-title--strong">说明</text>
          <view class="menu-cell__tail">
            <text class="menu-arrow">›</text>
          </view>
        </view>
        <view class="menu-cell menu-cell--last" @click="onFeedbackTap">
          <image class="menu-icon menu-icon--feedback" src="/src/static/icons/edit.png" mode="aspectFit" />
          <text
            class="menu-title"
            :class="loginStatus === 'logged' ? 'menu-title--strong' : 'menu-title--light'"
          >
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
            :src="editTempAvatarUrl || avatarUrl"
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
  </view>
</template>

<script>
import { developmentLogin } from 'src/api/auth';
import { updateUserProfile } from 'src/api/user';
import { submitUserFeedback } from 'src/api/feedback';
import { useAppStore } from 'src/stores/app';
import NavBar from 'src/components/nav-bar/nav-bar.vue';

const DEFAULT_AVATAR =
  'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0';

const ABOUT_DIALOG_CONTENT =
  '本小程序中的知识点参考了王道408辅导书，加上本人的总结整理而成，用于辅助各位考研er复习。\n\n如有疑问请联系wx：blingc_l';

function getOrCreateStableOpenId() {
  let oid = uni.getStorageSync('H5_OPEN_ID');
  if (!oid) {
    oid = `h5-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    uni.setStorageSync('H5_OPEN_ID', oid);
  }
  return oid;
}

export default {
  components: { NavBar },
  data() {
    return {
      loginStatus: 'unlogged',
      nickName: '',
      avatarUrl: DEFAULT_AVATAR,
      tempAvatarUrl: '',
      defaultAvatar: DEFAULT_AVATAR,
      setupLoading: false,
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
  },
  onShow() {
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
      if (appStore.isLoggedIn && appStore.userInfo) {
        const info = appStore.userInfo;
        this.loginStatus = 'logged';
        this.nickName = info.nickName || '';
        this.avatarUrl = info.avatarUrl || DEFAULT_AVATAR;
      } else {
        this.loginStatus = 'unlogged';
        this.nickName = '';
        this.avatarUrl = DEFAULT_AVATAR;
      }
    },
    async onWechatLogin() {
      this.loginStatus = 'loading';
      try {
        const openId = getOrCreateStableOpenId();
        const data = await developmentLogin(openId);
        if (!data || !data.accessToken) {
          throw new Error('登录失败，请重试');
        }
        const ui = data.userInfo || {};
        if (data.isNewUser || !ui.nickName) {
          this.loginStatus = 'setup';
          this.tempAvatarUrl = '';
          this.nickName = '';
          return;
        }
        this._completeLogin(
          { nickName: ui.nickName, avatarUrl: ui.avatarUrl || DEFAULT_AVATAR },
          ui.favorites || [],
          data.accessToken,
          ui.openId || openId
        );
      } catch (err) {
        console.error('[profile] login', err);
        this.loginStatus = 'unlogged';
        uni.showToast({ title: (err && err.message) || '登录失败', icon: 'none' });
      }
    },
    onPickAvatar() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const path = res.tempFilePaths && res.tempFilePaths[0];
          if (path) this.tempAvatarUrl = path;
        },
      });
    },
    async onSaveProfile() {
      const name = (this.nickName || '').trim();
      if (!name) {
        uni.showToast({ title: '请输入昵称', icon: 'none' });
        return;
      }
      this.setupLoading = true;
      try {
        const avatarUrl = this.tempAvatarUrl || DEFAULT_AVATAR;
        const data = await updateUserProfile({ nickName: name, avatarUrl });
        const openId = getOrCreateStableOpenId();
        this._completeLogin(
          { nickName: (data && data.nickName) || name, avatarUrl: (data && data.avatarUrl) || avatarUrl },
          (data && data.favorites) || [],
          null,
          (data && data.openId) || openId
        );
      } catch (err) {
        uni.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
      } finally {
        this.setupLoading = false;
      }
    },
    _completeLogin(userInfo, favoritesFromServer, accessToken, openIdFromAuth) {
      const appStore = useAppStore();
      appStore.completeLogin(userInfo, favoritesFromServer, accessToken, openIdFromAuth);
      this.loginStatus = 'logged';
      this.nickName = userInfo.nickName || '';
      this.avatarUrl = userInfo.avatarUrl || DEFAULT_AVATAR;
      uni.showToast({ title: '登录成功', icon: 'none' });
    },
    onOpenEditProfile() {
      if (this.loginStatus !== 'logged') return;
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
      const finalAvatar = this.editTempAvatarUrl || this.avatarUrl || DEFAULT_AVATAR;
      this.editProfileLoading = true;
      uni.showLoading({ title: '保存中', mask: true });
      try {
        await updateUserProfile({ nickName: nick, avatarUrl: finalAvatar });
        const appStore = useAppStore();
        appStore.userInfo = { nickName: nick, avatarUrl: finalAvatar };
        uni.setStorageSync('userInfo', appStore.userInfo);
        this.nickName = nick;
        this.avatarUrl = finalAvatar;
        this.showEditProfilePopup = false;
        uni.showToast({ title: '已更新资料', icon: 'none' });
      } catch (err) {
        uni.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
      } finally {
        uni.hideLoading();
        this.editProfileLoading = false;
      }
    },
    onLogoutTap() {
      uni.showModal({
        title: '提示',
        content: '确定退出登录吗？',
        success: (res) => {
          if (!res.confirm) return;
          const appStore = useAppStore();
          appStore.clearLoginSession();
          this.loginStatus = 'unlogged';
          this.nickName = '';
          this.avatarUrl = DEFAULT_AVATAR;
          uni.showToast({ title: '已退出登录', icon: 'none' });
        },
      });
    },
    onFavoriteTap() {
      if (this.loginStatus !== 'logged') {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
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
      if (this.loginStatus !== 'logged') {
        uni.showToast({ title: '请先登录', icon: 'none' });
        return;
      }
      this.showFeedbackPopup = true;
      this.feedbackText = '';
    },
    onFeedbackCancel() {
      this.showFeedbackPopup = false;
      this.feedbackText = '';
      this.feedbackSubmitting = false;
    },
    async onFeedbackSubmit() {
      const text = (this.feedbackText || '').trim();
      if (!text) {
        uni.showToast({ title: '请输入反馈内容', icon: 'none' });
        return;
      }
      this.feedbackSubmitting = true;
      uni.showLoading({ title: '提交中', mask: true });
      try {
        await submitUserFeedback(text);
        this.showFeedbackPopup = false;
        this.feedbackText = '';
        uni.showToast({ title: '感谢反馈', icon: 'none' });
      } catch (err) {
        uni.showToast({ title: (err && err.message) || '提交失败', icon: 'none' });
      } finally {
        uni.hideLoading();
        this.feedbackSubmitting = false;
      }
    },
  },
};
</script>

<style scoped>
.profile-page.page-container {
  background-color: #f7f7f7;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.profile-top {
  flex-shrink: 0;
  background-color: #ffffff;
}

.section-unlogged {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 48rpx 56rpx;
  box-sizing: border-box;
}

.avatar-placeholder {
  width: 176rpx;
  height: 176rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.icon-user {
  width: 96rpx;
  height: 96rpx;
  opacity: 0.45;
}

.login-hint {
  margin-top: 28rpx;
  font-size: 24rpx;
  color: #b2b2b2;
  line-height: 1.5;
}

.wechat-btn {
  margin-top: 40rpx;
  width: 100%;
  max-width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  padding: 0 32rpx;
  box-sizing: border-box;
  border-radius: 999rpx;
  background-color: #58be6a !important;
  color: #ffffff !important;
  font-size: 30rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.wechat-btn::after {
  border: none;
}

.wechat-btn--hover {
  opacity: 0.92;
}

.icon-wechat {
  width: 40rpx;
  height: 40rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.wechat-btn__text {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
}

.section-loading {
  padding: 80rpx 32rpx 96rpx;
  text-align: center;
}

.loading-text {
  font-size: 28rpx;
  color: #8b8b8b;
}

.section-setup {
  padding: 40rpx 40rpx 56rpx;
  box-sizing: border-box;
}

.setup-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1d1d1d;
  text-align: center;
}

.setup-subtitle {
  margin-top: 12rpx;
  font-size: 26rpx;
  color: #8b8b8b;
  text-align: center;
}

.avatar-picker {
  position: relative;
  width: 176rpx;
  height: 176rpx;
  margin: 40rpx auto 0;
  border-radius: 50%;
  overflow: visible;
}

.avatar-img {
  width: 176rpx;
  height: 176rpx;
  border-radius: 50%;
  background-color: #f0f0f0;
}

.avatar-edit-badge {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-edit {
  width: 28rpx;
  height: 28rpx;
}

.nickname-cell {
  margin-top: 40rpx;
  padding: 24rpx 28rpx;
  background-color: #f7f7f7;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
}

.nickname-label {
  font-size: 28rpx;
  color: #666666;
  width: 100rpx;
  flex-shrink: 0;
}

.nickname-input {
  flex: 1;
  font-size: 28rpx;
  color: #1d1d1d;
  min-height: 44rpx;
}

.save-btn {
  margin-top: 48rpx;
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 999rpx;
  background-color: #58be6a !important;
  color: #ffffff !important;
  font-size: 30rpx;
  font-weight: 600;
  border: none;
}

.save-btn::after {
  border: none;
}

.save-btn--hover {
  opacity: 0.92;
}

.section-logged {
  padding: 40rpx 40rpx 48rpx;
  box-sizing: border-box;
}

.user-card-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.user-avatar-wrap {
  width: 120rpx;
  height: 120rpx;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f0f0f0;
}

.user-avatar-wrap--hover {
  opacity: 0.88;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
}

.user-card-main {
  flex: 1;
  margin-left: 28rpx;
  min-width: 0;
}

.user-name {
  font-size: 34rpx;
  font-weight: 600;
  color: #1d1d1d;
  line-height: 1.4;
}

.user-logged-row {
  margin-top: 12rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.user-label {
  font-size: 24rpx;
  color: #8b8b8b;
}

.logout-row {
  padding: 8rpx 0 8rpx 16rpx;
}

.logout-row--active {
  opacity: 0.7;
}

.logout-row__text {
  font-size: 24rpx;
  color: #0052d9;
}

.menu-section {
  flex: 1;
  padding: 24rpx 24rpx 32rpx;
  box-sizing: border-box;
  min-height: 0;
}

.menu-group {
  background-color: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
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
