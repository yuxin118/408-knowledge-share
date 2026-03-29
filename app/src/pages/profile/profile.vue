<template>
  <view class="page-container">
    <nav-bar title="我的" :show-back="false" />

    <view v-if="loginStatus === 'unlogged'" class="section-unlogged">
      <view class="avatar-placeholder">
        <image class="icon-user" src="/src/static/icons/user.png" mode="aspectFit" />
      </view>
      <view class="login-hint">登录后可收藏知识点</view>
      <button class="wechat-btn" type="primary" @click="onWechatLogin">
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
        type="primary"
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

    <view class="menu-section">
      <view class="menu-group">
        <view
          class="menu-cell"
          :class="{ menuDisabled: loginStatus !== 'logged' }"
          @click="onFavoriteTap"
        >
          <image class="icon-star" src="/src/static/icons/star_filled.png" mode="aspectFit" />
          <text class="menu-title">我的收藏</text>
          <text class="menu-note">{{ loginStatus === 'logged' ? favoriteCountText : '登录后查看' }}</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-cell menu-cell--border" @click="onAboutTap">
          <image class="icon-info" src="/src/static/icons/info-circle-filled.png" mode="aspectFit" />
          <text class="menu-title">说明</text>
          <text class="menu-arrow">›</text>
        </view>
        <view
          class="menu-cell"
          :class="{ menuDisabled: loginStatus !== 'logged' }"
          @click="onFeedbackTap"
        >
          <image class="icon-feedback" src="/src/static/icons/edit.png" mode="aspectFit" />
          <text class="menu-title">反馈</text>
          <text class="menu-arrow">›</text>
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
