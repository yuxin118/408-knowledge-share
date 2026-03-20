const SUBJECT_DATA: Record<string, {
  name: string;
  enName: string;
  icon: string;
  color: string;
  bgColor: string;
  chapters: { id: string; name: string }[];
}> = {
  ds: {
    name: '数据结构',
    enName: 'Data Structure',
    icon: 'tree-round-dot',
    color: '#0052D9',
    bgColor: 'rgba(0, 82, 217, 0.08)',
    chapters: [
      { id: 'ds-1', name: '绪论' },
      { id: 'ds-2', name: '线性表' },
      { id: 'ds-3', name: '栈、队列和数组' },
      { id: 'ds-4', name: '串' },
      { id: 'ds-5', name: '树与二叉树' },
      { id: 'ds-6', name: '图' },
      { id: 'ds-7', name: '查找' },
      { id: 'ds-8', name: '排序' },
    ],
  },
  co: {
    name: '计算机组成原理',
    enName: 'Computer Organization',
    icon: 'cpu',
    color: '#00A870',
    bgColor: 'rgba(0, 168, 112, 0.08)',
    chapters: [
      { id: 'co-1', name: '计算机系统概述' },
      { id: 'co-2', name: '数据的表示和运算' },
      { id: 'co-3', name: '存储系统' },
      { id: 'co-4', name: '指令系统' },
      { id: 'co-5', name: '中央处理器' },
      { id: 'co-6', name: '总线' },
      { id: 'co-7', name: '输入/输出系统' },
    ],
  },
  os: {
    name: '操作系统',
    enName: 'Operating System',
    icon: 'desktop',
    color: '#E37318',
    bgColor: 'rgba(227, 115, 24, 0.08)',
    chapters: [
      { id: 'os-1', name: '计算机系统概述' },
      { id: 'os-2', name: '进程管理' },
      { id: 'os-3', name: '内存管理' },
      { id: 'os-4', name: '文件管理' },
      { id: 'os-5', name: '输入/输出管理' },
    ],
  },
  cn: {
    name: '计算机网络',
    enName: 'Computer Network',
    icon: 'internet',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.08)',
    chapters: [
      { id: 'cn-1', name: '计算机网络体系结构' },
      { id: 'cn-2', name: '物理层' },
      { id: 'cn-3', name: '数据链路层' },
      { id: 'cn-4', name: '网络层' },
      { id: 'cn-5', name: '传输层' },
      { id: 'cn-6', name: '应用层' },
    ],
  },
};

Page({
  data: {
    subjectId: '',
    subjectName: '',
    subjectEnName: '',
    subjectIcon: '',
    subjectColor: '',
    subjectBgColor: '',
    chapters: [] as { id: string; name: string }[],
  },

  onLoad(options: Record<string, string>) {
    const subjectId = options.id || 'ds';
    const subject = SUBJECT_DATA[subjectId];

    if (subject) {
      this.setData({
        subjectId,
        subjectName: subject.name,
        subjectEnName: subject.enName,
        subjectIcon: subject.icon,
        subjectColor: subject.color,
        subjectBgColor: subject.bgColor,
        chapters: subject.chapters,
      });
    }
  },

  onNavBack() {
    wx.navigateBack();
  },

  onChapterTap(e: WechatMiniprogram.TouchEvent) {
    const chapterId = e.currentTarget.dataset.chapterId;
    const chapterIndex = e.currentTarget.dataset.chapterIndex;
    const { subjectId } = this.data;
    wx.navigateTo({
      url: `/pages/chapter/chapter?subjectId=${subjectId}&chapterId=${chapterId}&chapterIndex=${chapterIndex}`,
    });
  },
})
