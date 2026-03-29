import { defineStore } from 'pinia';
import { setAccessToken, clearAccessToken, getAccessToken } from 'src/utils/storage';

const STORAGE_IS_LOGGED_IN = 'isLoggedIn';
const STORAGE_USER_INFO = 'userInfo';
const STORAGE_OPEN_ID = 'openId';
const STORAGE_FAVORITES = 'favorites';

export const useAppStore = defineStore('app', {
  state: () => ({
    isLoggedIn: false,
    userInfo: null,
    openId: '',
    favorites: [],
  }),
  getters: {
    isFavorited: (state) => (kpId) => Array.isArray(state.favorites) && state.favorites.includes(kpId),
  },
  actions: {
    hydrateFromStorage() {
      try {
        const token = getAccessToken();
        const userInfo = uni.getStorageSync(STORAGE_USER_INFO);
        const openId = uni.getStorageSync(STORAGE_OPEN_ID) || '';
        const favorites = uni.getStorageSync(STORAGE_FAVORITES);
        this.isLoggedIn = Boolean(token);
        this.userInfo = userInfo && typeof userInfo === 'object' ? userInfo : null;
        this.openId = openId;
        this.favorites = Array.isArray(favorites) ? favorites : [];
      } catch {
        this.isLoggedIn = false;
        this.userInfo = null;
        this.openId = '';
        this.favorites = [];
      }
    },
    completeLogin(userInfo, favoritesFromServer, accessToken, openId) {
      if (accessToken) {
        setAccessToken(accessToken);
      }
      this.isLoggedIn = true;
      this.userInfo = {
        nickName: userInfo.nickName || '',
        avatarUrl: userInfo.avatarUrl || '',
      };
      this.openId = openId || '';
      const incoming = Array.isArray(favoritesFromServer) ? favoritesFromServer : [];
      const merged = [...new Set([...incoming, ...this.favorites])];
      this.favorites = merged;
      uni.setStorageSync(STORAGE_IS_LOGGED_IN, true);
      uni.setStorageSync(STORAGE_USER_INFO, this.userInfo);
      uni.setStorageSync(STORAGE_OPEN_ID, this.openId);
      uni.setStorageSync(STORAGE_FAVORITES, merged);
    },
    clearLoginSession() {
      clearAccessToken();
      this.isLoggedIn = false;
      this.userInfo = null;
      this.openId = '';
      uni.removeStorageSync(STORAGE_IS_LOGGED_IN);
      uni.removeStorageSync(STORAGE_USER_INFO);
      uni.removeStorageSync(STORAGE_OPEN_ID);
    },
    setFavorites(list) {
      const next = Array.isArray(list) ? [...list] : [];
      this.favorites = next;
      uni.setStorageSync(STORAGE_FAVORITES, next);
    },
  },
});
