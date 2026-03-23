import Toast from 'tdesign-miniprogram/toast/index';
import { submitUserFeedback } from '../../utils/cloud-db';
import { getSystemMeasure } from '../../utils/system';

/**
 * 登录状态机
 * unlogged   - 未登录
 * loading    - 正在调用 login 云函数
 * setup      - 新用户，需要设置头像/昵称
 * logged     - 已登录且资料完整
 */
type LoginStatus = 'unlogged' | 'loading' | 'setup' | 'logged';

const DEFAULT_AVATAR = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0';

const ABOUT_DIALOG_CONTENT =
  '本小程序中的知识点参考了王道408辅导书，加上本人的总结整理而成，用于辅助各位考研er复习。请大家支持正版书目哦~\n\n如有疑问请联系wx：blingc_l';

Page({
  data: {
    navBarInsetPx: 0,
    showFeedbackPopup: false,
    feedbackText: '',
    feedbackCharCount: 0,
    feedbackSubmitting: false,
    loginStatus: 'unlogged' as LoginStatus,
    nickName: '',
    avatarUrl: DEFAULT_AVATAR,
    tempAvatarUrl: '',   // 用户从微信相册选择后的临时路径
    favoriteCount: 0,
    setupLoading: false, // 完成设置按钮 loading
    showEditProfilePopup: false,
    editTempAvatarUrl: '',
    editNickName: '',
    editProfileLoading: false,
  },

  onLoad() {
    const { navbarTotalHeight } = getSystemMeasure();
    this.setData({ navBarInsetPx: navbarTotalHeight });
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
    this._syncFromGlobal();
  },

  /** 从全局 globalData 同步状态到本页面 */
  _syncFromGlobal() {
    const app = getApp<IAppOption>();
    if (app.globalData.isLoggedIn && app.globalData.userInfo) {
      const info = app.globalData.userInfo as { nickName: string; avatarUrl: string };
      this.setData({
        loginStatus: 'logged',
        nickName: info.nickName || '',
        avatarUrl: info.avatarUrl || DEFAULT_AVATAR,
        favoriteCount: app.globalData.favorites.length,
      });
    } else {
      this.setData({
        loginStatus: 'unlogged',
        nickName: '',
        avatarUrl: DEFAULT_AVATAR,
        favoriteCount: app.globalData.favorites.length,
      });
    }
  },

  /** 步骤一：调用 login 云函数，获取 openId + 判断是否新用户 */
  async onWechatLogin() {
    this.setData({ loginStatus: 'loading' });

    try {
      const res = await wx.cloud.callFunction({ name: 'login' }) as any;
      const data = res.result as {
        success: boolean;
        isNew: boolean;
        openId: string;
        userInfo: { nickName: string; avatarUrl: string } | null;
        favorites: string[];
        error?: string;
      };

      if (!data.success) {
        throw new Error(data.error || '登录失败，请重试');
      }

      // 保存 openId
      const app = getApp<IAppOption>();
      app.globalData.openId = data.openId;
      wx.setStorageSync('openId', data.openId);

      if (data.isNew || !data.userInfo?.nickName) {
        // 新用户 → 进入资料设置步骤
        this.setData({ loginStatus: 'setup', tempAvatarUrl: '' });
      } else {
        // 已有用户 → 直接完成登录
        this._completeLogin(data.userInfo!, data.favorites);
      }
    } catch (err: any) {
      console.error('[profile] login 云函数调用失败：', err);
      this.setData({ loginStatus: 'unlogged' });
      Toast({
        context: this,
        selector: '#t-toast',
        message: err.message || '登录失败，请重试',
        icon: 'close-circle',
        duration: 2000,
      });
    }
  },

  /** 用户点击头像按钮后，接收微信选择的头像临时路径 */
  onChooseAvatar(e: WechatMiniprogram.CustomEvent) {
    const { avatarUrl } = e.detail;
    this.setData({ tempAvatarUrl: avatarUrl });
  },

  /** 昵称 input 变化 */
  onNicknameInput(e: WechatMiniprogram.CustomEvent) {
    this.setData({ nickName: (e.detail.value as string).trim() });
  },

  /** 步骤二：保存头像和昵称到云数据库 */
  async onSaveProfile() {
    const { nickName, tempAvatarUrl } = this.data;

    if (!nickName) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请输入昵称',
        icon: 'info-circle',
        duration: 1500,
      });
      return;
    }

    this.setData({ setupLoading: true });

    try {
      const avatarUrl = tempAvatarUrl || DEFAULT_AVATAR;
      await this._saveUserProfileToCloud(nickName, avatarUrl);
      this._completeLogin({ nickName, avatarUrl }, []);
    } catch (err: any) {
      console.error('[profile] updateUserProfile 失败：', err);
      Toast({
        context: this,
        selector: '#t-toast',
        message: err.message || '保存失败，请重试',
        icon: 'close-circle',
        duration: 2000,
      });
    } finally {
      this.setData({ setupLoading: false });
    }
  },

  async _saveUserProfileToCloud(nickName: string, avatarUrl: string): Promise<void> {
    const res = await wx.cloud.callFunction({
      name: 'updateUserProfile',
      data: { nickName, avatarUrl },
    }) as any;
    if (!res.result?.success) {
      throw new Error(res.result?.error || '保存失败，请重试');
    }
  },

  onOpenEditProfile() {
    if (this.data.loginStatus !== 'logged') return;
    this.setData({
      showEditProfilePopup: true,
      editTempAvatarUrl: '',
      editNickName: this.data.nickName || '',
    });
  },

  onEditProfileChooseAvatar(e: WechatMiniprogram.CustomEvent) {
    const { avatarUrl } = e.detail;
    this.setData({ editTempAvatarUrl: avatarUrl });
  },

  onEditNickNameInput(e: WechatMiniprogram.CustomEvent) {
    this.setData({ editNickName: (e.detail.value as string).trim() });
  },

  onCancelEditProfile() {
    this.setData({
      showEditProfilePopup: false,
      editTempAvatarUrl: '',
      editNickName: '',
      editProfileLoading: false,
    });
  },

  onEditProfilePopupVisibleChange(e: WechatMiniprogram.CustomEvent) {
    const visible = (e.detail as { visible?: boolean }).visible;
    if (visible === false) {
      this.setData({
        showEditProfilePopup: false,
        editTempAvatarUrl: '',
        editNickName: '',
        editProfileLoading: false,
      });
    }
  },

  async onSaveEditProfile() {
    const { editNickName, editTempAvatarUrl, avatarUrl } = this.data;
    const nick = editNickName.trim();
    if (!nick) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请输入昵称',
        icon: 'info-circle',
        duration: 1500,
      });
      return;
    }
    const finalAvatar = editTempAvatarUrl || avatarUrl || DEFAULT_AVATAR;

    this.setData({ editProfileLoading: true });
    wx.showLoading({ title: '保存中', mask: true });
    try {
      await this._saveUserProfileToCloud(nick, finalAvatar);
      const app = getApp<IAppOption>();
      const userInfo = { nickName: nick, avatarUrl: finalAvatar };
      app.globalData.userInfo = userInfo as any;
      wx.setStorageSync('userInfo', userInfo);
      this.setData({
        showEditProfilePopup: false,
        editTempAvatarUrl: '',
        editNickName: '',
        nickName: nick,
        avatarUrl: finalAvatar,
      });
      Toast({
        context: this,
        selector: '#t-toast',
        message: '已更新资料',
        icon: 'check-circle',
        duration: 1500,
      });
    } catch (err: any) {
      console.error('[profile] onSaveEditProfile', err);
      Toast({
        context: this,
        selector: '#t-toast',
        message: err.message || '保存失败，请重试',
        icon: 'close-circle',
        duration: 2000,
      });
    } finally {
      wx.hideLoading();
      this.setData({ editProfileLoading: false });
    }
  },

  /** 将用户信息写入全局和本地存储，切换到已登录状态 */
  _completeLogin(
    userInfo: { nickName: string; avatarUrl: string },
    favoritesFromServer: string[],
  ) {
    const app = getApp<IAppOption>();
    app.globalData.isLoggedIn = true;
    app.globalData.userInfo = userInfo as any;

    const incoming = favoritesFromServer ?? [];
    let stored: string[] = [];
    try {
      stored = wx.getStorageSync('favorites') || [];
    } catch {
      stored = [];
    }
    const local =
      app.globalData.favorites && app.globalData.favorites.length > 0
        ? app.globalData.favorites
        : stored;
    const merged = [...new Set([...(incoming || []), ...local])];
    app.globalData.favorites = merged;
    wx.setStorageSync('favorites', app.globalData.favorites);

    wx.setStorageSync('isLoggedIn', true);
    wx.setStorageSync('userInfo', userInfo);

    this.setData({
      loginStatus: 'logged',
      nickName: userInfo.nickName,
      avatarUrl: userInfo.avatarUrl || DEFAULT_AVATAR,
      favoriteCount: app.globalData.favorites.length,
    });

    Toast({
      context: this,
      selector: '#t-toast',
      message: '登录成功',
      icon: 'check-circle',
      duration: 1500,
    });
  },

  onFavoriteTap() {
    if (this.data.loginStatus !== 'logged') {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请先登录',
        icon: 'info-circle',
        duration: 1500,
      });
      return;
    }
    wx.navigateTo({ url: '/pages/favorites/favorites' });
  },

  onAboutTap() {
    wx.showModal({
      title: '说明',
      content: ABOUT_DIALOG_CONTENT,
      showCancel: false,
      confirmText: '我知道了',
    });
  },

  onLogoutTap() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      success: (res) => {
        if (!res.confirm) return;
        const app = getApp<IAppOption>();
        app.clearLoginSession();
        this.setData({
          loginStatus: 'unlogged',
          nickName: '',
          avatarUrl: DEFAULT_AVATAR,
          favoriteCount: app.globalData.favorites.length,
        });
        Toast({
          context: this,
          selector: '#t-toast',
          message: '已退出登录',
          icon: 'check-circle',
          duration: 1500,
        });
      },
    });
  },

  onFeedbackTap() {
    if (this.data.loginStatus !== 'logged') {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请先登录',
        icon: 'info-circle',
        duration: 1500,
      });
      return;
    }
    this.setData({
      showFeedbackPopup: true,
      feedbackText: '',
      feedbackCharCount: 0,
    });
  },

  onFeedbackInput(e: WechatMiniprogram.CustomEvent) {
    const raw = (e.detail as { value?: string }).value ?? '';
    const v = raw.slice(0, 100);
    this.setData({ feedbackText: v, feedbackCharCount: v.length });
  },

  onFeedbackCancel() {
    this.setData({
      showFeedbackPopup: false,
      feedbackText: '',
      feedbackCharCount: 0,
      feedbackSubmitting: false,
    });
  },

  onFeedbackPopupVisibleChange(e: WechatMiniprogram.CustomEvent) {
    const visible = (e.detail as { visible?: boolean }).visible;
    if (visible === false) {
      this.setData({
        showFeedbackPopup: false,
        feedbackText: '',
        feedbackCharCount: 0,
        feedbackSubmitting: false,
      });
    }
  },

  async onFeedbackSubmit() {
    const text = this.data.feedbackText.trim();
    if (!text) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请输入反馈内容',
        icon: 'info-circle',
        duration: 1500,
      });
      return;
    }

    const app = getApp<IAppOption>();
    const openId = app.globalData.openId || '';

    this.setData({ feedbackSubmitting: true });
    wx.showLoading({ title: '提交中', mask: true });
    try {
      await submitUserFeedback(text, openId);
      this.setData({
        showFeedbackPopup: false,
        feedbackText: '',
        feedbackCharCount: 0,
      });
      Toast({
        context: this,
        selector: '#t-toast',
        message: '感谢反馈',
        icon: 'check-circle',
        duration: 1500,
      });
    } catch (err: any) {
      console.error('[profile] submitUserFeedback', err);
      Toast({
        context: this,
        selector: '#t-toast',
        message: err.message || '提交失败，请重试',
        icon: 'close-circle',
        duration: 2000,
      });
    } finally {
      wx.hideLoading();
      this.setData({ feedbackSubmitting: false });
    }
  },
})
