/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    userInfo?: WechatMiniprogram.UserInfo;
    isLoggedIn: boolean;
    favorites: string[];
  };
  toggleFavorite(knowledgeId: string): boolean;
  isFavorited(knowledgeId: string): boolean;
}
