/**
 * 云数据库访问（集合与字段见 docs/database.md）
 */

export interface DbSubject {
  subject_id: string;
  name: string;
  enName?: string;
  order?: number;
  chapter_count?: number;
}

export interface DbChapter {
  chapter_id: string;
  subject_id: string;
  subject_name?: string;
  chapter_number?: number;
  name: string;
  order?: number;
}

export interface DbKnowledgePoint {
  kp_id: string;
  chapter_id: string;
  chapter_name?: string;
  subject_id: string;
  subject_name?: string;
  section_number?: string;
  name: string;
  order?: number;
  content_id: string;
}

export type ContentBlock =
  | { type: 'heading'; level?: number; content?: string }
  | { type: 'paragraph'; content?: string }
  | { type: 'image'; src?: string; name?: string };

export interface DbKnowledgeContent {
  content_id: string;
  blocks: ContentBlock[];
}

/** 云库/章节未录入知识点或正文时的统一提示 */
export const PENDING_KNOWLEDGE_HINT_TEXT = '知识点还未更新，请先复习前面的内容哦！';

/** H1 标题前提示符（与主题色一致，便于扫读层级） */
const RICH_TEXT_HEADING_H1_MARKER = '▍';
const RICH_TEXT_HEADING_H1_MARKER_STYLE =
  'color:#0052D9;font-weight:600;margin-right:10rpx;display:inline-block;';

/** 段落、图片上下各约一行空白（与 detail 页 wxss 保持一致） */
const RICH_TEXT_BLOCK_VERTICAL_GAP_RPX = 32;

/** 详情页块级渲染（支持图片点击预览） */
export type ViewContentBlock =
  | { type: 'heading'; level: number; text: string; h2First?: boolean }
  | { type: 'paragraph'; text: string }
  | { type: 'image'; src: string };

/**
 * 将 blocks 转为详情页可遍历结构；cloud:// 图片解析为临时 HTTPS
 */
export async function resolveKnowledgeBlocksForView(
  blocks: ContentBlock[],
): Promise<ViewContentBlock[]> {
  const imageFileIds: string[] = [];
  for (const b of blocks) {
    if (b.type === 'image' && b.src && b.src.startsWith('cloud://')) {
      imageFileIds.push(b.src);
    }
  }

  let urlMap: Record<string, string> = {};
  if (imageFileIds.length > 0) {
    const tempRes = await wx.cloud.getTempFileURL({ fileList: imageFileIds });
    tempRes.fileList.forEach((item) => {
      if (item.tempFileURL) {
        urlMap[item.fileID] = item.tempFileURL;
      }
    });
  }

  const out: ViewContentBlock[] = [];
  for (let blockIndex = 0; blockIndex < blocks.length; blockIndex++) {
    const b = blocks[blockIndex];
    if (b.type === 'heading') {
      const level = Math.min(3, Math.max(1, b.level ?? 2));
      out.push({
        type: 'heading',
        level,
        text: b.content ?? '',
        ...(level === 2 ? { h2First: blockIndex === 0 } : {}),
      });
    } else if (b.type === 'paragraph') {
      out.push({ type: 'paragraph', text: b.content ?? '' });
    } else if (b.type === 'image' && b.src) {
      const src = b.src.startsWith('cloud://') ? urlMap[b.src] || b.src : b.src;
      out.push({ type: 'image', src });
    }
  }
  return out;
}

function getDb(): WechatMiniprogram.Database.Database {
  if (!wx.cloud) {
    throw new Error('wx.cloud 不可用');
  }
  return wx.cloud.database();
}

/** 用户反馈写入 user_feedback 集合（见 docs/database.md） */
export async function submitUserFeedback(content: string, openId: string): Promise<void> {
  const trimmed = content.trim();
  if (!trimmed || trimmed.length > 100) {
    throw new Error('反馈内容需在1～100字');
  }
  const db = getDb();
  await db.collection('user_feedback').add({
    data: {
      open_id: openId,
      content: trimmed,
      created_at: db.serverDate(),
    },
  });
}

function sortByOrder<T extends { order?: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function fetchSubjects(): Promise<DbSubject[]> {
  const db = getDb();
  const res = await db.collection('subjects').get();
  return sortByOrder(res.data as DbSubject[]);
}

export async function fetchSubjectById(subjectId: string): Promise<DbSubject | null> {
  const db = getDb();
  const res = await db.collection('subjects').where({ subject_id: subjectId }).limit(1).get();
  return (res.data[0] as DbSubject) || null;
}

export async function fetchChaptersBySubjectId(subjectId: string): Promise<DbChapter[]> {
  const db = getDb();
  const res = await db.collection('chapters').where({ subject_id: subjectId }).get();
  return sortByOrder(res.data as DbChapter[]);
}

export async function fetchChapterById(chapterId: string): Promise<DbChapter | null> {
  const db = getDb();
  const res = await db.collection('chapters').where({ chapter_id: chapterId }).limit(1).get();
  return (res.data[0] as DbChapter) || null;
}

export async function fetchKnowledgePointsByChapterId(
  chapterId: string,
): Promise<DbKnowledgePoint[]> {
  const db = getDb();
  const res = await db.collection('knowledge_points').where({ chapter_id: chapterId }).get();
  return sortByOrder(res.data as DbKnowledgePoint[]);
}

export async function fetchKnowledgePointByKpId(kpId: string): Promise<DbKnowledgePoint | null> {
  const db = getDb();
  const res = await db.collection('knowledge_points').where({ kp_id: kpId }).limit(1).get();
  return (res.data[0] as DbKnowledgePoint) || null;
}

export async function fetchKnowledgePointsByKpIds(
  kpIds: string[],
): Promise<DbKnowledgePoint[]> {
  if (kpIds.length === 0) return [];
  const db = getDb();
  const _ = db.command;
  const res = await db.collection('knowledge_points').where({ kp_id: _.in(kpIds) }).get();
  return res.data as DbKnowledgePoint[];
}

export async function fetchKnowledgeContentByContentId(
  contentId: string,
): Promise<DbKnowledgeContent | null> {
  const db = getDb();
  const res = await db.collection('knowledge_contents').where({ content_id: contentId }).limit(1).get();
  if (res.data.length === 0) return null;
  return res.data[0] as DbKnowledgeContent;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 将 blocks 转为 rich-text 可用的 HTML 字符串；图片 cloud:// 会换临时 HTTPS
 */
export async function blocksToRichHtml(blocks: ContentBlock[] | undefined): Promise<string> {
  if (!blocks || blocks.length === 0) {
    return '';
  }

  const imageFileIds: string[] = [];
  for (const b of blocks) {
    if (b.type === 'image' && b.src && b.src.startsWith('cloud://')) {
      imageFileIds.push(b.src);
    }
  }

  let urlMap: Record<string, string> = {};
  if (imageFileIds.length > 0) {
    const tempRes = await wx.cloud.getTempFileURL({ fileList: imageFileIds });
    tempRes.fileList.forEach((item) => {
      if (item.tempFileURL) {
        urlMap[item.fileID] = item.tempFileURL;
      }
    });
  }

  const blocksArr = blocks;
  let html = '';
  for (let blockIndex = 0; blockIndex < blocksArr.length; blockIndex++) {
    const b = blocksArr[blockIndex];
    if (b.type === 'heading') {
      const level = Math.min(3, Math.max(1, b.level ?? 2));
      const fontSize = level === 1 ? 36 : level === 2 ? 32 : 28;
      const tag = `h${level}`;
      const headingText = escapeHtml(b.content ?? '');
      if (level === 1) {
        html += `<${tag} style="font-size:${fontSize}rpx;font-weight:600;color:#1D1D1D;margin:24rpx 0 16rpx;line-height:1.35;"><span style="${RICH_TEXT_HEADING_H1_MARKER_STYLE}">${RICH_TEXT_HEADING_H1_MARKER}</span>${headingText}</${tag}>`;
      } else if (level === 2) {
        const marginTop = blockIndex === 0 ? '0' : '48rpx';
        html += `<${tag} style="font-size:${fontSize}rpx;font-weight:600;color:#1D1D1D;margin:${marginTop} 0 16rpx;line-height:1.4;">${headingText}</${tag}>`;
      } else {
        html += `<${tag} style="font-size:${fontSize}rpx;font-weight:600;color:#1D1D1D;margin:24rpx 0 16rpx;line-height:1.4;">${headingText}</${tag}>`;
      }
    } else if (b.type === 'paragraph') {
      const text = escapeHtml(b.content ?? '').replace(/\n/g, '<br/>');
      html += `<p style="font-size:28rpx;color:#555555;line-height:1.85;margin:${RICH_TEXT_BLOCK_VERTICAL_GAP_RPX}rpx 0;text-indent:2em;text-align:justify;">${text}</p>`;
    } else if (b.type === 'image' && b.src) {
      const src = b.src.startsWith('cloud://') ? urlMap[b.src] || b.src : b.src;
      html += `<img src="${src}" style="max-width:100%;display:block;margin:${RICH_TEXT_BLOCK_VERTICAL_GAP_RPX}rpx auto;border-radius:12rpx;" />`;
    }
  }
  return html;
}

/** 云库中尚未录入正文（无 knowledge_contents 或 blocks 为空）时展示 */
export function pendingKnowledgeContentHtml(): string {
  const gap = RICH_TEXT_BLOCK_VERTICAL_GAP_RPX;
  return `<div style="padding:48rpx 16rpx 32rpx;">
<p style="font-size:30rpx;color:#8B8B8B;line-height:1.85;text-align:center;text-indent:0;margin:${gap}rpx 0;">${escapeHtml(
    PENDING_KNOWLEDGE_HINT_TEXT,
  )}</p>
</div>`;
}
