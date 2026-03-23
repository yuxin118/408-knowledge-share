/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    userInfo?: WechatMiniprogram.UserInfo;
    openId: string;
    isLoggedIn: boolean;
    favorites: string[];
  };
  toggleFavorite(knowledgeId: string): boolean;
  isFavorited(knowledgeId: string): boolean;
  clearLoginSession(): void;
}
