/** 科目展示用本地样式（云库 subjects 无 icon/color 字段时沿用） */
export const SUBJECT_UI: Record<
  string,
  { icon: string; color: string; bgColor: string }
> = {
  ds: {
    icon: 'tree-round-dot',
    color: '#0052D9',
    bgColor: 'rgba(0, 82, 217, 0.08)',
  },
  co: {
    icon: 'cpu',
    color: '#00A870',
    bgColor: 'rgba(0, 168, 112, 0.08)',
  },
  os: {
    icon: 'desktop',
    color: '#E37318',
    bgColor: 'rgba(227, 115, 24, 0.08)',
  },
  cn: {
    icon: 'internet',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.08)',
  },
};

/** 收藏列表等处的短标签 */
export const SUBJECT_SHORT: Record<string, string> = {
  ds: '数据结构',
  co: '计组',
  os: '操作系统',
  cn: '计网',
};

export const SUBJECT_THEME: Record<string, string> = {
  ds: 'primary',
  co: 'success',
  os: 'warning',
  cn: 'danger',
};

export const SUBJECT_FALLBACK: Record<
  string,
  { name: string; enName: string; icon: string; color: string; bgColor: string }
> = {
  ds: {
    name: '数据结构',
    enName: 'Data Structure',
    ...SUBJECT_UI.ds,
  },
  co: {
    name: '计算机组成原理',
    enName: 'Computer Organization',
    ...SUBJECT_UI.co,
  },
  os: {
    name: '操作系统',
    enName: 'Operating System',
    ...SUBJECT_UI.os,
  },
  cn: {
    name: '计算机网络',
    enName: 'Computer Network',
    ...SUBJECT_UI.cn,
  },
};
