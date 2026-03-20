Component({
  data: {
    selected: 0,
  },

  methods: {
    onChange(e: WechatMiniprogram.CustomEvent) {
      const value = e.detail.value as number;
      const pages = ['/pages/home/home', '/pages/profile/profile'];
      wx.switchTab({ url: pages[value] });
      this.setData({ selected: value });
    },
  },
})
