import Toast from 'tdesign-miniprogram/toast/index';

Page({
  data: {
    isLoggedIn: false,
    userInfo: {} as WechatMiniprogram.UserInfo | Record<string, string>,
    favoriteCount: 0,
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }

    const app = getApp<IAppOption>();
    this.setData({
      isLoggedIn: app.globalData.isLoggedIn,
      userInfo: app.globalData.userInfo || {},
      favoriteCount: app.globalData.favorites ? app.globalData.favorites.length : 0,
    });
  },

  onWechatLogin() {
    wx.getUserProfile({
      desc: '用于展示用户信息',
      success: (res) => {
        const app = getApp<IAppOption>();
        app.globalData.isLoggedIn = true;
        app.globalData.userInfo = res.userInfo;
        wx.setStorageSync('isLoggedIn', true);
        wx.setStorageSync('userInfo', res.userInfo);

        this.setData({
          isLoggedIn: true,
          userInfo: res.userInfo,
        });

        Toast({
          context: this,
          selector: '#t-toast',
          message: '登录成功',
          icon: 'check-circle',
          duration: 1500,
        });
      },
      fail: () => {
        const app = getApp<IAppOption>();
        const mockUserInfo = {
          avatarUrl: '',
          nickName: '考研冲冲冲',
        };
        app.globalData.isLoggedIn = true;
        app.globalData.userInfo = mockUserInfo as any;
        wx.setStorageSync('isLoggedIn', true);
        wx.setStorageSync('userInfo', mockUserInfo);

        this.setData({
          isLoggedIn: true,
          userInfo: mockUserInfo,
        });

        Toast({
          context: this,
          selector: '#t-toast',
          message: '登录成功',
          icon: 'check-circle',
          duration: 1500,
        });
      },
    });
  },

  onFavoriteTap() {
    if (!this.data.isLoggedIn) {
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
