Component({
  data: {
    selected: 0,
  },

  methods: {
    onTapTab(e: WechatMiniprogram.TouchEvent) {
      const value = Number(e.currentTarget.dataset.value);
      const pages = ['/pages/home/home', '/pages/profile/profile'];
      wx.switchTab({ url: pages[value] });
      this.setData({ selected: value });
    },
  },
})
