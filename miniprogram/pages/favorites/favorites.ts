interface FavoriteItem {
  id: string;
  name: string;
  subjectId: string;
  subjectShort: string;
  chapterId: string;
  chapterLabel: string;
  tagTheme: string;
  knowledgeIndex: number;
}

const KNOWLEDGE_MAP: Record<string, { name: string; chapterId: string }> = {
  'ds-1-1': { name: '数据结构的基本概念', chapterId: 'ds-1' },
  'ds-1-2': { name: '算法和算法评价', chapterId: 'ds-1' },
  'ds-2-1': { name: '线性表的定义和基本操作', chapterId: 'ds-2' },
  'ds-2-2': { name: '顺序表的定义', chapterId: 'ds-2' },
  'ds-2-3': { name: '顺序表上基本操作的实现', chapterId: 'ds-2' },
  'ds-2-4': { name: '单链表的定义', chapterId: 'ds-2' },
  'ds-2-5': { name: '单链表上基本操作的实现', chapterId: 'ds-2' },
  'ds-2-6': { name: '双链表、循环链表和静态链表', chapterId: 'ds-2' },
  'co-3-3': { name: 'Cache的基本工作原理', chapterId: 'co-3' },
  'os-2-1': { name: '进程与线程的概念', chapterId: 'os-2' },
  'cn-4-2': { name: 'IPv4', chapterId: 'cn-4' },
};

const SUBJECT_SHORT: Record<string, string> = {
  ds: '数据结构', co: '计组', os: '操作系统', cn: '计网',
};

const SUBJECT_THEME: Record<string, string> = {
  ds: 'primary', co: 'success', os: 'warning', cn: 'danger',
};

const CHAPTER_NAMES: Record<string, string> = {
  'ds-1': '绪论', 'ds-2': '线性表', 'ds-3': '栈、队列和数组', 'ds-4': '串',
  'ds-5': '树与二叉树', 'ds-6': '图', 'ds-7': '查找', 'ds-8': '排序',
  'co-1': '计算机系统概述', 'co-2': '数据的表示和运算', 'co-3': '存储系统',
  'co-4': '指令系统', 'co-5': '中央处理器', 'co-6': '总线', 'co-7': '输入/输出系统',
  'os-1': '计算机系统概述', 'os-2': '进程管理', 'os-3': '内存管理',
  'os-4': '文件管理', 'os-5': '输入/输出管理',
  'cn-1': '计算机网络体系结构', 'cn-2': '物理层', 'cn-3': '数据链路层',
  'cn-4': '网络层', 'cn-5': '传输层', 'cn-6': '应用层',
};

Page({
  data: {
    favoriteItems: [] as FavoriteItem[],
  },

  onShow() {
    this.loadFavorites();
  },

  loadFavorites() {
    const app = getApp<IAppOption>();
    const favorites = app.globalData.favorites || [];

    const favoriteItems: FavoriteItem[] = favorites.map((id: string) => {
      const knowledge = KNOWLEDGE_MAP[id];
      const subjectId = id.split('-')[0];
      const chapterId = knowledge ? knowledge.chapterId : `${subjectId}-1`;
      const chapterParts = chapterId.split('-');
      const chapterNum = chapterParts.length > 1 ? chapterParts[1] : '1';
      const chapterName = CHAPTER_NAMES[chapterId] || '';

      return {
        id,
        name: knowledge ? knowledge.name : id,
        subjectId,
        subjectShort: SUBJECT_SHORT[subjectId] || subjectId,
        chapterId,
        chapterLabel: `第${chapterNum}章 · ${chapterName}`,
        tagTheme: SUBJECT_THEME[subjectId] || 'primary',
        knowledgeIndex: 0,
      };
    });

    this.setData({ favoriteItems });
  },

  onNavBack() {
    wx.navigateBack();
  },

  onFavItemTap(e: WechatMiniprogram.TouchEvent) {
    const item = e.currentTarget.dataset.item as FavoriteItem;
    wx.navigateTo({
      url: `/pages/detail/detail?subjectId=${item.subjectId}&chapterId=${item.chapterId}&knowledgeId=${item.id}&knowledgeIndex=${item.knowledgeIndex}`,
    });
  },
})
