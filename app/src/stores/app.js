import { defineStore } from 'pinia';

const STORAGE_USER_INFO = 'userInfo';
const STORAGE_FAVORITES = 'favorites';

export const useAppStore = defineStore('app', {
  state: () => ({
    userInfo: null,
    favorites: [],
  }),
  getters: {
    isFavorited: (state) => (kpId) => Array.isArray(state.favorites) && state.favorites.includes(kpId),
  },
  actions: {
    hydrateFromStorage() {
      try {
        const userInfo = uni.getStorageSync(STORAGE_USER_INFO);
        const favorites = uni.getStorageSync(STORAGE_FAVORITES);
        this.userInfo = userInfo && typeof userInfo === 'object' ? userInfo : null;
        this.favorites = Array.isArray(favorites) ? favorites : [];
      } catch {
        this.userInfo = null;
        this.favorites = [];
      }
    },
    /** 本地昵称、头像（头像可为本地 savedFilePath 或网络 URL） */
    saveLocalProfile({ nickName, avatarUrl }) {
      const next = {
        nickName: nickName || '',
        avatarUrl: avatarUrl || '',
      };
      this.userInfo = next;
      uni.setStorageSync(STORAGE_USER_INFO, next);
    },
    /** 切换收藏并写入 uni.setStorage */
    toggleFavoriteKp(kpId) {
      const id = String(kpId || '').trim();
      if (!id) {
        return { isFavorited: false, favorites: this.favorites };
      }
      const set = new Set(Array.isArray(this.favorites) ? [...this.favorites] : []);
      let isFavorited;
      if (set.has(id)) {
        set.delete(id);
        isFavorited = false;
      } else {
        set.add(id);
        isFavorited = true;
      }
      const next = [...set];
      this.favorites = next;
      uni.setStorageSync(STORAGE_FAVORITES, next);
      return { isFavorited, favorites: next };
    },
    setFavorites(list) {
      const next = Array.isArray(list) ? [...list] : [];
      this.favorites = next;
      uni.setStorageSync(STORAGE_FAVORITES, next);
    },
  },
});
