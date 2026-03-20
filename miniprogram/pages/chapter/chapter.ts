const KNOWLEDGE_DATA: Record<string, { id: string; name: string }[]> = {
  'ds-1': [
    { id: 'ds-1-1', name: '数据结构的基本概念' },
    { id: 'ds-1-2', name: '算法和算法评价' },
  ],
  'ds-2': [
    { id: 'ds-2-1', name: '线性表的定义和基本操作' },
    { id: 'ds-2-2', name: '顺序表的定义' },
    { id: 'ds-2-3', name: '顺序表上基本操作的实现' },
    { id: 'ds-2-4', name: '单链表的定义' },
    { id: 'ds-2-5', name: '单链表上基本操作的实现' },
    { id: 'ds-2-6', name: '双链表、循环链表和静态链表' },
  ],
  'ds-3': [
    { id: 'ds-3-1', name: '栈的基本概念和操作' },
    { id: 'ds-3-2', name: '队列的基本概念和操作' },
    { id: 'ds-3-3', name: '栈和队列的应用' },
    { id: 'ds-3-4', name: '数组和特殊矩阵' },
  ],
  'ds-4': [
    { id: 'ds-4-1', name: '串的定义和实现' },
    { id: 'ds-4-2', name: '串的模式匹配' },
  ],
  'ds-5': [
    { id: 'ds-5-1', name: '树的基本概念' },
    { id: 'ds-5-2', name: '二叉树的概念' },
    { id: 'ds-5-3', name: '二叉树的遍历和线索二叉树' },
    { id: 'ds-5-4', name: '树、森林' },
    { id: 'ds-5-5', name: '哈夫曼树和哈夫曼编码' },
  ],
  'ds-6': [
    { id: 'ds-6-1', name: '图的基本概念' },
    { id: 'ds-6-2', name: '图的存储及基本操作' },
    { id: 'ds-6-3', name: '图的遍历' },
    { id: 'ds-6-4', name: '图的应用' },
  ],
  'ds-7': [
    { id: 'ds-7-1', name: '查找的基本概念' },
    { id: 'ds-7-2', name: '顺序查找和折半查找' },
    { id: 'ds-7-3', name: '树型查找' },
    { id: 'ds-7-4', name: 'B树和B+树' },
    { id: 'ds-7-5', name: '散列表' },
  ],
  'ds-8': [
    { id: 'ds-8-1', name: '排序的基本概念' },
    { id: 'ds-8-2', name: '插入排序' },
    { id: 'ds-8-3', name: '交换排序' },
    { id: 'ds-8-4', name: '选择排序' },
    { id: 'ds-8-5', name: '归并排序和基数排序' },
    { id: 'ds-8-6', name: '各种排序算法的比较及应用' },
  ],
  'co-1': [
    { id: 'co-1-1', name: '计算机发展历程' },
    { id: 'co-1-2', name: '计算机系统层次结构' },
    { id: 'co-1-3', name: '计算机的性能指标' },
  ],
  'co-2': [
    { id: 'co-2-1', name: '数制与编码' },
    { id: 'co-2-2', name: '定点数的表示和运算' },
    { id: 'co-2-3', name: '浮点数的表示和运算' },
    { id: 'co-2-4', name: '算术逻辑单元ALU' },
  ],
  'co-3': [
    { id: 'co-3-1', name: '存储器概述' },
    { id: 'co-3-2', name: '主存储器' },
    { id: 'co-3-3', name: 'Cache的基本工作原理' },
    { id: 'co-3-4', name: '虚拟存储器' },
  ],
  'co-4': [
    { id: 'co-4-1', name: '指令格式' },
    { id: 'co-4-2', name: '指令的寻址方式' },
    { id: 'co-4-3', name: 'CISC和RISC' },
  ],
  'co-5': [
    { id: 'co-5-1', name: 'CPU的功能和基本结构' },
    { id: 'co-5-2', name: '指令执行过程' },
    { id: 'co-5-3', name: '数据通路' },
    { id: 'co-5-4', name: '控制器的设计' },
    { id: 'co-5-5', name: '指令流水线' },
  ],
  'co-6': [
    { id: 'co-6-1', name: '总线概述' },
    { id: 'co-6-2', name: '总线仲裁' },
    { id: 'co-6-3', name: '总线操作和定时' },
  ],
  'co-7': [
    { id: 'co-7-1', name: 'I/O系统基本概念' },
    { id: 'co-7-2', name: 'I/O接口' },
    { id: 'co-7-3', name: 'I/O方式' },
  ],
  'os-1': [
    { id: 'os-1-1', name: '操作系统的基本概念' },
    { id: 'os-1-2', name: '操作系统的发展与分类' },
    { id: 'os-1-3', name: '操作系统的运行环境' },
    { id: 'os-1-4', name: '操作系统的体系结构' },
  ],
  'os-2': [
    { id: 'os-2-1', name: '进程与线程的概念' },
    { id: 'os-2-2', name: '处理机调度' },
    { id: 'os-2-3', name: '同步与互斥' },
    { id: 'os-2-4', name: '死锁' },
  ],
  'os-3': [
    { id: 'os-3-1', name: '内存管理概念' },
    { id: 'os-3-2', name: '虚拟内存管理' },
  ],
  'os-4': [
    { id: 'os-4-1', name: '文件系统基础' },
    { id: 'os-4-2', name: '目录' },
    { id: 'os-4-3', name: '文件系统实现' },
  ],
  'os-5': [
    { id: 'os-5-1', name: 'I/O管理概述' },
    { id: 'os-5-2', name: 'I/O核心子系统' },
  ],
  'cn-1': [
    { id: 'cn-1-1', name: '计算机网络概述' },
    { id: 'cn-1-2', name: '计算机网络体系结构与参考模型' },
  ],
  'cn-2': [
    { id: 'cn-2-1', name: '通信基础' },
    { id: 'cn-2-2', name: '传输介质' },
    { id: 'cn-2-3', name: '物理层设备' },
  ],
  'cn-3': [
    { id: 'cn-3-1', name: '数据链路层的功能' },
    { id: 'cn-3-2', name: '组帧' },
    { id: 'cn-3-3', name: '差错控制' },
    { id: 'cn-3-4', name: '流量控制与可靠传输机制' },
    { id: 'cn-3-5', name: '介质访问控制' },
    { id: 'cn-3-6', name: '局域网' },
  ],
  'cn-4': [
    { id: 'cn-4-1', name: '网络层的功能' },
    { id: 'cn-4-2', name: 'IPv4' },
    { id: 'cn-4-3', name: 'IPv6' },
    { id: 'cn-4-4', name: '路由算法与路由协议' },
    { id: 'cn-4-5', name: 'IP组播' },
  ],
  'cn-5': [
    { id: 'cn-5-1', name: '传输层提供的服务' },
    { id: 'cn-5-2', name: 'UDP协议' },
    { id: 'cn-5-3', name: 'TCP协议' },
  ],
  'cn-6': [
    { id: 'cn-6-1', name: '网络应用模型' },
    { id: 'cn-6-2', name: 'DNS系统' },
    { id: 'cn-6-3', name: 'FTP' },
    { id: 'cn-6-4', name: '电子邮件' },
    { id: 'cn-6-5', name: 'WWW' },
  ],
};

const SUBJECT_NAMES: Record<string, string> = {
  ds: '数据结构',
  co: '计算机组成原理',
  os: '操作系统',
  cn: '计算机网络',
};

const SUBJECT_COLORS: Record<string, { color: string; bgColor: string }> = {
  ds: { color: '#0052D9', bgColor: 'rgba(0, 82, 217, 0.08)' },
  co: { color: '#00A870', bgColor: 'rgba(0, 168, 112, 0.08)' },
  os: { color: '#E37318', bgColor: 'rgba(227, 115, 24, 0.08)' },
  cn: { color: '#8B5CF6', bgColor: 'rgba(139, 92, 246, 0.08)' },
};

Page({
  data: {
    subjectId: '',
    subjectName: '',
    subjectColor: '',
    subjectBgColor: '',
    chapterId: '',
    chapterName: '',
    chapterNum: 0,
    knowledgePoints: [] as { id: string; name: string }[],
  },

  onLoad(options: Record<string, string>) {
    const subjectId = options.subjectId || 'ds';
    const chapterId = options.chapterId || 'ds-2';
    const chapterIndex = parseInt(options.chapterIndex || '1', 10);

    const subjectName = SUBJECT_NAMES[subjectId] || '数据结构';
    const colors = SUBJECT_COLORS[subjectId] || SUBJECT_COLORS.ds;
    const knowledgePoints = KNOWLEDGE_DATA[chapterId] || [];

    const chapterParts = chapterId.split('-');
    const chapterNum = chapterParts.length > 1 ? parseInt(chapterParts[1], 10) : chapterIndex + 1;

    this.setData({
      subjectId,
      subjectName,
      subjectColor: colors.color,
      subjectBgColor: colors.bgColor,
      chapterId,
      chapterName: this.getChapterName(chapterId),
      chapterNum,
      knowledgePoints,
    });
  },

  getChapterName(chapterId: string): string {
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
    return CHAPTER_NAMES[chapterId] || '未知章节';
  },

  onNavBack() {
    wx.navigateBack();
  },

  onKnowledgeTap(e: WechatMiniprogram.TouchEvent) {
    const knowledgeId = e.currentTarget.dataset.knowledgeId;
    const knowledgeIndex = e.currentTarget.dataset.index;
    const { subjectId, chapterId } = this.data;
    wx.navigateTo({
      url: `/pages/detail/detail?subjectId=${subjectId}&chapterId=${chapterId}&knowledgeId=${knowledgeId}&knowledgeIndex=${knowledgeIndex}`,
    });
  },
})
