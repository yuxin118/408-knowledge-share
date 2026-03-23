import { CLOUD_ENV_ID } from './config/env';

App({
  globalData: {
    userInfo: undefined,
    openId: '',
    isLoggedIn: false,
    favorites: [] as string[],
  },

  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('wx.cloud 不可用，请检查基础库版本 >= 2.2.3');
    } else {
      wx.cloud.init({
        env: CLOUD_ENV_ID,
        traceUser: true,
      });
    }

    // 恢复本地缓存的登录态
    const isLoggedIn: boolean = wx.getStorageSync('isLoggedIn') || false;
    const userInfo = wx.getStorageSync('userInfo') || undefined;
    const openId: string = wx.getStorageSync('openId') || '';
    const favorites: string[] = wx.getStorageSync('favorites') || [];

    this.globalData.isLoggedIn = isLoggedIn;
    this.globalData.userInfo = userInfo;
    this.globalData.openId = openId;
    this.globalData.favorites = favorites;
  },

  toggleFavorite(knowledgeId: string): boolean {
    const { favorites, isLoggedIn } = this.globalData;
    if (!isLoggedIn) return false;

    const index = favorites.indexOf(knowledgeId);
    if (index > -1) {
      favorites.splice(index, 1);
    } else {
      favorites.push(knowledgeId);
    }

    this.globalData.favorites = [...favorites];
    wx.setStorageSync('favorites', this.globalData.favorites);
    return true;
  },

  isFavorited(knowledgeId: string): boolean {
    return this.globalData.favorites.indexOf(knowledgeId) > -1;
  },

  clearLoginSession() {
    this.globalData.isLoggedIn = false;
    this.globalData.userInfo = undefined;
    this.globalData.openId = '';
    // 保留 favorites 本地数据，重新登录后仍可与云端合并展示
    try {
      wx.removeStorageSync('isLoggedIn');
      wx.removeStorageSync('userInfo');
      wx.removeStorageSync('openId');
    } catch {
      // ignore
    }
  },
} as WechatMiniprogram.App.Options<IAppOption>);
