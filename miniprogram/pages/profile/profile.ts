import Toast from 'tdesign-miniprogram/toast/index';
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

Page({
  data: {
    navBarInsetPx: 0,
    loginStatus: 'unlogged' as LoginStatus,
    nickName: '',
    avatarUrl: DEFAULT_AVATAR,
    tempAvatarUrl: '',   // 用户从微信相册选择后的临时路径
    favoriteCount: 0,
    setupLoading: false, // 完成设置按钮 loading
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
      this.setData({ loginStatus: 'unlogged' });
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

      const res = await wx.cloud.callFunction({
        name: 'updateUserProfile',
        data: { nickName, avatarUrl },
      }) as any;

      if (!res.result?.success) {
        throw new Error(res.result?.error || '保存失败，请重试');
      }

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

  /** 将用户信息写入全局和本地存储，切换到已登录状态 */
  _completeLogin(
    userInfo: { nickName: string; avatarUrl: string },
    favorites: string[],
  ) {
    const app = getApp<IAppOption>();
    app.globalData.isLoggedIn = true;
    app.globalData.userInfo = userInfo as any;
    if (favorites.length) {
      app.globalData.favorites = favorites;
      wx.setStorageSync('favorites', favorites);
    }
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
})
