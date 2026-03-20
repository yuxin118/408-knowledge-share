import Toast from 'tdesign-miniprogram/toast/index';

const KNOWLEDGE_CONTENT: Record<string, string> = {
  'ds-2-1': `<div style="padding:0 0 24rpx;">
<h3 style="font-size:32rpx;font-weight:600;color:#1D1D1D;margin-bottom:16rpx;">一、线性表的定义</h3>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:16rpx;">线性表是具有<strong style="color:#0052D9;">相同数据类型</strong>的 n (n≥0) 个数据元素的<strong style="color:#0052D9;">有限序列</strong>，其中 n 为表长，当 n = 0 时线性表是一个空表。若用 L 命名线性表，则其一般表示为：</p>
<div style="background:#F3F3F3;border-radius:12rpx;padding:24rpx;text-align:center;font-family:monospace;font-size:28rpx;margin:16rpx 0;">L = (a₁, a₂, ..., aᵢ, aᵢ₊₁, ..., aₙ)</div>
<h3 style="font-size:32rpx;font-weight:600;color:#1D1D1D;margin:24rpx 0 16rpx;">二、线性表的特点</h3>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:8rpx;">• 表中元素的个数有限</p>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:8rpx;">• 表中元素具有逻辑上的顺序性，表中元素有其先后次序</p>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:8rpx;">• 表中元素都是数据元素，每个元素都是单个元素</p>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:8rpx;">• 表中元素的数据类型都相同，每个元素占有相同大小的存储空间</p>
<p style="font-size:28rpx;color:#555555;line-height:1.8;margin-bottom:16rpx;">• 表中元素具有抽象性，仅讨论元素间的逻辑关系，不考虑元素表示什么内容</p>
<h3 style="font-size:32rpx;font-weight:600;color:#1D1D1D;margin:24rpx 0 16rpx;">三、线性表的基本操作</h3>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;margin-bottom:12rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">InitList(&amp;L)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">初始化表。构造一个空的线性表。</p></div>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;margin-bottom:12rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">Length(L)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">求表长。返回线性表 L 的长度，即 L 中数据元素的个数。</p></div>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;margin-bottom:12rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">LocateElem(L, e)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">按值查找操作。在表 L 中查找具有给定关键字值的元素。</p></div>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;margin-bottom:12rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">GetElem(L, i)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">按位查找操作。获取表 L 中第 i 个位置的元素的值。</p></div>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;margin-bottom:12rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">ListInsert(&amp;L, i, e)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">插入操作。在表 L 中第 i 个位置上插入指定元素 e。</p></div>
<div style="background:#F3F3F3;border-radius:12rpx;padding:20rpx;"><code style="font-size:24rpx;color:#0052D9;font-family:monospace;">ListDelete(&amp;L, i, &amp;e)</code><p style="font-size:24rpx;color:#8B8B8B;margin-top:8rpx;">删除操作。删除表 L 中第 i 个位置的元素，并用 e 返回删除元素的值。</p></div>
</div>`,
};

const KNOWLEDGE_LIST_CACHE: Record<string, { id: string; name: string }[]> = {};

const SUBJECT_NAMES: Record<string, string> = {
  ds: '数据结构', co: '计算机组成原理', os: '操作系统', cn: '计算机网络',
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
    subjectId: '',
    subjectName: '',
    chapterId: '',
    chapterName: '',
    chapterNum: 0,
    knowledgeId: '',
    knowledgeName: '',
    knowledgeIndex: 0,
    contentHtml: '',
    isFavorited: false,
    hasPrev: false,
    hasNext: false,
    showLoginDialog: false,
    knowledgeList: [] as { id: string; name: string }[],
  },

  onLoad(options: Record<string, string>) {
    const subjectId = options.subjectId || 'ds';
    const chapterId = options.chapterId || 'ds-2';
    const knowledgeId = options.knowledgeId || 'ds-2-1';
    const knowledgeIndex = parseInt(options.knowledgeIndex || '0', 10);

    const knowledgeList = this.getKnowledgeList(chapterId);
    KNOWLEDGE_LIST_CACHE[chapterId] = knowledgeList;

    const chapterParts = chapterId.split('-');
    const chapterNum = chapterParts.length > 1 ? parseInt(chapterParts[1], 10) : 1;

    const currentKnowledge = knowledgeList[knowledgeIndex];
    const knowledgeName = currentKnowledge ? currentKnowledge.name : '知识点';

    const app = getApp<IAppOption>();
    const isFavorited = app.isFavorited(knowledgeId);

    const contentHtml = KNOWLEDGE_CONTENT[knowledgeId] || this.generateDefaultContent(knowledgeName);

    this.setData({
      subjectId,
      subjectName: SUBJECT_NAMES[subjectId] || '数据结构',
      chapterId,
      chapterName: CHAPTER_NAMES[chapterId] || '',
      chapterNum,
      knowledgeId,
      knowledgeName,
      knowledgeIndex,
      contentHtml,
      isFavorited,
      hasPrev: knowledgeIndex > 0,
      hasNext: knowledgeIndex < knowledgeList.length - 1,
      knowledgeList,
    });
  },

  getKnowledgeList(chapterId: string): { id: string; name: string }[] {
    if (KNOWLEDGE_LIST_CACHE[chapterId]) {
      return KNOWLEDGE_LIST_CACHE[chapterId];
    }
    const pages = getCurrentPages();
    const chapterPage = pages.find((p: any) => p.route === 'pages/chapter/chapter') as any;
    if (chapterPage && chapterPage.data.knowledgePoints) {
      return chapterPage.data.knowledgePoints;
    }
    return [];
  },

  generateDefaultContent(name: string): string {
    return `<div style="padding:0 0 24rpx;">
<h3 style="font-size:32rpx;font-weight:600;color:#1D1D1D;margin-bottom:16rpx;">${name}</h3>
<p style="font-size:28rpx;color:#555555;line-height:1.8;">该知识点的详细内容将在后续版本中补充完善。请持续关注更新。</p>
</div>`;
  },

  onNavBack() {
    wx.navigateBack();
  },

  onToggleFavorite() {
    const app = getApp<IAppOption>();
    if (!app.globalData.isLoggedIn) {
      this.setData({ showLoginDialog: true });
      return;
    }

    const success = app.toggleFavorite(this.data.knowledgeId);
    if (success) {
      const isFavorited = app.isFavorited(this.data.knowledgeId);
      this.setData({ isFavorited });
      Toast({
        context: this,
        selector: '#t-toast',
        message: isFavorited ? '已收藏' : '已取消收藏',
        icon: isFavorited ? 'star-filled' : '',
        duration: 1500,
      });
    }
  },

  onGoLogin() {
    this.setData({ showLoginDialog: false });
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onCancelLogin() {
    this.setData({ showLoginDialog: false });
  },

  onPrevKnowledge() {
    if (!this.data.hasPrev) return;
    this.switchKnowledge(this.data.knowledgeIndex - 1);
  },

  onNextKnowledge() {
    if (!this.data.hasNext) return;
    this.switchKnowledge(this.data.knowledgeIndex + 1);
  },

  switchKnowledge(newIndex: number) {
    const { knowledgeList, chapterId, subjectId } = this.data;
    if (newIndex < 0 || newIndex >= knowledgeList.length) return;

    const newKnowledge = knowledgeList[newIndex];
    const app = getApp<IAppOption>();
    const isFavorited = app.isFavorited(newKnowledge.id);
    const contentHtml = KNOWLEDGE_CONTENT[newKnowledge.id] || this.generateDefaultContent(newKnowledge.name);

    this.setData({
      knowledgeId: newKnowledge.id,
      knowledgeName: newKnowledge.name,
      knowledgeIndex: newIndex,
      contentHtml,
      isFavorited,
      hasPrev: newIndex > 0,
      hasNext: newIndex < knowledgeList.length - 1,
    });

    wx.pageScrollTo({ scrollTop: 0, duration: 200 });
  },
})
