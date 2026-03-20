App<IAppOption>({
  globalData: {
    userInfo: undefined,
    isLoggedIn: false,
    favorites: [] as string[],
  },

  onLaunch() {
    const isLoggedIn = wx.getStorageSync('isLoggedIn') || false;
    const userInfo = wx.getStorageSync('userInfo') || undefined;
    const favorites = wx.getStorageSync('favorites') || [];

    this.globalData.isLoggedIn = isLoggedIn;
    this.globalData.userInfo = userInfo;
    this.globalData.favorites = favorites;
  },

  toggleFavorite(knowledgeId: string): boolean {
    const { favorites, isLoggedIn } = this.globalData;
    if (!isLoggedIn) {
      return false;
    }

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
})
