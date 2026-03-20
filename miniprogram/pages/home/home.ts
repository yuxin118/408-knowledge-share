Page({
  data: {
    subjects: [
      {
        id: 'ds',
        name: '数据结构',
        enName: 'Data Structure',
        icon: 'tree-round-dot',
        color: '#0052D9',
        bgColor: 'rgba(0, 82, 217, 0.08)',
      },
      {
        id: 'co',
        name: '计算机组成原理',
        enName: 'Computer Organization',
        icon: 'cpu',
        color: '#00A870',
        bgColor: 'rgba(0, 168, 112, 0.08)',
      },
      {
        id: 'os',
        name: '操作系统',
        enName: 'Operating System',
        icon: 'desktop',
        color: '#E37318',
        bgColor: 'rgba(227, 115, 24, 0.08)',
      },
      {
        id: 'cn',
        name: '计算机网络',
        enName: 'Computer Network',
        icon: 'internet',
        color: '#8B5CF6',
        bgColor: 'rgba(139, 92, 246, 0.08)',
      },
    ],
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  onSubjectTap(e: WechatMiniprogram.TouchEvent) {
    const subjectId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/subject/subject?id=${subjectId}`,
    });
  },
})
